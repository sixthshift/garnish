// Posting a file to the server: one recipe file, or a whole library.
export { checkImportLibrary, IMPORT_FIELD, importLibrary, type LibraryCheck, type LibraryReport, postImportFile } from "./client";
// What the model says a recipe is: its facets from the lists, and the household's tags that fit.
export { DESCRIBE_NOTE, type Description, describeJsonSchema, dishAnswerSchema, dishOf, dishRules } from "./describe";
export { ImportError } from "./errors";
// The importer: build one with a page fetch and a model, hand it a source.
export { Importer, type PageResponse, type Ports } from "./importer";
// The most text one question may carry.
export { MAX_AI_TEXT } from "./model";
// Whether pasted text is a page's markup, which the rules read, or prose, which only a model can.
export { looksLikeHtml } from "./page/text";
// A read taken as far as the model goes before the form: the screen and the connector run the same sequence.
export { INTERPRET_NOTE, type InterpretedRows, type ReadSteps, readWhole, type WholeRead, withPlacedSteps } from "./readWhole";
// What it produces.
export type { ImportedRecipe } from "./result";
// The review screen's face of the module: reading a result and building its rows.
export * as review from "./review";
export { ingredientLines } from "./scraped/parts";
// Validating a read a browser hands back to be described.
export { normaliseScraped, ReadRecipeSchema } from "./scraped/schema";
export type { ScrapedRecipe } from "./scraped/types";
// How each ingredient line reads, as the model corrects the rules: its amount, its unit and its food.
export {
  type AskedLine,
  LINE_RULES,
  type LineAnswer,
  lineAnswerSchema,
  SETTLE_JSON_SCHEMA,
  SETTLE_NOTE,
  type SettledLine,
  settleRows,
  standingLines,
} from "./settle";
export type { FileRecipe } from "./sources/fileRecipe";
export type { MealieRecipe } from "./sources/mealie/types";
export type { TandoorRecipe } from "./sources/tandoor/types";
