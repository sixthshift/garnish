// The Style space's model: the author's parts, the restyle's answer, and which of the two the household saves. Pure.

import { formProblem, printable } from "../../draft";
import { printStep, type StepAction } from "../../form";
import { formatIngredient } from "../../ingredient";
import { type Alternative, alternativeText } from "../../recipe";
import {
  type FormFinding,
  inHouseUnits,
  isSerious,
  keepsLayout,
  type NoteWords,
  type RestyleCheck,
  type RestyledAction,
  type RestyledPart,
  type RestyledRecipe,
  type RestyledStep,
  restyledActionSchema,
  rowsInPlace,
} from "../../style";

/** A part as the space is given it: a saved recipe's, or an import's before it is saved, whose rows may have no ids yet. */
export type StyleSourcePart = {
  name: string;
  ingredients: readonly (Parameters<typeof formatIngredient>[0] & { id?: string; alternatives?: readonly Alternative[] })[];
  steps: readonly { title?: string; text: string; summary?: string; actions?: readonly StepAction[] | null }[];
};

/** The recipe as it stands, in its author's words or, restyled before, in the form. */
export type StyleSource = {
  parts: readonly StyleSourcePart[];
  equipment?: readonly string[];
  keeping?: readonly string[];
  notes?: readonly NoteWords[];
};

/**
 * What the restyle answers, as `restyleSteps` and `restyleDraft` return it:
 * the recipe in the form, what a second reading found in it, and each time it
 * was sent back with what was found and whether that revision was taken.
 */
export type StyleAnswer = RestyledRecipe & {
  check: RestyleCheck;
  revisions?: readonly { problems: readonly string[]; taken: boolean }[];
};

/** A finding and where the page shows it: on a step (`stepKey`), on an ingredient line by its place in the recipe, or, null, on the whole. */
export type PlacedFinding = FormFinding & { at: { step: string } | { row: number } | null };

/** Which version of the recipe the household is saving. */
export type Choice = "rewrite" | "original";

/** The rewritten steps as edited in place, in the form or in words, keyed by the rewrite's own part and step (`stepKey`). */
export type StepEdits = Readonly<Record<string, RestyledStep>>;

/** A saved action as a restyle has one, the rows it uses named by their place in the recipe rather than by id. Pure. */
function placedAction(action: StepAction, places: ReadonlyMap<string | undefined, number>): RestyledAction {
  const uses = action.uses.flatMap(({ ingredientId, portion }) => {
    const row = places.get(ingredientId);
    return row === undefined ? [] : [{ row, portion }];
  });
  return { ...action, uses };
}

/** The recipe as it stands in the answer's shape: each part its own rows, notes and steps, a step in the form with its actions. Pure. */
export function asWritten({ parts, equipment = [], keeping = [] }: StyleSource): RestyledRecipe {
  const inPlace = rowsInPlace(parts);
  const places = new Map(parts.flatMap((part) => part.ingredients).map((row, i) => [row.id, i] as const));
  return {
    parts: parts.map((part, p) => ({
      name: part.name,
      rows: inPlace[p]!,
      notes: part.ingredients.map((row) => row.note ?? ""),
      steps: part.steps.map((step) => ({
        title: step.title ?? "",
        text: step.text,
        summary: step.summary ?? "",
        actions: step.actions?.map((action) => placedAction(action, places)) ?? null,
      })),
    })),
    equipment,
    keeping,
  };
}

/** The key of step `step` of part `part` in `StepEdits`. */
export function stepKey(part: number, step: number): string {
  return `${part}.${step}`;
}

/**
 * Every ingredient line of the recipe in order, which both versions name by
 * number: without its note, since the note is what the restyle may rewrite and
 * is shown on its own. The rewrite's are in metric, as saving it makes them. Pure.
 */
export function linesOf(parts: readonly StyleSourcePart[], version: Choice = "original"): string[] {
  return parts.flatMap((part) =>
    part.ingredients.map((row) => formatIngredient({ ...row, ...(version === "rewrite" && inHouseUnits(row)), note: "" }).trim() || row.originalText)
  );
}

/** What each of those lines can be made with instead, as the recipe page says it: "or 250 ml milk and 1 tbsp lemon juice · for baking". Pure. */
export function swapsOf(parts: readonly StyleSourcePart[], version: Choice = "original"): string[][] {
  return parts.flatMap((part) =>
    part.ingredients.map((row) => {
      const line = { ...row, ...(version === "rewrite" && inHouseUnits(row)) } as Parameters<typeof alternativeText>[0];
      return (row.alternatives ?? []).map((alt) => `or ${alternativeText(line, alt)}${alt.note === "" ? "" : ` · ${alt.note}`}`);
    })
  );
}

