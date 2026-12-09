import { createServerFn } from "@tanstack/react-start";
import notebook from "../../db/models/notebook/repo";
import { deleteNoteSchema, saveNoteSchema } from "../../domain/notebook/notebook";
import { notFoundMiddleware } from "../../server/core/fn";

// The notebook (decisions.md row 262). Reads are GET, so the service worker
// keeps the last one for a phone away from home; writes come from each
// device's queue and are safe to send twice.

/** Every note, newest first. */
export const listNotes = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .handler(async () => notebook.list());

/** Write a note, new or edited; an edit older than the one stored is ignored. Returns the note as stored. */
export const saveNote = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(saveNoteSchema)
  .handler(async ({ data }) => notebook.save(data));

/** Delete a note; one already gone is fine. */
export const deleteNote = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(deleteNoteSchema)
  .handler(async ({ data }) => ({ deleted: notebook.remove(data.id) }));
