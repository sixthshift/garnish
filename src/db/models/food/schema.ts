import { sql } from "drizzle-orm";
import { check, index, real, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";
import type { CheckIn } from "../../../domain/recipes/reference";
import { aisle } from "../aisle/schema";
import { recipe } from "../recipe/schema";
import { unit } from "../unit/schema";

export const food = sqliteTable(
  "food",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull().unique(), // COLLATE NOCASE in the SQL; Drizzle has no collation builder
    pluralName: text("plural_name"),
    /** JSON array of strings; `{ mode: "json" }` parses and serialises it. */
    aliases: text("aliases", { mode: "json" }).$type<string[]>().notNull().default([]),
    aisleId: text("aisle_id").references(() => aisle.id, { onDelete: "set null" }),
    /** The recipe that makes this food: a row using it is a sub-recipe (docs/understanding/scaling.md). */
    recipeId: text("recipe_id").references(() => recipe.id, { onDelete: "set null" }),
    /** How long the list assumes the food is in the house after `lastGotAt` (src/domain/recipes/reference/checkIn.ts); NULL lists it every time. */
    checkIn: text("check_in").$type<CheckIn>(),
    /** When the food was last ticked off the shopping list or said to be in the house; NULL until it is. */
    lastGotAt: text("last_got_at"),
    /** File name under `data/images/foods/`, or NULL for a food with no picture. */
    image: text("image"),
  },
  (t) => [
    index("food_aisle_id").on(t.aisleId),
    index("food_recipe_id").on(t.recipeId),
    check("food_check_in", sql`${t.checkIn} IN ('2w', '1m', '3m', '6m', 'never')`),
  ]
);

/**
 * "1 cup of plain flour is 125 g". The conversion hangs
 * off the food because the answer depends on the ingredient, not on the unit;
 * `unit.standardQuantity` / `unit.standardUnitId` keep the unit-to-unit ones.
 * Both units cascade: a conversion missing a side is not a conversion.
 */
export const foodConversion = sqliteTable(
  "food_conversion",
  {
    id: text("id").primaryKey(),
    foodId: text("food_id")
      .notNull()
      .references(() => food.id, { onDelete: "cascade" }),
    unitId: text("unit_id")
      .notNull()
      .references(() => unit.id, { onDelete: "cascade" }),
    quantity: real("quantity").notNull(),
    toUnitId: text("to_unit_id")
      .notNull()
      .references(() => unit.id, { onDelete: "cascade" }),
    toQuantity: real("to_quantity").notNull(),
  },
  (t) => [
    index("food_conversion_food_id").on(t.foodId),
    index("food_conversion_unit_id").on(t.unitId),
    index("food_conversion_to_unit_id").on(t.toUnitId),
    check("conversion_quantity_positive", sql`${t.quantity} > 0`),
    check("conversion_to_quantity_positive", sql`${t.toQuantity} > 0`),
    check("conversion_units_differ", sql`${t.unitId} <> ${t.toUnitId}`),
    unique("food_conversion_food_id_unit_id_to_unit_id").on(t.foodId, t.unitId, t.toUnitId),
  ]
);

/**
 * A size the food is sold in: `quantity` of `unitId`, or of the food itself
 * when `unitId` is null ("each"). The shopping list rounds a line up to whole
 * packs of these.
 */
export const foodPack = sqliteTable(
  "food_pack",
  {
    id: text("id").primaryKey(),
    foodId: text("food_id")
      .notNull()
      .references(() => food.id, { onDelete: "cascade" }),
    quantity: real("quantity").notNull(),
    unitId: text("unit_id").references(() => unit.id, { onDelete: "cascade" }),
    /** What a shop calls this size, singular: "head", "bunch", "jar". Empty says it by its amount. */
    name: text("name").notNull().default(""),
  },
  (t) => [index("food_pack_food_id").on(t.foodId), index("food_pack_unit_id").on(t.unitId), check("pack_quantity_positive", sql`${t.quantity} > 0`)]
);
