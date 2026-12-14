import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import plan from "../../db/models/plan/repo";
import planner from "../../db/models/planner/repo";
import recipes from "../../db/models/recipe/repo";
import timeline from "../../db/models/timeline/repo";
import { isoDate, planEntryInputSchema, weekMonday } from "../../domain/plan/plan";
import {
  autoPlanSchema,
  type ChosenWeek,
  judgePlannedWeek,
  mealName,
  type NightChoice,
  type NightOff,
  nightChoices,
  PLAN_RULE_TYPES,
  type PlanRecipe,
  planRuleSchema,
  planWeek,
  ruleNameIn,
  type StoredPlanRule,
  snapshotFor,
  swapPlannedNight,
} from "../../domain/plan/planner";
import { Id } from "../../domain/recipes/reference";
import { required } from "../../server/core/errors";
import { notFoundMiddleware } from "../../server/core/fn";
import { autoPlanner } from "../../server/plan/autoPlanner";
import { withRotatedChoices } from "../../server/plan/choices";
import { planInputFrom } from "../../server/plan/planInput";
import { withDefaultServings } from "../../server/plan/servings";

// --- The rules (decisions.md rows 264 and 265) -----------------------------

/** Every rule, its own or its default, in order. */
export const listPlanRules = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .handler(async () => planner.planRules.list());

/** One rule's settings, its switch, or both; the settings are checked by the type's own schema. */
export const UpdatePlanRuleInput = z.union([
  z.intersection(planRuleSchema, z.object({ enabled: z.boolean().optional() })),
  z.object({ type: z.enum(PLAN_RULE_TYPES), enabled: z.boolean() }),
]);

/**
 * The update, checked strictly: settings come whole, every one the type has and
 * none it does not, since a setting dropped, or one left out and filled in
 * from the defaults, would quietly put part of the rule back. (Reading a stored row stays lenient: a row from
 * an older release falls back to its default rather than failing the week.)
 */
export function parseUpdatePlanRule(raw: z.input<typeof UpdatePlanRuleInput>): z.infer<typeof UpdatePlanRuleInput> {
  const data = UpdatePlanRuleInput.parse(raw);
  if ("params" in data) {
    const given = Object.keys("params" in raw && raw.params ? raw.params : {});
    const known = Object.keys(data.params);
    const unknown = given.filter((key) => !known.includes(key));
    if (unknown.length > 0) throw new Error(`${data.type} has no setting ${unknown.join(", ")}`);
    const missing = known.filter((key) => !given.includes(key));
    if (missing.length > 0) throw new Error(`${data.type} needs every setting; missing ${missing.join(", ")}`);
  }
  return data;
}

export const updatePlanRule = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(parseUpdatePlanRule)
  .handler(async ({ data }) => planner.planRules.update(data.type, { params: "params" in data ? data.params : undefined, enabled: data.enabled }));

/** The rules' order, as the full list of types. */
export const reorderPlanRules = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(
    z.object({
      types: z
        .array(z.enum(PLAN_RULE_TYPES))
        .min(1)
        .refine((types) => new Set(types).size === types.length, "a rule type twice"),
    })
  )
  .handler(async ({ data }) => planner.planRules.reorder(data.types));

/** Every rule back to its default. */
export const resetPlanRules = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .handler(async () => planner.planRules.reset());

// --- Planning a week by the rules (decisions.md row 264) --------------------

/** One reason a rule gave for a night, as Plan the week shows it: which rule, what it said, and the points it gave (none for a must rule). */
/** `name` is the rule as the household set it: a limit by its own line (decisions.md row 269). */
export type PlanReasonView = { rule: string; name: string; text: string; tier: "must" | "score"; broken: boolean; points: number | null };
/** A night of a planned week: the day, the recipe, and why. */
export type PlanNightView = { date: string; recipeId: string; reasons: PlanReasonView[] };
/** A planned week: its nights, and each must rule it breaks, where (no date: a rule about the whole week). */
export type PlanWeekView = { nights: PlanNightView[]; broken: { date: string | null; rule: string; name: string; reason: string; points: number | null }[] };
/** What Plan the week opens on: the open nights, the template's nights off, the best week and the next best. */
/** `suggested`: the first week is the one planned on its own (decisions.md row 272), on the nights still open. */
export type PlanTheWeek = { dates: string[]; nightsOff: NightOff[]; weeks: PlanWeekView[]; proven: boolean; suggested: boolean };

