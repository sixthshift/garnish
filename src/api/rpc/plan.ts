import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import plan from "../../db/models/plan/repo";
import { isoDate, planEntryInputSchema, planEntryPatchSchema } from "../../domain/plan/plan";
import { Id, IdInput } from "../../domain/recipes/reference";
import { required } from "../../server/core/errors";
import { notFoundMiddleware } from "../../server/core/fn";
import { withRotatedChoices } from "../../server/plan/choices";
import { withDefaultServings } from "../../server/plan/servings";
import { addWeekToShopping } from "../../server/plan/shopping";

/** The week's Monday. Taken as given: the routes normalise `?week=` to its Monday (`weekMonday`) before they ask. */
export const PlanWeekInput = z.object({ monday: isoDate });

export const AddPlanEntryInput = planEntryInputSchema;

export const UpdatePlanEntryInput = planEntryPatchSchema.extend({ id: Id });

export const MovePlanEntryInput = z.object({
  id: Id,
  date: isoDate,
  position: z.number().int().nonnegative(),
});

/** The seven days beginning `monday`, empty days included. */
export const listPlanWeek = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .validator(PlanWeekInput)
  .handler(async ({ data }) => plan.week(data.monday));

/** Append an entry to the end of its day: a recipe (at the recipe's own servings unless it says), or a plain line. */
export const addPlanEntry = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(AddPlanEntryInput)
  .handler(async ({ data }) => plan.add(withDefaultServings(withRotatedChoices([data]))[0]!));

/** Merge a patch into one entry: its Servings… or Choose… sheet, or retyping a line. */
export const updatePlanEntry = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(UpdatePlanEntryInput)
  .handler(async ({ data: { id, ...patch } }) => required(plan.update(id, patch), "plan entry", id));

/** Drag an entry to a day and a position; both days renumber. */
export const movePlanEntry = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(MovePlanEntryInput)
  .handler(async ({ data }) => required(plan.move(data.id, data.date, data.position), "plan entry", data.id));

export const ReplacePlanEntryInput = z.object({ id: Id, entry: planEntryInputSchema });

/** Put a new entry in an old one's place, in one write: Home's Swap. */
export const replacePlanEntry = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(ReplacePlanEntryInput)
  .handler(async ({ data }) => required(plan.replace(data.id, withDefaultServings(withRotatedChoices([data.entry]))[0]!), "plan entry", data.id));

/** Delete one entry. Returns the id, as the timeline and shopping deletes do. */
export const removePlanEntry = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(IdInput)
  .handler(async ({ data }) => {
    required(plan.get(data.id), "plan entry", data.id);
    plan.remove(data.id);
    return { id: data.id };
  });

export const AddPlanWeekToShoppingInput = z.object({
  monday: isoDate,
  /** Add every recipe entry, including the ones already put on the list. */
  again: z.boolean().default(false),
});

/**
 * "Add this week to the shopping list": every recipe entry's own
 * ingredients at the entry's servings, with its chosen options and its
 * sub-recipes expanded, merged into the current list (`addWeekToShopping`,
 * src/server/plan/shopping.ts). An entry already added is skipped unless
 * `again`. Returns how many lines the list gained, and how many meals were
 * skipped, for the toast.
 */
export const addPlanWeekToShopping = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(AddPlanWeekToShoppingInput)
  .handler(async ({ data }) => addWeekToShopping(data.monday, { again: data.again }));
