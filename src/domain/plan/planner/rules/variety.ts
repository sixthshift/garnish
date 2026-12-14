import { z } from "zod";
import { FACET_LAYERS, type FacetLayer } from "../../../recipes/recipe";
import { daysBetween } from "../history";
import type { MustRule } from "../rule";
import { penaltySchema } from "./penalty";
import { around, type PlanRecipe, sundayOf } from "./recipe";

// A varied week, read off what the household said each recipe is: no
// layer's value two nights running (beef after beef), and no value more than
// a few times in the week (a third Italian). A recipe that has not said a
// layer clashes with nothing. The nights around a week count too: Sunday's
// beef is beside next Monday. Pure.

export const runningParamsSchema = z.object({ layers: z.array(z.enum(FACET_LAYERS)).min(1).default(["mainIngredient"]), penalty: penaltySchema(500) });
export type RunningParams = z.infer<typeof runningParamsSchema>;
export const DEFAULT_RUNNING: RunningParams = { layers: ["mainIngredient"], penalty: 500 };

export const capParamsSchema = z.object({
  layer: z.enum(FACET_LAYERS).default("cuisine"),
  max: z.number().int().min(1).max(7).default(2),
  penalty: penaltySchema(500),
});
export type CapParams = z.infer<typeof capParamsSchema>;
export const DEFAULT_CAP: CapParams = { layer: "cuisine", max: 2, penalty: 500 };

function values(recipe: PlanRecipe, layer: FacetLayer): readonly string[] {
  return recipe.facets[layer];
}

/** No value of these layers on two nights running. */
export function runningRule(params: RunningParams): MustRule<PlanRecipe> {
  return {
    id: "running",
    tier: "must",
    judge: (recipe, slot, week) => {
      for (const other of around(week)) {
        if (Math.abs(daysBetween(other.date, slot.date)) !== 1) continue;
        for (const layer of params.layers) {
          const shared = values(recipe, layer).find((value) => values(other.recipe, layer).includes(value));
          if (shared) return { allowed: false, reason: `${shared.replaceAll("-", " ")} two nights running` };
        }
      }
      return null;
    },
  };
}

/** No value of a layer more than `max` times in the week. */
export function capRule(params: CapParams): MustRule<PlanRecipe> {
  return {
    id: "cap",
    tier: "must",
    judge: (recipe, _slot, week) => {
      const sunday = sundayOf(week.snapshot);
      const inWeek = around(week).filter((other) => other.date >= week.snapshot.monday && other.date <= sunday);
      for (const value of values(recipe, params.layer)) {
        const count = inWeek.filter((other) => values(other.recipe, params.layer).includes(value)).length;
        if (count >= params.max) {
          const word = value.replaceAll("-", " ");
          return { allowed: false, reason: `${word[0]!.toUpperCase()}${word.slice(1)} ${count + 1} times this week` };
        }
      }
      return null;
    },
  };
}
