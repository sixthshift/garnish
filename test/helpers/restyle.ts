// Building the restyle's answer shape in a test without restating three empty
// fields per step: a part the pass answered is `{ name, rows, notes, steps }`,
// where most steps carry no label and no supporting line and most rows carry
// no note.

import { printStep } from "../../src/domain/recipes/form";
import type { FormFinding, RestyledAction, RestyledLists, RestyledPart, RestyledStep } from "../../src/domain/recipes/style";
import { restyledActionSchema } from "../../src/domain/recipes/style";
import type { RestyleResult } from "../../src/server/ai/restyle";
import type { AnsweredPart } from "../../src/server/ai/restylePrompt";
import { AnsweredActionSchema } from "../../src/server/ai/restylePrompt";
import { fakeAi } from "./ai";

/** One step of an answer: the text, with no label and no supporting line unless given. */
export function restyledStep(text: string, extra: Partial<RestyledStep> = {}): RestyledStep {
  return { title: "", text, summary: "", ...extra };
}

/**
 * A part as a restyle answers it, from step texts alone, holding `rows` — the
 * rows' places in the recipe, or a count of rows from the first, for a recipe
 * of one part — each with an empty note: what the check needs to see the
 * answer lining up with the recipe it is about.
 */
export function restyledPart(name: string, steps: readonly string[], rows: number | readonly number[] = 0): RestyledPart {
  const places = typeof rows === "number" ? Array.from({ length: rows }, (_, i) => i) : [...rows];
  return { name, rows: places, notes: places.map(() => ""), steps: steps.map((text) => restyledStep(text)) };
}

/** One action as a restyle answers it, its rows by place from 0: the clause, and what a test cares about beside it. */
export function restyledAction(say: string, boxes: Record<string, unknown> = {}): RestyledAction {
  return restyledActionSchema.parse({ say, ...boxes });
}

/** A step as a form, with the words it prints. */
export function formedStep(title: string, ...actions: RestyledAction[]): RestyledStep {
  return { title, ...printStep(actions), actions };
}

/** One action as the model writes it, every box there and its ingredients by line number from 1. */
export function answeredAction(say: string, boxes: Record<string, unknown> = {}) {
  return AnsweredActionSchema.parse({ say, ...boxes });
}

/** A part as the model writes it: each line by its number and its note, and the steps, each a label and its actions. */
export function answeredPart(name: string, lines: readonly [number, string][], ...steps: [string, ...ReturnType<typeof answeredAction>[]][]): AnsweredPart {
  return {
    name,
    ingredients: lines.map(([line, note]) => ({ line, note })),
    steps: steps.map(([title, ...actions]) => ({ title, actions })),
  };
}

/** The same as an import's answer has it: each ingredient read in the part that uses it, and an action's `line` there the ingredient's `id`. */
export function interpretedPart(name: string, ingredients: readonly object[], ...steps: Parameters<typeof answeredPart>[2][]) {
  return {
    name,
    ingredients,
    steps: steps.map(([title, ...actions]) => ({
      title,
      actions: actions.map((action) => ({ ...action, uses: action.uses.map(({ line, portion }) => ({ id: line, portion })) })),
    })),
  };
}

/** One thing the reader found, of the kind and on the step a test cares about. */
export function finding(problem: string, extra: Partial<FormFinding> = {}): FormFinding {
  return { kind: "lost", quote: "", problem, fix: "Put it back.", step: 0, line: 0, ...extra };
}

/** `parts` as the server answers a restyle with them, and what the second reading found, nothing unless given. */
export function styleAnswer(
  parts: RestyledPart[],
  extra: Partial<RestyledLists & Pick<RestyleResult, "revisions">> & { findings?: FormFinding[]; unread?: string } = {}
): RestyleResult {
  const { revisions, equipment = [], keeping = [], findings = [], unread = null } = extra;
  const ok = unread === null && findings.every(({ kind }) => kind === "reading");
  return { parts, equipment, keeping, check: { ok, findings, unread }, ...(revisions && { revisions }) };
}

/**
 * A model that fills a form and reads it back: each `restyle` or
 * `restyle-revise` answered with the next of `forms` (the last again once they
 * run out), each `form-check` with the next of `readings`, nothing found once they do.
 */
export function formAi(forms: string | readonly string[], readings: readonly FormFinding[][] = []) {
  const fills = typeof forms === "string" ? [forms] : [...forms];
  const reads = [...readings];
  return fakeAi(async ({ schemaName }) =>
    schemaName === "form-check" ? JSON.stringify({ findings: reads.shift() ?? [] }) : fills.length > 1 ? fills.shift()! : fills[0]!
  );
}
