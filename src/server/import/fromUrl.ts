// A web page read and saved with nobody to review it: what the MCP connector's import_recipe does. The same sequence as the import screen up to Check, then the save a
// whole-library import makes: the rules' reading, the steps a page's groups place, and, when a model is
// configured, its reading of what the recipe is and its matching of the lines the rules tied to no food.

import tags from "../../db/models/tag/repo";
import { ImportError, type ImportedRecipe, type Importer, readWhole } from "../../domain/recipes/import";
import { noFacets } from "../../domain/recipes/recipe";
import { currentVocabulary, fromSameAddress, type HereAlready, keepImage, type SaveReport, saveRead } from "./save";

/** What an import of a page did: the recipe stored, how it was read, and what it had to make. */
export type UrlImport =
  | (SaveReport & {
      status: "imported";
      /** `schema`: the page's own recipe data; `ai`: the model's reading of a page that had none. */
      readBy: ImportedRecipe["from"];
      /** What the model could not answer, said plainly; null when it answered everything or was not asked. */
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

  const known = tags.list().map((tag) => tag.name);
  const read = await readWhole(fetched, {
    aiAvailable: deps.modelAvailable,
    vocabulary,
    read: (text) => deps.importer.import({ kind: "text", text, sourceUrl: fetched.url }).catch(() => null),
    describe: (recipe) => deps.importer.describe(recipe, known).catch(() => null),
    settle: (lines) => deps.importer.settle(lines, vocabulary.foods).catch(() => null),
  });
  const found = read.imported;
  // A stub the model could not turn into a recipe is still only a title and a picture.
  if (found.from === "stub") return { status: "no-recipe", name: found.recipe.name };
  if (found.recipe.parts.every((part) => part.ingredients.length === 0 && part.steps.length === 0))
    throw new ImportError("failed", "The page's recipe has no ingredients or steps.");
  const description = read.description;
  // With no model nothing is guessed: every layer and the tags are the household's to set.
  const scraped = { ...found.recipe, facets: description?.facets ?? noFacets(), tags: description?.tags ?? [] };
  const saved = saveRead({ scraped, sourceUrl: found.url, rows: read.rows, ownTags: false }, vocabulary);
  const imageKept = await keepImage(saved.recipe.id, found.recipe.image);
  return { status: "imported", ...saved, readBy: found.from, note: read.notes.length > 0 ? read.notes.join(" ") : null, imageKept };
}
