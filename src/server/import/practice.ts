// A library lesson's practice recipe made the household's own (decisions.md row 236): its lines read
// and saved as any read with nobody to review it is (`saveRead`, as the MCP connector's import_recipe
// and the whole-library import save), foods and units matched by name; it makes no units, and a food only for a line read plainly (row 238).

import { loadEntry } from "../../domain/library/library";
import { review, type ScrapedRecipe } from "../../domain/recipes/import";
import { reviewRows } from "../../domain/recipes/ingredient";
import { noFacets } from "../../domain/recipes/recipe";
import { NotFound } from "../core/errors";
import { alreadyHere, currentVocabulary, type HereAlready, saveRead } from "./save";

/** What saving a practice recipe did: the recipe stored and what it had to make, or the one already here. */
export type PracticeSave =
  | { status: "saved"; name: string; slug: string; foodsCreated: string[]; unitsCreated: string[] }
  | { status: "duplicate"; existing: HereAlready };

/** Where a practice recipe came from, as its source: the lesson's own address, so a second save finds the first. */
export const practiceSource = (slug: string) => `/library/${slug}`;

/**
 * Save the `index`th practice recipe of the lesson `slug` as a recipe of the
 * household's. One saved before from the same lesson under the same name is
 * left alone and named. Not found when the lesson or the recipe is not there.
 */
export async function savePractice(slug: string, index: number): Promise<PracticeSave> {
  const practice = (await loadEntry(slug))?.practice?.[index];
  if (!practice) throw new NotFound("practice recipe", `${slug} #${index + 1}`);
  const sourceUrl = practiceSource(slug);
  const here = alreadyHere(sourceUrl, practice.name);
  if (here !== null) return { status: "duplicate", existing: here };

  const scraped: ScrapedRecipe = {
    name: practice.name,
    description: practice.shows,
    image: null,
    servings: practice.serves,
    yieldText: "",
    prepMinutes: null,
    cookMinutes: null,
    tags: [],
    facets: noFacets(),
    parts: [{ name: "", ingredients: [...practice.ingredients], steps: [...practice.steps] }],
  };
  const vocabulary = currentVocabulary();
  const rows = reviewRows(review.ingredientLines(scraped), vocabulary);
  const { recipe, foodsCreated, unitsCreated } = saveRead({ scraped, sourceUrl, rows, ownTags: false }, vocabulary);
  return { status: "saved", name: recipe.name, slug: recipe.slug, foodsCreated, unitsCreated };
}
