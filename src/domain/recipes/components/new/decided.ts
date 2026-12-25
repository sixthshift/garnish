// What Garnish decided about an import with nobody watching, for Review to say above the recipe: what the dish is, the
// definitions it will add, and the lines kept as text. Read off the draft as it now stands, so
// a line put right in the editor is no longer mentioned.

import { isTextOnly, type RecipeDraft } from "../../draft";
import { FACET_LABELS, type FacetLayer } from "../../recipe";

export type Decided = {
  /** The dish's layers in words, then its tags. */
  labels: string[];
  newDefinitions: string[];
  /** Each line that names no definition, so it cannot be shopped for or scaled. */
  text: { id: string; line: string }[];
};

/** `knownDefinitions` is what the household had when the recipe was read. Pure. */
export function decidedOf(draft: RecipeDraft, knownDefinitions: ReadonlySet<string>): Decided {
  const rows = draft.parts.flatMap((part) => part.ingredients);
  const layers = (Object.keys(FACET_LABELS) as FacetLayer[]).flatMap((layer) => {
    const names = FACET_LABELS[layer] as Record<string, string>;
    return (draft.facets[layer] as readonly string[]).map((value) => names[value] ?? value);
  });
  return {
    labels: [...layers, ...draft.tags.map((tag) => tag.name)],
    newDefinitions: [...new Set(rows.flatMap(({ definition }) => (definition && !knownDefinitions.has(definition.id) ? [definition.name] : [])))],
    text: rows.flatMap((row) => (row.id !== undefined && isTextOnly(row) ? [{ id: row.id, line: row.originalText ?? "" }] : [])),
  };
}
