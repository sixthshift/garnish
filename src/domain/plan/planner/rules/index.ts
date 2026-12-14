import { z } from "zod";
import type { Rule } from "../rule";
import { DEFAULT_NEW, DEFAULT_VEGETARIAN, newParamsSchema, newRule, vegetarianParamsSchema, vegetarianRule } from "./counts";
import { DEFAULT_LEFTOVERS, leftoversParamsSchema, leftoversRule } from "./leftovers";
import {
  DEFAULT_DISLIKED,
  DEFAULT_LIKED,
  DEFAULT_SEASON,
  DEFAULT_SHARED,
  dislikedParamsSchema,
  dislikedRule,
  likedParamsSchema,
  likedRule,
  seasonParamsSchema,
  seasonRule,
  sharedParamsSchema,
  sharedRule,
} from "./liked";
import { onceRule } from "./once";
import { DEFAULT_OVERDUE, overdueParamsSchema, overdueRule } from "./overdue";
import { DEFAULT_RECENT, recentParamsSchema, recentRule } from "./recent";
import type { PlanRecipe } from "./recipe";
import {
  DEFAULT_TEMPLATE,
  describeDay,
  layerWord,
  type TemplateParams,
  templateParamsSchema,
  templateRule,
  upgradeTemplateParams,
  WEEKDAY_NAMES,
} from "./template";
import { capParamsSchema, capRule, DEFAULT_CAP, DEFAULT_RUNNING, describeLimit, runningParamsSchema, runningRule, upgradeCapParams } from "./variety";

// The household's rules as they are kept (decisions.md row 264): one row a
// type, its settings, on or off, and a place in the order. Only the must
// rules' order matters, since only they can clash; the
// points add up whatever the order. The catalogue is fixed in code: the
// household sets a rule, it does not write one. Pure.

export const planRuleSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("template"), params: templateParamsSchema }),
  z.object({ type: z.literal("recent"), params: recentParamsSchema }),
  z.object({ type: z.literal("running"), params: runningParamsSchema }),
  z.object({ type: z.literal("cap"), params: capParamsSchema }),
  z.object({ type: z.literal("new"), params: newParamsSchema }),
  z.object({ type: z.literal("vegetarian"), params: vegetarianParamsSchema }),
  z.object({ type: z.literal("overdue"), params: overdueParamsSchema }),
  z.object({ type: z.literal("season"), params: seasonParamsSchema }),
  z.object({ type: z.literal("liked"), params: likedParamsSchema }),
  z.object({ type: z.literal("shared"), params: sharedParamsSchema }),
  z.object({ type: z.literal("disliked"), params: dislikedParamsSchema }),
  z.object({ type: z.literal("leftovers"), params: leftoversParamsSchema }),
]);

export type PlanRuleSettings = z.infer<typeof planRuleSchema>;
export type PlanRuleType = PlanRuleSettings["type"];

/** Every type, in the default order. */
export const PLAN_RULE_TYPES = [
  "template",
  "recent",
  "running",
  "cap",
  "new",
  "vegetarian",
  "overdue",
  "season",
  "liked",
  "shared",
  "disliked",
  "leftovers",
] as const satisfies readonly PlanRuleType[];

/**
 * The household's rules from what is stored: each type's row if it has one
 * and it still reads, else its default, in position order. A row whose
 * settings no longer read (a type's settings changed shape in a release) is
 * its default, so a stale row never fails a week. Pure.
 */
export function rulesWithDefaults(rows: readonly { type: string; params: unknown; enabled: boolean; position: number }[]): StoredPlanRule[] {
  const byType = new Map(rows.map((row) => [row.type, row]));
  return DEFAULT_PLAN_RULES.map((fallback) => {
    const stored = byType.get(fallback.type);
    if (!stored) return fallback;
    const row = upgrade(stored);
    const read = planRuleSchema.safeParse({ type: row.type, params: row.params });
    return read.success ? { ...read.data, enabled: row.enabled, position: row.position } : { ...fallback, enabled: stored.enabled, position: stored.position };
  }).sort((a, b) => a.position - b.position || PLAN_RULE_TYPES.indexOf(a.type) - PLAN_RULE_TYPES.indexOf(b.type));
}

/**
 * A row as an older release stored it, read as this one does: a broken rule's
 * positive `penalty` (before row 268) as its negative `points`, and the one
 * limit (before row 269) as a list of one, and a night off from before row
 * 270, which had no leftovers switch, as a leftovers night when its line says
 * so. A backup from before any of them restores its settings rather than
 * falling back to the defaults. Pure.
 */
