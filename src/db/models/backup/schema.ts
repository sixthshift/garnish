import { integer, sqliteTable } from "drizzle-orm/sqlite-core";

/** How many restores the database has had (039_restore_generation.sql): one row, id 1. */
export const restoreGeneration = sqliteTable("restore_generation", {
  id: integer("id").primaryKey(),
  generation: integer("generation").notNull().default(0),
});
