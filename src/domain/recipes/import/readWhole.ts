// What happens to a read before anything is saved: the steps a page's own groups already place, a page with no recipe
// data read by the model, then its two questions, asked together: what the dish is, and which food each line is. How the recipe falls into parts is not asked here: the form decides it (docs/design/import.md). The import
// screen runs this before Review, with its wait and Skip as hooks, and the MCP connector's import_recipe before saving.
import { type FoodCandidate, type ReviewRow, reviewRows, type UnitCandidate } from "../ingredient";
import { DESCRIBE_NOTE, type Description } from "./describe";
import { placeSteps } from "./placeSteps";
import type { ImportedRecipe } from "./result";
import { ingredientLines } from "./scraped/parts";
import type { ScrapedRecipe } from "./scraped/types";
import { linesToSettle, SETTLE_NOTE, type SettledLine, settleRows } from "./settle";

/**
 * A page whose recipe card grouped its ingredients and not its steps, with
 * the steps placed in the parts whose ingredients they name. Pure.
 */
export function withPlacedSteps<U extends UnitCandidate, F extends FoodCandidate>(
  found: ImportedRecipe,
  vocabulary: { units: readonly U[]; foods: readonly F[] }
): ImportedRecipe {
  return found.stepsToPlace ? { ...found, recipe: placeSteps(found.recipe, vocabulary) } : found;
}

/** The model's questions about a read, as `readWhole` runs them. Each answers null when the model could not. */
export type ReadSteps<U extends UnitCandidate, F extends FoodCandidate> = {
  /** Whether a model is set up; without one nothing is asked. */
  aiAvailable: boolean;
  /** The household's units and foods, for placing a card's steps and reading the lines. */
  vocabulary: { units: readonly U[]; foods: readonly F[] };
  /** The recipe in a page's text, for a page with no recipe data. */
  read: (text: string) => Promise<ImportedRecipe | null>;
  /** What the dish is. */
  describe: (recipe: ScrapedRecipe) => Promise<Description | null>;
  /** Which food each line is. */
  settle: (lines: { line: number; text: string }[]) => Promise<SettledLine<F>[] | null>;
  /** Told as each wait on the model starts, with the read so far: the screen shows it. */
  onStep?: (step: "read" | "describe", found: ImportedRecipe) => void;
  /** Wraps each wait on the model: the screen's Skip ends one early with null. Default: the answer itself. */
  wait?: <T>(step: Promise<T>) => Promise<T | null>;
};

/** A read as it reaches Review, Check or an unattended save. */
export type WholeRead<U, F> = {
  imported: ImportedRecipe;
  /** The recipe's lines, each tied to the food the model named or else the rules matched, in part order. */
  rows: ReviewRow<U, F>[];
  /** The rows the model tied to another food than the rules did, or to one where they had none, by their place in `rows`. */
  settled: number[];
  /** What the model said the dish is; null when it was not asked or could not say. */
  description: Description | null;
  /** What a question that got no answer (Skip included) leaves to the household, in words. */
  notes: string[];
};

/**
 * One read taken as far as the model goes before the form. The same for the
 * screen and the connector; only `onStep` and `wait` differ. The two questions
 * do not need each other's answer, so they are asked at once, and a wait ended
 * early keeps whichever had been answered. Another app's export states its own
 * layers and foods, and a stub has nothing in it, so neither is asked about.
 */
export async function readWhole<U extends UnitCandidate, F extends FoodCandidate>(fetched: ImportedRecipe, steps: ReadSteps<U, F>): Promise<WholeRead<U, F>> {
  const wait = steps.wait ?? (<T>(step: Promise<T>) => step);
  // With a model the form decides which part each step belongs to; without one, the foods a step names do.
  let imported = steps.aiAvailable ? fetched : withPlacedSteps(fetched, steps.vocabulary);
  if (steps.aiAvailable && imported.from === "stub" && imported.pageText.trim() !== "") {
    steps.onStep?.("read", imported);
    const read = await wait(steps.read(imported.pageText));
    // The address and the page's text are the fetch's, which the answer does not have.
    if (read !== null) imported = { ...read, url: imported.url, pageText: imported.pageText };
  }
  const rows = reviewRows(ingredientLines(imported.recipe), steps.vocabulary);
  if (!steps.aiAvailable || (imported.from !== "schema" && imported.from !== "ai")) return { imported, rows, settled: [], description: null, notes: [] };

  steps.onStep?.("describe", imported);
  const lines = linesToSettle(rows);
  const answers: { description: Description | null; settled: SettledLine<F>[] | null } = { description: null, settled: lines.length === 0 ? [] : null };
  await wait(
    Promise.all([
      steps.describe(imported.recipe).then((said) => {
        answers.description = said;
      }),
      lines.length > 0 &&
        steps.settle(lines).then((said) => {
          answers.settled = said;
        }),
    ])
  );
  // Read once: an answer that lands after Skip changes nothing.
  const { description, settled } = answers;
  const bare = reviewRows<U, F>(ingredientLines(imported.recipe), { units: steps.vocabulary.units, foods: [] });
  const matched = settleRows(rows, bare, settled ?? []);
  return {
    imported,
    rows: matched.rows,
    settled: matched.changed,
    description,
    notes: [description === null ? DESCRIBE_NOTE : null, settled === null ? SETTLE_NOTE : null].filter((line): line is string => line !== null),
  };
}
