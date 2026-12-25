// Server only: what the planner reads, gathered from the database.
// Repositories are passed in, so the simulator runs it over any database it opens.

import type { PlanRepository } from "../../db/models/plan/repo";
import type { RecipeRepository } from "../../db/models/recipe/repo";
import type { TimelineRepository } from "../../db/models/timeline/repo";
import { slotPool } from "../../domain/plan/plan";
import { HISTORY_DAYS, type PlanInput, type PlanRecipe, type StoredPlanRule, shiftDate } from "../../domain/plan/planner";
import type { RecipeSummary } from "../../domain/recipes/recipe";

/**
 * The aisles whose definition goes off: what the shared-definition points count, so the
 * other half of a bunch of coriander gets used and salt, shared by everything,
 * counts for nothing. The seeded aisles' names (`src/db/seed/definitions.ts`).
 */
export const FRESH_AISLES = ["Fruit & veg", "Dairy & eggs", "Deli", "Bakery"] as const;

export type PlanRepos = {
  plan: Pick<PlanRepository, "between">;
  recipes: Pick<RecipeRepository, "query" | "definitionsByRecipe" | "addedOn" | "servingsByRecipe">;
  timeline: Pick<TimelineRepository, "cooksSince">;
};

/**
 * The recipes that can be a dinner on their own (a
 * main, a soup, a salad, or one whose course nobody has said), as the rules
 * read them. Pure.
 */
export function planRecipes(
  summaries: readonly RecipeSummary[],
  definitions: ReadonlyMap<string, readonly string[]>,
  added: ReadonlyMap<string, string>,
  today: string,
  servings: ReadonlyMap<string, number> = new Map()
): PlanRecipe[] {
  return slotPool(summaries, "dinner").map((summary) => ({
    id: summary.id,
    name: summary.name,
    facets: summary.facets,
    totalTime: summary.totalTime,
    favourite: summary.favourite,
    rating: summary.rating,
    lastMade: summary.lastMade?.slice(0, 10) ?? null,
    definitions: definitions.get(summary.id) ?? [],
    added: added.get(summary.id) ?? today,
    servings: servings.get(summary.id) ?? null,
  }));
}

/** Everything a week's plan reads: the recipes, the plan from a year back to the week's Sunday, the cook log, and the rules. */
export function planInputFrom(repos: PlanRepos, monday: string, today: string, rules: readonly StoredPlanRule[]): PlanInput {
  const since = shiftDate(today, -HISTORY_DAYS);
  return {
    monday,
    today,
    recipes: planRecipes(
      repos.recipes.query(),
      repos.recipes.definitionsByRecipe(FRESH_AISLES),
      repos.recipes.addedOn(),
      today,
      repos.recipes.servingsByRecipe()
    ),
    entries: repos.plan.between(since, shiftDate(monday, 6)),
    cooks: repos.timeline.cooksSince(since),
    rules,
  };
}
