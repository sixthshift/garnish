import { sql } from "drizzle-orm";
import { type AnySQLiteColumn, check, index, integer, primaryKey, real, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";
import type { StepAction } from "../../../domain/recipes/form";
import { nowUtc } from "../columns";
import { ingredientDefinition } from "../ingredientDefinition/schema";
import { tag } from "../tag/schema";
import { unit } from "../unit/schema";

/**
 * One step's three fields, as the author wrote them or a restyle answered them.
 * A step kept while it was a form has its actions, and '' for the words they print, as the step table does.
 */
export type SourceStep = { title: string; text: string; summary: string; actions?: StepAction[] | null };

/** An amount as a row has it. */
export type SourceAmount = { quantity: number | null; quantityMax: number | null; unitId: string | null };

/** One part as `recipe.source_parts` keeps it: its name, its rows by id with a note each, its steps, and by row id the amounts a restyle put in metric, as they were. */
export type SourcePart = { name: string; rows: string[]; notes: string[]; steps: SourceStep[]; amounts?: Record<string, SourceAmount> };

export const recipe = sqliteTable(
  "recipe",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    image: text("image"),
    rating: real("rating"),
    lastMade: text("last_made"),
    servings: real("servings").notNull().default(0),
    yieldQuantity: real("yield_quantity").notNull().default(0),
    yieldUnitId: text("yield_unit_id").references(() => unit.id, { onDelete: "set null" }),
    yieldText: text("yield_text").notNull().default(""),
    prepMinutes: integer("prep_minutes"),
    cookMinutes: integer("cook_minutes"),
    sourceUrl: text("source_url"),
    createdAt: text("created_at").notNull().default(nowUtc),
    updatedAt: text("updated_at").notNull().default(nowUtc),
    // 002_stage2.sql
    favourite: integer("favourite", { mode: "boolean" }).notNull().default(false),
    // 011_restyle.sql: when the steps were last rewritten in the house style,
    // NULL while they are still the author's words.
    restyledAt: text("restyled_at"),
    /**
     * 037_source_parts.sql: the recipe's parts as the author left them —
     * names, each part's rows by id with their notes, and the steps with their
     * labels and supporting lines — as JSON; NULL until the first restyle.
     * Written once and cleared by a restore, so it is always the author's
     * layout and words or nothing. `{ mode: "json" }` parses and serialises
     * it, as `definition.aliases` does.
     */
    sourceParts: text("source_parts", { mode: "json" }).$type<SourcePart[]>(),
    // 054_step_actions.sql: the special gear it needs and how long it keeps, a line each.
    equipment: text("equipment", { mode: "json" }).$type<string[]>().notNull().default([]),
    keeping: text("keeping", { mode: "json" }).$type<string[]>().notNull().default([]),
    /** 055_source_lists.sql: `equipment` and `keeping` as they stood before a restyle wrote them, kept and cleared with `sourceParts`; `madeParts` names the parts with no ingredients the last restyle made, which a restore takes away. `notes` is the author's, kept when an import shared them out among the recipe, and `leftNotes` the ids of those it left. */
    sourceLists: text("source_lists", { mode: "json" }).$type<{
      equipment: string[];
      keeping: string[];
      madeParts?: string[];
      notes?: { id: string; title: string; text: string }[];
      leftNotes?: string[];
    }>(),
  },
  (t) => [
    index("recipe_yield_unit_id").on(t.yieldUnitId),
    check("rating_range", sql`${t.rating} IS NULL OR (${t.rating} >= 0 AND ${t.rating} <= 5)`),
    check("favourite_flag", sql`${t.favourite} IN (0, 1)`),
  ]
);

