// Server only: a planned week onto the shopping list, for the app's "Add this
// week to the shopping list" and the MCP connector's add_plan_to_shopping_list alike.

import plan from "../../db/models/plan/repo";
import recipes from "../../db/models/recipe/repo";
import shopping from "../../db/models/shopping/repo";
import { type EntrySubRecipes, planWeekAdditions } from "../../domain/plan/plan";
import { type Recipe, scaledForServings, subRecipeMap, subRecipeScale, withChoices } from "../../domain/recipes/recipe";

/** What adding a week did: the lines the list gained or topped up, the meals added, and the meals left out because they were already on it. */
export type WeekOnList = { added: number; meals: number; skipped: number };

/**
 * Each sub-recipe a recipe's rows link, read once, with the child document
 * at the servings each row's amount asks for (`subRecipeScale`). A row whose
 * amount cannot be related to the child's yield has no child document, and
 * stays one line.
 */
function subRecipesOf(recipe: Recipe): EntrySubRecipes {
  const subRecipes = subRecipeMap(recipes.ref(recipe.id).subRecipes());
  const childRecipes: Record<string, Recipe> = {};
  if (subRecipes.size === 0) return { subRecipes, childRecipes };
  for (const part of recipe.parts) {
    for (const row of part.ingredients) {
      const child = row.food?.recipeId ? subRecipes.get(row.food.recipeId) : undefined;
      if (child === undefined) continue;
      const servings = subRecipeScale(row, child);
      const doc = servings === null ? null : recipes.get(child.slug);
      if (doc !== null && servings !== null) childRecipes[row.id] = scaledForServings(doc, servings);
    }
  }
  return { subRecipes, childRecipes };
}

/**
 * The recipe entries of the week beginning `monday` onto the shopping list
 * (`planWeekAdditions`): each made with the options the plan chose for it
 * (decisions.md row 198) at its servings, its sub-recipes expanded, merged
 * into the list as the recipe page's own "Add to shopping list" is
 * (`mergeIntoList`). An entry already put on the list is skipped, so adding
 * the week twice does not buy everything twice; `again` adds every entry
 * regardless, for a household that cleared the list and wants it back. Each
 * entry added is stamped as on the list.
 */
export function addWeekToShopping(monday: string, { again = false }: { again?: boolean } = {}): WeekOnList {
  const days = plan.week(monday);
  const recipeEntries = days.flatMap((day) => day.entries.filter((entry) => entry.recipe !== null));
  const already = again ? new Set<string>() : plan.addedToList(recipeEntries.map((entry) => entry.id));

  const scaled = new Map<string, Recipe>();
  const children = new Map<string, EntrySubRecipes>();
  for (const entry of recipeEntries) {
    if (already.has(entry.id)) continue;
    const doc = recipes.get(entry.recipe!.slug);
    if (doc === null) continue;
    const made = scaledForServings(withChoices(doc, entry.choices), entry.servings ?? undefined);
    scaled.set(entry.id, made);
    children.set(entry.id, subRecipesOf(made));
  }

  const added = shopping.addMerged(planWeekAdditions(days, scaled, children));
  plan.markAddedToList([...scaled.keys()]);
  return { added, meals: scaled.size, skipped: already.size };
}
