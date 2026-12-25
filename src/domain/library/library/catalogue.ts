import { foldText, matchesSearch, searchTerms } from "../../../lib/search";
import type { DefinitionLink, NamedDefinition } from "./definitions";
import { type AnyEntry, type EntryInfo, type FoodEntryOf, isFoodEntry, type Month, parentOf, type Shelf, shelfOf } from "./entry";

/** Lower case, accents dropped, runs of space as one: how two names are compared. Pure. */
export function foldName(value: string): string {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * The library over a list of entries: lookup, the family tree, the shelves,
 * search and the seasons. Pure, so a test hands it a few entries of its own;
 * the app's is `library`, over everything in `content/`.
 */
export function catalogue<Entry extends AnyEntry>(entries: readonly Entry[]) {
  const bySlug = new Map(entries.map((entry) => [entry.slug, entry]));
  const children = (slug: string) => entries.filter((entry) => parentOf(entry) === slug);
  const descendants = (slug: string): Entry[] => children(slug).flatMap((child) => [child, ...descendants(child.slug)]);

  // Who claims each name a food goes by: as its own name, or as another name it goes by.
  const ownClaims = new Map<string, Set<string>>();
  const akaClaims = new Map<string, Set<string>>();
  const claim = (claims: Map<string, Set<string>>, name: string, slug: string) => claims.set(name, (claims.get(name) ?? new Set()).add(slug));
  for (const entry of entries.filter(isFoodEntry)) {
    claim(ownClaims, foldName(entry.name), entry.slug);
    for (const aka of entry.aka ?? []) claim(akaClaims, foldName(aka), entry.slug);
  }
  /**
   * The names one food entry answers to on its own. Its own name, unless
   * another entry shares it ("Rump" is beef's and lamb's), when its family's
   * name goes in front ("lamb rump"); each other name it goes by, unless that
   * is another entry's own name or another's other name too, when it says
   * nothing and is dropped. So a food matches one entry, never two.
   */
  const ownNames = (entry: Entry): string[] => {
    if (!isFoodEntry(entry)) return [];
    const name = foldName(entry.name);
    const parent = entry.parent === undefined ? undefined : bySlug.get(entry.parent);
    const own = (ownClaims.get(name)?.size ?? 0) > 1 && parent ? foldName(`${parent.name} ${entry.name}`) : name;
    const akas = (entry.aka ?? [])
      .map(foldName)
      .filter((aka) => !ownClaims.has(aka) || ownClaims.get(aka)?.has(entry.slug))
      .filter((aka) => (akaClaims.get(aka)?.size ?? 0) === 1 || ownClaims.get(aka)?.has(entry.slug));
    return [own, ...akas];
  };

  // Each name a food entry answers to, to that entry: one owner a name (`ownNames`), the first if ever two.
  const byFoodName = new Map<string, string>();
  for (const entry of entries) for (const name of ownNames(entry)) if (!byFoodName.has(name)) byFoodName.set(name, entry.slug);

  /** The families above an entry, the outermost first: Chuck's is Meat, Beef. */
  const trail = (slug: string): Entry[] => {
    const above: Entry[] = [];
    const seen = new Set<string>([slug]);
    let parent = bySlug.get(slug) && parentOf(bySlug.get(slug)!);
    while (parent && !seen.has(parent)) {
      const entry = bySlug.get(parent);
      if (!entry) break;
      above.unshift(entry);
      seen.add(parent);
      parent = parentOf(entry);
    }
    return above;
  };

  /**
   * The entry a food is about. The household's link wins when it made one:
   * its entry, or none when it said the food is not in the library. A link
   * to an entry the library no longer has is passed over. Otherwise the first
   * of the food's names (its name, plural, then aliases) an entry answers to,
   * folded and whole: "beef stock" is not beef.
   */
  const entryOf = (definition: NamedDefinition, link?: DefinitionLink): FoodEntryOf<Entry> | null => {
    if (link) {
      if (link.entry === null) return null;
      const linked = bySlug.get(link.entry);
      if (linked && isFoodEntry(linked)) return linked;
    }
    for (const name of [definition.name, definition.pluralName, ...definition.aliases]) {
      const slug = name == null ? undefined : byFoodName.get(foldName(name));
      const found = slug === undefined ? undefined : bySlug.get(slug);
      if (found) return isFoodEntry(found) ? found : null;
    }
    return null;
  };

  return {
    all: entries,

    get: (slug: string): Entry | undefined => bySlug.get(slug),

    /** The entries that name this one as their parent, in the order they are written. */
    children,

    descendants,

    /** The entries that cite a work, in the order they are written. */
    citing: (work: string): Entry[] => entries.filter((entry) => entry.sources.some((source) => source.work === work)),

    trail,

    /** A shelf's entries with no parent above them, in the order they are written: Ingredients is its outermost families. */
    shelf: (shelf: Shelf): Entry[] => entries.filter((entry) => shelfOf(entry) === shelf && parentOf(entry) === undefined),

    /**
     * The entries a search finds, best first: a name that starts with the
     * words, then a name that holds them, then another name it goes by, then
     * its summary. Empty for an empty search.
     */
    search(query: string): Entry[] {
      // Each word folded and stemmed, as the recipes' search is (src/lib/search.ts): "braise" finds Braising.
      const terms = searchTerms(query);
      if (terms.length === 0) return [];
      const rank = (entry: Entry): number => {
        if (matchesSearch(entry.name, terms)) return foldText(entry.name).startsWith(terms[0]!) ? 0 : 1;
        if (isFoodEntry(entry) && (entry.aka ?? []).some((aka) => matchesSearch(aka, terms))) return 2;
        if (matchesSearch(entry.summary, terms)) return 3;
        return -1;
      };
      return entries
        .map((entry) => ({ entry, rank: rank(entry) }))
        .filter(({ rank }) => rank >= 0)
        .sort((a, b) => a.rank - b.rank || a.entry.name.localeCompare(b.entry.name))
        .map(({ entry }) => entry);
    },

    /** The ingredients at their best in a month, by name. */
    inSeason: (month: Month): Extract<Entry, { kind: "ingredient" }>[] =>
      entries
        .filter((entry): entry is Extract<Entry, { kind: "ingredient" }> => entry.kind === "ingredient" && (entry.months ?? []).includes(month))
        .sort((a, b) => a.name.localeCompare(b.name)),

    /**
     * Every name an entry and the entries under it go by, folded: what the
     * household's ingredient definitions are matched against. Beef's holds Chuck's names too,
     * so the Beef page lists every recipe made with any cut of it. Empty for
     * an entry that is not a food.
     */
    foodNames(slug: string): string[] {
      const entry = bySlug.get(slug);
      if (!entry || !isFoodEntry(entry)) return [];
      return [...new Set([entry, ...descendants(slug)].flatMap(ownNames))];
    },

    /** The entries a food can be linked to: every food entry, in the order they are written. */
    foodEntries: (): Entry[] => entries.filter(isFoodEntry),

    entryOf,

    /**
     * The household's ingredient definitions an entry is about, in their order: each whose
     * entry (`entryOf`, the household's links first) is this one or one under
     * it, so the Beef page lists the foods that are Chuck. Pure.
     */
    definitionsOf<F extends NamedDefinition>(slug: string, definitions: readonly F[], links: readonly DefinitionLink[]): F[] {
      const linkOf = new Map(links.map((link) => [link.definitionId, link]));
      return definitions.filter((definition) => {
        const entry = entryOf(definition, linkOf.get(definition.id));
        return entry !== null && (entry.slug === slug || trail(entry.slug).some((above) => above.slug === slug));
      });
    },
  };
}

/** The app's catalogue, over the index (`library`); a test's may be over entries written out in full. */
export type Catalogue<Entry extends AnyEntry = EntryInfo> = ReturnType<typeof catalogue<Entry>>;
