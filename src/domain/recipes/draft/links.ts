import { rowsElsewhere, suggestLinks } from "../recipe";
import { stepWords } from "./actions";
import { stepsOf, withSteps } from "./steps";
import type { DraftIngredient, DraftStep, RecipeDraft } from "./types";

/** A step's ingredient links. `DraftStep` comes from the write shape, where the field is optional, so undefined reads as none. Pure. */
export function stepLinks(step: DraftStep): string[] {
  return step.ingredientIds ?? [];
}

/** Every link of `steps`, in step order then link order, each id once. What a merge keeps. Pure. */
export function unionLinks(steps: readonly DraftStep[]): string[] {
  return [...new Set(steps.flatMap(stepLinks))];
}

/**
 * The recipe's ingredient rows `step` links, in link order, from any part; a link naming no row of the recipe is skipped. Pure.
 */
export function linkedIngredients(draft: Pick<RecipeDraft, "parts">, step: DraftStep): DraftIngredient[] {
  const rows = draft.parts.flatMap((part) => part.ingredients);
  return stepLinks(step)
    .map((linked) => rows.find((row) => row.id === linked))
    .filter((row): row is DraftIngredient => row !== undefined);
}

/**
 * The rows step `step` of part `pi` does not link — what the picker offers:
 * its own part's first, then the rest of the recipe's in order, each with the
 * name of the part it is in when that is not the step's own. Rows without an
 * id yet cannot be linked and are left out. Pure.
 */
export function linkableIngredients(draft: Pick<RecipeDraft, "parts">, pi: number, step: DraftStep): { row: DraftIngredient; part: string | null }[] {
  const linked = new Set(stepLinks(step));
  const open = (row: DraftIngredient) => row.id !== undefined && !linked.has(row.id);
  const own = (draft.parts[pi]?.ingredients ?? []).filter(open).map((row) => ({ row, part: null }));
  const rest = draft.parts.flatMap((part, i) => (i === pi ? [] : part.ingredients.filter(open).map((row) => ({ row, part: (part.name ?? "").trim() }))));
  return [...own, ...rest];
}

/** The draft with `ingredientId` appended to step `si` of part `pi`'s links. An id already linked, or an out-of-range index, returns a copy unchanged. Pure. */
export function linkIngredient(draft: RecipeDraft, pi: number, si: number, ingredientId: string): RecipeDraft {
  const steps = stepsOf(draft, pi);
  if (!steps || si < 0 || si >= steps.length || stepLinks(steps[si]!).includes(ingredientId)) return withSteps(draft, pi, steps?.slice() ?? []);
  return withSteps(
    draft,
    pi,
    steps.map((step, i) => (i === si ? { ...step, ingredientIds: [...stepLinks(step), ingredientId] } : step))
  );
}

/** The draft without `ingredientId` in step `si` of part `pi`'s links. What a chip's remove button does. Pure. */
export function unlinkStepIngredient(draft: RecipeDraft, pi: number, si: number, ingredientId: string): RecipeDraft {
  const steps = stepsOf(draft, pi);
  if (!steps || si < 0 || si >= steps.length) return withSteps(draft, pi, steps?.slice() ?? []);
  return withSteps(
    draft,
    pi,
    steps.map((step, i) => (i === si ? { ...step, ingredientIds: stepLinks(step).filter((linked) => linked !== ingredientId) } : step))
  );
}

/**
 * `part` with `ingredientId` gone from every step's links: what a deleted row
 * leaves behind in each part. A part that never linked it comes back as-is.
 * Pure.
 */
export function unlinkIngredient<P extends { steps: DraftStep[] }>(part: P, ingredientId: string): P {
  if (!part.steps.some((step) => stepLinks(step).includes(ingredientId))) return part;
  return {
    ...part,
    steps: part.steps.map((step) =>
      stepLinks(step).includes(ingredientId) ? { ...step, ingredientIds: stepLinks(step).filter((linked) => linked !== ingredientId) } : step
    ),
  };
}

/**
 * The draft with the step-ingredient matcher run over part `pi`: every step with no
 * links gets the ingredients named in its words, its own part's first and then
 * the rest of the recipe's, and a step that already
 * links something is left alone. `filled` counts the steps that gained links,
 * which is what the button reports. Pure.
 */
export function suggestPartLinks(draft: RecipeDraft, pi: number): { draft: RecipeDraft; filled: number } {
  const part = draft.parts[pi];
  if (!part) return { draft: { ...draft, parts: draft.parts.slice() }, filled: 0 };
  // The matcher wants a saved shape: an id per row and a text and a link array
  // per step. A draft row without an id has never been saved and cannot be
  // named by a link, so it is not a candidate.
  const named = draft.parts.map((each) => ({
    ingredients: each.ingredients.flatMap((row) => (row.id === undefined ? [] : [{ id: row.id, definition: row.definition ?? null }])),
  }));
  const steps = part.steps.map((step) => ({ id: step.id ?? "", text: stepWords(step).text, ingredientIds: stepLinks(step) }));
  const next = suggestLinks({ ingredients: named[pi]!.ingredients, steps }, rowsElsewhere(named, pi));
  const filled = next.filter((step, i) => step.ingredientIds.length > stepLinks(part.steps[i]!).length).length;
  const merged = part.steps.map((step, i) =>
    next[i]!.ingredientIds.length > stepLinks(step).length ? { ...step, ingredientIds: next[i]!.ingredientIds } : step
  );
  return { draft: withSteps(draft, pi, merged), filled };
}
