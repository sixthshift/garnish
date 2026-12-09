// A note in the household's notebook (decisions.md row 262): free text about
// anything to do with the kitchen, a dish to look up, a technique to try,
// something to buy. It links to nothing; the household resolves it by hand.

import { z } from "zod";

/** One note as the notebook shows it. `updatedAt` is the writing device's stamp of the last edit. */
export type Note = {
  id: string;
  text: string;
  createdAt: string;
  updatedAt: string;
};

/** The longest a note may be: a paragraph or two, not a recipe pasted whole. */
export const NOTE_MAX_LENGTH = 4000;

/** A note's text as stored: trimmed at its ends, its lines kept. Pure. */
export function cleanNoteText(text: string): string {
  return text.trim();
}

/** Writing a note, new or edited: the id the device gave it, its text, and when the device wrote it. */
export const saveNoteSchema = z.object({
  id: z.string().min(1),
  text: z.string().transform(cleanNoteText).pipe(z.string().min(1, "A note needs some text").max(NOTE_MAX_LENGTH)),
  at: z.string().datetime(),
  /** When the note was first written, for a note brought back by Undo; a new note is first written `at`. Used only when the note is not stored. */
  createdAt: z.string().datetime().optional(),
});
export type SaveNoteInput = z.input<typeof saveNoteSchema>;

/** Deleting a note: its id. Deleting one that is already gone is not an error. */
export const deleteNoteSchema = z.object({ id: z.string().min(1) });

/** Newest first, by when each note was first written; a tie by id, so the order is stable. Pure. */
export function byNewest(a: Note, b: Note): number {
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/** A run of a note's text: plain, or a web address to draw as a link. `at` is where it starts in the text. */
export type NotePart = { text: string; at: number; href?: string };

const URL_PATTERN = /https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]'’”]/g;

/** `text` cut into runs of plain text and web addresses. Pure. */
export function noteParts(text: string): NotePart[] {
  const parts: NotePart[] = [];
  let last = 0;
  for (const match of text.matchAll(URL_PATTERN)) {
    const start = match.index;
    if (start > last) parts.push({ text: text.slice(last, start), at: last });
    parts.push({ text: match[0], at: start, href: match[0] });
    last = start + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), at: last });
  return parts;
}
