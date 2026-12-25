// What Garnish decided about an import with nobody watching, for Review to say above the recipe: what the dish is, the
// foods it will add, the lines a model tied to a food, and those kept as text. Read off the draft as it now stands, so
// a line put right in the editor is no longer mentioned.

import { isTextOnly, type RecipeDraft } from "../../draft";
import { FACET_LABELS, type FacetLayer } from "../../recipe";

/** What was true of the read when Review opened, to tell Garnish's own decisions from the household's. */
export type ReadFacts = {
  /** The foods the household had. */
  knownFoods: ReadonlySet<string>;
  /** The food a model tied each line to, by the line's id in the draft. */
  matched: Readonly<Record<string, string>>;
};

export type Decided = {
  /** The dish's layers in words, then its tags. */
  labels: string[];
  newFoods: string[];
  /** Each line a model tied to one of the household's foods, as the page wrote it. */
  matched: { id: string; line: string; food: string }[];
  /** Each line that names no food, so it cannot be shopped for or scaled. */
  text: { id: string; line: string }[];
};

/** Pure. */
export function decidedOf(draft: RecipeDraft, { knownFoods, matched }: ReadFacts): Decided {
  const rows = draft.parts.flatMap((part) => part.ingredients);
  const layers = (Object.keys(FACET_LABELS) as FacetLayer[]).flatMap((layer) => {
    const names = FACET_LABELS[layer] as Record<string, string>;
    return (draft.facets[layer] as readonly string[]).map((value) => names[value] ?? value);
  });
  return {
    labels: [...layers, ...draft.tags.map((tag) => tag.name)],
    newFoods: [...new Set(rows.flatMap(({ food }) => (food && !knownFoods.has(food.id) ? [food.name] : [])))],
    matched: rows.flatMap(({ id, food, originalText }) =>
      id !== undefined && food && knownFoods.has(food.id) && matched[id] === food.id ? [{ id, line: originalText ?? "", food: food.name }] : []
    ),
    text: rows.flatMap((row) => (row.id !== undefined && isTextOnly(row) ? [{ id: row.id, line: row.originalText ?? "" }] : [])),
  };
}
