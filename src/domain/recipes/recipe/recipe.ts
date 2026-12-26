import { z } from "zod";
import { stepActionSchema } from "../form";
import { ingredientDefinitionSchema, tagSchema, unitSchema } from "../reference";
import { facetsSchema, noFacets } from "./facets";

const id = z.uuid();
const timestamp = z.iso.datetime();
const nonEmpty = z.string().trim().min(1);
const text = z.string().default("");
const minutes = z.number().int().nonnegative().nullable().default(null);
/** Calendar date, YYYY-MM-DD. A cook happened on a day, not at an instant. */
const date = z.iso.date();

// --- Recipe-owned rows ------------------------------------------------------

/**
 * One thing that goes in the line's place: a definition, and how much per the
 * alternative's basis. A null quantity takes the line's own amount and unit.
 */
export const alternativeItemSchema = z.object({
  quantity: z.number().nonnegative().nullable().default(null),
  unit: unitSchema.nullable().default(null),
  definition: ingredientDefinitionSchema,
});

/**
 * Another way to make the line: "you can use this instead". Beef strips for the stir-fry's chicken; 1 cup milk and 1 tbsp lemon
 * juice for a cup of buttermilk. `basisQuantity` of `basisUnit` is what the
 * items replace ("per 1 cup"); a null basis is a one-for-one swap. `planPicks`
 * marks the ones the plan rotates through, and those are a single definition, which
 * is what a plan entry's choice names.
 */
export const alternativeSchema = z
  .object({
    basisQuantity: z.number().positive().nullable().default(null),
    basisUnit: unitSchema.nullable().default(null),
    note: text,
    planPicks: z.boolean().default(false),
    items: z.array(alternativeItemSchema).min(1, "an alternative needs something to put in"),
  })
  .refine((alt) => !alt.planPicks || alt.items.length === 1, { message: "an alternative the plan picks is a single ingredient" });

const ingredientFields = {
  quantity: z.number().nonnegative().nullable().default(null), // null: no amount ("salt to taste")
  /** The upper bound of a range, "5–6 tbsp", above `quantity`; null is no range. */
  quantityMax: z.number().positive().nullable().default(null),
  unit: unitSchema.nullable().default(null),
  definition: ingredientDefinitionSchema.nullable().default(null),
  note: text,
  originalText: text,
  fixed: z.boolean().default(false), // has an amount, does not scale (Cooklang `=`)
  /** What can be used instead of this line's definition, in order; its own definition is the default. */
  alternatives: z.array(alternativeSchema).default([]),
  /** The recipe's notes this line points at, by id (`noteNumbers`). Absent is none; an id that is no note of the recipe is dropped on save. */
  noteIds: z.array(id).optional(),
};

const stepFields = {
  /**
   * The step's label: two to four words naming what the step accomplishes,
   * shown before its text. '' is no label, which is most steps — it earns its
   * place only where the step opens on a setup verb ("Heat", "Bring to the
   * boil") and so does not say what it is for.
   */
  title: text,
  text,
  /**
   * What a step says that is not an instruction on the main path: why a time
   * is a range, what to expect, what to do if it goes wrong, storage, another
   * appliance, in as many sentences as it takes.
   * '' is none. It has a field of its own because written into the text it
   * reads as decoration and the house style's chatter rule kept cutting it.
   */
  summary: text,
  /**
   * The ingredients this step uses, in link order. Ids of rows of any part of
   * the recipe; a link naming anything else is dropped on save.
   */
  ingredientIds: z.array(id).default([]),
  /**
   * The step's photo as a stored file name, served from `/api/images/steps/`. Null is no photo. It rides in the document so a save, which
   * re-inserts every step from it, keeps the photo a step already had.
   */
  image: z.string().nullable().default(null),
  /**
   * The step as a form, or null while it is in words. With actions, `text`
   * and `summary` are what the actions print; a save whose words say anything
   * else keeps the words and drops the actions (`storedWords`).
   */
  actions: z.array(stepActionSchema).nullable().default(null),
};

const noteFields = {
  title: text,
  text,
};

/** A range has a lower bound, and the upper is above it: "5–6", never "6–5" or "–6". */
const isRange = (row: { quantity: number | null; quantityMax: number | null }) =>
  row.quantityMax === null || (row.quantity !== null && row.quantityMax > row.quantity);
// On `quantity`, the field the editor types a range into ("5–6").
const rangeMessage = { message: "The second amount must be more than the first", path: ["quantity"] };

