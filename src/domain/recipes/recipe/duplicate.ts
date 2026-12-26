import { randomUuid } from "../../../lib/id";
import { linksTo } from "./noteLinks";
import type { Recipe, RecipeInput } from "./recipe";

/** The suffix a duplicate's name gains, as in Mealie. */
export const COPY_SUFFIX = " (copy)";

/** `name` with the copy suffix, trimmed. Applied again on a copy of a copy. Pure. */
export function copyName(name: string): string {
  return `${name.trim()}${COPY_SUFFIX}`;
}

/**
 * A write document that recreates `recipe` as a new one: every step whole
 * (title, summary, photo, actions) and every link a step or one of its actions
 * makes to a row or a note, the rows, notes and steps under fresh ids from `newId` so the links
 * can name the copy's own.
 * The photos are named as the original names them; the server copies the
 * files and renames them before the copy is stored. Pure apart from `newId`;
 * the input is not mutated.
 */
export function duplicateInput(recipe: Recipe, newId: () => string = randomUuid): RecipeInput {
  const rowIds = new Map(recipe.parts.flatMap((part) => part.ingredients.map((row) => [row.id, newId()] as const)));
  const noteIds = new Map(recipe.notes.map((note) => [note.id, newId()] as const));
  const copiedLinks = (links: readonly string[] | undefined) =>
    linksTo(
      links?.map((id) => noteIds.get(id) ?? ""),
      Boolean
    );
  return {
    name: copyName(recipe.name),
    description: recipe.description,
    image: recipe.image,
    rating: recipe.rating,
    lastMade: null,
    recipeServings: recipe.recipeServings,
    recipeYieldQuantity: recipe.recipeYieldQuantity,
    yieldUnit: recipe.yieldUnit,
    recipeYield: recipe.recipeYield,
    prepTime: recipe.prepTime,
    performTime: recipe.performTime,
    sourceUrl: recipe.sourceUrl,
    favourite: false,
    facets: recipe.facets,
    equipment: recipe.equipment,
    keeping: recipe.keeping,
    tags: recipe.tags,
    notes: recipe.notes.map(({ id, title, text }) => ({ id: noteIds.get(id), title, text })),
    parts: recipe.parts.map((part) => ({
      name: part.name,
      ingredients: part.ingredients.map(({ id, quantity, quantityMax, unit, definition, note, originalText, fixed, alternatives, noteIds }) => ({
        id: rowIds.get(id),
        quantity,
        quantityMax,
        unit,
        definition,
        note,
        originalText,
        fixed,
        alternatives,
        ...copiedLinks(noteIds),
      })),
      steps: part.steps.map(({ title, text, summary, image, ingredientIds, actions }) => ({
        id: newId(),
        title,
        text,
        summary,
        image,
        ingredientIds: ingredientIds.flatMap((rowId) => {
          const copied = rowIds.get(rowId);
          return copied === undefined ? [] : [copied];
        }),
        actions:
          actions?.map(({ noteIds, ...action }) => ({
            ...action,
            ...copiedLinks(noteIds),
            uses: action.uses.flatMap(({ ingredientId, portion }) => {
              const copied = rowIds.get(ingredientId);
              return copied === undefined ? [] : [{ ingredientId: copied, portion }];
            }),
          })) ?? null,
      })),
    })),
  };
}
