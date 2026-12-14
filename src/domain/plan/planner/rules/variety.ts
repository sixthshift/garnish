import { z } from "zod";
import { FACET_LAYERS, FACET_VALUES, type FacetLayer } from "../../../recipes/recipe";
import { daysBetween } from "../history";
import type { MustRule } from "../rule";
import { penaltySchema } from "./penalty";
import { around, type PlanRecipe, sundayOf } from "./recipe";

// A varied week, read off what the household said each recipe is: no
// layer's value two nights running (beef after beef), and no value more than
// a few times in the week (a third Italian). A recipe that has not said a
// layer clashes with nothing. The nights around a week count too: Sunday's
// beef is beside next Monday. Pure.

export const runningParamsSchema = z.object({ layers: z.array(z.enum(FACET_LAYERS)).min(1).default(["mainIngredient"]), points: penaltySchema(-500) });
export type RunningParams = z.infer<typeof runningParamsSchema>;
export const DEFAULT_RUNNING: RunningParams = { layers: ["mainIngredient"], points: -500 };

/**
 * One limit (decisions.md row 269): of a layer, either each value on its own
 * ("no cuisine more than twice": `values` empty) or the values named together
 * ("beef or lamb at most twice"), at most `max` nights a week; with values
 * named, `max` may be 0 ("no barbecue"). Each has its own points when broken
 * and its own switch.
 */
export const limitSchema = z
  .object({
    layer: z.enum(FACET_LAYERS),
    values: z.array(z.string()).default([]),
    max: z.number().int().min(0).max(7),
    points: penaltySchema(-500),
    enabled: z.boolean().default(true),
  })
  .refine(({ layer, values }) => values.every((value) => (FACET_VALUES[layer] as readonly string[]).includes(value)), {
    message: "a value that layer does not have",
    path: ["values"],
  })
  .refine(({ values, max }) => values.length > 0 || max > 0, { message: "at most none needs values named", path: ["max"] });
export type Limit = z.infer<typeof limitSchema>;

/** The household's limits, as many as it sets. */
export const capParamsSchema = z.object({ limits: z.array(limitSchema).max(20) });
export type CapParams = z.infer<typeof capParamsSchema>;
export const DEFAULT_LIMIT: Limit = { layer: "cuisine", values: [], max: 2, points: -500, enabled: true };
export const DEFAULT_CAP: CapParams = { limits: [DEFAULT_LIMIT] };

/**
 * A limit as stored before there could be several (rows 265 to 268): one
 * layer, its most, its points (or, before row 268, a positive penalty), and
 * the row's switch as its own. Read as a list of one; anything else is left
 * for the schema to judge. Pure.
 */
export function upgradeCapParams(params: unknown, enabled: boolean): { params: unknown; enabled: boolean } {
  if (typeof params !== "object" || params === null || "limits" in params || !("layer" in params)) return { params, enabled };
  const old = params as { layer: unknown; max?: unknown; points?: unknown; penalty?: unknown };
  const points = typeof old.points === "number" ? old.points : typeof old.penalty === "number" ? -old.penalty : DEFAULT_LIMIT.points;
  return { params: { limits: [{ layer: old.layer, values: [], max: old.max ?? DEFAULT_LIMIT.max, points, enabled }] }, enabled: true };
}

/** "Once", "twice", "3 times". */
export function timesWord(n: number): string {
  return n === 1 ? "once" : n === 2 ? "twice" : `${n} times`;
}

/** What a limit limits, as a sentence starts it: "Beef or lamb", or "Each cuisine". */
export function limitSubject(limit: Pick<Limit, "layer" | "values">, layerWord: (layer: FacetLayer) => string): string {
  if (limit.values.length === 0) return `Each ${layerWord(limit.layer)}`;
  const words = limit.values.map((value) => value.replaceAll("-", " ")).join(" or ");
  return `${words[0]!.toUpperCase()}${words.slice(1)}`;
}

/** A limit as one line: "Each cuisine at most twice a week", "Beef or lamb at most twice a week", "No bbq". */
export function describeLimit(limit: Limit, layerWord: (layer: FacetLayer) => string): string {
  const subject = limitSubject(limit, layerWord);
  if (limit.max === 0) return `No ${subject[0]!.toLowerCase()}${subject.slice(1)}`;
  return `${subject} at most ${timesWord(limit.max)} a week`;
}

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

/** A limit as a rule, `cap:<i>` for its place in the list: no value of its layer (or none of its values together) more than `max` nights in the week. */
export function capRule(limit: Limit, index: number): MustRule<PlanRecipe> {
  return {
    id: `cap:${index}`,
    tier: "must",
    judge: (recipe, _slot, week) => {
      const sunday = sundayOf(week.snapshot);
      const inWeek = around(week).filter((other) => other.date >= week.snapshot.monday && other.date <= sunday);
      const mine = values(recipe, limit.layer);
      if (limit.values.length > 0) {
        if (!mine.some((value) => limit.values.includes(value))) return null;
        const count = inWeek.filter((other) => values(other.recipe, limit.layer).some((value) => limit.values.includes(value))).length;
        if (count < limit.max) return null;
        const word = mine.find((value) => limit.values.includes(value))!.replaceAll("-", " ");
        return { allowed: false, reason: `${word[0]!.toUpperCase()}${word.slice(1)}: ${timesWord(count + 1)} this week` };
      }
      for (const value of mine) {
        const count = inWeek.filter((other) => values(other.recipe, limit.layer).includes(value)).length;
        if (count >= limit.max) {
          const word = value.replaceAll("-", " ");
          return { allowed: false, reason: `${word[0]!.toUpperCase()}${word.slice(1)} ${count + 1} times this week` };
        }
      }
      return null;
    },
  };
}
