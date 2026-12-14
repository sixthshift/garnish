import { z } from "zod";
import { daysBetween } from "../history";
import type { MustRule } from "../rule";
import { penaltySchema } from "./penalty";
import { lastEatenOn, type PlanRecipe } from "./recipe";

// Not again so soon: a recipe eaten in the last few weeks before the Monday
// stays off the week, a favourite too unless the household lets favourites
// back sooner. How overdue already pushes a recent dish down; this makes "not
// two weeks running" a rule the week cannot break quietly. Pure.

export const recentParamsSchema = z.object({
  weeks: z.number().int().min(1).max(12).default(1),
  favourites: z.boolean().default(false),
  points: penaltySchema(-800),
});
export type RecentParams = z.infer<typeof recentParamsSchema>;
export const DEFAULT_RECENT: RecentParams = { weeks: 1, favourites: false, points: -800 };

export function recentRule(params: RecentParams): MustRule<PlanRecipe> {
  return {
    id: "recent",
    tier: "must",
    judge: (recipe, _slot, week) => {
      if (params.favourites && recipe.favourite) return null;
      const last = lastEatenOn(recipe, week.snapshot.history);
      if (last === null) return null;
      const days = daysBetween(last, week.snapshot.monday);
      // The weeks before the Monday, whole: last Monday's dinner is seven days back and is last week's.
      if (days > params.weeks * 7) return null;
      return { allowed: false, reason: days <= 1 ? "Had it just now" : `Had it ${days} days ago` };
    },
  };
}
