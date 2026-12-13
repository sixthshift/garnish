import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import plan from "../../db/models/plan/repo";
import planner from "../../db/models/planner/repo";
import recipes from "../../db/models/recipe/repo";
import timeline from "../../db/models/timeline/repo";
import { isoDate, planEntryInputSchema, weekDates, weekMonday } from "../../domain/plan/plan";
import {
  type ChosenWeek,
  judgePlannedWeek,
  MEALS,
  mealName,
  type NightOff,
  PLAN_RULE_TYPES,
  PlannerRuleCreate,
  PlannerRuleId,
  PlannerRuleReorder,
  PlannerRuleUpdate,
  type PlanRecipe,
  planRuleSchema,
  planWeek,
  swapPlannedNight,
} from "../../domain/plan/planner";
import { Id } from "../../domain/recipes/reference";
import { proposeWeek } from "../../server/ai/planner";
import { required } from "../../server/core/errors";
import { notFoundMiddleware } from "../../server/core/fn";
import { withRotatedChoices } from "../../server/plan/choices";
import { planInputFrom } from "../../server/plan/planInput";
import { withDefaultServings } from "../../server/plan/servings";

/** The whole planner guide in reading order. No query: a handful of statements are always read together. */
export const listPlannerRules = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .handler(async () => planner.rules.list());

/** A new statement, at the foot of the guide and on unless told otherwise. */
export const createPlannerRule = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(PlannerRuleCreate)
  .handler(async ({ data }) => planner.rules.create(data));

/** Edit in place: the text, the switch, or both. */
export const updatePlannerRule = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(PlannerRuleUpdate)
  .handler(async ({ data: { id, ...patch } }) => required(planner.rules.update(id, patch), "planner rule", id));

/** Deletes and returns the row, as the other deletes do. */
export const deletePlannerRule = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(PlannerRuleId)
  .handler(async ({ data }) => {
    const rule = required(planner.rules.get(data.id), "planner rule", data.id);
    planner.rules.remove(data.id);
    return rule;
  });

/** Set every statement's position from its index in `ids` (the full order); returns the guide in the new order. */
export const reorderPlannerRules = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(PlannerRuleReorder)
  .handler(async ({ data }) => planner.rules.reorder(data.ids));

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

export const updatePlanRule = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(UpdatePlanRuleInput)
  .handler(async ({ data }) => planner.planRules.update(data.type, { params: "params" in data ? data.params : undefined, enabled: data.enabled }));

/** The rules' order, as the full list of types. */
export const reorderPlanRules = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(z.object({ types: z.array(z.enum(PLAN_RULE_TYPES)).min(1) }))
  .handler(async ({ data }) => planner.planRules.reorder(data.types));

/** Every rule back to its default. */
export const resetPlanRules = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .handler(async () => planner.planRules.reset());

// --- Planning a week by the rules (decisions.md row 264) --------------------

/** One reason a rule gave for a night, as Plan the week shows it. */
export type PlanReasonView = { text: string; tier: "must" | "score" | "tiebreak"; broken: boolean };
/** A night of a planned week: the day, the recipe, and why. */
export type PlanNightView = { date: string; recipeId: string; reasons: PlanReasonView[] };
/** A planned week: its nights, and each must rule it breaks, where (no date: a rule about the whole week). */
export type PlanWeekView = { nights: PlanNightView[]; broken: { date: string | null; rule: string; reason: string }[] };
/** What Plan the week opens on: the open nights, the template's nights off, the best week and the next best. */
export type PlanTheWeek = { dates: string[]; nightsOff: NightOff[]; weeks: PlanWeekView[]; proven: boolean };

/** How many weeks Next best week can step through. */
export const NEXT_BEST_WEEKS = 5;