/** How many weeks Next best week can step through. */
export const NEXT_BEST_WEEKS = 5;

function weekView(week: ChosenWeek<PlanRecipe>, rules: readonly StoredPlanRule[]): PlanWeekView {
  const name = (id: string) => ruleNameIn(rules, id);
  const tierOrder = { must: 0, score: 1 };
  return {
    nights: week.nights.map((night) => ({
      date: night.slot.date,
      recipeId: night.recipe.id,
      reasons: [...night.reasons]
        .sort((a, b) => tierOrder[a.tier] - tierOrder[b.tier])
        .map((r) => ({ rule: r.rule, name: name(r.rule), text: r.text, tier: r.tier, broken: r.broken === true, points: r.points ?? null })),
    })),
    broken: week.broken.map((b) => ({ date: b.slot?.date ?? null, rule: b.rule, name: name(b.rule), reason: b.reason, points: b.points ?? null })),
  };
}

/** The planner's whole input for a week: the library, a year of plan and cooks, and the household's rules. */
function inputFor(monday: string, today: string) {
  return planInputFrom({ plan, recipes, timeline }, monday, today, planner.planRules.list());
}

/** `today` comes from the page: the kitchen's clock says which day it is, not the server's UTC. */
const PlanWeekInput = z.object({ monday: isoDate.refine((date) => new Date(`${date}T00:00:00Z`).getUTCDay() === 1, "not a Monday"), today: isoDate });
const ChosenNights = z.array(z.object({ date: isoDate, recipeId: Id }));

/** The week's open nights planned by the household's rules: the best week, and the next best for Next best week. Nothing is written. */
export const planTheWeek = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(PlanWeekInput)
  .handler(async ({ data }): Promise<PlanTheWeek> => {
    const input = inputFor(data.monday, data.today);
    const planned = planWeek(input, { weeks: NEXT_BEST_WEEKS });
    const weeks = planned.weeks.map((week) => weekView(week, input.rules));
    // A week planned on its own opens as it was suggested, on the nights still open, the rules' others after it as Next best.
    const kept = suggestedNights(input, planner.suggestions.get(data.monday)?.nights ?? []);
    if (kept.length > 0) {
      const ids = (week: PlanWeekView) =>
        week.nights
          .map((night) => night.recipeId)
          .sort()
          .join(",");
      const first = weekView(judgePlannedWeek(input, kept), input.rules);
      return {
        dates: planned.slots.map((slot) => slot.date),
        nightsOff: planned.nightsOff,
        weeks: [first, ...weeks.filter((week) => ids(week) !== ids(first))].slice(0, NEXT_BEST_WEEKS),
        proven: planned.complete,
        suggested: true,
      };
    }
    return { dates: planned.slots.map((slot) => slot.date), nightsOff: planned.nightsOff, weeks, proven: planned.complete, suggested: false };
  });

/** A suggestion's nights still open (the household may have planned one since) whose recipe is still in the library. */
function suggestedNights(input: ReturnType<typeof inputFor>, nights: readonly { date: string; recipeId: string }[]) {
  const open = new Set(snapshotFor(input).snapshot.slots.map((slot) => slot.date));
  const known = new Set(input.recipes.map((recipe) => recipe.id));
  return nights.filter((night) => open.has(night.date) && known.has(night.recipeId));
}

// --- Planning on its own (decisions.md row 272) -----------------------------

/** The setting, and the week it last planned. */
export const getAutoPlan = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .handler(async () => planner.auto.get());

/** Save the setting and arm the clock for it; the page sends its own time zone. */
export const updateAutoPlan = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(autoPlanSchema)
  .handler(async ({ data }) => {
    const saved = planner.auto.set(data);
    autoPlanner.arm();
    return saved;
  });

/** Plan next week now, as the clock would, replacing a suggestion already kept. */
export const planNextWeekNow = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(z.object({ today: isoDate }))
  .handler(async ({ data }) => autoPlanner.planNow(data.today));

/** A week's suggestion as Home and Plan show it: its dinners still open, each with its recipe's name. */
export type PlanSuggestionView = { monday: string; nights: { date: string; recipeId: string; name: string }[] };

