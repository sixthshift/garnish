import { z } from "zod";
import { type CheckIn, checkInSchema } from "./checkIn";

/** A row id. */
export const Id = z.string().min(1);
export const IdInput = z.object({ id: Id });
export type IdInput = z.infer<typeof IdInput>;

/** A required name; whitespace-only is rejected. */
export const Name = z.string().trim().min(1);
export const NameInput = z.object({ name: Name });
export type NameInput = z.infer<typeof NameInput>;

/** Optional case-insensitive substring on name; pass `{}` for everything. */
export const ListQuery = z.object({ q: z.string().optional() });
export type ListQuery = z.infer<typeof ListQuery>;

/** "1 cup of flour is 125 g" as it is written: no id, the definition is the parent. */
export const DefinitionConversionInput = z
  .object({
    unitId: Id,
    quantity: z.number().positive(),
    toUnitId: Id,
    toQuantity: z.number().positive(),
  })
  .refine((row) => row.unitId !== row.toUnitId, { message: "A conversion needs two different units." });
export type DefinitionConversionInput = z.infer<typeof DefinitionConversionInput>;

const DefinitionFields = z.object({
  pluralName: z.string().nullable(),
  aliases: z.array(z.string()),
  aisleId: Id.nullable(),
  recipeId: Id.nullable(),
  checkIn: checkInSchema.nullable(),
  /** When the definition was last got: set from Settings › Ingredients' "I have this now"; a tick on the shopping list sets it server-side. */
  lastGotAt: z.iso.datetime().nullable(),
  /** Null takes the picture off; putting one on is an upload (`/api/ingredients/:id/image`). */
  image: z.null(),
  conversions: z.array(DefinitionConversionInput),
});
export const DefinitionCreate = DefinitionFields.partial().extend({ name: Name });
export const DefinitionUpdate = DefinitionFields.extend({ name: Name }).partial().extend({ id: Id });
export type DefinitionCreate = z.infer<typeof DefinitionCreate>;
export type DefinitionUpdate = z.infer<typeof DefinitionUpdate>;

/** "Butter comes in 250 g" as it is written: no id, the definition is the parent. A null unit is "each". */
export const DefinitionPackInput = z.object({ quantity: z.number().positive(), unitId: Id.nullable(), name: z.string().trim().default("") });
export type DefinitionPackInput = z.input<typeof DefinitionPackInput>;

/** This definition's sizes, replaced wholesale. */
export const DefinitionPacks = z.object({ id: Id, packs: z.array(DefinitionPackInput) });
export type DefinitionPacks = z.infer<typeof DefinitionPacks>;

/** The recipe a definition is made by; the definition is found or created from the recipe's name. */
export const RecipeDefinitionInput = z.object({ recipeId: Id });
export type RecipeDefinitionInput = z.infer<typeof RecipeDefinitionInput>;

/** Merge `sourceId` into `targetId`: the source is deleted, its ingredients repointed. */
export const DefinitionMerge = z.object({ sourceId: Id, targetId: Id });
export type DefinitionMerge = z.infer<typeof DefinitionMerge>;

const UnitFields = z.object({
  pluralName: z.string().nullable(),
  abbreviation: z.string(),
  useAbbreviation: z.boolean(),
  fraction: z.boolean(),
  portion: z.boolean(),
  standardQuantity: z.number().nonnegative().nullable(),
  standardUnitId: Id.nullable(),
});
export const UnitCreate = UnitFields.partial().extend({ name: Name });
export const UnitUpdate = UnitFields.extend({ name: Name }).partial().extend({ id: Id });
export type UnitCreate = z.infer<typeof UnitCreate>;
export type UnitUpdate = z.infer<typeof UnitUpdate>;

/** Merge `sourceId` into `targetId`: the source is deleted, its ingredients and recipe yields repointed. */
export const UnitMerge = z.object({ sourceId: Id, targetId: Id });
export type UnitMerge = z.infer<typeof UnitMerge>;

const AisleFields = z.object({ position: z.number().int() });
export const AisleCreate = AisleFields.partial().extend({ name: Name });
export const AisleUpdate = AisleFields.extend({ name: Name }).partial().extend({ id: Id });
export type AisleCreate = z.infer<typeof AisleCreate>;
export type AisleUpdate = z.infer<typeof AisleUpdate>;

/** The full ordered id list after a drag; positions are set from the array index. */
export const AisleReorder = z.object({ ids: z.array(Id) });
export type AisleReorder = z.infer<typeof AisleReorder>;