/** Recipe notes, ordered within their recipe. */
export const recipeNote = sqliteTable(
  "recipe_note",
  {
    id: text("id").primaryKey(),
    recipeId: text("recipe_id")
      .notNull()
      .references(() => recipe.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    title: text("title").notNull().default(""),
    text: text("text").notNull().default(""),
  },
  (t) => [unique().on(t.recipeId, t.position)]
);

/**
 * A named part of a recipe, owning its ingredients and its steps. Every recipe
 * has at least one; a single unnamed part is the flat case, and among named
 * parts the unnamed one is the recipe's main body.
 */
export const part = sqliteTable(
  "part",
  {
    id: text("id").primaryKey(),
    recipeId: text("recipe_id")
      .notNull()
      .references(() => recipe.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    /** '' is the unnamed part: the flat recipe, or the main body beside named parts. */
    name: text("name").notNull().default(""),
  },
  (t) => [unique().on(t.recipeId, t.position)]
);

/**
 * One ingredient line, owned by a part. `original_text` is always kept, so a
 * line that parsed into nothing still round-trips.
 *
 * `definitionId` and `definition/schema.ts`'s `recipeId` point at each other's tables (the
 * sub-recipe hook), so the two modules form an import cycle. It resolves
 * because `references()` takes a callback: nothing dereferences the other
 * module at load time. The explicit `AnySQLiteColumn` return type is what lets
 * TypeScript accept the self-referential inference.
 */
export const ingredient = sqliteTable(
  "ingredient",
  {
    id: text("id").primaryKey(),
    partId: text("part_id")
      .notNull()
      .references(() => part.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    /** NULL: no amount ("salt to taste"). */
    quantity: real("quantity"),
    unitId: text("unit_id").references(() => unit.id, { onDelete: "set null" }),
    definitionId: text("definition_id").references((): AnySQLiteColumn => ingredientDefinition.id, { onDelete: "set null" }),
    note: text("note").notNull().default(""),
    originalText: text("original_text").notNull().default(""),
    /** Has an amount, does not scale. Cooklang's `=`. */
    fixed: integer("fixed", { mode: "boolean" }).notNull().default(false),
    /** The upper bound of a range, "5–6 tbsp". NULL: no range. Above `quantity`. */
    quantityMax: real("quantity_max"),
    /** The recipe's notes the line points at, by id. NULL: none. */
    noteIds: text("note_ids", { mode: "json" }).$type<string[]>(),
  },
  (t) => [
    unique().on(t.partId, t.position),
    index("ingredient_unit_id").on(t.unitId),
    index("ingredient_definition_id").on(t.definitionId),
    check("fixed_flag", sql`${t.fixed} IN (0, 1)`),
    check("quantity_range", sql`${t.quantityMax} IS NULL OR (${t.quantity} IS NOT NULL AND ${t.quantityMax} > ${t.quantity})`),
  ]
);

/**
 * Another way to make a line: "you can use this instead". One or more definitions, in `alternativeItem`, measured against an optional
 * basis ("per 1 cup"; none is a one-for-one swap). `planPicks` marks the ones
 * the plan rotates through, each a single definition. The trigger in
 * 030_alternative.sql deletes an alternative when its last item goes.
 */
export const alternative = sqliteTable(
  "alternative",
  {
    id: text("id").primaryKey(),
    ingredientId: text("ingredient_id")
      .notNull()
      .references(() => ingredient.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    basisQuantity: real("basis_quantity"),
    basisUnitId: text("basis_unit_id").references(() => unit.id, { onDelete: "set null" }),
    note: text("note").notNull().default(""),
    planPicks: integer("plan_picks", { mode: "boolean" }).notNull().default(false),
  },
  (t) => [
    index("alternative_ingredient_id").on(t.ingredientId),
    index("alternative_basis_unit_id").on(t.basisUnitId),
    check("alternative_basis_positive", sql`${t.basisQuantity} IS NULL OR ${t.basisQuantity} > 0`),
    check("alternative_plan_picks_flag", sql`${t.planPicks} IN (0, 1)`),
  ]
);

/** What goes in the line's place: one definition, or several ("milk and lemon"). No quantity takes the line's own amount. */
export const alternativeItem = sqliteTable(
  "alternative_item",
  {
    id: text("id").primaryKey(),
    alternativeId: text("alternative_id")
      .notNull()
      .references(() => alternative.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    definitionId: text("definition_id")
      .notNull()
      .references((): AnySQLiteColumn => ingredientDefinition.id, { onDelete: "cascade" }),
    quantity: real("quantity"),
    unitId: text("unit_id").references(() => unit.id, { onDelete: "set null" }),
  },
  (t) => [
    unique().on(t.alternativeId, t.position),
    index("alternative_item_definition_id").on(t.definitionId),
    index("alternative_item_unit_id").on(t.unitId),
    check("alternative_item_quantity", sql`${t.quantity} IS NULL OR ${t.quantity} >= 0`),
  ]
);

/**
 * A method step, owned by a part. `position` is scoped to the part, so a step
 * has exactly one container and one place in it. The
 * recipe is reached through the part rather than stored again here.
 */
export const step = sqliteTable(
  "step",
  {
    id: text("id").primaryKey(),
    partId: text("part_id")
      .notNull()
      .references(() => part.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    text: text("text").notNull().default(""),
    /** File name under `data/images/steps/`, or NULL for a step with no photo. */
    image: text("image"),
    // 016_step_fields.sql added the next two, so they sit after `image` here:
    // `ALTER TABLE` appends, and `drift.test.ts` holds this order to the table's.
    /** The step's label, '' when it has none. Mealie's `RecipeStep.title`. */
    title: text("title").notNull().default(""),
    /** The step's supporting line — recovery, reassurance, why a time is a range. '' when it has none. Mealie's `RecipeStep.summary`. */
    summary: text("summary").notNull().default(""),
    /**
     * 054_step_actions.sql: the step as a form, NULL while it is in words. With
     * actions, `text` and `summary` are '' and read as what they print
     * (`readSteps`); `insertStep` is the one writer.
     */
    actions: text("actions", { mode: "json" }).$type<StepAction[]>(),
  },
  (t) => [unique().on(t.partId, t.position)]
);

/**
 * Step-to-ingredient links. Many to many within one recipe: a step may link any ingredient of any of its recipe's parts, and an
 * ingredient may be linked from several steps. The pair is the primary key, so
 * a step links a row at most once; `position` is the order the document listed
 * the links in. "Same recipe" is enforced by `repo.ts` on write — a link to
 * another recipe's row is dropped — because no foreign key can state it.
 */
export const stepIngredient = sqliteTable(
  "step_ingredient",
  {
    stepId: text("step_id")
      .notNull()
      .references(() => step.id, { onDelete: "cascade" }),
    ingredientId: text("ingredient_id")
      .notNull()
      .references(() => ingredient.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
  },
  (t) => [primaryKey({ columns: [t.stepId, t.ingredientId] }), index("step_ingredient_ingredient_id").on(t.ingredientId)]
);

/** Recipe-to-tag links. The primary key is the pair, so a recipe carries a tag at most once. */
export const recipeTag = sqliteTable(
  "recipe_tag",
  {
    recipeId: text("recipe_id")
      .notNull()
      .references(() => recipe.id, { onDelete: "cascade" }),
    tagId: text("tag_id")
      .notNull()
      .references(() => tag.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.recipeId, t.tagId] }), index("recipe_tag_tag_id").on(t.tagId)]
);

/** The layers as the `recipe_facet.layer` column spells them; the document's `mainIngredient` is `main_ingredient`. */
export const FACET_LAYER_COLUMN = ["course", "meal", "week", "cuisine", "diet", "main_ingredient", "method", "season"] as const;

/** 031_recipe_facet.sql, widened by 035_week_facet.sql: what a recipe is, one row a value. */
export const recipeFacet = sqliteTable(
  "recipe_facet",
  {
    recipeId: text("recipe_id")
      .notNull()
      .references(() => recipe.id, { onDelete: "cascade" }),
    layer: text("layer", { enum: FACET_LAYER_COLUMN }).notNull(),
    value: text("value").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.recipeId, t.layer, t.value] }),
    index("recipe_facet_layer_value").on(t.layer, t.value),
    check("recipe_facet_layer", sql`${t.layer} IN ('course', 'meal', 'week', 'cuisine', 'diet', 'main_ingredient', 'method', 'season')`),
  ]
);
