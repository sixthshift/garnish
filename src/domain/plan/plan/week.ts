import type { Recipe, SubRecipe } from "../../recipes/recipe";
import { additionsForWithSubRecipes, type ShoppingAddition } from "../../shopping/shopping";
import { weekDates } from "./dates";
import { dayLabel } from "./labels";
import type { PlanDay, PlanEntry } from "./schema";

/**
 * Entries laid out as the seven days beginning `monday`: every day present in
 * order, each with its entries in the order they arrived, and anything outside
 * the week ignored.
 */
export function groupByDay(monday: string, entries: readonly PlanEntry[]): PlanDay[] {
  const byDate = new Map<string, PlanEntry[]>(weekDates(monday).map((date) => [date, []]));
  for (const entry of entries) byDate.get(entry.date)?.push(entry);
  return [...byDate].map(([date, dayEntries]) => ({ date, entries: dayEntries }));
}

// --- Adding the week to the shopping list ---------------------------
// "Add this week to the shopping list" in the plan's header: every recipe
// entry's own ingredients, at the entry's servings (the recipe's own when
// unset), with the options it chose — the same additions the recipe page's
// own "Add to shopping list" sheet builds (`additionsForWithSubRecipes`,
// src/domain/shopping/shopping/additions.ts), except that every source names
// the entry's recipe and its day (`dayLabel`) as `partName` rather than the
// recipe's own part: a shopping line remembers which day of the week asked
// for it, not which section of the recipe it came from. `planDate` is the same
// day as a date, which the list's meals group and order by. A text entry
// ("Dinner at Mum's", "Leftovers") is not something to buy, and adds nothing.
//
// A row whose definition is made by another recipe (a sub-recipe) adds that
// recipe's ingredients instead, at the servings its amount asks for, as the
// sheet's "Add ragù's ingredients instead" does: a week is shopped to cook
// it, and "750 g ragù" is not on a shelf. Where the amount cannot be related
// to the child's yield, or the child was not fetched, the row stays one line.
//
// Pure: `recipesByEntry` carries the already-chosen and scaled recipe
// document for every recipe entry, keyed by the entry's own id rather than
// the recipe's, so the same recipe planned twice at different servings does
// not collide; `subRecipesByEntry` the sub-recipes it links and their
// fetched, scaled documents by row. The caller (`addWeekToShopping`,
// src/server/plan/shopping.ts) reads them; an entry missing from the map
// contributes nothing.

/** One recipe entry's sub-recipes: the children its rows link, by recipe id, and each row's child document at the servings it asks for, by ingredient id. */
export type EntrySubRecipes = { subRecipes: ReadonlyMap<string, SubRecipe>; childRecipes: Readonly<Record<string, Recipe>> };

/**
 * What a week contributes to the shopping list, in day order: every recipe
 * entry's buyable ingredients through `recipesByEntry`, sub-recipes expanded
 * through `subRecipesByEntry`, each stamped with the entry's recipe and day.
 * Text entries add nothing. Pure.
 */
export function planWeekAdditions(
  days: readonly PlanDay[],
  recipesByEntry: ReadonlyMap<string, Recipe>,
  subRecipesByEntry: ReadonlyMap<string, EntrySubRecipes> = new Map()
): ShoppingAddition[] {
  const additions: ShoppingAddition[] = [];
  for (const day of days) {
    const partName = dayLabel(day.date);
    for (const entry of day.entries) {
      if (entry.recipe === null) continue;
      const recipe = recipesByEntry.get(entry.id);
      if (recipe === undefined) continue;
      const servings = recipe.recipeServings > 0 ? recipe.recipeServings : null;
      const source = { recipeId: recipe.id, recipeName: recipe.name, partName, servings, planDate: day.date };
      const children = subRecipesByEntry.get(entry.id);
      const expanded = new Set(children === undefined ? [] : Object.keys(children.childRecipes));
      const rows = additionsForWithSubRecipes(recipe, new Set(), expanded, children?.subRecipes ?? new Map(), children?.childRecipes ?? {});
      additions.push(...rows.map((row) => ({ ...row, source })));
    }
  }
  return additions;
}

/** How many of a week's days have something on them: "4 of 7 nights planned". Pure. */
export function nightsPlanned(days: readonly PlanDay[]): number {
  return days.filter((day) => day.entries.length > 0).length;
}