export const TagCreate = NameInput;
export const TagUpdate = z.object({ id: Id, name: Name.optional() });
export type TagCreate = z.infer<typeof TagCreate>;
export type TagUpdate = z.infer<typeof TagUpdate>;

/** Merge `sourceId` into `targetId`: the source is deleted, its recipes repointed to the target tag. */
export const TagMerge = z.object({ sourceId: Id, targetId: Id });
export type TagMerge = z.infer<typeof TagMerge>;

// --- The four reference tables, as the recipe document nests them -----------
// Mirrors 001_init.sql column for column in camelCase; the recipe document
// (src/domain/recipes/recipe/recipe.ts) embeds these where a row points at one.

const id = z.uuid();
const nonEmpty = z.string().trim().min(1);
const text = z.string().default("");

export const aisleSchema = z.object({
  id,
  name: nonEmpty,
  position: z.number().int().nonnegative().default(0),
});

export const unitSchema = z.object({
  id,
  name: nonEmpty,
  pluralName: z.string().nullable().default(null),
  abbreviation: text,
  useAbbreviation: z.boolean().default(false),
  fraction: z.boolean().default(true),
  portion: z.boolean().default(false),
  standardQuantity: z.number().nonnegative().nullable().default(null),
  standardUnitId: id.nullable().default(null),
});

/**
 * "1 cup of plain flour is 125 g": `quantity` of `unitId`
 * of the owning definition equals `toQuantity` of `toUnitId`. Units are ids, not
 * nested objects — the conversion is only ever read beside a units list.
 */
export const definitionConversionSchema = z.object({
  id,
  unitId: id,
  quantity: z.number().positive(),
  toUnitId: id,
  toQuantity: z.number().positive(),
});

export const ingredientDefinitionSchema = z.object({
  id,
  name: nonEmpty,
  pluralName: z.string().nullable().default(null),
  aliases: z.array(z.string()).default([]),
  aisle: aisleSchema.nullable().default(null),
  recipeId: id.nullable().default(null), // sub-recipe hook, behaviour deferred
  /** How long the shopping list assumes the definition is in the house after it was last got (checkIn.ts); null for a definition it lists every time. */
  checkIn: checkInSchema.nullable().default(null),
  /** When the definition was last ticked off the list, or said to be in the house; null until it is. */
  lastGotAt: z.iso.datetime().nullable().default(null),
  /** What the definition looks like: a stored file name, served from `/api/images/ingredients/`. */
  image: z.string().nullable().default(null),
  conversions: z.array(definitionConversionSchema).default([]),
});

/**
 * A size a definition is sold in: `quantity` of `unitId`, or
 * of the definition itself when `unitId` is null ("6 eggs"). Not on the definition
 * document: only the shopping list and the definition's editor read them.
 */
export const definitionPackSchema = z.object({
  id,
  definitionId: id,
  quantity: z.number().positive(),
  unitId: id.nullable(),
  /** What a shop calls this size ("head", "bunch"); empty says it by its amount. */
  name: z.string().default(""),
});

export const tagSchema = z.object({
  id,
  name: nonEmpty,
  slug: nonEmpty,
});

export type Aisle = z.infer<typeof aisleSchema>;
export type Unit = z.infer<typeof unitSchema>;
export type IngredientDefinition = z.infer<typeof ingredientDefinitionSchema>;
export type DefinitionConversion = z.infer<typeof definitionConversionSchema>;
export type DefinitionPack = z.infer<typeof definitionPackSchema>;
export type Tag = z.infer<typeof tagSchema>;

/** A tag with how many recipes carry it, for lists that rank tags by use. */
export type TagUsage = Tag & { recipes: number };

/**
 * A definition as the definitions list returns it: the row, with `aisleId` flat rather
 * than the nested aisle the recipe document carries. The repository's own
 * row type is this one.
 */
export type IngredientDefinitionRow = {
  id: string;
  name: string;
  pluralName: string | null;
  aliases: string[];
  aisleId: string | null;
  recipeId: string | null;
  checkIn: CheckIn | null;
  lastGotAt: string | null;
  image: string | null;
  /** "1 cup of flour is 125 g". Empty for most definitions. */
  conversions: DefinitionConversion[];
};

/**
 * The answer to "which definitions" for a list or a picker: what an entry needs and
 * nothing else, as RecipeSummary is for recipes. `IngredientDefinitionRow` is the definition itself.
 */
export type IngredientDefinitionSummary = Pick<IngredientDefinitionRow, "id" | "name">;
