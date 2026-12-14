import { z } from "zod";
import { shiftDate, weekday } from "../history";
import type { ScoreRule } from "../rule";
import { pointsSchema } from "./penalty";
import type { PlanRecipe } from "./recipe";
import { type TemplateParams, WEEKDAY_NAMES } from "./template";

// Cook extra before a leftovers night (decisions.md row 269): the night before
// a night off the household calls leftovers, a recipe that serves enough for
// two meals earns its points, so there is something to eat the next night.
// A leftovers night is a night off in Your week whose line says "leftovers";
// a recipe that does not say how many it serves earns nothing. Pure.

export const leftoversParamsSchema = z.object({
  /** Serves at least this many: enough for the night and the leftovers. */
  servings: z.number().int().min(2).max(24).default(6),
  points: pointsSchema.default(100),
});
export type LeftoversParams = z.infer<typeof leftoversParamsSchema>;
export const DEFAULT_LEFTOVERS: LeftoversParams = { servings: 6, points: 100 };

/** Whether a day of the week is a leftovers night: a night off whose line says leftovers. */
export function isLeftoversNight(template: TemplateParams, date: string): boolean {
  const day = template.days[weekday(date) - 1]!;
  return !day.plan && /leftover/i.test(day.text);
}

/** Points on the night before a leftovers night for a recipe that serves at least `servings`; none without a week to read. */
export function leftoversRule(params: LeftoversParams, template: TemplateParams | null): ScoreRule<PlanRecipe> {
  return {
    id: "leftovers",
    tier: "score",
    judge: (recipe, slot) => {
      if (template === null || params.points === 0) return null;
      const next = shiftDate(slot.date, 1);
      if (!isLeftoversNight(template, next)) return null;
      const serves = recipe.servings ?? null;
      if (serves === null || serves < params.servings) return null;
      return { points: params.points, reason: `Serves ${serves}, for ${WEEKDAY_NAMES[weekday(next) - 1]}'s leftovers` };
    },
  };
}
