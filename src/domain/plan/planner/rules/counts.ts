import { z } from "zod";
import type { MustRule } from "../rule";
import { penaltySchema } from "./penalty";
import { around, isVegetarian, lastEatenOn, type PlanRecipe, sundayOf } from "./recipe";

// What the week holds as a whole: so many vegetarian nights, and no more than
// so many recipes never made, so a big import does not fill a month with
// untried dishes. Pure.

export const vegetarianParamsSchema = z.object({ nights: z.number().int().min(1).max(7).default(2), penalty: penaltySchema(500) });
export type VegetarianParams = z.infer<typeof vegetarianParamsSchema>;
export const DEFAULT_VEGETARIAN: VegetarianParams = { nights: 2, penalty: 500 };

export const newParamsSchema = z.object({ max: z.number().int().min(0).max(7).default(2), penalty: penaltySchema(500) });
export type NewParams = z.infer<typeof newParamsSchema>;
export const DEFAULT_NEW: NewParams = { max: 2, penalty: 500 };

/**
 * At least `nights` vegetarian dinners in the week. A night that is not
 * vegetarian breaks it only once the week can no longer reach the count: the
 * vegetarian nights already in it, with every night still to place, fall
 * short. That is true of a half-planned week as of a whole one, and only grows
 * as nights are placed, so the search judges it early and puts the vegetarian
 * nights in itself rather than finding the week short at its end. Said once,
 * for the week.
 */
export function vegetarianRule(params: VegetarianParams): MustRule<PlanRecipe> {
  return {
    id: "vegetarian",
    tier: "must",
    scope: "week",
    judge: (recipe, _slot, week) => {
      if (isVegetarian(recipe)) return { allowed: true, reason: "A vegetarian night" };
      const sunday = sundayOf(week.snapshot);
      const count = around(week).filter((other) => other.date >= week.snapshot.monday && other.date <= sunday && isVegetarian(other.recipe)).length;
      const short = params.nights - (count + week.open);
      if (short <= 0) return null;
      return {
        allowed: false,
        reason: `${short === 1 ? "One vegetarian night" : `${short} vegetarian nights`} short of the ${params.nights} your rules ask for`,
        times: short,
      };
    },
  };
}

/** At most `max` recipes never made in the week. */
export function newRule(params: NewParams): MustRule<PlanRecipe> {
  return {
    id: "new",
    tier: "must",
    scope: "week",
    judge: (recipe, _slot, week) => {
      const history = week.snapshot.history;
      if (lastEatenOn(recipe, history) !== null) return null;
      const sunday = sundayOf(week.snapshot);
      const untried = around(week).filter(
        (other) => other.date >= week.snapshot.monday && other.date <= sunday && lastEatenOn(other.recipe, history) === null
      ).length;
      if (untried < params.max) return null;
      const over = untried + 1 - params.max;
      return {
        allowed: false,
        reason:
          params.max === 0
            ? `${over === 1 ? "A recipe" : `${over} recipes`} not made yet, which your rules take none of`
            : `${over === 1 ? "One recipe" : `${over} recipes`} not made yet over the ${params.max} your rules take`,
        times: over,
      };
    },
  };
}
