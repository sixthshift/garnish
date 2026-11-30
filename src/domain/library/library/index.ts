import { catalogue } from "./catalogue";
import { CONTENT } from "./content";

export { type Catalogue, catalogue, foldName } from "./catalogue";
export { libraryProblems } from "./check";
export { type Chapter, CONTENTS, type ContentsItem, type ContentsKind, chapterGroups, chapterOf, contentsProblems, writtenCount } from "./contents";
export type {
  CalendarEntry,
  DiagramId,
  Entry,
  EntryKind,
  EquipmentEntry,
  FamilyEntry,
  IngredientEntry,
  Month,
  Shelf,
  TableEntry,
  TechniqueEntry,
  TermEntry,
} from "./entry";
export { isFoodEntry, SHELF_LABEL, SHELVES, shelfOf } from "./entry";
export { matchFoods, type NamedFood } from "./foods";
export { MONTHS, monthName, monthOf, monthShort, monthsLabel, seasonOf } from "./seasons";

/** The library garnish ships: everything in `content/`, read-only (decisions.md row 231). */
export const library = catalogue(CONTENT);
