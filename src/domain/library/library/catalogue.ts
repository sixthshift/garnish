import { type Entry, type IngredientEntry, isFoodEntry, type Month, parentOf, type Shelf, shelfOf } from "./entry";

/** Lower case, accents dropped, runs of space as one: how two names are compared. Pure. */
export function foldName(value: string): string {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * The library over a list of entries: lookup, the family tree, the shelves,
 * search and the seasons. Pure, so a test hands it a few entries of its own;
 * the app's is `library`, over everything in `content/`.
 */
export function catalogue(entries: readonly Entry[]) {
  const bySlug = new Map(entries.map((entry) => [entry.slug, entry]));
  const children = (slug: string) => entries.filter((entry) => parentOf(entry) === slug);
  const descendants = (slug: string): Entry[] => children(slug).flatMap((child) => [child, ...descendants(child.slug)]);

  return {
    all: entries,

    get: (slug: string): Entry | undefined => bySlug.get(slug),

    /** The entries that name this one as their parent, in the order they are written. */
    children,

    descendants,

    /** The entries that cite a work, in the order they are written. */
    citing: (work: string): Entry[] => entries.filter((entry) => entry.sources.some((source) => source.work === work)),

    /** The families above an entry, the outermost first: Chuck's is Meat, Beef. */
    trail(slug: string): Entry[] {
      const trail: Entry[] = [];
      const seen = new Set<string>([slug]);
      let parent = bySlug.get(slug) && parentOf(bySlug.get(slug)!);
      while (parent && !seen.has(parent)) {
        const entry = bySlug.get(parent);
        if (!entry) break;
        trail.unshift(entry);
        seen.add(parent);
        parent = parentOf(entry);
      }
      return trail;
    },

    /** A shelf's entries with no parent above them, in the order they are written: Ingredients is its outermost families. */
    shelf: (shelf: Shelf): Entry[] => entries.filter((entry) => shelfOf(entry) === shelf && parentOf(entry) === undefined),

    /**
     * The entries a search finds, best first: a name that starts with the
     * words, then a name that holds them, then another name it goes by, then
     * its summary. Empty for an empty search.
     */
    search(query: string): Entry[] {
      const q = foldName(query);
      if (!q) return [];
      const rank = (entry: Entry): number => {
        const name = foldName(entry.name);
        if (name.startsWith(q)) return 0;
        if (name.includes(q)) return 1;
        if (isFoodEntry(entry) && (entry.aka ?? []).some((aka) => foldName(aka).includes(q))) return 2;
        if (foldName(entry.summary).includes(q)) return 3;
        return -1;
      };
      return entries
        .map((entry) => ({ entry, rank: rank(entry) }))
        .filter(({ rank }) => rank >= 0)
        .sort((a, b) => a.rank - b.rank || a.entry.name.localeCompare(b.entry.name))
        .map(({ entry }) => entry);
    },

    /** The ingredients at their best in a month, by name. */
    inSeason: (month: Month): IngredientEntry[] =>
      entries
        .filter((entry): entry is IngredientEntry => entry.kind === "ingredient" && (entry.months ?? []).includes(month))
        .sort((a, b) => a.name.localeCompare(b.name)),

    /**
     * Every name an entry and the entries under it go by, folded: what the
     * household's foods are matched against. Beef's holds Chuck's names too,
     * so the Beef page lists every recipe made with any cut of it. Empty for
     * an entry that is not a food.
     */
    foodNames(slug: string): string[] {
      const entry = bySlug.get(slug);
      if (!entry || !isFoodEntry(entry)) return [];
      const names = [entry, ...descendants(slug)].filter(isFoodEntry).flatMap((each) => [each.name, ...(each.aka ?? [])]);
      return [...new Set(names.map(foldName))];
    },
  };
}

export type Catalogue = ReturnType<typeof catalogue>;
