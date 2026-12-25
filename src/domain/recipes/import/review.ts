import type { FoodCandidate, ReviewRow, UnitCandidate } from "../ingredient";
import type { FileRecipe } from "./sources/fileRecipe";
import { isTandoorRecipe } from "./sources/fileRecipe";
import { reviewRowsFromMealie } from "./sources/mealie/review";
import { reviewRowsFromTandoor } from "./sources/tandoor/review";

export { ingredientLines } from "./scraped/parts";
export { isTandoorRecipe as isTandoor } from "./sources/fileRecipe";
export { reviewRowsFromMealie as rowsFromMealie } from "./sources/mealie/review";
export { reviewRowsFromTandoor as rowsFromTandoor } from "./sources/tandoor/review";

/**
 * One recipe out of an export as review rows, whichever export it came from:
 * the rows in part order, and, from Tandoor alone, the step each row was
 * written under and the nested recipes rows stand for. Pure.
 */
export function rowsFromExport<U extends UnitCandidate, F extends FoodCandidate>(
  recipe: FileRecipe,
  vocabulary: { units: readonly U[]; foods: readonly F[] }
): { rows: ReviewRow<U, F>[]; rowSteps: number[] | null; subRecipeNames: string[] } {
  if (isTandoorRecipe(recipe)) return reviewRowsFromTandoor(recipe, vocabulary);
  return { ...reviewRowsFromMealie(recipe, vocabulary), rowSteps: null, subRecipeNames: [] };
}

/**
 * The row with every proposal taken: a food or unit the parser named but
 * nothing here matched becomes a create of that name. What a review left
 * untouched would decline, a whole-library import accepts, since nobody is
 * there to decide row by row. Pure.
 */
export function acceptProposals<U, F>(row: ReviewRow<U, F>): ReviewRow<U, F> {
  const food = row.food.kind === "none" && row.foodText !== "" ? { kind: "create" as const, name: row.foodText } : row.food;
  const unit = row.unit.kind === "none" && row.unitText !== "" && food.kind !== "none" ? { kind: "create" as const, name: row.unitText } : row.unit;
  return { ...row, food, unit };
}

/** Words that join two foods or a food to its use: a name holding one is a phrase, not a food. */
const JOINERS = new Set(["and", "or", "to", "of", "for", "with", "plus", "into", "from", "as", "about"]);

/** Words of size, measure or state that lead a line but are not a food's name: "large eggs" is eggs, however few foods the household has. */
const DESCRIPTORS = new Set([
  "large",
  "small",
  "medium",
  "big",
  "extra",
  "jumbo",
  "heaped",
  "level",
  "generous",
  "good",
  "fresh",
  "ripe",
  "handful",
  "handfuls",
]);

/**
 * Whether the parser read this row's unmatched food plainly enough to make a
 * food of it with nobody watching: every word before it was accounted for
 * (no unknown word in the unit's place, such as "large" or "green"), and the
 * food is one to three words of letters with no joining word, not led by a
 * size or a state ("large", "fresh"). Pure.
 */
export function readConfidently<U, F>(row: ReviewRow<U, F>): boolean {
  if (row.unitText !== "") return false;
  const words = row.foodText.trim().split(/\s+/);
  if (words.length === 0 || words.length > 3 || DESCRIPTORS.has(words[0]!.toLowerCase())) return false;
  return words.every((word) => /^\p{L}[\p{L}'’-]*$/u.test(word) && !JOINERS.has(word.toLowerCase()));
}

/** Which foods the household lacks a save nobody reviews makes: those read plainly, every one the source named, or none. */
export type NewFoods = "plain" | "named" | "none";

/**
 * The row as a save nobody reviews takes it: never a new unit — a word read
 * as a unit the household lacks stays on the line, in the note — and a new
 * food only where the parser read the line confidently (`readConfidently`),
 * or, with `named`, wherever the source named the food itself (another app's
 * export), or, with `none`, nowhere: the read is only a stand-in for a better
 * one. Anything else is kept as the line's own text. Pure.
 */
export function acceptUnattended<U, F>(row: ReviewRow<U, F>, newFoods: NewFoods = "plain"): ReviewRow<U, F> {
  const proposed = row.food.kind === "none" && row.foodText !== "" && newFoods !== "none";
  const food = proposed && (newFoods === "named" || readConfidently(row)) ? { kind: "create" as const, name: row.foodText } : row.food;
  return { ...row, food };
}