function weekView(week: ChosenWeek<PlanRecipe>): PlanWeekView {
  const tierOrder = { must: 0, score: 1, tiebreak: 2 };
  return {
    nights: week.nights.map((night) => ({
      date: night.slot.date,
      recipeId: night.recipe.id,
      reasons: [...night.reasons].sort((a, b) => tierOrder[a.tier] - tierOrder[b.tier]).map((r) => ({ text: r.text, tier: r.tier, broken: r.broken === true })),
    })),
    broken: week.broken.map((b) => ({ date: b.slot?.date ?? null, rule: b.rule, reason: b.reason })),
  };
}

/** The planner's whole input for a week: the library, a year of plan and cooks, and the household's rules. */
function inputFor(monday: string, today: string) {
  return planInputFrom({ plan, recipes, timeline }, monday, today, planner.planRules.list());
}

/** `today` comes from the page: the kitchen's clock says which day it is, not the server's UTC. */
const PlanWeekInput = z.object({ monday: isoDate, today: isoDate });
const ChosenNights = z.array(z.object({ date: isoDate, recipeId: Id }));

/** The week's open nights planned by the household's rules: the best week, and the next best for Next best week. Nothing is written. */
export const planTheWeek = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(PlanWeekInput)
  .handler(async ({ data }): Promise<PlanTheWeek> => {
    const planned = planWeek(inputFor(data.monday, data.today), { weeks: NEXT_BEST_WEEKS });
    return { dates: planned.slots.map((slot) => slot.date), nightsOff: planned.nightsOff, weeks: planned.weeks.map(weekView), proven: planned.complete };
  });

/** The week as the household has changed it, judged again: each night's reasons and what it breaks. */
export const judgePlanWeek = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(PlanWeekInput.extend({ nights: ChosenNights }))
  .handler(async ({ data }): Promise<PlanWeekView> => weekView(judgePlannedWeek(inputFor(data.monday, data.today), data.nights)));

/** Swap one night for its next best, the others held; `skip` is what Swap already offered there. Null when there is nothing else. */
export const swapPlanNight = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(PlanWeekInput.extend({ nights: ChosenNights, date: isoDate, skip: z.array(Id).default([]) }))
  .handler(async ({ data }): Promise<PlanWeekView | null> => {
    const week = swapPlannedNight(inputFor(data.monday, data.today), data.nights, data.date, data.skip);
    return week === null ? null : weekView(week);
  });

// --- The proposal (M39.4) --------------------------------------------------

/**
 * The week to propose for: the Monday, the days of that week that are open,
 * and the meals. At least one day, every one a day of that week — a proposal
 * for a day the caller is not showing is a proposal nobody asked for — and at
 * least one meal, since both are Plan the week's per-run choice (decisions.md
 * row 194) rather than a setting with a default to fall back on.
 */
export const ProposePlanWeekInput = z
  .object({
    monday: isoDate,
    dates: z.array(isoDate).min(1, "tick at least one day"),
    meals: z.array(mealName).min(1, "tick at least one meal"),
    /** How many dinners the household wants vegetarian (decisions.md row 212). */
    vegetarianNights: z.number().int().min(0).max(7).default(0),
  })
  .refine(({ monday, dates }) => dates.every((date) => weekDates(monday).includes(date)), {
    message: "every date must be a day of that week",
    path: ["dates"],
  });

/**
 * Propose a filling for the week's open slots. Reads the library, the week,
 * the last four weeks and the planner guide, asks the model once, and answers
 * with the checked week — the entries to review (each carrying the recipe to
 * draw), the lines dropped, the slots left empty and the ones the week already
 * had. Nothing is written: `applyPlanProposal` is what writes.
 */
export const proposePlanWeek = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(ProposePlanWeekInput)
  .handler(async ({ data }) => {
    const dates = weekDates(data.monday).filter((date) => data.dates.includes(date));
    // Meal order is the day's, not the tick's, so the slots read breakfast, lunch, dinner.
    const meals = MEALS.filter((meal) => data.meals.includes(meal));
    return proposeWeek({ monday: data.monday, dates, meals, vegetarianNights: data.vegetarianNights });
  });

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
    return plan.week(weekMonday(data.entries[0]?.date ?? data.lines[0]?.date));
  });