/**
 * The author's version with each ingredient line in the page's own words, for
 * an import, whose other version is what was made of them: `lines` is every
 * line by its place, as `linesOf` gives them. A line read as several
 * ingredients is said once, and one with no words of a page's behind it (added
 * in the editor) as it reads. Pure.
 */
export function inPageWords(author: RestyledRecipe, parts: readonly StyleSourcePart[], lines: readonly string[]): { author: RestyledRecipe; lines: string[] } {
  const rows = parts.flatMap((part) => part.ingredients);
  const page = (row: number) => rows[row]?.originalText.trim() ?? "";
  const reading = (row: number) => JSON.stringify([lines[row], rows[row]?.note, rows[row]?.definition?.name]);
  // Two rows of the same words are one line read as several, unless they read the same: then the page says it twice.
  const again = (row: number, before: number | undefined) =>
    before !== undefined && page(row) !== "" && page(row) === page(before) && reading(row) !== reading(before);
  return {
    author: {
      ...author,
      parts: author.parts.map((part) => {
        const kept = part.rows.flatMap((row, i) => (again(row, part.rows[i - 1]) ? [] : [{ row, note: page(row) === "" ? (part.notes[i] ?? "") : "" }]));
        return { ...part, rows: kept.map(({ row }) => row), notes: kept.map(({ note }) => note) };
      }),
    },
    lines: lines.map((line, row) => page(row) || line),
  };
}

/** Whether two steps are one and the same: the same words, printed from the same actions where they have any, so there is nothing to choose between. Pure. */
export function sameStep(a: RestyledStep, b: RestyledStep): boolean {
  // Parsed, so the fields are in one order whoever wrote them.
  const form = ({ actions }: RestyledStep) => JSON.stringify((actions ?? []).map((action) => restyledActionSchema.parse(action)));
  return a.title.trim() === b.title.trim() && a.text.trim() === b.text.trim() && a.summary.trim() === b.summary.trim() && form(a) === form(b);
}

/**
 * The places of the ingredient lines a person has changed since the form was
 * filled: `now` is the recipe's parts as they stand, the same lines as `filled`. Pure.
 */
export function linesChanged(filled: readonly StyleSourcePart[], now: readonly StyleSourcePart[]): ReadonlySet<number> {
  const rows = now.flatMap((part) => part.ingredients);
  return new Set(filled.flatMap((part) => part.ingredients).flatMap((row, i) => (JSON.stringify(row) === JSON.stringify(rows[i]) ? [] : [i])));
}

/** The answer with the note of each line a person has changed as they left it, not as the form has it. Pure. */
export function withChangedNotes(answer: StyleAnswer, now: readonly StyleSourcePart[], changed: ReadonlySet<number>): StyleAnswer {
  if (changed.size === 0) return answer;
  const rows = now.flatMap((part) => part.ingredients);
  const parts = answer.parts.map((part) => ({
    ...part,
    notes: part.notes.map((note, i) => (changed.has(part.rows[i]!) ? (rows[part.rows[i]!]?.note ?? "") : note)),
  }));
  return { ...answer, parts };
}

/** A finding as the house style's version says it: the step it is on, then what differs. Pure. */
export function findingMessage({ step, problem }: FormFinding): string {
  return step > 0 ? `Step ${step}: ${problem}` : problem;
}

/**
 * What is still to look at, each where it is: the findings but those on a step
 * or an ingredient line the household has since edited, which is its answer to
 * them. An edit is not read again, since what a person writes is theirs to
 * decide. One that names no step or line there is, is about the whole. Pure.
 */
export function findingsLeft(answer: StyleAnswer, edits: StepEdits, changed: ReadonlySet<number> = new Set()): PlacedFinding[] {
  const keys = answer.parts.flatMap((part, p) => part.steps.map((_, s) => stepKey(p, s)));
  const rows = answer.parts.flatMap((part) => part.rows);
  return answer.check.findings.flatMap((finding) => {
    const key = keys[finding.step - 1];
    const row = rows[finding.line - 1];
    if ((key !== undefined && key in edits) || (row !== undefined && changed.has(row))) return [];
    return [{ ...finding, at: key !== undefined ? { step: key } : row !== undefined ? { row } : null }];
  });
}

