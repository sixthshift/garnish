import { catalogue } from "./catalogue";
import { CONTENT } from "./content";

export { type Catalogue, catalogue, foldName } from "./catalogue";
export { libraryProblems } from "./check";
export { type Chapter, CONTENTS, type ContentsItem, type ContentsKind, chapterGroups, chapterOf, contentsProblems, writtenCount } from "./contents";
export type {
  CalendarEntry,
  Citation,
  DiagramId,
  Entry,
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
  readingOrder,
  readingTime,
} from "./reading";
export { MONTHS, monthName, monthOf, monthShort, monthsLabel, seasonOf } from "./seasons";
export { isWorkKey, WORKS, type Work, type WorkKey } from "./works";

/** The library garnish ships: everything in `content/`, read-only (decisions.md row 231). */
export const library = catalogue(CONTENT);
