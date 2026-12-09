import type { Note } from "../notebook";

/** What either layout of the Notebook page draws from, and what it reports back. */
export type NotebookViewProps = {
  /** The notes with this device's pending changes applied, newest first. */
  notes: Note[];
  /** How many changes are waiting to be sent. */
  pending: number;
  /** True when the notes could not be read (away from home and never read here): only this device's own are shown. */
  unread: boolean;
  onAdd: (text: string) => void;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
};

/** The add box's prompt: what a note can be. */
export const ADD_PLACEHOLDER = "A dish to look up, a technique to try, something to buy…";

/** What an empty notebook says. */
export const EMPTY_TEXT = "Nothing jotted down yet. Write anything here and sort it out later.";

/** What the page says when the notes could not be read. */
export const UNREAD_TEXT = "Can't reach garnish to show the notebook. Anything you write here is kept on this device and added when you're back home.";
