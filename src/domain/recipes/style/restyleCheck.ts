// What is known of a filled form beside its author's recipe. Whether it says the same thing is a question of meaning, and a
// model answers it (src/server/ai/formCheck.ts). Here is what a lookup can answer: whether every ingredient line has one
// place, whether a step has anything to do, and which of the author's numbers cannot be found, for that reader to weigh.

import { z } from "zod";
import { stepActionSchema } from "../form";
import { factDiff } from "./facts";

/** A part as this check reads it: enough of the saved `Part` and the editor's `DraftPart` to serve both. */
export type OriginalPart = {
  name: string;
  ingredients: readonly {
    definition?: { name: string; pluralName?: string | null } | null;
    originalText?: string;
    note?: string;
    /** The row as the page renders it ("200 g spaghetti") but without its note, which a restyle writes afresh, where the caller can format one; `originalText` otherwise. */
    line?: string;
  }[];
  steps: readonly { title?: string; text: string; summary?: string }[];
};

/**
 * An action as the restyle answers it. Its `uses` name ingredient rows as a
 * part's `rows` do, by their place in the recipe, since a recipe not saved yet
 * has no row ids; the save turns them into ids. A row the recipe lacks is let
 * through here, to be reported (`structuralFindings`), and dropped by the save.
 */
export const restyledActionSchema = stepActionSchema.omit({ uses: true }).extend({
  uses: z.array(z.object({ row: z.number().int(), portion: z.string().default("") })).default([]),
});
export type RestyledAction = z.infer<typeof restyledActionSchema>;

/**
 * A step as the restyle answers it: the label and the actions, with the text
 * and supporting line they print. A step with no `actions` is in words: the
 * author's own, or one retyped by hand.
 */
export type RestyledStep = { title: string; text: string; summary: string; actions?: RestyledAction[] | null };

/** A recipe's note: a title, '' when it has none, and its words. */
export type NoteWords = { title: string; text: string };

/**
 * A note an import left. `id` is what the actions that point at it name (`noteIds`), and what it is saved under; `rows` are
 * the ingredient rows that point at it, by their place in the recipe, since they have no ids yet.
 */
export type LeftNote = NoteWords & { id?: string; rows?: readonly number[] };

/**
 * What the restyle says of the recipe as a whole: the special gear it needs, and how it keeps, a line each. `notes` is
 * what is left of the author's notes once an import has put the rest where it is needed; without it the recipe's notes stay as they are.
 */
export type RestyledLists = { equipment: readonly string[]; keeping: readonly string[]; notes?: readonly LeftNote[] };

/** A note on one line: "Make ahead: Marinate the lamb in the morning." Pure. */
export const noteLine = ({ title, text }: NoteWords): string => [title, text].filter((words) => words.trim() !== "").join(": ");

/** A recipe in the form as it would be saved: its parts, and what is said of the whole. */
export type RestyledRecipe = { parts: RestyledPart[] } & RestyledLists;

/**
 * A part as the restyle answers it. `rows` are the ingredient rows it holds, in
 * its order, each named by its place in the recipe's rows read part by part
 * from 0; `notes` is one note per entry of `rows`. The rows themselves are the
 * author's and the pass never sees their quantities to rewrite, so it can move
 * a row to another part, or reorder it, and say how it is prepared, but not
 * change it: naming a row by number is what makes a
 * changed row impossible rather than merely forbidden.
 */
export type RestyledPart = {
  name: string;
  rows: readonly number[];
  notes: readonly string[];
  steps: readonly RestyledStep[];
};

/** Each part's rows as they stand, by their place in the recipe: what an answer that moved nothing says. Pure. */
export function rowsInPlace(parts: readonly { ingredients: readonly unknown[] }[]): number[][] {
  let next = 0;
  return parts.map((part) => part.ingredients.map(() => next++));
}

/**
 * Whether an answer keeps the recipe's parts as they are: as many, with the
 * same names, each holding its own rows in its own order. Any other laid the
 * recipe out afresh. Pure.
 */
export function keepsLayout(original: readonly OriginalPart[], restyled: readonly Pick<RestyledPart, "name" | "rows">[]): boolean {
  if (original.length !== restyled.length) return false;
  const fold = (name: string) => name.trim().toLowerCase();
  const inPlace = rowsInPlace(original);
  return original.every(
    (part, p) =>
      fold(part.name) === fold(restyled[p]!.name) &&
      inPlace[p]!.length === restyled[p]!.rows.length &&
      inPlace[p]!.every((row, i) => restyled[p]!.rows[i] === row)
  );
}

