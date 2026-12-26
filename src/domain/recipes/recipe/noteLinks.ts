// A recipe's notes and what points at them. A link is a note's id on an ingredient or on an action of a step; its number is
// never stored, only counted when the recipe is drawn, so a note moved or taken away renumbers the rest by itself.

/** The least of a recipe its numbering reads: a saved one's, a draft's, or a restyle's not saved yet. */
type Linked = {
  notes: readonly { id?: string }[];
  parts: readonly {
    ingredients: readonly { noteIds?: readonly string[] }[];
    steps: readonly { actions?: readonly { noteIds?: readonly string[] }[] | null }[];
  }[];
};

/** Each note's number, by id: only one something points at has a number, counted from 1 in the notes' order. Pure. */
export function noteNumbers({ notes, parts }: Linked): ReadonlyMap<string, number> {
  const linked = new Set(
    parts.flatMap((part) => [...part.ingredients, ...part.steps.flatMap((step) => step.actions ?? [])]).flatMap(({ noteIds = [] }) => noteIds)
  );
  return new Map(notes.flatMap(({ id }) => (id !== undefined && linked.has(id) ? [id] : [])).map((id, i) => [id, i + 1]));
}

/** `noteIds` as a field to spread, each once and only those `has` knows; nothing when none are left, which is how none is stored. Pure. */
export function linksTo(noteIds: readonly string[] | null | undefined, has: (id: string) => boolean): { noteIds?: string[] } {
  const kept = [...new Set(noteIds ?? [])].filter(has);
  return kept.length === 0 ? {} : { noteIds: kept };
}
