import { z } from "zod";
import { FACET_LAYERS, FACET_VALUES, type FacetLayer } from "../../../recipes/recipe";
import { weekday } from "../history";
import type { MustRule } from "../rule";
import { penaltySchema } from "./penalty";
import type { PlanRecipe } from "./recipe";

// The week's template (decisions.md row 264): what kind of dinner each day of
// the week is. A day is planned or a night off (with a line to write, such as
// "Leftovers"); a planned day asks for a weeknight or a weekend recipe and,
// if the household says so, a facet ("Friday is fish") and a time limit.
// What a recipe has not said about its week passes, so a household that has
// marked nothing still gets a week; a facet a day asks for must be said, or
// any unmarked recipe would be Friday's fish. Pure.

export const WEEKDAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

/** A facet a day asks for: one of these values of one layer. */
export const dayFacetSchema = z
  .object({ layer: z.enum(FACET_LAYERS), values: z.array(z.string()).min(1) })
  .refine(({ layer, values }) => values.every((value) => (FACET_VALUES[layer] as readonly string[]).includes(value)), {
    message: "a value that layer does not have",
    path: ["values"],
  });

export const dayTemplateSchema = z.object({
  plan: z.boolean().default(true),
  /** What a night off writes on the plan; empty writes nothing. */
  text: z.string().trim().max(60).default(""),
  /** A night off eaten from the night before's leftovers (decisions.md row 270): the night before favours a recipe that makes enough. */
  leftovers: z.boolean().default(false),
  week: z.enum(["weeknight", "weekend", "any"]).default("any"),
  facets: z.array(dayFacetSchema).default([]),
  maxMinutes: z.number().int().positive().nullable().default(null),
});

export type DayTemplate = z.infer<typeof dayTemplateSchema>;

export const templateParamsSchema = z.object({ days: z.array(dayTemplateSchema).length(7), points: penaltySchema(-2000) });
export type TemplateParams = z.infer<typeof templateParamsSchema>;

/** Monday to Thursday quick weeknights, Friday a weeknight, the weekend for weekend recipes: the seven defaults' "Weeknights are quick". */
export const DEFAULT_TEMPLATE: TemplateParams = {
  points: -2000,
  days: WEEKDAY_NAMES.map((_, i): DayTemplate => {
    if (i >= 5) return { plan: true, text: "", leftovers: false, week: "weekend", facets: [], maxMinutes: null };
    return { plan: true, text: "", leftovers: false, week: "weeknight", facets: [], maxMinutes: i < 4 ? 45 : null };
  }),
};

/** Days stored before the leftovers switch (row 270): a night off whose line says leftovers is one. Anything else is left for the schema. Pure. */
export function upgradeTemplateParams(params: unknown): unknown {
  if (typeof params !== "object" || params === null || !Array.isArray((params as { days?: unknown }).days)) return params;
  const days = (params as { days: unknown[] }).days.map((day) => {
    if (typeof day !== "object" || day === null || "leftovers" in day) return day;
    const { plan, text } = day as { plan?: unknown; text?: unknown };
    return { ...day, leftovers: plan === false && typeof text === "string" && /leftover/i.test(text) };
  });
  return { ...params, days };
}

/** A date's day in the template. */
export function dayOf(template: TemplateParams, date: string): DayTemplate {
  return template.days[weekday(date) - 1]!;
}

const LAYER_WORDS: Record<FacetLayer, string> = {
  course: "course",
  meal: "meal",
  week: "week",
  cuisine: "cuisine",
  diet: "diet",
  mainIngredient: "main ingredient",
  method: "method",
  season: "season",
};

/** A facet's values as a day's reason says them: "fish or seafood". */
function valuesText(values: readonly string[]): string {
  const words = values.map((value) => value.replaceAll("-", " "));
  return words.length <= 1 ? (words[0] ?? "") : `${words.slice(0, -1).join(", ")} or ${words.at(-1)}`;
}

/** A day as Settings and a reason say it: "weeknight, fish or seafood, under 45 minutes". */
export function describeDay(day: DayTemplate): string {
  if (!day.plan) return day.text ? `night off: ${day.text}` : "night off";
  const parts: string[] = [];
  if (day.week !== "any") parts.push(day.week);
  for (const facet of day.facets) parts.push(valuesText(facet.values));
  if (day.maxMinutes !== null) parts.push(`under ${day.maxMinutes} minutes`);
  return parts.length === 0 ? "any dinner" : parts.join(", ");
}

/** The template as a must rule: a recipe goes on a day only as the day asks. */
export function templateRule(params: TemplateParams): MustRule<PlanRecipe> {
  return {
    id: "template",
    tier: "must",
    judge: (recipe, slot) => {
      const i = weekday(slot.date) - 1;
      const day = params.days[i]!;
      const name = WEEKDAY_NAMES[i]!;
      if (day.week !== "any" && recipe.facets.week.length > 0 && !recipe.facets.week.includes(day.week)) {
        return { allowed: false, reason: `Marked ${recipe.facets.week.join(" and ")}, and ${name} is a ${day.week}` };
      }
      for (const facet of day.facets) {
        const said = recipe.facets[facet.layer] as readonly string[];
        if (!facet.values.some((value) => said.includes(value))) {
          return { allowed: false, reason: `${name} asks for ${valuesText(facet.values)}` };
        }
      }
      if (day.maxMinutes !== null && recipe.totalTime !== null && recipe.totalTime > day.maxMinutes) {
        return { allowed: false, reason: `Takes ${recipe.totalTime} minutes; ${name} asks for under ${day.maxMinutes}` };
      }
      if (day.facets.length > 0) return { allowed: true, reason: `${name} is ${day.facets.map((f) => valuesText(f.values)).join(", ")}` };
      return null;
    },
  };
}

/** The layer's word, for Settings. */
export function layerWord(layer: FacetLayer): string {
  return LAYER_WORDS[layer];
}
