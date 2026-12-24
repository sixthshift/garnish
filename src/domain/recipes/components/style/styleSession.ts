// The Style space's model: the author's parts, the restyle's answer, and which of the two the household saves. Pure.

import { formProblem, printable } from "../../draft";
import { printStep, type StepAction } from "../../form";
import { formatIngredient } from "../../ingredient";
import { checkHeld, type HeldTo, type RestyledRecipe } from "../../restyle";
import {
  keepsLayout,
  type PartRestyleCheck,
  type RestyleCheck,
  type RestyledAction,
  type RestyledPart,
  type RestyledStep,
  restyledActionSchema,
  rowsInPlace,
} from "../../style";

/** A part as the space is given it: a saved recipe's, or an import's before it is saved, whose rows may have no ids yet. */
export type StyleSourcePart = {
  name: string;
  ingredients: readonly (Parameters<typeof formatIngredient>[0] & { id?: string })[];
  steps: readonly { title?: string; text: string; summary?: string; actions?: readonly StepAction[] | null }[];
};

/** The recipe as it stands, in its author's words or, restyled before, in the form. */
export type StyleSource = { parts: readonly StyleSourcePart[]; equipment?: readonly string[]; keeping?: readonly string[] };

/**
 * What the restyle answers, as `restyleSteps` and `restyleDraft` return it:
 * the recipe in the form and the check over it, what it was held to, and each
 * time it was sent back with what the checks found and whether that revision
 * was taken.
 */
export type StyleAnswer = RestyledRecipe & {
  check: RestyleCheck;
  heldTo: HeldTo;
  revisions?: readonly { problems: readonly string[]; taken: boolean }[];
};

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

/** One thing the check found, worded for the step or part it is shown on. */
export type Finding = { kind: "condition" | "added" | "fact" | "food" | "line" | "rows" | "reading"; item: string; message: string };

/** The key of step `step` of part `part` in `StepEdits`. */
export function stepKey(part: number, step: number): string {
  return `${part}.${step}`;
}

/**
 * Every ingredient line of the recipe in order, which both versions name by
 * number: without its note, since the note is what the restyle may rewrite and
 * is shown on its own. Pure.
 */
export function linesOf(parts: readonly StyleSourcePart[]): string[] {
  return parts.flatMap((part) => part.ingredients.map((row) => formatIngredient({ ...row, note: "" }).trim() || row.originalText));
}

/** Whether two steps are one and the same: the same words, printed from the same actions where they have any, so there is nothing to choose between. Pure. */
export function sameStep(a: RestyledStep, b: RestyledStep): boolean {
  // Parsed, so the fields are in one order whoever wrote them.
  const form = ({ actions }: RestyledStep) => JSON.stringify((actions ?? []).map((action) => restyledActionSchema.parse(action)));
  return a.title.trim() === b.title.trim() && a.text.trim() === b.text.trim() && a.summary.trim() === b.summary.trim() && form(a) === form(b);
}

/** The words of a finding, as the step or part it is shown on says them. */
export function findingMessage(kind: Finding["kind"], item: string): string {
  switch (kind) {
    case "condition":
      return `“${item}” is in the original but not in the rewrite.`;
    case "added":
      return `The rewrite adds “${item}”, which the recipe never says.`;
    case "fact":
      return `The original’s “${item}” is not in the rewrite.`;
    case "food":
      return `The rewrite no longer names ${item}.`;
    case "line":
      return `The rewrite drops “${item}” from what the recipe needs or how it keeps.`;
    case "rows":
      return "The rewrite’s notes do not line up with this part’s ingredients.";
    case "reading":
      return item;
  }
}

/**
 * What a check found, worded for the house style's card: what was lost or
 * invented, each part's in turn, then what reads wrong. Pure.
 */
export function findingsOf(check: RestyleCheck): Finding[] {
  const reading = check.issues.map((issue) => ({ kind: "reading" as const, item: issue.message, message: issue.message }));
  const lines = check.missingLines.map((item) => ({ kind: "line" as const, item, message: findingMessage("line", item) }));
  return [...check.parts.flatMap(checkFindings), ...lines, ...reading];
}

function checkFindings(check: PartRestyleCheck): Finding[] {
  const found = (kind: Finding["kind"], items: readonly string[]) => items.map((item) => ({ kind, item, message: findingMessage(kind, item) }));
  return [
    ...found("condition", check.missingConditions),
    ...found("fact", check.missingFacts),
    ...found("food", check.missingFoods),
    ...found("added", check.addedConditions),
    ...(check.rowMismatch ? found("rows", [""]) : []),
  ];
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
 * edited here as edited, with its equipment and keeping. A rewrite that kept the layout keeps each
 * part's own name and rows, and a part it gave no steps keeps the author's. Pure.
 */
export function assemble(source: StyleSource, answer: StyleAnswer, edits: StepEdits): RestyledRecipe {
  const { equipment, keeping } = answer;
  const steps = (part: RestyledPart, p: number) => part.steps.map((step, s) => edited(step, edits, stepKey(p, s)));
  if (!keepsLayout(source.parts, answer.parts)) return { parts: answer.parts.map((part, p) => ({ ...part, steps: steps(part, p) })), equipment, keeping };
  const parts = asWritten(source).parts.map((part, p) => {
    const rewrite = answer.parts[p]!;
    return { ...part, notes: rewrite.notes, steps: rewrite.steps.length === 0 ? part.steps : steps(rewrite, p) };
  });
  return { parts, equipment, keeping };
}

/** Whether `next` says anything the recipe as it stands does not, its equipment and keeping included: false when there is nothing to write. Pure. */
export function changesAnything(source: StyleSource, next: RestyledRecipe): boolean {
  if (!keepsLayout(source.parts, next.parts)) return true;
  const now = asWritten(source);
  const differ = (a: readonly string[], b: readonly string[]) => a.length !== b.length || a.some((line, i) => line.trim() !== b[i]!.trim());
  if (differ(now.equipment, next.equipment) || differ(now.keeping, next.keeping)) return true;
  return now.parts.some((part, p) => {
    const { steps, notes } = next.parts[p]!;
    return steps.length !== part.steps.length || part.steps.some((step, s) => !sameStep(step, steps[s]!)) || differ(part.notes, notes);
  });
}

/** The check the restyle ran, over what will actually be saved, so a step edited here is checked too. Pure. */
export function checkChoices(answer: StyleAnswer, assembled: RestyledRecipe): RestyleCheck {
  return checkHeld(answer.heldTo, assembled);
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
export function forSaving({ parts, equipment, keeping }: RestyledRecipe) {
  return {
    parts: parts.map((part) => ({
      name: part.name,
      rows: [...part.rows],
      notes: [...part.notes],
      steps: part.steps.map((step) => (step.actions?.length ? { ...step, text: "", summary: "" } : { ...step })),
    })),
    equipment: [...equipment],
    keeping: [...keeping],
  };
}
