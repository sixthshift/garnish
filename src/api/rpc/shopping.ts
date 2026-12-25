import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import shopping from "../../db/models/shopping/repo";
import { Id, IdInput } from "../../domain/recipes/reference";
import { shoppingAdditionInputSchema, shoppingItemInputSchema, shoppingItemSourceInputSchema } from "../../domain/shopping/shopping";
import { required } from "../../server/core/errors";
import { notFoundMiddleware } from "../../server/core/fn";

export const AddShoppingItemsInput = z.object({ items: z.array(shoppingItemInputSchema) });

/** One entry of `mergeIntoList`'s `merges`: a line's new total and the sources behind it. */
export const MergeShoppingItemsInput = z.object({
  merges: z.array(
    z.object({
      id: Id,
      quantity: z.number().nonnegative().nullable(),
      sources: z.array(shoppingItemSourceInputSchema).default([]),
    })
  ),
});

export const AddMergedShoppingItemsInput = z.object({ additions: z.array(shoppingAdditionInputSchema) });

export const TickShoppingItemInput = z.object({ id: Id, ticked: z.boolean() });

export const HaveShoppingItemsInput = z.object({ ids: z.array(Id) });

export const TakeMealsOffInput = z.object({ keys: z.array(z.string().min(1)) });

/** The whole list in position order; the page groups it by aisle. */
export const listShoppingItems = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .handler(async () => shopping.list());

/** Append lines to the end of the list with their sources. Returns the stored lines. */
export const addShoppingItems = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(AddShoppingItemsInput)
  .handler(async ({ data }) => shopping.addMany(data.items));

/**
 * Apply `mergeIntoList`'s `merges` half: each named line takes its new
 * total and keeps the sources appended to it, all in one transaction. A line
 * that has gone since (removed on another device) is skipped, not an error.
 * Returns the lines merged into.
 */
export const mergeShoppingItems = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(MergeShoppingItemsInput)
  .handler(async ({ data }) => shopping.mergeMany(data.merges));

/**
 * One "Add to shopping list" tap: the additions merged into the list as it
 * stands on the server (`mergeIntoList`), read, worked out and written in one
 * transaction, so a change from another device cannot be lost between a read
 * and a write. Returns how many lines it touched, for the toast.
 */
export const addMergedShoppingItems = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(AddMergedShoppingItemsInput)
  .handler(async ({ data }) => ({ added: shopping.addMergedInputs(data.additions) }));

/** Tick or untick a line: the write the supermarket queues. */
export const tickShoppingItem = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(TickShoppingItemInput)
  .handler(async ({ data }) => required(shopping.tick(data.id, data.ticked), "shopping item", data.id));

/** "I have these" in the cupboard card: their definitions' check-ins start again and the lines are left out. Returns how many. */
export const haveShoppingItems = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(HaveShoppingItemsInput)
  .handler(async ({ data }) => ({ left: shopping.have(data.ids) }));

/** Take meals off the list, by key (`mealKey`). Returns what came off, as the additions `addMergedShoppingItems` puts back. */
export const takeMealsOffShopping = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(TakeMealsOffInput)
  .handler(async ({ data }) => ({ removed: shopping.takeOffMeals(data.keys) }));

/** Delete one line and its sources. Returns the id, as the timeline delete does. */
export const removeShoppingItem = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(IdInput)
  .handler(async ({ data }) => {
    required(shopping.get(data.id), "shopping item", data.id);
    shopping.remove(data.id);
    return { id: data.id };
  });

/** Delete every ticked line — "Clear ticked" at the foot of the list. */
export const clearTickedShoppingItems = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .handler(async () => ({ removed: shopping.clearTicked() }));
