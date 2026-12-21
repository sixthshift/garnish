// A web page read and saved with nobody to review it: what the MCP connector's import_recipe does
// (decisions.md row 235). The same sequence as the import screen up to Check, then the save a
// whole-library import makes: the rules' reading, the steps a page's groups place, the model's sort
// and its reading of what the recipe is when one is configured, every row's proposal taken.

import tags from "../../db/models/tag/repo";
import {
  DESCRIBE_NOTE,
  type Description,
  ImportError,
  type ImportedRecipe,
  type Importer,
  review,
  type ScrapedRecipe,
  shouldReadWithModel,
  sortedRead,
  withPlacedSteps,
} from "../../domain/recipes/import";
import { reviewRows } from "../../domain/recipes/ingredient";
import { noFacets } from "../../domain/recipes/recipe";
import { currentVocabulary, fromSameAddress, type HereAlready, keepImage, type SaveReport, saveRead } from "./save";

/** What an import of a page did: the recipe stored, how it was read, and what it had to make. */
export type UrlImport =
  | (SaveReport & {
      status: "imported";
      /** `schema`: the page's own recipe data; `ai`: the model's reading, checked against it. */
      readBy: ImportedRecipe["from"];
      /** A sort, or a reading of what it is, that the model could not make, said plainly; null when there was none to make or it landed. */
      note: string | null;
      imageKept: boolean;
    })
  | { status: "duplicate"; existing: HereAlready }
  | { status: "no-recipe"; name: string };

/**
 * Read the page at `url` and save the recipe on it. A recipe already here
 * from the same address is left alone and named. A page with no recipe data
 * is not saved — its title and picture are no recipe — and says so, so the
 * caller can write the recipe from what it read itself. Throws the
 * importer's `ImportError` when the page cannot be got.
 */
export async function importFromUrl(url: string, deps: { importer: Importer; modelAvailable: boolean }): Promise<UrlImport> {
  const vocabulary = currentVocabulary();
  const fetched = await deps.importer.import({ kind: "url", url });
  // By address only: two recipes for char siu from two sites are two recipes.
  const here = fromSameAddress(fetched.url) ?? fromSameAddress(url);
  if (here !== null) return { status: "duplicate", existing: here };

  let found = withPlacedSteps(fetched, vocabulary);
  const known = tags.list().map((tag) => tag.name);
  const describe = (recipe: ScrapedRecipe): Promise<Description | null> => deps.importer.describe(recipe, known).catch(() => null);
  // What it is needs the page's lines, not their parts: a page's own recipe data is asked about beside the sort, not after it.
  let describing = deps.modelAvailable && found.from === "schema" ? describe(found.recipe) : null;
  const notes: string[] = [];
  if (shouldReadWithModel(found, deps.modelAvailable)) {
    const sorted = await sortedRead(found, (text, anchor) => deps.importer.import({ kind: "text", text, sourceUrl: found.url, anchor: anchor ?? null }));
    found = sorted.imported;
    if (sorted.note !== null) notes.push(sorted.note);
  }
  // A stub the model could not turn into a recipe is still only a title and a picture.
  if (found.from === "stub") return { status: "no-recipe", name: found.recipe.name };
  if (deps.modelAvailable) describing ??= describe(found.recipe);
  const description = describing === null ? null : await describing;
  if (describing !== null && description === null) notes.push(DESCRIBE_NOTE);
  if (found.recipe.parts.every((part) => part.ingredients.length === 0 && part.steps.length === 0))
    throw new ImportError("failed", "The page's recipe has no ingredients or steps.");

  const rows = reviewRows(review.ingredientLines(found.recipe), vocabulary);
  // With no model nothing is guessed: every layer and the tags are the household's to set (decisions.md row 275).
  const scraped = { ...found.recipe, facets: description?.facets ?? noFacets(), tags: description?.tags ?? [] };
  const saved = saveRead({ scraped, sourceUrl: found.url, rows, ownTags: false }, vocabulary);
  const imageKept = await keepImage(saved.recipe.id, found.recipe.image);
  return { status: "imported", ...saved, readBy: found.from, note: notes.length > 0 ? notes.join(" ") : null, imageKept };
}