/** What saving the rewrite as it stands would lose, change or add, for beside Save; null when nothing. Pure. */
export function saveWarning(findings: readonly FormFinding[]): string | null {
  const serious = findings.filter(isSerious);
  if (serious.length === 0) return null;
  return serious.length === 1 ? findingMessage(serious[0]!) : `This differs from the original in ${serious.length} places. Each is marked in the recipe.`;
}

/** A step of the rewrite as edited, if it was: one still in the form with the words it now prints, which is what the check reads. Pure. */
function edited(step: RestyledStep, edits: StepEdits, key: string): RestyledStep {
  const edit = edits[key];
  if (edit === undefined) return { ...step };
  return edit.actions?.length ? { ...edit, ...printStep(printable(edit.actions)) } : edit;
}

/** Why the recipe cannot be saved yet: a line of a step's form left empty, by the step's number on the page. Null when it can. Pure. */
export function unfinishedLine(recipe: RestyledRecipe): string | null {
  for (const [i, step] of recipe.parts.flatMap((part) => part.steps).entries()) {
    const problem = formProblem(step.actions ?? []);
    if (problem !== null) return `Step ${i + 1}, ${problem}.`;
  }
  return null;
}

/**
 * What Save would write of the rewrite: its parts, any step
 * edited here as edited, with its equipment and keeping and, from an import, what it left of the author's notes. A rewrite that kept the layout keeps each
 * part's own name and rows, and a part it gave no steps keeps the author's. Pure.
 */
export function assemble(source: StyleSource, answer: StyleAnswer, edits: StepEdits): RestyledRecipe {
  const { equipment, keeping, notes } = answer;
  const lists = { equipment, keeping, ...(notes && { notes }) };
  const steps = (part: RestyledPart, p: number) => part.steps.map((step, s) => edited(step, edits, stepKey(p, s)));
  if (!keepsLayout(source.parts, answer.parts)) return { parts: answer.parts.map((part, p) => ({ ...part, steps: steps(part, p) })), ...lists };
  const parts = asWritten(source).parts.map((part, p) => {
    const rewrite = answer.parts[p]!;
    return { ...part, notes: rewrite.notes, steps: rewrite.steps.length === 0 ? part.steps : steps(rewrite, p) };
  });
  return { parts, ...lists };
}

/** Whether two sets of notes say the same, whatever their ids. Pure. */
export function sameNotes(a: readonly NoteWords[] = [], b: readonly NoteWords[] = []): boolean {
  return a.length === b.length && a.every(({ title, text }, i) => title === b[i]!.title && text === b[i]!.text);
}

/** Whether `next` says anything the recipe as it stands does not, its equipment and keeping and the units of its lines included: false when there is nothing to write. Pure. */
export function changesAnything(source: StyleSource, next: RestyledRecipe): boolean {
  if (!keepsLayout(source.parts, next.parts)) return true;
  if (linesOf(source.parts).join("\n") !== linesOf(source.parts, "rewrite").join("\n")) return true;
  const now = asWritten(source);
  const differ = (a: readonly string[], b: readonly string[]) => a.length !== b.length || a.some((line, i) => line.trim() !== b[i]!.trim());
  if (next.notes && !sameNotes(source.notes, next.notes)) return true;
  if (differ(now.equipment, next.equipment) || differ(now.keeping, next.keeping)) return true;
  return now.parts.some((part, p) => {
    const { steps, notes } = next.parts[p]!;
    return steps.length !== part.steps.length || part.steps.some((step, s) => !sameStep(step, steps[s]!)) || differ(part.notes, notes);
  });
}

/** A part's heading: its name, or "Method" for the unnamed main body. */
export function partHeading(name: string): string {
  return name.trim() === "" ? "Method" : name.trim();
}

/**
 * An assembled recipe as `applyRestyle` and `createRestyledRecipe` take it: plain
 * copies, since the answer's lists are read-only. A step in the form is sent without words, as the editor sends one, so that a
 * page left open while the printer changed is not taken for someone retyping every step. Pure.
 */
export function forSaving({ parts, equipment, keeping, notes }: RestyledRecipe) {
  return {
    parts: parts.map((part) => ({
      name: part.name,
      rows: [...part.rows],
      notes: [...part.notes],
      steps: part.steps.map((step) => (step.actions?.length ? { ...step, text: "", summary: "" } : { ...step })),
    })),
    equipment: [...equipment],
    keeping: [...keeping],
    ...(notes && { notes: notes.map(({ rows, ...note }) => ({ ...note, ...(rows && { rows: [...rows] }) })) }),
  };
}
