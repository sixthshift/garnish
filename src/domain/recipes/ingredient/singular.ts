// A new definition's name from the words a line used: the singular, with the line's own plural kept beside it.

/**
 * The name and plural a definition made from `text` should have: "green
 * peppercorns" is the definition "green peppercorn", plural "green peppercorns".
 * Only the last word changes, and only where English is regular enough to be
 * sure — "-oes", "-ches", "-shes", "-xes" and a plain "-s" after a
 * letter that is not s, u, i or o. Anything doubtful ("berries", "leaves",
 * "hummus", "molasses", "avocados") is kept as written with no plural, as it was before.
 * Pure.
 */
export function singularDefinition(text: string): { name: string; pluralName: string | null } {
  const name = text.trim();
  const match = /^(.*?)(\p{L}+)$/u.exec(name);
  if (match === null) return { name, pluralName: null };
  const [, head, last] = match as unknown as [string, string, string];
  const singular = singularWord(last);
  if (singular === null) return { name, pluralName: null };
  return { name: `${head}${singular}`, pluralName: name };
}

/** The singular of one word, or null when it is not plainly a regular plural. */
function singularWord(word: string): string | null {
  const lower = word.toLowerCase();
  if (lower.length < 4) return null;
  if (/(?:ies|ves|sses)$/.test(lower)) return null;
  if (/(?:oes|ches|shes|xes)$/.test(lower)) return word.slice(0, -2);
  if (/[^siuo]s$/.test(lower)) return word.slice(0, -1);
  return null;
}
