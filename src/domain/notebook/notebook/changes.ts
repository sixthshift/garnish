// The notebook's writes as a queue (decisions.md row 262). Every write, online
// or not, is queued on the device first and sent from the queue, so a note
// written in the car park is on the page at once and lands when the phone is
// back on the home network. Each note's last word is all the server needs, so
// the queue keeps one change a note.

import { byNewest, type Note } from "./note";

/**
 * One pending write: a note saved (new or edited) or deleted, stamped when the
 * device made it. A save may carry when the note was first written, which a
 * note brought back by Undo keeps, so it returns to its place in the list.
 */
export type NotebookChange = { kind: "save"; id: string; text: string; at: string; createdAt?: string } | { kind: "delete"; id: string; at: string };

function isChange(value: unknown): value is NotebookChange {
  if (typeof value !== "object" || value === null) return false;
  const { kind, id, text, at, createdAt } = value as Record<string, unknown>;
  if (typeof id !== "string" || typeof at !== "string") return false;
  if (kind === "save") return typeof text === "string" && (createdAt === undefined || typeof createdAt === "string");
  return kind === "delete";
}

/** A queue parsed out of whatever was stored; anything unrecognised is dropped. Pure. */
export function parseChanges(value: unknown): NotebookChange[] {
  return Array.isArray(value) ? value.filter(isChange) : [];
}

/** `queue` with `change` as its note's last word: anything pending for the same note is replaced, and the change goes to the end. Pure. */
export function queueChange(queue: readonly NotebookChange[], change: NotebookChange): NotebookChange[] {
  return [...queue.filter((pending) => pending.id !== change.id), change];
}

/**
 * The notes as the household should see them: the last read from the server
 * (or the service worker's copy of it) with every pending change applied. A
 * save edits its note, or adds it when it is new here; a delete takes it off.
 * Newest first. Pure.
 */
export function applyChanges(notes: readonly Note[], queue: readonly NotebookChange[]): Note[] {
  const byId = new Map(notes.map((note) => [note.id, note]));
  for (const change of queue) {
    if (change.kind === "delete") {
      byId.delete(change.id);
      continue;
    }
    const current = byId.get(change.id);
    byId.set(
      change.id,
      current
        ? { ...current, text: change.text, updatedAt: change.at }
        : { id: change.id, text: change.text, createdAt: change.createdAt ?? change.at, updatedAt: change.at }
    );
  }
  return [...byId.values()].sort(byNewest);
}

/** "1 change waiting" / "3 changes waiting"; empty for none. Pure. */
export function waitingLabel(count: number): string {
  if (count <= 0) return "";
  return `${count} ${count === 1 ? "change" : "changes"} waiting`;
}
