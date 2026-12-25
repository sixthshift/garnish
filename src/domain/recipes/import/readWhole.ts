// What happens to a read before anything is saved: the steps a page's own groups already place, a page with no recipe
// data read by the model, then the one question over the whole recipe.
// The model is always given the page's own words: the rules that rewrite a line (`houseLines.ts`) run only where there is no model.
// The import screen runs this before Review, with its wait and Skip as hooks. The MCP connector's import_recipe saves the
// page's own words first and runs it afterwards, since an assistant's call cannot wait for the answer (docs/design/import.md).
import { type DefinitionCandidate, type ReviewRow, reviewRows, type UnitCandidate } from "../ingredient";
import type { Description } from "./describe";
import { houseLines } from "./houseLines";
import { placeSteps } from "./placeSteps";
import type { ImportedRecipe } from "./result";
import { ingredientLines } from "./scraped/parts";
import type { ScrapedRecipe } from "./scraped/types";

/**
 * A page whose recipe card grouped its ingredients and not its steps, with
 * the steps placed in the parts whose ingredients they name. Pure.
 */
export function withPlacedSteps<U extends UnitCandidate, F extends DefinitionCandidate>(
  found: ImportedRecipe,
  vocabulary: { units: readonly U[]; definitions: readonly F[] }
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

/** What a whole reading says of a recipe's lines and what it is; the method it came with is the caller's. */
export type InterpretedRows<U, F> = { rows: ReviewRow<U, F>[]; changed: number[]; from: number[]; description: Description };

/** The line Review shows when the model could not read the recipe. */
export const INTERPRET_NOTE = "Couldn't read this with the model. Look over its amounts and ingredients, and set its course, cuisine and tags yourself.";

/** The model's questions about a read, as `readWhole` runs them. Each answers null when the model could not. */
export type ReadSteps<U extends UnitCandidate, F extends DefinitionCandidate, I extends InterpretedRows<U, F> = InterpretedRows<U, F>> = {
  /** Whether a model is set up; without one nothing is asked. */
  aiAvailable: boolean;
  /** The household's units and definitions, for placing a card's steps and reading the lines. */
  vocabulary: { units: readonly U[]; definitions: readonly F[] };
  /** The recipe in a page's text, for a page with no recipe data. */
  read: (text: string) => Promise<ImportedRecipe | null>;
  /** The whole recipe in one question, its method in the form (`I`). Left out, the read stops at the page's own words. */
  interpret?: (recipe: ScrapedRecipe) => Promise<I | null>;
  /** Told as each wait on the model starts, with the read so far: the screen shows it. */
  onStep?: (step: "read" | "interpret", found: ImportedRecipe) => void;
  /** Wraps each wait on the model: the screen's Skip ends one early with null. Default: the answer itself. */
  wait?: <T>(step: Promise<T>) => Promise<T | null>;
};

/** A read as it reaches Review, Check or an unattended save. */
export type WholeRead<U, F, I = never> = {
  imported: ImportedRecipe;
  /** The recipe's lines, each as the model put it right or else as the rules read it, in part order. */
  rows: ReviewRow<U, F>[];
  /** The rows the model read otherwise than the rules did, by their place in `rows`. */
  settled: number[];
  /** What the model said the dish is; null when it was not asked or could not say. */
  description: Description | null;
  /** The whole reading, when it was asked for and answered. */
  interpreted: I | null;
  /** What a question that got no answer (Skip included) leaves to the household, in words. */
  notes: string[];
};

/**
 * One read taken as far as the model goes. The same for the screen and the
 * connector; only the hooks differ. Another app's export states its own layers
 * and definitions, and a stub has nothing in it, so neither is asked about.
 */
export async function readWhole<U extends UnitCandidate, F extends DefinitionCandidate, I extends InterpretedRows<U, F> = InterpretedRows<U, F>>(
  fetched: ImportedRecipe,
  steps: ReadSteps<U, F, I>
): Promise<WholeRead<U, F, I>> {
  const wait = steps.wait ?? (<T>(step: Promise<T>) => step);
  // With a model the form decides which part each step belongs to; without one, the definitions a step names do.
  let imported = steps.aiAvailable ? fetched : withPlacedSteps(byRules(fetched), steps.vocabulary);
  if (steps.aiAvailable && imported.from === "stub" && imported.pageText.trim() !== "") {
    steps.onStep?.("read", imported);
    const read = await wait(steps.read(imported.pageText));
    // The address and the page's text are the fetch's, which the answer does not have.
    if (read !== null) imported = { ...read, url: imported.url, pageText: imported.pageText };
  }
  const rows = reviewRows(ingredientLines(imported.recipe), steps.vocabulary);
  const byTheRules = { imported, rows, settled: [], description: null, interpreted: null, notes: [] };
  if (!steps.aiAvailable || !steps.interpret || (imported.from !== "schema" && imported.from !== "ai")) return byTheRules;

  steps.onStep?.("interpret", imported);
  const whole = await wait(steps.interpret(imported.recipe));
  if (whole === null) return { ...byTheRules, notes: [INTERPRET_NOTE] };
  const recipe = withLines(imported.recipe, whole.from);
  return { imported: { ...imported, recipe }, rows: whole.rows, settled: whole.changed, description: whole.description, interpreted: whole, notes: [] };
}
