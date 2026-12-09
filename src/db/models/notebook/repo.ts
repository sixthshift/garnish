import type { Database } from "bun:sqlite";
import { desc, eq, sql } from "drizzle-orm";
import type { Note } from "../../../domain/notebook/notebook";
import { lazy } from "../../../lib/lazy";
import { getDb } from "../../../server/core/db";
import { orm } from "../../connection/client";
import { notebookNote } from "./schema";

/** A note to write: the device's id for it, its clean text, and the device's stamp of the write. */
export type NoteWrite = { id: string; text: string; at: string; createdAt?: string | undefined };

export function notebookRepository(db: Database) {
  const dz = orm(db);

  function get(id: string): Note | null {
    return dz.select().from(notebookNote).where(eq(notebookNote.id, id)).get() ?? null;
  }

  return {
    /** Every note, newest first. */
    list(): Note[] {
      return dz.select().from(notebookNote).orderBy(desc(notebookNote.createdAt), notebookNote.id).all();
    },

    get,

    /**
     * Write a note: a new id adds it, stamped `at`; a known id takes the text
     * when `at` is later than the edit it holds, and otherwise keeps what it
     * has, so the later edit wins whichever device sends last. `createdAt`
     * (a note brought back by Undo) is used only when adding. Sending the same
     * write twice changes nothing. Returns the note as stored.
     */
    save({ id, text, at, createdAt }: NoteWrite): Note {
      dz.insert(notebookNote)
        .values({ id, text, createdAt: createdAt ?? at, updatedAt: at })
        .onConflictDoUpdate({
          target: notebookNote.id,
          set: { text, updatedAt: at },
          setWhere: sql`${notebookNote.updatedAt} < ${at}`,
        })
        .run();
      return get(id)!;
    },

    /** Delete a note. True when there was one; deleting one already gone is false, not an error. */
    remove(id: string): boolean {
      return dz.delete(notebookNote).where(eq(notebookNote.id, id)).returning({ id: notebookNote.id }).all().length > 0;
    },
  };
}

export type NotebookRepository = ReturnType<typeof notebookRepository>;

/** The repository over the application database. Tests build their own with `notebookRepository(db)`. */
export default lazy(getDb, notebookRepository);