function upgrade<T extends { type: string; params: unknown; enabled: boolean }>(row: T): T {
  let { params, enabled } = row;
  if (row.type === "cap") ({ params, enabled } = upgradeCapParams(params, enabled));
  else if (row.type === "template") params = upgradeTemplateParams(params);
  else if (typeof params === "object" && params !== null && "penalty" in params && !("points" in params)) {
    const { penalty, ...rest } = params as { penalty: unknown };
    params = typeof penalty === "number" ? { ...rest, points: -penalty } : rest;
  }
  return { ...row, params, enabled };
}

/** A rule as stored: its settings, its switch and its place. */
export type StoredPlanRule = PlanRuleSettings & { enabled: boolean; position: number };

/** Each rule's name, as Settings › Planner lists it and Plan the week's breakdown says it. */
export const RULE_NAMES: Record<PlanRuleType, string> = {
  template: "Your week",
  recent: "Not two weeks running",
  running: "Not two nights running",
  cap: "At most so often",
  new: "New recipes",
  vegetarian: "Vegetarian nights",
  overdue: "Bring back what is due",
  season: "In season",
  liked: "Favourites and high ratings",
  shared: "Shared fresh food",
  disliked: "Rated two or less",
  leftovers: "Cook extra before leftovers",
};

/** A rule's name from the id a reason carries: a stored type's, or "Once a week", which is always on and never stored. */
export function ruleName(id: string): string {
  // A limit's id is `cap:<i>`, one a limit in the list.
  const type = id.split(":")[0]!;
  return type in RULE_NAMES ? RULE_NAMES[type as PlanRuleType] : type === "once" ? "Once a week" : id;
}

/**
 * A rule's name as the household set it: a limit's own line ("Beef or lamb at
 * most once a week") rather than the rule's, for its id `cap:<i>`; any other
 * rule as `ruleName` says it. Pure.
 */
export function ruleNameIn(stored: readonly StoredPlanRule[], id: string): string {
  const [type, at] = id.split(":");
  if (type === "cap" && at !== undefined) {
    const cap = stored.find((rule) => rule.type === "cap");
    const limit = cap?.type === "cap" ? cap.params.limits[Number(at)] : undefined;
    if (limit) return describeLimit(limit, layerWord);
  }
  return ruleName(id);
}

/** What each type is: its tier, for ordering and Settings. */
export const RULE_TIERS: Record<PlanRuleType, Rule<PlanRecipe>["tier"]> = {
  template: "must",
  recent: "must",
  running: "must",
  cap: "must",
  new: "must",
  vegetarian: "must",
  overdue: "score",
  season: "score",
  liked: "score",
  shared: "score",
  disliked: "score",
  leftovers: "score",
};

/**
 * A fresh household's rules, in order: the seven sentences of the old planner
 * guide as rules. "Weeknights are quick" is the template's time
 * limit; "nothing we ate lately" is how overdue plus not two weeks running;
 * "vary the week" is the main ingredient never two nights running and a
 * cuisine at most twice; "lean on favourites, bring one back" is how overdue
 * with favourites twice as often; "in season" 25 points; "two vegetarian
 * nights" is here and off, as it was; "a big batch for tomorrow's lunch" has
 * no rule, since dinner is all the planner plans.
 */
export const DEFAULT_PLAN_RULES: readonly StoredPlanRule[] = [
  { type: "template", params: DEFAULT_TEMPLATE, enabled: true, position: 0 },
  { type: "recent", params: DEFAULT_RECENT, enabled: true, position: 1 },
  { type: "running", params: DEFAULT_RUNNING, enabled: true, position: 2 },
  { type: "cap", params: DEFAULT_CAP, enabled: true, position: 3 },
  { type: "new", params: DEFAULT_NEW, enabled: true, position: 4 },
  { type: "vegetarian", params: DEFAULT_VEGETARIAN, enabled: false, position: 5 },
  { type: "overdue", params: DEFAULT_OVERDUE, enabled: true, position: 6 },
  { type: "season", params: DEFAULT_SEASON, enabled: true, position: 7 },
  { type: "liked", params: DEFAULT_LIKED, enabled: true, position: 8 },
  { type: "shared", params: DEFAULT_SHARED, enabled: true, position: 9 },
  { type: "disliked", params: DEFAULT_DISLIKED, enabled: true, position: 10 },
  { type: "leftovers", params: DEFAULT_LEFTOVERS, enabled: true, position: 11 },
];

