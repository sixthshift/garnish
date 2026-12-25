// What Garnish decided about an import with nobody watching, for Review to say above the recipe: what the dish is, the
// foods it will add, the lines a model read otherwise than the rules, and those kept as text. Read off the draft as it now stands, so
// a line put right in the editor is no longer mentioned.

import { isTextOnly, type RecipeDraft } from "../../draft";
import { formatIngredient } from "../../ingredient";
import { FACET_LABELS, type FacetLayer } from "../../recipe";

/** What was true of the read when Review opened, to tell Garnish's own decisions from the household's. */
export type ReadFacts = {
  /** The foods the household had. */
  knownFoods: ReadonlySet<string>;
  /** The lines a model read otherwise than the rules did, each with the food it then had, by the line's id in the draft. */
  matched: Readonly<Record<string, string>>;
};

export type Decided = {
  /** The dish's layers in words, then its tags. */
  labels: string[];
  newFoods: string[];
  /** Each line a model corrected, as the page wrote it and as it now reads. */
  matched: { id: string; line: string; reads: string }[];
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
    matched: rows.flatMap((row) =>
      row.id !== undefined && row.food && matched[row.id] === row.food.id
        ? [
            {
              id: row.id,
              line: row.originalText ?? "",
              reads: formatIngredient({ ...row, note: "" } as Parameters<typeof formatIngredient>[0]),
            },
          ]
        : []
    ),
    text: rows.flatMap((row) => (row.id !== undefined && isTextOnly(row) ? [{ id: row.id, line: row.originalText ?? "" }] : [])),
  };
}
