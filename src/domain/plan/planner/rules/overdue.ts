import { z } from "zod";
import { FACET_LAYERS, FACET_VALUES } from "../../../recipes/recipe";
import { daysBetween } from "../history";
import type { ScoreRule } from "../rule";
import { lastEatenOn, type PlanRecipe } from "./recipe";

// How overdue a recipe is (decisions.md row 264): the days since it was last
// eaten over how often the household wants it, its rhythm. A recipe wanted
// every 2 weeks and last eaten 3 weeks ago is 1.5; above 1 it is missed,
// below 1 it is too soon. The days are counted to the week's Monday, not the
// night, so which night a recipe lands on does not change its score. Past 1
// it grows more slowly (1 + ln), so a dish two years gone comes back first
// without counting for twenty dinners, and the order is kept: no cap that
// would tie every long-missed recipe and leave the choice to the hash.
//
// The rhythm a recipe gets when nothing says otherwise is `auto`: the library
// over the dinners planned a week, so every recipe can come round. Sixteen
// recipes over seven dinners come round every two or three weeks, a hundred
// and fifty every twenty-one; a fixed four weeks would ask a large library for
// more dinners than a month has. A recipe never made is counted from the day
// it was added on a rhythm of its own, two weeks unless said, so a new recipe
// comes up soon whatever the size of the library. Pure.

/** A rhythm for a kind of recipe: every recipe with this value in this layer ("fish weekly"). */
export const rhythmSchema = z
  .object({ layer: z.enum(FACET_LAYERS), value: z.string(), weeks: z.number().int().min(1).max(52) })
  .refine(({ layer, value }) => (FACET_VALUES[layer] as readonly string[]).includes(value), { message: "a value that layer does not have", path: ["value"] });

export const overdueParamsSchema = z.object({
  /** The rhythm of a recipe nothing else gives one, in weeks; null: auto, the library over the dinners a week. */
  weeks: z.number().int().min(1).max(52).nullable().default(null),
  /** Favourites come round twice as often as their rhythm says. */
  favouritesTwice: z.boolean().default(true),
  /** Rhythms by kind; a recipe several match takes the shortest. */
  rhythms: z.array(rhythmSchema).default([]),
  /** A recipe never made is due this many weeks after it was added, and grows from there. */
  newWeeks: z.number().int().min(1).max(12).default(2),
});

export type OverdueParams = z.infer<typeof overdueParamsSchema>;

export const DEFAULT_OVERDUE: OverdueParams = { weeks: null, favouritesTwice: true, rhythms: [], newWeeks: 2 };

/** The auto rhythm: every recipe once round the library at `perWeek` dinners a week, and never under a week. Pure. */
export function autoWeeks(recipes: number, perWeek: number): number {
  return Math.max(1, recipes / Math.max(1, perWeek));
}

/** How often the household wants `recipe`, in weeks; `auto` stands in when the household has not said. */
export function rhythmOf(recipe: PlanRecipe, params: OverdueParams, auto: number): number {
  const matched = params.rhythms.filter((rhythm) => (recipe.facets[rhythm.layer] as readonly string[]).includes(rhythm.value)).map((rhythm) => rhythm.weeks);
  const own = matched.length > 0 ? Math.min(...matched) : (params.weeks ?? auto);
  return recipe.favourite && params.favouritesTwice ? Math.max(1, own / 2) : own;
}

/**
 * How overdue counts: as it is up to 1, more slowly past it, in quarter steps.
 * The steps make near-equal recipes equal (1.49 and 1.52 are both "half as
 * long again"), so the extras (in season, a favourite, a shared bunch of
 * coriander) decide between them rather than a hundredth of a week.
 * Pure.
 */
export function overduePoints(due: number): number {
  // On a scale of hundreds (row 267): 100 for a dish exactly due, in steps of 25.
  return Math.round(4 * (due <= 1 ? due : 1 + Math.log(due))) * 25;
}

function weeksText(weeks: number): string {
  const whole = Math.round(weeks);
  return whole <= 1 ? "every week" : `every ${whole} weeks`;
}

function agoText(days: number): string {
  if (days < 7) return days === 1 ? "yesterday" : `${days} days ago`;
  const weeks = Math.floor(days / 7);
  return weeks === 1 ? "a week ago" : `${weeks} weeks ago`;
}

/** How overdue as a score rule; `perWeek` is how many dinners the template plans a week, for the auto rhythm. */
export function overdueRule(params: OverdueParams, perWeek: number): ScoreRule<PlanRecipe> {
  return {
    id: "overdue",
    tier: "score",
    judge: (recipe, _slot, { snapshot }) => {
      const last = lastEatenOn(recipe, snapshot.history);
      if (last === null) {
        // Never made: counted from the day it was added, on its own rhythm, so a new recipe comes up soon and an old untried one is not left behind.
        const days = Math.max(0, daysBetween(recipe.added, snapshot.monday));
        return { points: overduePoints(days / (params.newWeeks * 7)), reason: days < 7 ? "Not made yet, just added" : `Not made yet, added ${agoText(days)}` };
      }
      const rhythm = rhythmOf(recipe, params, autoWeeks(snapshot.recipes.length, perWeek));
      const days = Math.max(0, daysBetween(last, snapshot.monday));
      return { points: overduePoints(days / (rhythm * 7)), reason: `Last had ${agoText(days)}, wanted ${weeksText(rhythm)}` };
    },
  };
}
