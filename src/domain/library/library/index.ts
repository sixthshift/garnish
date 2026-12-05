import { catalogue } from "./catalogue";
import { CONTENT_FILES } from "./content";
import { INDEX } from "./content/index.gen";
import type { Entry } from "./entry";

export { type Catalogue, catalogue, foldName } from "./catalogue";
export { libraryProblems } from "./check";
export { type Chapter, CONTENTS, type ContentsItem, type ContentsKind, chapterGroups, chapterOf, contentsProblems, writtenCount } from "./contents";
export type {
  AnyEntry,
  CalendarEntry,
  Citation,
  DiagramId,
  Entry,
  EntryInfo,
  EntryKind,
  EquipmentEntry,
  EssayEntry,
  FamilyEntry,
  IngredientEntry,
  Month,
  Practice,
  Shelf,
  TableEntry,
  TechniqueEntry,
  TermEntry,
} from "./entry";
export { isFoodEntry, SHELF_LABEL, SHELVES, sectionsOf, shelfOf } from "./entry";
export type { FoodLink, NamedFood } from "./foods";
export {
  type ChapterStats,
  chapterStats,
  firstToRead,
  isLesson,
  minutesToRead,
  numberOf,
  PARTS,
  type Place,
  partsProblems,
  placeOf,
  practicesOf,
  readingOrder,
  readingTime,
} from "./reading";
export { MONTHS, monthName, monthOf, monthShort, monthsLabel, seasonOf } from "./seasons";
export { isWorkKey, WORKS, type Work, type WorkKey } from "./works";

/**
 * The library garnish ships: everything in `content/`, read-only (decisions.md
 * row 231), as its index has it, without the articles and their practice.
 */
export const library = catalogue(INDEX);

/** One entry written out in full: its article and practice, loaded with the content file it is in. Undefined for a slug the library does not hold. */
export async function loadEntry(slug: string): Promise<Entry | undefined> {
  const file = library.get(slug)?.file;
  const load = file === undefined ? undefined : CONTENT_FILES[file];
  return load ? (await load()).find((entry) => entry.slug === slug) : undefined;
}
