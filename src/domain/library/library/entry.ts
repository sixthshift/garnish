// What a library entry is (decisions.md row 231). The library is read-only
// reference that ships with the app: each entry is written once, in
// `content/`, and taken as correct. Every entry is an article: a summary, a
// body of prose under headings chosen for its subject, and the sources it
// draws on. What the app does something with (the names a food goes by, its
// family, its months, what will do instead, what a technique suits, a
// drawing, a table's rows) is fixed data beside the prose, by kind.

import type { WorkKey } from "./works";

/** The library's shelves, in the order the library shows them. */
export const SHELVES = ["theory", "ingredients", "techniques", "equipment", "reference", "glossary"] as const;
export type Shelf = (typeof SHELVES)[number];

export const SHELF_LABEL: Record<Shelf, string> = {
  theory: "Theory",
  ingredients: "Ingredients",
  techniques: "Techniques",
  equipment: "Equipment",
  reference: "Reference",
  glossary: "Glossary",
};

/** A month of the year, 1 for January. Australian seasons: summer is December to February. */
export type Month = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/** A drawing an entry carries: a cut map in the section's `components/diagrams/`, traced from a public-domain engraving. */
export type DiagramId = "beef-cuts" | "lamb-cuts" | "pork-cuts";

/** Where an entry's knowledge comes from: the work, and the chapter or section in it. Never a page number. */
export type Citation = { work: WorkKey; where?: string };

/**
 * A recipe that puts a lesson into practice: the principle the article
 * teaches, worked once in a real dish. Its ingredients are lines as a person
 * types them ("1.5 kg beef shin, cut into 5 cm pieces"), the way garnish
 * parses a recipe, so one can become the household's own.
 */
export type Practice = {
  name: string;
  /** How many it serves. */
  serves: number;
  /** What it shows of the lesson, in a sentence or two. */
  shows: string;
  ingredients: readonly string[];
  steps: readonly string[];
};

type Base = {
  /** The address, `/library/<slug>`, and how other entries name this one. Unique across the library. */
  slug: string;
  name: string;
  /** One line under the name, and the entry's line in a list. */
  summary: string;
  /**
   * The article: the small Markdown the app renders (paragraphs, lists,
   * bold, italic), its sections begun by a line `## Heading`. What comes
   * before the first heading opens the article. Written in the voice
   * `docs/library-contents.md` sets.
   */
  body: string;
  /** The works it draws on, at least one. */
  sources: readonly Citation[];
  /** Other entries worth reading next, by slug. */
  related?: readonly string[];
  /** The recipes that put it into practice, after the article: what makes an entry a lesson. */
  practice?: readonly Practice[];
  /**
   * The figures a reader comes back for, at a glance beside the article
   * (decisions.md row 237): each a label and its value, taken from the
   * article's own text, never a figure it does not give.
   */
  glance?: readonly { label: string; value: string }[];
};

/**
 * The names a thing goes by, for an entry that is a food: what a butcher, a
 * greengrocer or another country calls it. The library matches these, with
 * the entry's own name, against the household's foods and their aliases, so
 * the page can list the recipes that use it.
 */
type GoesBy = { aka?: readonly string[] };

/** The theory: how heat, salt or an emulsion works. Prose alone. */
export type EssayEntry = Base & { kind: "essay" };

/** A group of things: Meat, Beef, Tomatoes. Its members name it as `parent`. */
export type FamilyEntry = Base &
  GoesBy & {
    kind: "family";
    /** The family it belongs to, if any: Beef's is Meat. */
    parent?: string;
    diagram?: DiagramId;
    /** How the members are grouped on the page, each by slug; a member left out is listed after them. */
    groups?: readonly { title: string; members: readonly string[] }[];
  };

/** One cut, variety or kind: Chuck, Roma. */
export type IngredientEntry = Base &
  GoesBy & {
    kind: "ingredient";
    parent?: string;
    /** What will do instead, and what changes. */
    substitutes?: readonly { slug?: string; name: string; note?: string }[];
    /** The months it is at its best in Australia. Omitted: no season to speak of. */
    months?: readonly Month[];
  };

/** A way of cooking: braising, searing. */
export type TechniqueEntry = Base & {
  kind: "technique";
  /** What it suits, by slug. */
  suits?: readonly string[];
};

/** A tool: a carbon steel pan, a pressure cooker. */
export type EquipmentEntry = Base & { kind: "equipment" };

/** A table to look something up in: doneness temperatures. The body comes before it, `notes` after. */
export type TableEntry = Base & {
  kind: "table";
  columns: readonly string[];
  rows: readonly (readonly string[])[];
  notes?: string;
};

/** The seasons: twelve months, each listing the ingredient entries whose `months` include it. Its rows come from those entries. */
export type CalendarEntry = Base & { kind: "calendar" };

/** A word, defined in a paragraph or two: fond, mise en place. */
export type TermEntry = Base & {
  kind: "term";
  /** The longer entry that explains it, if there is one. */
  see?: string;
};

export type Entry = EssayEntry | FamilyEntry | IngredientEntry | TechniqueEntry | EquipmentEntry | TableEntry | CalendarEntry | TermEntry;
export type EntryKind = Entry["kind"];

/** What the index says of an entry beside its fields: counted from the article and the practice it leaves out, and the file that holds them. */
export type EntryFacts = {
  /** How long it takes to read, in whole minutes (`minutesToRead`). */
  minutes: number;
  /** How many practice recipes it ends in: a lesson has one or more. */
  practices: number;
  /** The content file it is written in, which loads its article (`loadEntry`). */
  file: string;
};

/**
 * An entry as the library's index holds it: every field but the article and
 * its practice recipes, which load with the entry's own content file, so the
 * contents, the shelves and the search have it all up front without the
 * whole library's prose.
 */
export type EntryInfo = Entry extends infer E ? (E extends Entry ? Omit<E, "body" | "practice"> & EntryFacts : never) : never;

/** An entry written out in full or as the index has it: what the catalogue, the shelves and the contents read alike. */
export type AnyEntry = Entry | EntryInfo;

/** The food kinds of an entry of either shape. */
export type FoodEntryOf<E extends AnyEntry> = Extract<E, { kind: "family" | "ingredient" }>;

/** Which shelf an entry sits on: decided by its kind. */
export function shelfOf(entry: AnyEntry): Shelf {
  switch (entry.kind) {
    case "essay":
      return "theory";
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
export function isFoodEntry<E extends AnyEntry>(entry: E): entry is FoodEntryOf<E> {
  return entry.kind === "family" || entry.kind === "ingredient";
}

/** The entry's parent slug, for the kinds that nest. */
export function parentOf(entry: AnyEntry): string | undefined {
  return isFoodEntry(entry) ? entry.parent : undefined;
}

/** An article's body as its sections: the opening (no heading) and each `## ` section after it. Pure. */
export function sectionsOf(body: string): { heading?: string; text: string }[] {
  const sections: { heading?: string; text: string }[] = [];
  let current: { heading?: string; lines: string[] } = { lines: [] };
  const close = () => {
    const text = current.lines.join("\n").trim();
    if (current.heading !== undefined || text !== "") sections.push(current.heading === undefined ? { text } : { heading: current.heading, text });
  };
  for (const line of body.split("\n")) {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    if (heading) {
      close();
      current = { heading: heading[1], lines: [] };
    } else current.lines.push(line);
  }
  close();
  return sections;
}
