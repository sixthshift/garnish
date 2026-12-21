// What happens to a read before anything is saved: the steps a page's own groups already place,
// whether it is worth a model's sort, the sort and the note when it fails, and the model's reading
// of what the dish is, asked beside the sort or after it. `readWhole` runs that sequence; the import
// screen runs it before Check, with its wait and Skip as hooks, and the MCP connector's import_recipe
// runs it before saving. Every road that brings a page (an address, the bookmark, pasted source) goes through it.
import { messageFrom } from "../../../lib/errors";
import type { FoodCandidate, UnitCandidate } from "../ingredient";
import { DESCRIBE_NOTE, type Description } from "./describe";
import { placeSteps } from "./placeSteps";
import type { ImportedRecipe } from "./result";
import type { ScrapedRecipe } from "./scraped/types";

/** The AI read as the review needs it: the page's text, and the rules result as the anchor when it had one. */
export type ModelReader = (text: string, anchor?: ScrapedRecipe) => Promise<ImportedRecipe>;

/**
 * The model's pass over a rules result. The address and the page's text are
 * carried over from the rules result rather than taken from the answer, so a
 * retry, or the swap to a rejected answer, still has everything the first read
 * had. A failure is returned rather than thrown: the rules result stays on the
 * screen and the message goes beside it.
 */
export async function modelPass(imported: ImportedRecipe, read: ModelReader): Promise<{ ok: true; result: ImportedRecipe } | { ok: false; error: string }> {
  try {
    const anchor = imported.from === "schema" ? imported.recipe : undefined;
    const result = await read(imported.pageText, anchor);
    return { ok: true, result: { ...result, url: imported.url, pageText: imported.pageText } };
  } catch (cause) {
    return { ok: false, error: messageFrom(cause) };
  }
}

/** The one line Check shows when the model's sort did not land. */
export const SORT_NOTE = "Couldn't sort this into parts. You can add parts yourself.";

/**
 * The read as Check opens on it: the model's sort when it answered and the
 * check kept it, otherwise the rules' own reading with the quiet note. A
 * rejected answer is not offered: everything the sort could have done can be
 * done by hand on Check.
 */
export async function sortedRead(found: ImportedRecipe, read: ModelReader): Promise<{ imported: ImportedRecipe; note: string | null }> {
  const outcome = await modelPass(found, read);
  if (!outcome.ok || outcome.result.rejected !== undefined) return { imported: found, note: SORT_NOTE };
  return { imported: outcome.result, note: null };
}

/**
 * Whether this result is worth handing to the model on arrival. Only
 * a page: an upload already states its parts and a paste has already been
 * read. A `schema` result goes anchored and a `stub` result goes bare, and
 * neither goes anywhere without the page's text to read.
 *
 * A result that already carries a `check` has been past the model on the
 * server (pasted HTML, which runs the whole pipeline there), so it is
 * shown as it stands. Reading it again would only ask the same model the same
 * question twice.
 */
export function shouldReadWithModel(imported: ImportedRecipe, aiAvailable: boolean): boolean {
  if (!aiAvailable) return false;
  if (imported.check !== undefined) return false;
  // The page's own recipe card already placed every line and step.
  if (imported.partsFromPage === "complete") return false;
  if (imported.from !== "schema" && imported.from !== "stub") return false;
  return imported.pageText.trim() !== "";
}

/**
 * A page whose recipe card grouped its ingredients and not its steps, with
 * the steps placed in the parts whose ingredients they name; settled, the
 * model has nothing left to sort. Pure.
 */
export function withPlacedSteps<U extends UnitCandidate, F extends FoodCandidate>(
  found: ImportedRecipe,
  vocabulary: { units: readonly U[]; foods: readonly F[] }
): ImportedRecipe {
  if (found.partsFromPage !== "ingredients") return found;
  const placed = placeSteps(found.recipe, vocabulary);
  return { ...found, recipe: placed.recipe, partsFromPage: placed.settled ? "complete" : "ingredients" };
}

/** The model's two questions about a read, as `readWhole` runs them. */
export type ReadSteps<U extends UnitCandidate, F extends FoodCandidate> = {
  /** Whether a model is set up; without one neither question is asked. */
  aiAvailable: boolean;
  /** The household's units and foods, for placing a card's steps. */
  vocabulary: { units: readonly U[]; foods: readonly F[] };
  /** The model's sort into parts, anchored to the rules' reading. */
  sort: ModelReader;
  /** What the dish is; null when the model could not say. */
  describe: (recipe: ScrapedRecipe) => Promise<Description | null>;
  /** Told as each model question starts, with the read so far: the screen shows it. */
  onStep?: (step: "sort" | "describe", found: ImportedRecipe) => void;
  /** Wraps each wait on the model: the screen's Skip ends one early with null. Default: the answer itself. */
  wait?: <T>(step: Promise<T>) => Promise<T | null>;
};

/** A read as it reaches Check or an unattended save. */
export type WholeRead = {
  imported: ImportedRecipe;
  /** The sort's note when it did not land; null otherwise. */
  sortNote: string | null;
  /** What the model said the dish is; null when it was not asked or could not say. */
  description: Description | null;
  /** The note when the model was asked what the dish is and gave no answer (Skip included). */
  describeNote: string | null;
};

/**
 * One read taken as far as the model goes: a card's steps placed, the sort
 * when the read needs one (a failed or rejected sort keeps the rules' reading
 * and says so), and what the dish is, asked beside the sort for the page's own
 * recipe data and after it for a model's reading. Another app's export states
 * its own layers and a stub has nothing to describe, so neither is asked. The
 * same for the screen and the connector; only `onStep` and `wait` differ.
 */
export async function readWhole<U extends UnitCandidate, F extends FoodCandidate>(fetched: ImportedRecipe, steps: ReadSteps<U, F>): Promise<WholeRead> {
  const wait = steps.wait ?? (<T>(step: Promise<T>) => step);
  const found = withPlacedSteps(fetched, steps.vocabulary);
  // What it is needs the page's lines, not their parts: asked beside the sort, not after it.
  let describing = steps.aiAvailable && found.from === "schema" ? steps.describe(found.recipe) : null;
  let imported = found;
  let sortNote: string | null = null;
  if (shouldReadWithModel(found, steps.aiAvailable)) {
    steps.onStep?.("sort", found);
    const sorted = await wait(sortedRead(found, steps.sort));
    if (sorted !== null) {
      imported = sorted.imported;
      sortNote = sorted.note;
    }
  }
  const describes = steps.aiAvailable && (imported.from === "schema" || imported.from === "ai");
  if (!describes) return { imported, sortNote, description: null, describeNote: null };
  steps.onStep?.("describe", imported);
  describing ??= steps.describe(imported.recipe);
  const description = await wait(describing);
  return { imported, sortNote, description, describeNote: description === null ? DESCRIBE_NOTE : null };
}
