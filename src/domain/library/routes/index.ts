import { libraryChapter } from "./chapter";
import { libraryEntry } from "./entry";
import { library } from "./library";
import { libraryIndex } from "./libraryIndex";

/** The library's addresses: the contents and the shelves, a chapter, and one entry. */
export const libraryRoutes = library.addChildren([libraryIndex, libraryChapter, libraryEntry]);
