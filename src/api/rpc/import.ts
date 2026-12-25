import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import definitions from "../../db/models/ingredientDefinition/repo";
import tags from "../../db/models/tag/repo";
import units from "../../db/models/unit/repo";
import { ImportError, type ImportedRecipe, normaliseScraped, ReadRecipeSchema } from "../../domain/recipes/import";
import type { IngredientDefinitionRow, Unit } from "../../domain/recipes/reference";
import { whileWanted } from "../../server/ai/client";
import { type Interpreted, interpret } from "../../server/ai/interpret";
import serverAi from "../../server/ai/provider";
import { refusedCheckReport } from "../../server/ai/restyle";
import { callerGone } from "../../server/core/caller";
import diagnostics, { type DiagnosticReport } from "../../server/core/diagnostics";
import { notFoundMiddleware } from "../../server/core/fn";
import { importer, importerWhile } from "../../server/import/importer";
import { staged, stageOf } from "../../server/import/stages";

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

export const InterpretImportInput = z.object({
  recipe: ReadRecipeSchema,
  /** An id the screen made up, to ask `importStage` by while it waits. */
  wait: z.uuid(),
});

/**
 * A read recipe whole, as the import's model reads it: its lines, what it is,
 * and its method in the form, read against the author's words. Throws when
 * there is no model, the recipe is too long, or it could not answer; Review
 * then opens on the rules' reading and says so. Nothing is written.
 */
export const interpretImport = createServerFn({ method: "POST" })
  .validator(InterpretImportInput)
  .handler(async ({ data }): Promise<Interpreted<Unit, IngredientDefinitionRow>> => {
    const recipe = normaliseScraped(data.recipe);
    const household = { units: units.list(), definitions: definitions.list() as IngredientDefinitionRow[], tags: tags.list().map((tag) => tag.name) };
    const ai = whileWanted(serverAi, callerGone());
    const result = await staged(data.wait, (onStage) => interpret(recipe, household, { ai, onStage }));
    const flagged = refusedCheckReport(recipe.name, serverAi.model("import"), result.form);
    if (flagged) diagnostics.record(flagged);
    return result;
  });

/** Where an `interpretImport` under way has got to; null before it starts and once it is over. */
export const importStage = createServerFn({ method: "GET" })
  .validator(z.object({ wait: z.uuid() }))
  .handler(({ data }) => stageOf(data.wait));
