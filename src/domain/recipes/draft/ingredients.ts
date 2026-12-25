import { randomUuid } from "../../../lib/id";
import { formatIngredient } from "../ingredient";
import type { Recipe } from "../recipe";
import { draftFromRecipe } from "./draft";
import { unlinkIngredient } from "./links";
import type { DraftIngredient, RecipeDraft } from "./types";

/** A blank structured row with a fresh id, so it has a stable key before it is saved. */
export function newIngredient(): DraftIngredient {
  return { id: randomUuid(), quantity: null, quantityMax: null, unit: null, definition: null, note: "", originalText: "", fixed: false };
}

/** A row is text only when it has no definition and some original text. Pure. */
export function isTextOnly(ingredient: DraftIngredient): boolean {
  return !ingredient.definition && (ingredient.originalText ?? "").trim() !== "";
}

export function withIngredients(draft: RecipeDraft, pi: number, ingredients: DraftIngredient[]): RecipeDraft {
  return { ...draft, parts: draft.parts.map((part, i) => (i === pi ? { ...part, ingredients } : part)) };
}

export function inRange(draft: RecipeDraft, pi: number, ii?: number): boolean {
  const part = draft.parts[pi];
  if (pi < 0 || !part) return false;
  return ii === undefined || (ii >= 0 && ii < part.ingredients.length);
}

/** The draft with a blank row appended to part `pi`. An out-of-range `pi` returns a copy unchanged. Pure apart from the row's id. */
export function addIngredient(draft: RecipeDraft, pi: number): RecipeDraft {
  if (!inRange(draft, pi)) return { ...draft, parts: draft.parts.slice() };
  return withIngredients(draft, pi, [...draft.parts[pi]!.ingredients, newIngredient()]);
}

/** The draft with `patch` merged into row `ii` of part `pi`. Out-of-range indices return a copy unchanged. Pure. */
export function updateIngredient(draft: RecipeDraft, pi: number, ii: number, patch: Partial<DraftIngredient>): RecipeDraft {
  if (!inRange(draft, pi, ii)) return { ...draft, parts: draft.parts.slice() };
  const ingredients = draft.parts[pi]!.ingredients.map((row, i) => (i === ii ? { ...row, ...patch } : row));
  return withIngredients(draft, pi, ingredients);
}

/**
 * The draft with no step linking `ingredientId`. A step may link a row of any
 * part, so a deleted row goes out of every part's step
 * links, in the draft, before save. An id-less row (never saved, never
 * linked) is a no-op. Pure.
 */
export function withoutLinks(draft: RecipeDraft, ingredientId: string | undefined): RecipeDraft {
  if (ingredientId === undefined) return draft;
  return { ...draft, parts: draft.parts.map((part) => unlinkIngredient(part, ingredientId)) };
}

/** The draft without row `ii` of part `pi`, and without its links in any step. Out-of-range indices return a copy unchanged. Pure. */
export function removeIngredient(draft: RecipeDraft, pi: number, ii: number): RecipeDraft {
  if (!inRange(draft, pi, ii)) return { ...draft, parts: draft.parts.slice() };
  const row = draft.parts[pi]!.ingredients[ii]!;
  return withoutLinks(
    withIngredients(
      draft,
      pi,
      draft.parts[pi]!.ingredients.filter((_, i) => i !== ii)
    ),
    row.id
  );
}

/**
 * The draft with row `ii` of part `fromPi` inserted into part `toPi`
 * at `toIndex`, which is clamped to that part's length — so the default,
 * `Infinity`, appends. The same part, or an out-of-range index, returns a
 * copy unchanged. The steps that linked it still do: a step may link a row of
 * any part. Pure.
 */
export function moveIngredientTo(draft: RecipeDraft, fromPi: number, ii: number, toPi: number, toIndex = Number.POSITIVE_INFINITY): RecipeDraft {
  if (fromPi === toPi || !inRange(draft, fromPi, ii) || !inRange(draft, toPi)) return { ...draft, parts: draft.parts.slice() };
  const row = draft.parts[fromPi]!.ingredients[ii]!;
  const target = draft.parts[toPi]!.ingredients;
  const at = Math.max(0, Math.min(Number.isFinite(toIndex) ? toIndex : target.length, target.length));
  return {
    ...draft,
    parts: draft.parts.map((part, i) => {
      if (i === fromPi) return { ...part, ingredients: part.ingredients.filter((_, j) => j !== ii) };
      if (i === toPi) return { ...part, ingredients: [...target.slice(0, at), row, ...target.slice(at)] };
      return part;
    }),
  };
}

/**
 * The draft with row `ii` of part `fromPi` appended to part `toPi`.
 * What the "Move to" select does. Pure.
 */
export function moveIngredient(draft: RecipeDraft, fromPi: number, ii: number, toPi: number): RecipeDraft {
  return moveIngredientTo(draft, fromPi, ii, toPi);
}

/** The row patch that switches modes: to text only clears amount and definition; back to structured clears the raw line. Pure. */
export function textOnlyPatch(textOnly: boolean): Partial<DraftIngredient> {
  return textOnly ? { quantity: null, quantityMax: null, unit: null, definition: null, fixed: false } : { originalText: "" };
}

/** The summary line a phone row shows: the formatted ingredient, or the raw line for a text-only row. Blank for an empty row. Pure. */
export function ingredientSummary(ingredient: DraftIngredient): string {
  return formatIngredient(displayIngredient(ingredient));
}

/** A draft row as the formatter reads one: every field present, the unit's display flags defaulted as the save would. Pure. */
export function displayIngredient(ingredient: DraftIngredient): Parameters<typeof formatIngredient>[0] {
  const unit = ingredient.unit ?? null;
  const definition = ingredient.definition ?? null;
  return {
    quantity: ingredient.quantity ?? null,
    quantityMax: ingredient.quantityMax ?? null,
    unit:
      unit === null
        ? null
        : {
            name: unit.name,
            pluralName: unit.pluralName ?? null,
            abbreviation: unit.abbreviation ?? "",
            useAbbreviation: unit.useAbbreviation ?? false,
            fraction: unit.fraction ?? true,
            portion: unit.portion ?? false,
          },
    definition: definition === null ? null : { name: definition.name, pluralName: definition.pluralName ?? null },
    note: ingredient.note ?? "",
    originalText: ingredient.originalText ?? "",
  };
}

/**
 * The stored recipe as a draft with one ingredient replaced: part `partId`'s
 * `ingredientId` becomes `next`, keeping its place in the list. Every other
 * row, and every id in the document, comes across untouched — the ticks in
 * `sessionStorage` are keyed by those ids. An unknown part or ingredient
 * returns the document unchanged. Pure.
 */
export function withIngredientReplaced(recipe: Recipe, partId: string, ingredientId: string, next: DraftIngredient): RecipeDraft {
  const draft = draftFromRecipe(recipe);
  return {
    ...draft,
    parts: draft.parts.map((part) =>
      part.id !== partId
        ? part
        : {
            ...part,
            ingredients: part.ingredients.map((ingredient) => (ingredient.id === ingredientId ? { ...ingredient, ...next, id: ingredient.id } : ingredient)),
          }
    ),
  };
}
