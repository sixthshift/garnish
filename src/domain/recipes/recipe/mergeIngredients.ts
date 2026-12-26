// One ingredient list across a recipe's parts, merged by definition and unit; a fixed or null-quantity line never merges.

import { linksTo } from "./noteLinks";
import type { Ingredient, Part } from "./recipe";

/** Merge identity: same definition (or, lacking one, the same raw text) and the same unit. */
function mergeKey(ingredient: Ingredient): string {
  const definitionKey = ingredient.definition !== null ? `ingredient:${ingredient.definition.id}` : `raw:${ingredient.originalText.trim()}`;
  const unitKey = ingredient.unit !== null ? `unit:${ingredient.unit.id}` : "unit:none";
  return `${definitionKey}|${unitKey}`;
}

/**
 * One flat ingredient list for the whole recipe: every part's ingredients, in
 * order, merged by definition and unit with quantities summed. A range sums at
 * both ends, a single amount counting as its own upper bound: 1–2 and 1 is 2–3.
 * A merged line points at the notes of every line in it.
 * `fixed` and null-quantity lines never merge, even with a matching definition and
 * unit, and appear once per occurrence. Pure; the input is not mutated.
 */
export function mergeIngredients(recipe: { parts: ReadonlyArray<Pick<Part, "ingredients">> }): Ingredient[] {
  const merged: Ingredient[] = [];
  const groups = new Map<string, Ingredient>();

  for (const part of recipe.parts) {
    for (const ingredient of part.ingredients) {
      const { quantity, fixed, note } = ingredient;
      if (fixed || quantity === null) {
        merged.push({ ...ingredient });
        continue;
      }

      const key = mergeKey(ingredient);
      const existing = groups.get(key);
      if (existing === undefined) {
        const created = { ...ingredient };
        groups.set(key, created);
        merged.push(created);
        continue;
      }

      const before = existing.quantity ?? 0;
      if (existing.quantityMax !== null || ingredient.quantityMax !== null) {
        existing.quantityMax = (existing.quantityMax ?? before) + (ingredient.quantityMax ?? quantity);
      }
      existing.quantity = before + quantity;
      Object.assign(existing, linksTo([...(existing.noteIds ?? []), ...(ingredient.noteIds ?? [])], Boolean));
      if (existing.note.trim() !== note.trim()) existing.note = "";
    }
  }

  return merged;
}
