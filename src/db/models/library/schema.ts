import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { food } from "../food/schema";

/**
 * The household's corrections of how its foods meet the library (decisions.md
 * row 233): a row says which entry a food is about, or, with `entry` null,
 * that it is about none. A food with no row is matched by its names. The
 * entry is a slug of the library, which is code, so nothing references it.
 */
export const foodLibrary = sqliteTable("food_library", {
  foodId: text("food_id")
    .primaryKey()
    .references(() => food.id, { onDelete: "cascade" }),
  entry: text("entry"),
});
