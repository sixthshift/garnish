// The tags an import may put on a recipe it reads from a page (decisions.md row 275): only those the
// household already has. A recipe site's keywords are written for search engines, not a household's
// shelves, so an import never makes a tag; the model chooses among the household's own, and without
// one the household tags the recipe itself.
import { type Tag, tagKey, tagNamesFrom } from "../reference";

/** Each of `names` the household has a tag for, under the household's spelling, once each in `names`' order. Pure. */
export function knownTagNames(names: readonly string[], known: readonly Tag[]): string[] {
  const byKey = new Map(known.map((tag) => [tagKey(tag.name), tag.name]));
  return tagNamesFrom(names).flatMap((name) => byKey.get(tagKey(name)) ?? []);
}
