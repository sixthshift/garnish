import { z } from "zod";
import type { Rule } from "../rule";
import { onceRule } from "./once";
import { DEFAULT_OVERDUE, overdueParamsSchema, overdueRule } from "./overdue";
import type { PlanRecipe } from "./recipe";
import { DEFAULT_TEMPLATE, describeDay, templateParamsSchema, templateRule, WEEKDAY_NAMES } from "./template";

// The household's rules as they are kept (decisions.md row 264): one row a
// type, its settings, on or off, and a place in the order. Only the must
// rules' order matters, since only they can clash; score and tie-break
// points add up whatever the order. The catalogue is fixed in code: the
// household sets a rule, it does not write one. Pure.

export const planRuleSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("template"), params: templateParamsSchema }),
  z.object({ type: z.literal("overdue"), params: overdueParamsSchema }),
]);

export type PlanRuleSettings = z.infer<typeof planRuleSchema>;
export type PlanRuleType = PlanRuleSettings["type"];

/** A rule as stored: its settings, its switch and its place. */
export type StoredPlanRule = PlanRuleSettings & { enabled: boolean; position: number };

/** What each type is: its tier, for ordering and Settings. */
export const RULE_TIERS: Record<PlanRuleType, Rule<PlanRecipe>["tier"]> = {
  template: "must",
  overdue: "score",
};

/** A fresh household's rules, in order. */
export const DEFAULT_PLAN_RULES: readonly StoredPlanRule[] = [
  { type: "template", params: DEFAULT_TEMPLATE, enabled: true, position: 0 },
  { type: "overdue", params: DEFAULT_OVERDUE, enabled: true, position: 1 },
];

function build(settings: PlanRuleSettings): Rule<PlanRecipe> {
  switch (settings.type) {
    case "template":
      return templateRule(settings.params);
    case "overdue":
      return overdueRule(settings.params);
  }
}

/** The rules the chooser runs: once a week first, then the switched-on rules in their order. Pure. */
export function rulesFrom(stored: readonly StoredPlanRule[]): Rule<PlanRecipe>[] {
  const on = stored.filter((rule) => rule.enabled).sort((a, b) => a.position - b.position);
  return [onceRule, ...on.map(build)];
}

/** A rule as one sentence, for Settings and the planner's notes. Pure. */
export function describeRule(settings: PlanRuleSettings): string {
  switch (settings.type) {
    case "template": {
      const days = settings.params.days.map((day, i) => `${WEEKDAY_NAMES[i]!.slice(0, 3)} ${describeDay(day)}`);
      return `The week: ${days.join("; ")}.`;
    }
    case "overdue": {
      const { weeks, favouriteWeeks } = settings.params;
      const favourites = favouriteWeeks === null ? "" : `, a favourite every ${favouriteWeeks}`;
      return `Bring back what is due: a recipe every ${weeks} weeks${favourites}.`;
    }
  }
}