/** Whether the answer places every one of `count` rows exactly once, with a note for each. Pure. */
export function placesEveryRow(count: number, restyled: readonly Pick<RestyledPart, "rows" | "notes">[]): boolean {
  const seen = new Set<number>();
  for (const part of restyled) {
    if (part.notes.length !== part.rows.length) return false;
    for (const row of part.rows) {
      if (!Number.isInteger(row) || row < 0 || row >= count || seen.has(row)) return false;
      seen.add(row);
    }
  }
  return seen.size === count;
}

/** What a finding is. `reading` only reads badly, so it never holds a form back. */
export const FINDING_KINDS = ["lost", "changed", "added", "reading"] as const;

/** One difference between the author's recipe and the form. */
export const formFindingSchema = z.object({
  kind: z.enum(FINDING_KINDS),
  /** The words it is about: the author's for what was lost or changed, the form's otherwise. */
  quote: z.string().trim(),
  /** What is wrong, in a sentence the household reads. */
  problem: z.string().trim().min(1),
  /** What to do about it, for the model that corrects the form. */
  fix: z.string().trim(),
  /** The form's step it is on, by its number through the recipe; 0 for none. */
  step: z.number().int().min(0),
  /** The form's ingredient line it is on, by its number through the form's parts; 0 for none. */
  line: z.number().int().min(0).default(0),
});
export type FormFinding = z.infer<typeof formFindingSchema>;

/**
 * The verdict on a form. `ok` is the gate: it was read against the author's
 * recipe and nothing was lost, changed or added. `unread` is why it could not
 * be read, and then `findings` is only what a lookup found.
 */
export type RestyleCheck = { ok: boolean; findings: FormFinding[]; unread: string | null };

/** Whether a finding changes what the cook does, so that the form must not be saved with nobody looking. */
export const isSerious = ({ kind }: Pick<FormFinding, "kind">) => kind !== "reading";

/** What is wrong with a form's shape, whatever it says. Pure. */
export function structuralFindings(original: readonly OriginalPart[], restyled: readonly RestyledPart[]): FormFinding[] {
  const count = original.reduce((sum, part) => sum + part.ingredients.length, 0);
  const found: FormFinding[] = [];
  if (!placesEveryRow(count, restyled))
    found.push({
      kind: "lost",
      quote: "",
      problem: "An ingredient line is missing, or is there twice.",
      fix: "Place every ingredient line exactly once, by its number.",
      step: 0,
      line: 0,
    });
  if (original.some((part) => part.steps.length > 0) && !restyled.some((part) => part.steps.some((step) => step.text.trim() !== "")))
    found.push({ kind: "lost", quote: "", problem: "The whole method is missing.", fix: "Fill in every step of the author's method.", step: 0, line: 0 });
  let n = 0;
  for (const step of restyled.flatMap((part) => part.steps)) {
    n += 1;
    if (step.text.trim() === "")
      found.push({
        kind: "reading",
        quote: step.title,
        problem: "This step says nothing to do.",
        fix: "Give it its actions, or join it to the step it belongs to.",
        step: n,
        line: 0,
      });
    const stray = (step.actions ?? []).flatMap((action) => action.uses).find(({ row }) => row < 0 || row >= count);
    if (stray !== undefined)
      found.push({
        kind: "reading",
        quote: "",
        problem: `This step uses ingredient ${stray.row + 1}, which the recipe does not have.`,
        fix: "Name the line by its number in the recipe, or leave it out.",
        step: n,
        line: 0,
      });
  }
  return found;
}

/**
 * The author's numbers that cannot be found in the form, as the author wrote
 * them. An ingredient line's own amount cannot change, so it counts for both;
 * its note is written afresh and does not. A figure said in both systems is
 * found in either. A lookup only: whether one that is missing matters is the
 * reader's to say. `held` is the equipment, keeping and notes the author's recipe has. Pure.
 */
export function unfoundNumbers(
  original: readonly OriginalPart[],
  restyled: RestyledRecipe,
  held: readonly string[] = [],
  /** The recipe's ingredient lines as the form prints them. */
  printed: readonly string[] = []
): string[] {
  const said = (steps: readonly { title?: string; text: string; summary?: string }[]) =>
    steps.flatMap((step) => [step.title ?? "", step.text, step.summary ?? ""]);
  const rows = original.flatMap((part) => part.ingredients);
  const lines = rows.map((row) => row.line ?? row.originalText ?? "");
  const before = [...original.flatMap((part) => said(part.steps)), ...rows.map((row) => row.note ?? ""), ...held, ...lines];
  const after = [
    ...restyled.parts.flatMap((part) => [...said(part.steps), ...part.notes]),
    ...restyled.equipment,
    ...restyled.keeping,
    ...(restyled.notes ?? []).map(noteLine),
    ...lines,
    ...printed,
  ];
  return factDiff(
    before,
    after,
    rows.map((row, i) => `${lines[i]}, ${row.note ?? ""}`)
  );
}
