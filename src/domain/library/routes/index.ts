import { libraryEntry } from "./entry";
import { library } from "./library";
import { libraryIndex } from "./libraryIndex";

/** The library's addresses: the shelves, and one entry. */
export const libraryRoutes = library.addChildren([libraryIndex, libraryEntry]);