/** How many dinners a week the household plans: the template's planned days, or all seven. */
export function dinnersPerWeek(stored: readonly StoredPlanRule[]): number {
  const template = stored.find((rule) => rule.type === "template" && rule.enabled);
  return template?.type === "template" ? template.params.days.filter((day) => day.plan).length : 7;
}

/** What a rule reads besides its own settings: how many dinners a week, and the week's template when it is on. */
type Context = { perWeek: number; template: TemplateParams | null };

function build(settings: PlanRuleSettings, context: Context): Rule<PlanRecipe>[] {
  // Each limit is a rule of its own, switched on its own (row 269).
  if (settings.type === "cap") return settings.params.limits.flatMap((limit, i) => (limit.enabled ? [{ ...capRule(limit, i), penalty: -limit.points }] : []));
  const rule = buildRule(settings, context);
  // A household's rule costs its points when broken rather than being absolute (rows 267, 268): stored negative, the chooser's penalty is what it takes off.
  return [rule.tier === "must" && "points" in settings.params ? { ...rule, penalty: -settings.params.points } : rule];
}

function buildRule(settings: Exclude<PlanRuleSettings, { type: "cap" }>, { perWeek, template }: Context): Rule<PlanRecipe> {
  switch (settings.type) {
    case "template":
      return templateRule(settings.params);
    case "recent":
      return recentRule(settings.params);
    case "running":
      return runningRule(settings.params);
    case "new":
      return newRule(settings.params);
    case "vegetarian":
      return vegetarianRule(settings.params);
    case "overdue":
      return overdueRule(settings.params, perWeek);
    case "season":
      return seasonRule(settings.params);
    case "liked":
      return likedRule(settings.params);
    case "shared":
      return sharedRule(settings.params);
    case "disliked":
      return dislikedRule(settings.params);
    case "leftovers":
      return leftoversRule(settings.params, template);
  }
}

/** The rules the chooser runs: once a week first, then the switched-on rules in their order. Pure. */
export function rulesFrom(stored: readonly StoredPlanRule[]): Rule<PlanRecipe>[] {
  const on = stored.filter((rule) => rule.enabled).sort((a, b) => a.position - b.position);
  const template = stored.find((rule) => rule.type === "template" && rule.enabled);
  const context: Context = { perWeek: dinnersPerWeek(stored), template: template?.type === "template" ? template.params : null };
  return [onceRule, ...on.flatMap((rule) => build(rule, context))];
}

/** A rule as one sentence, for Settings and the planner's notes. Pure. */
/** Points as a sentence says them: "+0.25", or "nothing" for none. */
function pointsWords(points: number): string {
  return points === 0 ? "nothing" : `+${points}`;
}

export function describeRule(settings: PlanRuleSettings): string {
  switch (settings.type) {
    case "template": {
      const days = settings.params.days.map((day, i) => `${WEEKDAY_NAMES[i]!.slice(0, 3)} ${describeDay(day)}`);
      return `The week: ${days.join("; ")}.`;
    }
    case "overdue": {
      const { weeks, favouritesTwice } = settings.params;
      const every = weeks === null ? "as often as the library allows" : `every ${weeks} weeks`;
      return `Bring back what is due: a recipe ${every}${favouritesTwice ? ", a favourite twice as often" : ""}.`;
    }
    case "recent": {
      const { weeks, favourites } = settings.params;
      return `Nothing eaten in the last ${weeks === 1 ? "week" : `${weeks} weeks`}${favourites ? ", unless a favourite" : ""}.`;
    }
    case "running":
      return `No ${settings.params.layers.map(layerWord).join(" or ")} two nights running.`;
    case "cap":
      return settings.params.limits.length === 0 ? "No limits." : `${settings.params.limits.map((limit) => describeLimit(limit, layerWord)).join("; ")}.`;
    case "new":
      return settings.params.max === 0 ? "No recipe not made yet." : `At most ${settings.params.max} not made yet a week.`;
    case "vegetarian":
      return `At least ${settings.params.nights} vegetarian ${settings.params.nights === 1 ? "night" : "nights"} a week.`;
    case "season":
      return `In season: ${pointsWords(settings.params.points)}.`;
    case "liked":
      return `A favourite: ${pointsWords(settings.params.favourite)}; rated four or more: ${pointsWords(settings.params.rated)}.`;
    case "shared":
      return `Uses fresh food another night needs: ${pointsWords(settings.params.points)}.`;
    case "disliked":
      return `Rated two or less: ${settings.params.points === 0 ? "nothing" : settings.params.points}.`;
    case "leftovers":
      return `The night before a leftovers night, a recipe that serves ${settings.params.servings} or more: ${pointsWords(settings.params.points)}.`;
  }
}
