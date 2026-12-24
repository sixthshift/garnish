import { randomUuid } from "../../../lib/id";
import { noFacets, type ParsedRecipeInput, type Recipe, storedWords } from "../recipe";
import { newPart } from "./parts";
import type { RecipeDraft } from "./types";

/** A blank recipe with one unnamed, empty component: the least document that validates. Pure apart from the component's random id. */
export function emptyDraft(): RecipeDraft {
  return {
    name: "",
    description: "",
    image: null,
    rating: null,
    lastMade: null,
    recipeServings: 0,
    recipeYieldQuantity: 0,
    yieldUnit: null,
    recipeYield: "",
    prepTime: null,
    performTime: null,
    sourceUrl: null,
    favourite: false,
    facets: noFacets(),
    equipment: [],
    keeping: [],
    notes: [],
    tags: [],
    parts: [newPart()],
  };
}

/**
 * The stored recipe as an editable draft: slug, timestamps and the restyle
 * stamp dropped (the server owns them), every id kept. `restyledAt` goes with
 * them because it is not in the write shape at all — only a restyle or a
 * restore moves it, so an edit must not carry it back. Pure.
 */
export function draftFromRecipe(recipe: Recipe): RecipeDraft {
  const { slug: _slug, createdAt: _createdAt, updatedAt: _updatedAt, restyledAt: _restyledAt, ...rest } = recipe;
  return draftFromInput(rest);
}

/** Structural equality over the JSON-shaped values a draft is made of. Key order is not a difference; array order is. */
export function same(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((item, index) => same(item, b[index]));
  }
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
  for (const key of keys) if (!same(left[key], right[key])) return false;
  return true;
}

/**
 * Has the draft moved away from the one the form opened on? Compared by value,
 * so retyping a field back to what it was is not dirty, and reordering a list
 * is. A picked image file lives outside the draft; the form ors it in. Pure.
 */
export function isDirty(initial: RecipeDraft, draft: RecipeDraft): boolean {
  return !same(initial, draft);
}

/**
 * A parsed document as a draft: every list present, every child given an id so
 * the editor can key on it. A step with a form is held as its actions alone,
 * its words '' as they are stored (`storedWords`): words kept beside them here
 * would be this build's print, which a later build's save could take for
 * someone's edit. Pure apart from the ids it fills in.
 */
export function draftFromInput(input: ParsedRecipeInput): RecipeDraft {
  return {
    ...input,
    notes: input.notes.map((note) => ({ ...note, id: note.id ?? randomUuid() })),
    tags: input.tags.map((tag) => ({ ...tag })),
    parts: input.parts.map((part) => ({
      ...part,
      id: part.id ?? randomUuid(),
      ingredients: part.ingredients.map((ingredient) => ({ ...ingredient, id: ingredient.id ?? randomUuid() })),
      steps: part.steps.map((step) => ({ ...step, ...storedWords(step), id: step.id ?? randomUuid() })),
    })),
  };
}
