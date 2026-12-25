// Posting a file to the server: one recipe file, or a whole library.
export { checkImportLibrary, IMPORT_FIELD, importLibrary, type LibraryCheck, type LibraryReport, postImportFile } from "./client";
// What the model says a recipe is: its facets from the lists, and the household's tags that fit.
export { DESCRIBE_NOTE, type Description } from "./describe";
export { ImportError } from "./errors";
// The importer: build one with a page fetch and a model, hand it a source.
export { Importer, type PageResponse, type Ports } from "./importer";
// Whether pasted text is a page's markup, which the rules read, or prose, which only a model can.
export { looksLikeHtml } from "./page/text";
// A read taken as far as the model goes before the form: the screen and the connector run the same sequence.
export { type ReadSteps, readWhole, type WholeRead, withPlacedSteps } from "./readWhole";
// What it produces.
export type { ImportedRecipe } from "./result";
// The review screen's face of the module: reading a result and building its rows.
export * as review from "./review";
// Validating a read a browser hands back to be described.
export { normaliseScraped, ReadRecipeSchema } from "./scraped/schema";
export type { ScrapedRecipe } from "./scraped/types";
// The lines the rules tied to no food, as the model settles them: one of the household's foods, or a new one the line names.
export { SETTLE_NOTE, type SettledLine } from "./settle";
export type { FileRecipe } from "./sources/fileRecipe";
export type { MealieRecipe } from "./sources/mealie/types";
export type { TandoorRecipe } from "./sources/tandoor/types";
