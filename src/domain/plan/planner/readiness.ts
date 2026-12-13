import { dinnersPerWeek, type StoredPlanRule } from "./rules";
import { autoWeeks } from "./rules/overdue";
import type { PlanRecipe } from "./rules/recipe";

// What the planner can see of the library (decisions.md row 264): the gaps
// that make the rules less smart, counted, so the household fills in what
// makes a difference rather than tagging everything. Pure.

export type Readiness = {
  /** The recipes that can be a dinner on their own. */
  dinners: number;
  weeknight: number;
  weekend: number;
  /** Said neither weeknight nor weekend: they go on any night. */
  unmarked: number;
  /** No main ingredient said: the main ingredient rules cannot see them. */
  noMainIngredient: number;
  /** No time recorded: any time limit lets them through. */
  noTime: number;
  neverMade: number;
  /** How often a recipe comes round on the auto rhythm, in weeks. */
  autoWeeks: number;
};

export function readiness(recipes: readonly Pick<PlanRecipe, "facets" | "totalTime" | "lastMade">[], rules: readonly StoredPlanRule[]): Readiness {
  const has = (recipe: (typeof recipes)[number], part: "weeknight" | "weekend") => recipe.facets.week.includes(part);
  return {
    dinners: recipes.length,
    weeknight: recipes.filter((r) => has(r, "weeknight")).length,
    weekend: recipes.filter((r) => has(r, "weekend")).length,
    unmarked: recipes.filter((r) => r.facets.week.length === 0).length,
    noMainIngredient: recipes.filter((r) => r.facets.mainIngredient.length === 0).length,
    noTime: recipes.filter((r) => r.totalTime === null).length,
    neverMade: recipes.filter((r) => r.lastMade === null).length,
    autoWeeks: autoWeeks(recipes.length, dinnersPerWeek(rules)),
  };
}
