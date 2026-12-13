import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import plan from "../../db/models/plan/repo";
import planner from "../../db/models/planner/repo";
import recipes from "../../db/models/recipe/repo";
import { isoDate, planEntryInputSchema, weekDates, weekMonday } from "../../domain/plan/plan";
import {
  MEALS,
  mealName,
  PLAN_RULE_TYPES,
  PlannerRuleCreate,
  PlannerRuleId,
  PlannerRuleReorder,
  PlannerRuleUpdate,
  planRuleSchema,
} from "../../domain/plan/planner";
import { Id } from "../../domain/recipes/reference";
import { proposeWeek } from "../../server/ai/planner";
import { required } from "../../server/core/errors";
import { notFoundMiddleware } from "../../server/core/fn";
import { withRotatedChoices } from "../../server/plan/choices";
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
    plan.addMany(withDefaultServings(withRotatedChoices(inputs)));
    return plan.week(weekMonday(data.entries[0]?.date));
  });
