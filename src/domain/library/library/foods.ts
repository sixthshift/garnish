import { foldName } from "./catalogue";

/** What a food needs to be matched: the household's name for it and the other names it answers to. */
export type NamedFood = { id: string; name: string; pluralName: string | null; aliases: readonly string[] };

/**
 * The household's foods an entry is about: each whose name, plural or alias
 * is one of the names the entry goes by (`Catalogue.foodNames`), compared
 * folded. "gravy beef" in the household's foods meets Shin's "gravy beef".
 * Exact names only, never a word inside one: "beef stock" is not beef.
 * In the household's order. Pure.
 */
export function matchFoods<F extends NamedFood>(names: readonly string[], foods: readonly F[]): F[] {
  const wanted = new Set(names.map(foldName));
  if (wanted.size === 0) return [];
  return foods.filter((food) => [food.name, food.pluralName, ...food.aliases].some((name) => name != null && wanted.has(foldName(name))));
}
