import { z } from "zod";
import { FACET_LAYERS, FACET_VALUES } from "../../../recipes/recipe";
import { daysBetween } from "../history";
import type { ScoreRule } from "../rule";
import { lastEatenOn, type PlanRecipe } from "./recipe";

// How overdue a recipe is (decisions.md row 264): the days since it was last
// eaten over how often the household wants it, its rhythm. A recipe wanted
// every 2 weeks and last eaten 3 weeks ago is 1.5; above 1 it is missed,
// below 1 it is too soon. The days are counted to the week's Monday, not the
// night, so which night a recipe lands on does not change its score. Capped,
// so a dish two years gone does not win every week until it is cooked.
// Pure.

/** A rhythm for a kind of recipe: every recipe with this value in this layer ("fish weekly"). */
export const rhythmSchema = z
  .object({ layer: z.enum(FACET_LAYERS), value: z.string(), weeks: z.number().int().min(1).max(52) })
  .refine(({ layer, value }) => (FACET_VALUES[layer] as readonly string[]).includes(value), { message: "a value that layer does not have", path: ["value"] });

export const overdueParamsSchema = z.object({
  /** The rhythm of a recipe nothing else gives one. */
  weeks: z.number().int().min(1).max(52).default(4),
  /** A favourite's rhythm, when shorter than its own; null: favourites keep their own. */
  favouriteWeeks: z.number().int().min(1).max(52).nullable().default(2),
  /** Rhythms by kind; a recipe several match takes the shortest. */
  rhythms: z.array(rhythmSchema).default([]),
  /** The most overdue a recipe can count. */
  cap: z.number().min(1).max(10).default(2),
  /** How overdue a recipe never eaten counts. */
  neverEaten: z.number().min(0).max(10).default(1),
});

export type OverdueParams = z.infer<typeof overdueParamsSchema>;

export const DEFAULT_OVERDUE: OverdueParams = { weeks: 4, favouriteWeeks: 2, rhythms: [], cap: 2, neverEaten: 1 };

/** How often the household wants `recipe`, in weeks. */
export function rhythmOf(recipe: PlanRecipe, params: OverdueParams): number {
  const matched = params.rhythms.filter((rhythm) => (recipe.facets[rhythm.layer] as readonly string[]).includes(rhythm.value)).map((rhythm) => rhythm.weeks);
  const own = matched.length > 0 ? Math.min(...matched) : params.weeks;
  return recipe.favourite && params.favouriteWeeks !== null ? Math.min(own, params.favouriteWeeks) : own;
}

function weeksText(weeks: number): string {
  return weeks === 1 ? "every week" : `every ${weeks} weeks`;
}

function agoText(days: number): string {
  if (days < 7) return days === 1 ? "yesterday" : `${days} days ago`;
  const weeks = Math.floor(days / 7);
  return weeks === 1 ? "a week ago" : `${weeks} weeks ago`;
}

/** How overdue as a score rule. */
export function overdueRule(params: OverdueParams): ScoreRule<PlanRecipe> {
  return {
    id: "overdue",
    tier: "score",
    judge: (recipe, _slot, snapshot) => {
      const last = lastEatenOn(recipe, snapshot.history);
      if (last === null) return { points: params.neverEaten, reason: "Not made yet" };
      const rhythm = rhythmOf(recipe, params);
      const days = Math.max(0, daysBetween(last, snapshot.monday));
      const due = Math.min(params.cap, days / (rhythm * 7));
      return { points: due, reason: `Last had ${agoText(days)}, wanted ${weeksText(rhythm)}` };
    },
  };
}
