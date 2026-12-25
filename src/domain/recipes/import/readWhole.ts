// What happens to a read before anything is saved: the steps a page's own groups already place, a page with no recipe
// data read by the model, then its two questions, asked together: what the dish is, and how each ingredient line reads.
// The model is always given the page's own words: the rules that rewrite a line (`houseLines.ts`) run only where there is no model.
// How the recipe falls into parts is not asked here: the form decides it (docs/design/import.md). The import
// screen runs this before Review, with its wait and Skip as hooks, and the MCP connector's import_recipe before saving.
import { type FoodCandidate, type ReviewRow, reviewRows, type UnitCandidate } from "../ingredient";
import { DESCRIBE_NOTE, type Description } from "./describe";
import { houseLines } from "./houseLines";
import { placeSteps } from "./placeSteps";
import type { ImportedRecipe } from "./result";
import { ingredientLines } from "./scraped/parts";
import type { ScrapedRecipe } from "./scraped/types";
import { type AskedLine, linesToSettle, SETTLE_NOTE, type SettledLine, settleRows } from "./settle";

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

/** A read nobody will ask a model about, its lines in the household's terms by the rules. Another app's export is the household's own, and stays. Pure. */
function byRules(found: ImportedRecipe): ImportedRecipe {
  return found.from === "schema" ? { ...found, recipe: houseLines(found.recipe) } : found;
}

/** The recipe with a line said again for each row it became, since a row is matched to its part by its place. `from` is each row's line. Pure. */
function withLines(recipe: ScrapedRecipe, from: readonly number[]): ScrapedRecipe {
  let first = 0;
  return {
    ...recipe,
    parts: recipe.parts.map((part) => {
      const start = first;
      first += part.ingredients.length;
      return {
        ...part,
        ingredients: from.filter((line) => line >= start && line < start + part.ingredients.length).map((line) => part.ingredients[line - start]!),
      };
    }),
  };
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
  /** How each line the rules read wrong should read. */
  settle: (lines: AskedLine[]) => Promise<SettledLine<U, F>[] | null>;
  /** Told as each wait on the model starts, with the read so far: the screen shows it. */
  onStep?: (step: "read" | "describe", found: ImportedRecipe) => void;
  /** Wraps each wait on the model: the screen's Skip ends one early with null. Default: the answer itself. */
  wait?: <T>(step: Promise<T>) => Promise<T | null>;
};

/** A read as it reaches Review, Check or an unattended save. */
export type WholeRead<U, F> = {
  imported: ImportedRecipe;
  /** The recipe's lines, each as the model put it right or else as the rules read it, in part order. */
  rows: ReviewRow<U, F>[];
  /** The rows the model read otherwise than the rules did, by their place in `rows`. */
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
  let imported = steps.aiAvailable ? fetched : withPlacedSteps(byRules(fetched), steps.vocabulary);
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
  const answers: { description: Description | null; settled: SettledLine<U, F>[] | null } = { description: null, settled: lines.length === 0 ? [] : null };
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
    imported: { ...imported, recipe: withLines(imported.recipe, matched.from) },
    rows: matched.rows,
    settled: matched.changed,
    description,
    notes: [description === null ? DESCRIBE_NOTE : null, settled === null ? SETTLE_NOTE : null].filter((line): line is string => line !== null),
  };
}
