import { libraryChapter } from "./chapter";
import { libraryEntry } from "./entry";
import { library } from "./library";
import { libraryIndex } from "./libraryIndex";
import { libraryWork } from "./work";

/** The library's addresses: the contents and the shelves, a chapter, a work it draws on, and one entry. */
export const libraryRoutes = library.addChildren([libraryIndex, libraryChapter, libraryWork, libraryEntry]);
