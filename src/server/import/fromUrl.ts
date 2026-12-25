// A web page read and saved with nobody to review it: what the MCP connector's import_recipe does. With no model, the
// rules' reading is the recipe. With one, the page's own words are saved at once, since an assistant's call cannot wait a
// minute for an answer, and the whole of it is read afterwards (`readSaved`) as the import screen reads it before Review.

import { ImportError, type ImportedRecipe, type Importer, readWhole } from "../../domain/recipes/import";
import { noFacets } from "../../domain/recipes/recipe";
import { currentVocabulary, fromSameAddress, type HereAlready, keepImage, type SaveReport, saveRead } from "./save";

/** What an import of a page did: the recipe stored, how it was read, and what it had to make. */
export type UrlImport =
  | (SaveReport & {
      status: "imported";
      /** `schema`: the page's own recipe data; `ai`: the model's reading of a page that had none. */
      readBy: ImportedRecipe["from"];
      /** The read the recipe was saved from, for a model still to read whole (`readSaved`); null when there is none to. */
      toRead: ImportedRecipe | null;
      imageKept: boolean;
    })
  | { status: "duplicate"; existing: HereAlready }
  | { status: "no-recipe"; name: string };

/**
 * Read the page at `url` and save the recipe on it. A recipe already here
 * from the same address is left alone and named. A page with no recipe data
 * is not saved — its title and picture are no recipe — and says so, so the
 * caller can write the recipe from what it read itself. With a model a definition is
 * only matched here and never made, since the rules' misreading of a line would
 * leave the household one it does not have. Throws the
 * importer's `ImportError` when the page cannot be got.
 */
export async function importFromUrl(url: string, deps: { importer: Importer; modelAvailable: boolean }): Promise<UrlImport> {
  const vocabulary = currentVocabulary();
  const fetched = await deps.importer.import({ kind: "url", url });
  // By address only: two recipes for char siu from two sites are two recipes.
  const here = fromSameAddress(fetched.url) ?? fromSameAddress(url);
  if (here !== null) return { status: "duplicate", existing: here };

  const read = await readWhole(fetched, {
    aiAvailable: deps.modelAvailable,
    vocabulary,
    read: (text) => deps.importer.import({ kind: "text", text, sourceUrl: fetched.url }).catch(() => null),
  });
  const found = read.imported;
  // A stub the model could not turn into a recipe is still only a title and a picture.
  if (found.from === "stub") return { status: "no-recipe", name: found.recipe.name };
  if (found.recipe.parts.every((part) => part.ingredients.length === 0 && part.steps.length === 0))
    throw new ImportError("failed", "The page's recipe has no ingredients or steps.");
  // Nothing is guessed: every layer and the tags are the model's to set, or with none the household's.
  const scraped = { ...found.recipe, facets: noFacets(), tags: [] };
  const newDefinitions = deps.modelAvailable ? "none" : "plain";
  const saved = saveRead({ scraped, sourceUrl: found.url, rows: read.rows, ownTags: false, newDefinitions }, vocabulary);
  const imageKept = await keepImage(saved.recipe.id, found.recipe.image);
  return { status: "imported", ...saved, readBy: found.from, toRead: deps.modelAvailable ? found : null, imageKept };
}
