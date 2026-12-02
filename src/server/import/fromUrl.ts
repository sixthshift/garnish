// A web page read and saved with nobody to review it: what the MCP connector's import_recipe does
// (decisions.md row 235). The same sequence as the import screen up to Check, then the save a
// whole-library import makes: the rules' reading, the steps a page's groups place, the model's sort
// when one is configured, every row's proposal taken.

import { ImportError, type ImportedRecipe, type Importer, review, shouldReadWithModel, sortedRead, withPlacedSteps } from "../../domain/recipes/import";
import { reviewRows } from "../../domain/recipes/ingredient";
import { currentVocabulary, fromSameAddress, type HereAlready, keepImage, type SaveReport, saveRead } from "./save";

/** What an import of a page did: the recipe stored, how it was read, and what it had to make. */
export type UrlImport =
  | (SaveReport & {
      status: "imported";
      /** `schema`: the page's own recipe data; `ai`: the model's reading, checked against it. */
      readBy: ImportedRecipe["from"];
      /** A sort the model could not make, said plainly; null when there was none to make or it landed. */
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
  let note: string | null = null;
  if (shouldReadWithModel(found, deps.modelAvailable)) {
    const sorted = await sortedRead(found, (text, anchor) => deps.importer.import({ kind: "text", text, sourceUrl: found.url, anchor: anchor ?? null }));
    found = sorted.imported;
    note = sorted.note;
  }
  // A stub the model could not turn into a recipe is still only a title and a picture.
  if (found.from === "stub") return { status: "no-recipe", name: found.recipe.name };
  if (found.recipe.parts.every((part) => part.ingredients.length === 0 && part.steps.length === 0))
    throw new ImportError("failed", "The page's recipe has no ingredients or steps.");

  const rows = reviewRows(review.ingredientLines(found.recipe), vocabulary);
  const saved = saveRead({ scraped: found.recipe, sourceUrl: found.url, rows, ownTags: false }, vocabulary);
  const imageKept = await keepImage(saved.recipe.id, found.recipe.image);
  return { status: "imported", ...saved, readBy: found.from, note, imageKept };
}
