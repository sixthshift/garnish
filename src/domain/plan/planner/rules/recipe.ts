import type { Facets } from "../../../recipes/recipe";
import { lastEaten } from "../history";
import type { Eaten, Snapshot, Standing, WeekView } from "../rule";

// The recipe as the household's rules read it, and the facts several rules
// share. A property nobody has set is neutral wherever a rule can let it be:
// no main ingredient clashes with nothing, no time is under any limit. Pure.

/** What the rules read of a recipe. Built from a RecipeSummary on the server, and the definitions its lines name. */
export type PlanRecipe = {
  id: string;
  name: string;
  facets: Facets;
  /** Prep and cook together, minutes; null when neither is recorded. */
  totalTime: number | null;
  favourite: boolean;
  rating: number | null;
  /** The cook log's latest day, `YYYY-MM-DD`, for a cook older than the history reaches; null when never logged. */
  lastMade: string | null;
  /** The names of the fresh definitions its ingredient lines name (`FRESH_AISLES` on the server). */
  definitions: readonly string[];
  /** The day it was added, `YYYY-MM-DD`: a recipe never made is counted from here. */
  added: string;
  /** How many it serves, as written; absent or null when the recipe does not say. */
  servings?: number | null;
};

/** Each recipe's latest day eaten, from the history and the cook log's last date, read once a snapshot. */
const lastSeen = new WeakMap<readonly Eaten[], Map<string, string>>();

/** The day `recipe` was last eaten, or null when it never was. */
export function lastEatenOn(recipe: PlanRecipe, history: readonly Eaten[]): string | null {
  let last = lastSeen.get(history);
  if (!last) {
    last = lastEaten(history);
    lastSeen.set(history, last);
  }
  const eaten = last.get(recipe.id) ?? null;
  if (recipe.lastMade === null) return eaten;
  if (eaten === null) return recipe.lastMade;
  return eaten > recipe.lastMade ? eaten : recipe.lastMade;
}

/** Every dinner around a night as the rules see it: the standing entries' recipes and the other nights chosen, each with its day. */
export function around(week: WeekView<PlanRecipe>): { date: string; recipe: PlanRecipe }[] {
  let all = aroundSeen.get(week);
  if (!all) {
    all = [...standingDinners(week), ...week.others.map((night) => ({ date: night.slot.date, recipe: night.recipe }))];
    aroundSeen.set(week, all);
  }
  return all;
}

/** `around` read once a view: the search judges every recipe for a night against the same view. */
const aroundSeen = new WeakMap<object, { date: string; recipe: PlanRecipe }[]>();

const standingSeen = new WeakMap<object, { date: string; recipe: PlanRecipe }[]>();

/** The standing entries' recipes, each with its day, read once a snapshot. */
export function standingDinners(week: WeekView<PlanRecipe>): { date: string; recipe: PlanRecipe }[] {
  let standing = standingSeen.get(week.snapshot);
  if (!standing) {
    standing = week.snapshot.standing.flatMap((entry: Standing) => {
      const recipe = entry.recipeId === null ? undefined : week.recipe(entry.recipeId);
      return recipe ? [{ date: entry.date, recipe }] : [];
    });
    standingSeen.set(week.snapshot, standing);
  }
  return standing;
}

/** The Sunday ending the snapshot's week. */
export function sundayOf(snapshot: Snapshot<PlanRecipe>): string {
  const sunday = new Date(`${snapshot.monday}T00:00:00Z`);
  sunday.setUTCDate(sunday.getUTCDate() + 6);
  return sunday.toISOString().slice(0, 10);
}

/** Whether `recipe` is vegetarian as written: said vegetarian or vegan. */
export function isVegetarian(recipe: PlanRecipe): boolean {
  return recipe.facets.diet.includes("vegetarian") || recipe.facets.diet.includes("vegan");
}
