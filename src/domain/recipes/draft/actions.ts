// Editing a step's form: its actions and their notes. A step in the form is
// its actions and nothing else: its words are '' in the draft and printed
// wherever they are shown, so an edit is always to an action. The list helpers
// are generic over what an action's `uses` holds, since a restyle not saved yet
// names its rows by place rather than by id, and none of them touches `uses`.
import { moveItem } from "../../../lib/lists";
import { type ActionNote, type ActionWords, printStep, type StepAction } from "../form";
import type { DraftStep } from "./types";

/** What an editor hands back for a step: in the form, with '' for its words, or in words, with no actions. */
export type StepEdit<A extends ActionWords = StepAction> = { title: string; text: string; summary: string; actions: A[] | null };

/** The fields of an action typed or chosen one at a time. */
export type ActionFields = Omit<ActionWords, "notes">;

/** The step's actions, or null for a step in words. A draft's are whole: they came through the schema or `addAction`. Pure. */
export function stepActions(step: DraftStep): StepAction[] | null {
  return step.actions && step.actions.length > 0 ? (step.actions as StepAction[]) : null;
}

/** The step's words as it reads: what its actions print, or its own. Pure. */
export function stepWords(step: DraftStep): { text: string; summary: string } {
  const actions = stepActions(step);
  return actions ? printStep(printable(actions)) : { text: step.text ?? "", summary: step.summary ?? "" };
}

/** A step holding `actions`; with the last of them gone, an empty step in words. Pure. */
export function formedEdit<A extends ActionWords>(title: string, actions: readonly A[]): StepEdit<A> {
  return { title, text: "", summary: "", actions: actions.length === 0 ? null : [...actions] };
}

/** The step turned into words: what its actions print, warnings in the text and every other note in the supporting line, and no actions. Pure. */
export function asPlainText<A extends ActionWords>(title: string, actions: readonly A[]): StepEdit<A> {
  return { title, ...printStep(printable(actions)), actions: null };
}

/** The actions with `patch` over the fields of action `at`. An out-of-range index changes nothing. Pure. */
export function updateAction<A extends ActionWords>(actions: readonly A[], at: number, patch: Partial<ActionFields>): A[] {
  return actions.map((action, i) => (i === at ? { ...action, ...patch } : action));
}

/** The actions with a blank one after action `after`; -1 puts it first. Pure. */
export function addAction<A extends ActionWords>(actions: readonly A[], after: number): A[] {
  const blank = { say: "", heat: "", during: "", until: "", time: "", when: "", repeat: "", wait: "none", uses: [], notes: [] };
  // It uses no rows, so it is an action whichever way `uses` names them.
  return [...actions.slice(0, after + 1), blank as unknown as A, ...actions.slice(after + 1)];
}

/** The actions without action `at`, and so without the notes and rows it had. Pure. */
export function removeAction<A extends ActionWords>(actions: readonly A[], at: number): A[] {
  return actions.filter((_, i) => i !== at);
}

/** The actions with action `from` moved to `to`. Same rules as `moveItem`. Pure. */
export function moveAction<A extends ActionWords>(actions: readonly A[], from: number, to: number): A[] {
  return moveItem(actions, from, to);
}

const withNotes = <A extends ActionWords>(actions: readonly A[], at: number, change: (notes: ActionNote[]) => ActionNote[]): A[] =>
  actions.map((action, i) => (i === at ? { ...action, notes: change(action.notes) } : action));

/** The actions with a blank note of `kind` after action `at`'s others. Pure. */
export function addActionNote<A extends ActionWords>(actions: readonly A[], at: number, kind: ActionNote["kind"]): A[] {
  return withNotes(actions, at, (notes) => [...notes, { kind, text: "" }]);
}

/** The actions with `patch` over note `ni` of action `at`. Pure. */
export function updateActionNote<A extends ActionWords>(actions: readonly A[], at: number, ni: number, patch: Partial<ActionNote>): A[] {
  return withNotes(actions, at, (notes) => notes.map((note, i) => (i === ni ? { ...note, ...patch } : note)));
}

/** The actions without note `ni` of action `at`. Pure. */
export function removeActionNote<A extends ActionWords>(actions: readonly A[], at: number, ni: number): A[] {
  return withNotes(actions, at, (notes) => notes.filter((_, i) => i !== ni));
}

const blank = (text: string) => text.trim() === "";

/** The actions there is something to print of: one with nothing to do yet, and a note with nothing in it, are left out until they are written. Pure. */
export function printable<A extends ActionWords>(actions: readonly A[]): A[] {
  return actions
    .filter((action) => !blank(action.say))
    .map((action) => (action.notes.some((note) => blank(note.text)) ? { ...action, notes: action.notes.filter((note) => !blank(note.text)) } : action));
}

export const NOTHING_TO_DO = "say what to do, or remove the line";
export const EMPTY_NOTE = "write the note, or remove it";

/** Why an action cannot be saved as it stands, or null. Its own words come before its notes'. Pure. */
export function actionProblem(action: ActionWords): string | null {
  if (blank(action.say)) return NOTHING_TO_DO;
  return action.notes.some((note) => blank(note.text)) ? EMPTY_NOTE : null;
}

/** The first line of a step that cannot be saved, worded with its place: "line 2: say what to do, or remove the line". Null when all can. Pure. */
export function formProblem(actions: readonly ActionWords[]): string | null {
  for (const [i, action] of actions.entries()) {
    const problem = actionProblem(action);
    if (problem !== null) return `line ${i + 1}: ${problem}`;
  }
  return null;
}
