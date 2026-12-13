import type { MustRule } from "../rule";
import { type PlanRecipe, standingDinners, sundayOf } from "./recipe";

/**
 * A recipe once a week: not on a night when the week already has it, chosen
 * or standing. Always on and first, since a week of one dish is no plan;
 * leftovers are a night off in the template, not a repeat. Pure.
 */
export const onceRule: MustRule<PlanRecipe> = {
  id: "once",
  tier: "must",
  judge: (recipe, _slot, week) => {
    const sunday = sundayOf(week.snapshot);
    const twice =
      week.others.some((other) => other.recipe.id === recipe.id) ||
      standingDinners(week).some((other) => other.recipe.id === recipe.id && other.date >= week.snapshot.monday && other.date <= sunday);
    return twice ? { allowed: false, reason: "Already on this week" } : null;
  },
};