export const getPlanSuggestion = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(PlanWeekInput)
  .handler(async ({ data }): Promise<PlanSuggestionView | null> => {
    const suggestion = planner.suggestions.get(data.monday);
    if (!suggestion) return null;
    const input = inputFor(data.monday, data.today);
    const names = new Map(input.recipes.map((recipe) => [recipe.id, recipe.name]));
    const nights = suggestedNights(input, suggestion.nights).map((night) => ({ ...night, name: names.get(night.recipeId)! }));
    return nights.length === 0 ? null : { monday: data.monday, nights };
  });

/** Put a suggested week aside: nothing is written, and it is not suggested again. */
export const dismissPlanSuggestion = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(z.object({ monday: isoDate }))
  .handler(async ({ data }) => {
    planner.suggestions.remove(data.monday);
    return null;
  });

/** The week as the household has changed it, judged again: each night's reasons and what it breaks. */
export const judgePlanWeek = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(PlanWeekInput.extend({ nights: ChosenNights }))
  .handler(async ({ data }): Promise<PlanWeekView> => {
    const input = inputFor(data.monday, data.today);
    return weekView(judgePlannedWeek(input, data.nights), input.rules);
  });

/** Swap one night for its next best, the others held; `skip` is what Swap already offered there. Null when there is nothing else. */
export const swapPlanNight = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(PlanWeekInput.extend({ nights: ChosenNights, date: isoDate, skip: z.array(Id).default([]) }))
  .handler(async ({ data }): Promise<PlanWeekView | null> => {
    const input = inputFor(data.monday, data.today);
    const week = swapPlannedNight(input, data.nights, data.date, data.skip);
    return week === null ? null : weekView(week, input.rules);
  });

/** How every recipe stacks up on one night, the others held, in the chooser's order: the recipe there now marked, each with its due points, its total and why it lost. */
export const listNightChoices = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(PlanWeekInput.extend({ nights: ChosenNights, date: isoDate }))
  .handler(async ({ data }): Promise<NightChoice[]> => nightChoices(inputFor(data.monday, data.today), data.nights, data.date));

// --- Writing a planned week -------------------------------------------------

/**
 * The entries the household ticked, as the sheet sends them: a slot and the
 * recipe that fills it, and how many are eating across the run. `servings`
 * null puts each entry at its recipe's own, as a hand-added entry is.
 */
export const ApplyPlanProposalInput = z.object({
  entries: z
    .array(
      z.object({
        date: isoDate,
        meal: mealName,
        recipeId: Id,
      })
    )
    .default([]),
  /** Lines to write as a night's dinner: the template's nights off ("Leftovers"). */
  lines: z.array(z.object({ date: isoDate, text: z.string().trim().min(1).max(60) })).default([]),
  servings: z.number().positive().nullable().default(null),
});

/**
 * Write an accepted proposal. Each entry goes through the plan's own `add`
 * with the recipe's name copied into `text`, exactly as the plan page's add
 * row does, and the run's head count as its servings, and all of them in one transaction: a recipe that has since been
 * deleted is a not-found for the whole write rather than half a week on the
 * calendar. Answers with the week, so the page redraws from one result.
 */
export const applyPlanProposal = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(ApplyPlanProposalInput)
  .handler(async ({ data }) => {
    // Every recipe is read first: a missing one fails before anything is written.
    const inputs = data.entries.map((entry) => {
      const recipe = required(recipes.getById(entry.recipeId), "recipe", entry.recipeId);
      return planEntryInputSchema.parse({ date: entry.date, recipeId: recipe.id, text: recipe.name, meal: entry.meal, servings: data.servings });
    });
    const lines = data.lines.map((line) => planEntryInputSchema.parse({ date: line.date, text: line.text, meal: "dinner" }));
    plan.addMany([...withDefaultServings(withRotatedChoices(inputs)), ...lines]);
    // A week added is no longer a suggestion (decisions.md row 272).
    const first = data.entries[0]?.date ?? data.lines[0]?.date;
    if (first) planner.suggestions.remove(weekMonday(first));
    return plan.week(weekMonday(data.entries[0]?.date ?? data.lines[0]?.date));
  });
