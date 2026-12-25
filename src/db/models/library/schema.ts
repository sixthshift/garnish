import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { ingredientDefinition } from "../ingredientDefinition/schema";

/**
 * The household's corrections of how its definitions meet the library: a row says which entry a definition is about, or, with `entry` null,
 * that it is about none. A definition with no row is matched by its names. The
 * entry is a slug of the library, which is code, so nothing references it.
 */
export const definitionLibrary = sqliteTable("definition_library", {
  definitionId: text("definition_id")
    .primaryKey()
    .references(() => ingredientDefinition.id, { onDelete: "cascade" }),
  entry: text("entry"),
});
