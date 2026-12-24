// Building the restyle's answer shape in a test without restating three empty
// fields per step: a part the pass answered is `{ name, rows, notes, steps }`,
// where most steps carry no label and no supporting line and most rows carry
// no note.

import { linesOf, type StyleAnswer, type StyleSource } from "../../src/domain/recipes/components/style/styleSession";
import { printStep } from "../../src/domain/recipes/form";
import { checkHeld, type HeldTo } from "../../src/domain/recipes/restyle";
import type { RestyledAction, RestyledLists, RestyledPart, RestyledStep } from "../../src/domain/recipes/style";
import { restyledActionSchema } from "../../src/domain/recipes/style";
import type { AnsweredPart } from "../../src/server/ai/restylePrompt";
import { AnsweredActionSchema } from "../../src/server/ai/restylePrompt";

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

/** `parts` as the server answers a restyle of `recipe` with them: the check over them, and what it was held to. */
export function styleAnswer(recipe: StyleSource, parts: RestyledPart[], extra: Partial<RestyledLists & Pick<StyleAnswer, "revisions">> = {}): StyleAnswer {
  const lines = linesOf(recipe.parts);
  const heldTo: HeldTo = {
    parts: recipe.parts.map(({ name, ingredients, steps }) => ({
      name,
      ingredients: ingredients.map(({ food, note, originalText }) => ({ food, note, originalText, line: lines.shift() })),
      steps,
    })),
    places: null,
    lines: [...(recipe.equipment ?? []), ...(recipe.keeping ?? [])],
  };
  const { revisions, equipment = [], keeping = [] } = extra;
  const restyled = { parts, equipment, keeping };
  return { ...restyled, check: checkHeld(heldTo, restyled), heldTo, ...(revisions && { revisions }) };
}
