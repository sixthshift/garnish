import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { nowUtc } from "../columns";

/**
 * One note in the household's notebook (042_notebook.sql): free text and its
 * stamps. The id is the writing device's, and `updatedAt` is that device's
 * stamp of the edit, so the later edit wins.
 */
export const notebookNote = sqliteTable(
  "notebook_note",
  {
    id: text("id").primaryKey(),
    text: text("text").notNull(),
    createdAt: text("created_at").notNull().default(nowUtc),
    updatedAt: text("updated_at").notNull().default(nowUtc),
  },
  (t) => [index("notebook_note_created_at").on(t.createdAt)]
);
