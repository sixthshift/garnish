/**
 * Where ArrowUp/ArrowDown move the highlighted result. Clamps at both ends
 * (a search result list is not a menu that wraps) and ignores every other
 * key, so Home/End and the arrow keys' usual meaning inside the text input
 * — caret movement — are left alone.
 */
export function nextSearchIndex(current: number, count: number, key: string): number | null {
  if (count <= 0) return null;
  if (key !== "ArrowDown" && key !== "ArrowUp") return null;
  if (current < 0) return key === "ArrowDown" ? 0 : count - 1;
  return key === "ArrowDown" ? Math.min(current + 1, count - 1) : Math.max(current - 1, 0);
}

/** The result Enter (or a click) would open, or null when `index` is out of range. */
export function selectedResult<T>(results: readonly T[], index: number): T | null {
  return index >= 0 && index < results.length ? results[index]! : null;
}

/** Keeps a selection index in range as the result list changes size (e.g. a new search narrows it). */
export function clampSelection(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.min(Math.max(index, 0), count - 1);
}

/** How long typing pauses before the URL (and so the loader) follows it. */
export const SEARCH_DEBOUNCE_MS = 300;

/** An empty or whitespace-only value drops the param from the URL. Pure. */
export function searchParam(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

/** Lower case and without accents, in any script ("CRÈME" is "creme"): how a search compares text. Pure. */
export function foldText(value: string): string {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
}

/** The common English endings a search word drops, longest first: "braising" and "braised" ask for "brais". */
const ENDINGS = ["ing", "ies", "ed", "es", "s"];

/**
 * A search word cut to its stem: one common ending off, then a final "e", so
 * "braise", "braised" and "braising" all ask for "brais". A stem is never cut
 * shorter than three letters ("red" stays "red"). Light on purpose: the stem
 * is looked for as the start of what it finds, so one cut a little short
 * still finds the word. Pure.
 */
export function searchStem(word: string): string {
  let stem = word;
  const ending = ENDINGS.find((each) => stem.endsWith(each) && stem.length - each.length >= 3);
  if (ending) stem = stem.slice(0, -ending.length);
  if (stem.endsWith("e") && stem.length > 3) stem = stem.slice(0, -1);
  return stem;
}

/** What a search asks for: its words folded and stemmed, blanks dropped. Empty for an empty search. Pure. */
export function searchTerms(query: string): string[] {
  return foldText(query)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map(searchStem);
}

/**
 * Whether `text` holds every one of `terms` (from `searchTerms`), each
 * anywhere in it: the stem of a word inside the word ("brais" in "Braising"),
 * and a word inside a longer one ("bread" in "Flatbread"), as the plain
 * substring search before it did. True for no terms. Pure.
 */
export function matchesSearch(text: string, terms: readonly string[]): boolean {
  const folded = foldText(text);
  return terms.every((term) => folded.includes(term));
}
