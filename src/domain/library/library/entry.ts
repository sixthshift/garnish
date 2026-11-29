// What a library entry is (decisions.md row 231). The library is read-only
// reference that ships with the app: each entry is written once, in
// `content/`, and taken as correct. Every kind has its own fixed fields, so
// every page of a kind reads the same; prose fields are the small Markdown
// the app already renders (paragraphs, lists, bold, italic).

/** The library's shelves, in the order the library shows them. */
export const SHELVES = ["ingredients", "techniques", "equipment", "reference", "glossary"] as const;
export type Shelf = (typeof SHELVES)[number];

export const SHELF_LABEL: Record<Shelf, string> = {
  ingredients: "Ingredients",
  techniques: "Techniques",
  equipment: "Equipment",
  reference: "Reference",
  glossary: "Glossary",
};

/** A month of the year, 1 for January. Australian seasons: summer is December to February. */
export type Month = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/** A drawing an entry carries. Each is a component in the section's `components/diagrams/`. */
export type DiagramId = "beef-cuts";

type Base = {
  /** The address, `/library/<slug>`, and how other entries name this one. Unique across the library. */
  slug: string;
  name: string;
  /** One line under the name, and the entry's line in a list. */
  summary: string;
  /** Other entries worth reading next, by slug. */
  related?: readonly string[];
};

/**
 * The names a thing goes by, for an entry that is a food: what a butcher, a
 * greengrocer or another country calls it. The library matches these, with
 * the entry's own name, against the household's foods and their aliases, so
 * the page can list the recipes that use it.
 */
type GoesBy = { aka?: readonly string[] };

/** A group of things: Meat, Beef, Tomatoes. Its members name it as `parent`. */
export type FamilyEntry = Base &
  GoesBy & {
    kind: "family";
    /** The family it belongs to, if any: Beef's is Meat. */
    parent?: string;
    about: string;
    diagram?: DiagramId;
    /** How the members are grouped on the page, each by slug; a member left out is listed after them. */
    groups?: readonly { title: string; members: readonly string[] }[];
  };

/** One cut, variety or kind: Chuck, Roma. */
export type IngredientEntry = Base &
  GoesBy & {
    kind: "ingredient";
    parent?: string;
    /** What it is and where it comes from. */
    about: string;
    /** How it behaves under heat, and what it is best for. */
    cooking: string;
    /** What to look for, and what it is sold as. */
    buying?: string;
    /** What will do instead, and what changes. */
    substitutes?: readonly { slug?: string; name: string; note?: string }[];
    /** The months it is at its best in Australia. Omitted: no season to speak of. */
    months?: readonly Month[];
  };

/** A way of cooking: braising, searing. */
export type TechniqueEntry = Base & {
  kind: "technique";
  about: string;
  /** Why it works. */
  why: string;
  /** How to do it: usually a numbered list. */
  how: string;
  /** What goes wrong, and how to tell. */
  pitfalls?: string;
  /** What it suits, by slug where the library has the entry. */
  suits?: readonly string[];
};

/** A tool: a carbon steel pan, a pressure cooker. */
export type EquipmentEntry = Base & {
  kind: "equipment";
  about: string;
  goodAt: string;
  badAt?: string;
  /** Looking after it. */
  care?: string;
};

/** A table to look something up in: doneness temperatures. */
export type TableEntry = Base & {
  kind: "table";
  about?: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
  notes?: string;
};

/** The seasons: twelve months, each listing the ingredient entries whose `months` include it. Its rows come from those entries. */
export type CalendarEntry = Base & {
  kind: "calendar";
  about?: string;
};

/** A word, defined in a line or two: fond, mise en place. */
export type TermEntry = Base & {
  kind: "term";
  definition: string;
  /** The longer entry that explains it, if there is one. */
  see?: string;
};

export type Entry = FamilyEntry | IngredientEntry | TechniqueEntry | EquipmentEntry | TableEntry | CalendarEntry | TermEntry;
export type EntryKind = Entry["kind"];

/** Which shelf an entry sits on: decided by its kind. */
export function shelfOf(entry: Entry): Shelf {
  switch (entry.kind) {
    case "family":
    case "ingredient":
      return "ingredients";
    case "technique":
      return "techniques";
    case "equipment":
      return "equipment";
    case "table":
    case "calendar":
      return "reference";
    case "term":
      return "glossary";
  }
}

/** An entry that is a food, and so can be matched to the household's foods. */
export function isFoodEntry(entry: Entry): entry is FamilyEntry | IngredientEntry {
  return entry.kind === "family" || entry.kind === "ingredient";
}

/** The entry's parent slug, for the kinds that nest. */
export function parentOf(entry: Entry): string | undefined {
  return isFoodEntry(entry) ? entry.parent : undefined;
}