export const ingredientSchema = z.object({ id, ...ingredientFields }).refine(isRange, rangeMessage);
export const stepSchema = z.object({ id, ...stepFields });
export const recipeNoteSchema = z.object({ id, ...noteFields });

const partFields = {
  name: text, // '' is the unnamed part: the flat recipe, or the main body beside named parts
};

export const partSchema = z.object({
  id,
  ...partFields,
  ingredients: z.array(ingredientSchema).default([]),
  steps: z.array(stepSchema).default([]),
});

const recipeFields = {
  name: nonEmpty,
  description: text,
  image: z.string().nullable().default(null),
  rating: z.number().min(0).max(5).nullable().default(null),
  lastMade: timestamp.nullable().default(null),
  recipeServings: z.number().nonnegative().default(0),
  recipeYieldQuantity: z.number().nonnegative().default(0),
  yieldUnit: unitSchema.nullable().default(null),
  recipeYield: text,
  prepTime: minutes,
  performTime: minutes,
  sourceUrl: z.string().nullable().default(null),
  favourite: z.boolean().default(false),
  /** What it is, layer by layer; every layer empty until someone says. */
  facets: facetsSchema.default(noFacets),
  /** The special gear it needs, a line each: "a Dutch oven". */
  equipment: z.array(z.string()).default([]),
  /** How long it keeps and how, a line each. */
  keeping: z.array(z.string()).default([]),
  notes: z.array(recipeNoteSchema).default([]),
  tags: z.array(tagSchema).default([]),
};

/** Read shape: every row has an id, the recipe has slug and timestamps. */
export const recipeSchema = z.object({
  id,
  slug: nonEmpty,
  ...recipeFields,
  parts: z.array(partSchema).min(1, "a recipe needs at least one part"),
  /**
   * When the steps were last rewritten in the house style, or null while they
   * are still the author's words. Read-only: it is not in
   * `recipeFields`, so it is absent from the write shape — the editor never
   * sends it and an ordinary save cannot set or clear it. Only `applyRestyle`
   * and `restoreSteps` move it.
   */
  restyledAt: timestamp.nullable().default(null),
  createdAt: timestamp,
  updatedAt: timestamp,
});

/** One logged cook: "Made this" on a date, with an optional note and photo. */
export const timelineEventSchema = z.object({
  id,
  recipeId: id,
  occurredOn: date,
  message: text,
  image: z.string().nullable().default(null),
  /** Servings the cook was made at, or null when not recorded. */
  servings: z.number().positive().nullable().default(null),
  createdAt: timestamp,
});

/** What a caller sends to log a cook; the recipe comes from the route. */
export const timelineEventInputSchema = z.object({
  occurredOn: date,
  message: text,
  image: z.string().nullable().default(null),
  servings: z.number().positive().nullable().default(null),
});

// --- Write shape ------------------------------------------------------------
// Same document without slug and timestamps (server-generated) and with child
// ids optional, so a create can omit them and an update can keep them.

const optionalId = { id: id.optional() };

export const ingredientInputSchema = z.object({ ...optionalId, ...ingredientFields }).refine(isRange, rangeMessage);
export const stepInputSchema = z.object({ ...optionalId, ...stepFields });
export const recipeNoteInputSchema = z.object({ ...optionalId, ...noteFields });

export const partInputSchema = z.object({
  ...optionalId,
  ...partFields,
  ingredients: z.array(ingredientInputSchema).default([]),
  steps: z.array(stepInputSchema).default([]),
});

export const recipeInputSchema = z.object({
  ...optionalId,
  ...recipeFields,
  notes: z.array(recipeNoteInputSchema).default([]),
  parts: z.array(partInputSchema).min(1, "a recipe needs at least one part"),
});

// --- Types ------------------------------------------------------------------

export type Ingredient = z.infer<typeof ingredientSchema>;
export type Alternative = z.infer<typeof alternativeSchema>;
export type AlternativeItem = z.infer<typeof alternativeItemSchema>;
export type Step = z.infer<typeof stepSchema>;
export type RecipeNote = z.infer<typeof recipeNoteSchema>;
export type Part = z.infer<typeof partSchema>;
export type Recipe = z.infer<typeof recipeSchema>;
export type TimelineEvent = z.infer<typeof timelineEventSchema>;
export type TimelineEventInput = z.infer<typeof timelineEventInputSchema>;

/** What a caller sends to create or replace a recipe. Defaults not yet applied. */
export type RecipeInput = z.input<typeof recipeInputSchema>;
/** A parsed RecipeInput: defaults applied, ready for the repository. */
export type ParsedRecipeInput = z.infer<typeof recipeInputSchema>;
