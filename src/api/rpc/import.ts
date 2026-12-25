import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import foods from "../../db/models/food/repo";
import tags from "../../db/models/tag/repo";
import units from "../../db/models/unit/repo";
import { ImportError, type ImportedRecipe, normaliseScraped, ReadRecipeSchema, type SettledLine } from "../../domain/recipes/import";
import { callerGone } from "../../server/core/caller";
import diagnostics, { type DiagnosticReport } from "../../server/core/diagnostics";
import { notFoundMiddleware } from "../../server/core/fn";
import { importer, importerWhile } from "../../server/import/importer";

export const ImportFromUrlInput = z.object({ url: z.string().trim().min(1) });

/**
 * What one web-page import leaves in the log: a stdout
 * line naming the host, how the page was got (the fetch, the browser, or
 * neither) and how long it took; and, when every way was walled off, a
 * warning for Settings › Diagnostics, which is the evidence on whether the
 * Save to Garnish bookmark is still needed. Pure.
 */
export function urlImportLog(
  address: string,
  outcome: { result: ImportedRecipe } | { error: unknown },
  seconds: number
): { note: Record<string, unknown>; warning: DiagnosticReport | null } {
  let host = address;
  try {
    host = new URL(address).hostname;
  } catch {
    // Not an address: the importer has refused it, and the raw text is the clue.
  }
  const rounded = Math.round(seconds * 10) / 10;
  if ("result" in outcome) return { note: { name: "import", host, via: outcome.result.via ?? "fetch", seconds: rounded }, warning: null };
  const error = outcome.error;
  const message = error instanceof Error ? error.message : String(error);
  const blocked = error instanceof ImportError && error.kind === "blocked";
  return {
    note: { name: "import", host, via: "none", seconds: rounded, message },
    warning: blocked
      ? { source: "server", level: "warning", name: "import", message: `Every way of reading ${host} was walled off`, detail: { url: address } }
      : null,
  };
}

/** Read a recipe from a web page: the rules' result, with the page's text for the model to read next. */
export const importFromUrl = createServerFn({ method: "POST" })
  .validator(ImportFromUrlInput)
  .handler(async ({ data }) => {
    const started = performance.now();
    const log = (outcome: Parameters<typeof urlImportLog>[1]) => {
      // Inside the handler, so the client build drops the diagnostics import.
      const { note, warning } = urlImportLog(data.url, outcome, (performance.now() - started) / 1000);
      diagnostics.note(note);
      if (warning) diagnostics.record(warning);
    };
    try {
      const result = await importer.import({ kind: "url", url: data.url });
      log({ result });
      return result;
    } catch (error) {
      log({ error });
      throw error;
    }
  });

export const ImportFromPageInput = z.object({ html: z.string().min(1), url: z.string().trim().min(1) });

/** Read a recipe from a page the reader's own browser sent (the Save to Garnish bookmark): the same result an address gives. */
export const importFromPage = createServerFn({ method: "POST" })
  .validator(ImportFromPageInput)
  .handler(async ({ data }) => importer.import({ kind: "page", html: data.html, url: data.url }));

export const ImportFromTextInput = z.object({
  text: z.string().trim().min(1),
  /** The address the text came from, when it came from one; becomes the recipe's `sourceUrl`. */
  sourceUrl: z.string().trim().default(""),
});

/** Read a recipe out of text: a page's source by the rules, anything else with the import's model. */
export const importFromText = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(ImportFromTextInput)
  .handler(async ({ data }) => importerWhile(callerGone()).import({ kind: "text", text: data.text, sourceUrl: data.sourceUrl }));

export const DescribeImportInput = z.object({ recipe: ReadRecipeSchema });

/**
 * What a read recipe is, as the import's model says:
 * its facets from the fixed lists, and the household's own tags that fit.
 * Throws when there is no model or it could not answer; Check then opens with
 * every layer empty and says so.
 */
export const describeImport = createServerFn({ method: "POST" })
  .validator(DescribeImportInput)
  .handler(async ({ data }) =>
    importerWhile(callerGone()).describe(
      normaliseScraped(data.recipe),
      tags.list().map((tag) => tag.name)
    )
  );

export const SettleImportInput = z.object({
  /** The read's ingredient lines, each with its place among its rows and how the rules read it. How much of them one question holds is `settleFits`'s to say: one long line must not lose the rest. */
  lines: z.array(z.object({ line: z.number().int().min(0), text: z.string().trim().min(1), read: z.string() })),
});

/** One line as the model corrected it, as a browser is sent it: the household's foods and units by id. */
export type SettledImportLine = Omit<SettledLine<never, never>, "food" | "unit"> & {
  food: { kind: "existing"; id: string } | { kind: "create"; name: string } | null;
  unit: string | null;
};

/**
 * How the lines of a read should read where the rules had them wrong, as the
 * import's model says. Throws when there is no model or it could not answer;
 * the lines then stay as the rules read them and a note says so.
 */
export const settleImport = createServerFn({ method: "POST" })
  .validator(SettleImportInput)
  .handler(async ({ data }): Promise<SettledImportLine[]> => {
    const settled = await importerWhile(callerGone()).settle(data.lines, { units: units.list(), foods: foods.list() });
    return settled.map(({ food, unit, ...line }) => ({
      ...line,
      food: food?.kind === "existing" ? { kind: "existing", id: food.row.id } : food,
      unit: unit?.id ?? null,
    }));
  });
