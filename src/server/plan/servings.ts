// Server only: what a plan entry cooks for when it was added without saying.

import recipes from "../../db/models/recipe/repo";
import type { ParsedPlanEntryInput } from "../../domain/plan/plan";

/**
 * New entries with servings on every recipe entry: the ones given, else the
 * recipe's own, so an entry added by hand says what it cooks for and can be
 * stepped up or down from there, as one from Plan the week (which sets the
 * household's head count) can. A recipe with no servings recorded leaves the
 * entry's unset; a text entry has none to set.
 */
export function withDefaultServings(inputs: readonly ParsedPlanEntryInput[]): ParsedPlanEntryInput[] {
  return inputs.map((input) => {
    if (input.recipeId === null || input.servings !== null) return input;
    const doc = recipes.getById(input.recipeId);
    return doc !== null && doc.recipeServings > 0 ? { ...input, servings: doc.recipeServings } : input;
  });
}
