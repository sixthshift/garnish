import { z } from "zod";
import { ingredientDefinitionSchema, unitSchema } from "../../recipes/reference";

const id = z.uuid();
const timestamp = z.iso.datetime();
const text = z.string().default("");
const quantity = z.number().nonnegative().nullable().default(null);
const planDate = z.iso.date().nullable().default(null);

/**
 * Where a line came from: "Lemon tart, Pastry, serves 4". `recipeName` and
 * `partName` are copies rather than joins, so the answer outlives the recipe;
 * `recipeId` is the live link while there is one, and goes null with the recipe.
 */
export const shoppingItemSourceSchema = z.object({
  id,
  recipeId: id.nullable().default(null),
  /** The live recipe's slug, read beside the source for a link to it; null once the recipe is gone. Never written. */
  recipeSlug: z.string().nullable().default(null),
  /** The live recipe's photo (its stored file name), read beside the slug for a desktop's meals key; null with no photo or no recipe. Never written. */
  recipeImage: z.string().nullable().default(null),
  recipeName: text,
  partName: text, // '' is the unnamed part: the recipe's main body
  servings: quantity, // the scale the recipe was added at
  quantity, // what this source contributed to the line, in `unit`
  unit: unitSchema.nullable().default(null), // null: the line's own unit
  planDate, // the meal plan day that asked for it; null from anywhere else
});

/** One line of the list: a definition line (`definition` set) or a free-text line (`text`). */
export const shoppingItemSchema = z.object({
  id,
  position: z.number().int().nonnegative(),
  quantity, // null: no amount ("olive oil")
  unit: unitSchema.nullable().default(null),
  definition: ingredientDefinitionSchema.nullable().default(null),
  text, // the whole line when there is no definition; '' on a definition line
  ticked: z.boolean().default(false),
  /** Ticked because the definition is assumed to be in the house, not because it is in the trolley: named under the list, not drawn as a line. */
  assumed: z.boolean().default(false),
  /** The household said to buy it: a definition with a check-in then leaves the cupboard card for its aisle. */
  wanted: z.boolean().default(false),
  createdAt: timestamp,
  updatedAt: timestamp,
  sources: z.array(shoppingItemSourceSchema).default([]),
});

// --- Write shape ------------------------------------------------------------
// Ids and timestamps are server-generated, `position` is the end of the list,
// and references are ids.

/** One source as a caller sends it. */
export const shoppingItemSourceInputSchema = z.object({
  recipeId: id.nullable().default(null),
  recipeName: text,
  partName: text,
  servings: quantity,
  quantity,
  unitId: id.nullable().default(null),
  planDate,
});

/** One line as a caller sends it. A line with neither a definition nor text is rejected. */
export const shoppingItemInputSchema = z
  .object({
    quantity,
    unitId: id.nullable().default(null),
    definitionId: id.nullable().default(null),
    text,
    ticked: z.boolean().default(false),
    assumed: z.boolean().default(false),
    sources: z.array(shoppingItemSourceInputSchema).default([]),
  })
  .refine((item) => item.definitionId !== null || item.text.trim() !== "", {
    message: "a line needs an ingredient or some text",
  });

/**
 * One addition as the browser sends it for the server to merge
 * (`addToShoppingList`, src/api/rpc/shopping.ts): `ShoppingAddition` with its
 * definition and unit as ids, which the server reads afresh, so the merge is worked
 * out from the list and the definitions as they stand when it is written.
 */
export const shoppingAdditionInputSchema = z.object({
  quantity,
  unitId: id.nullable().default(null),
  definitionId: id.nullable().default(null),
  originalText: text,
  fixed: z.boolean().default(false),
  source: shoppingItemSourceInputSchema.omit({ quantity: true, unitId: true }),
});

// --- Types ------------------------------------------------------------------

export type ShoppingItemSource = z.infer<typeof shoppingItemSourceSchema>;
export type ShoppingItem = z.infer<typeof shoppingItemSchema>;
export type ShoppingItemSourceInput = z.infer<typeof shoppingItemSourceInputSchema>;
/** What a caller sends to add a line. Defaults not yet applied. */
export type ShoppingItemInput = z.input<typeof shoppingItemInputSchema>;
/** A parsed ShoppingItemInput: defaults applied, ready for the repository. */
export type ParsedShoppingItemInput = z.infer<typeof shoppingItemInputSchema>;
/** One addition by ids, as a caller sends it. */
export type ShoppingAdditionInput = z.input<typeof shoppingAdditionInputSchema>;
/** A parsed ShoppingAdditionInput. */
export type ParsedShoppingAdditionInput = z.infer<typeof shoppingAdditionInputSchema>;
