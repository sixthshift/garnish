// A whole Mealie or Tandoor export brought in at once: every recipe saved without a
// review, definitions and units matched by name and created where nothing matches, recipes already here skipped.

import definitions from "../../db/models/ingredientDefinition/repo";
import recipes from "../../db/models/recipe/repo";
import { type FileRecipe, type MealieRecipe, review } from "../../domain/recipes/import";
import type { IngredientDefinitionRow } from "../../domain/recipes/reference";
import { definitionNameOf } from "../../lib/names";
import { alreadyHere, currentVocabulary, keepImage, saveRead } from "./save";

/** A recipe the import wrote, or the one already here that it left alone. */
export type LibraryRecipe = { name: string; slug: string };

/** What a whole-library import did. */
export type LibraryReport = {
  imported: LibraryRecipe[];
  /** Already here, by source address or by name: the one here is named. */
  skipped: LibraryRecipe[];
  /** Could not be saved, with why. Nothing of these was kept but the definitions and units they named. */
  failed: { name: string; error: string }[];
  definitionsCreated: number;
  unitsCreated: number;
};

/** What an export holds, before anything is written: for the confirm. */
export type LibraryCheck = { recipes: number; alreadyHere: number; names: string[] };

/** The recipe already here that `recipe` would duplicate: same source address, else same name. */
function existing(recipe: FileRecipe): LibraryRecipe | null {
  const found = alreadyHere(recipe.sourceUrl, recipe.name);
  return found ? { name: found.name, slug: found.slug } : null;
}

/** Count what an export holds and how much of it is already here. Writes nothing. */
export function checkLibrary(found: readonly FileRecipe[]): LibraryCheck {
  return {
    recipes: found.length,
    alreadyHere: found.filter((recipe) => existing(recipe) !== null).length,
    names: found.map((recipe) => recipe.name),
  };
}

/**
 * Children before parents: a Tandoor recipe nested in another is saved first,
 * so the parent's row can point at the definition that stands for it. One level only
 * (CLAUDE.md), so one pass over the names is enough. Pure.
 */
export function childrenFirst(found: readonly FileRecipe[]): FileRecipe[] {
  const nested = new Set<string>();
  for (const recipe of found) {
    if (!review.isTandoor(recipe)) continue;
    for (const part of recipe.parts) for (const row of part.rows) if (row.recipeName !== "") nested.add(row.recipeName.toLowerCase());
  }
  const isChild = (recipe: FileRecipe) => nested.has(recipe.name.toLowerCase());
  return [...found.filter(isChild), ...found.filter((recipe) => !isChild(recipe))];
}

/** The definition that is the recipe of this name, when that recipe is here; null otherwise. */
function definitionForRecipeNamed(name: string): IngredientDefinitionRow | null {
  const found = recipes.query({ by: "name", name })[0];
  const recipe = found ? recipes.getById(found.id) : null;
  if (!recipe) return null;
  const definition = definitions.findOrCreate(definitionNameOf(recipe.name));
  return definition.recipeId === recipe.id ? definition : (definitions.update(definition.id, { recipeId: recipe.id }) ?? definition);
}

/**
 * Save every recipe in `found` that is not already here. Each is matched
 * against the definitions and units as they stand when its turn comes, so a definition one
 * recipe created is matched, not made again, by the next. A recipe that fails
 * is reported and the rest go on.
 */
export async function importLibrary(found: readonly FileRecipe[]): Promise<LibraryReport> {
  const report: LibraryReport = { imported: [], skipped: [], failed: [], definitionsCreated: 0, unitsCreated: 0 };
  const vocabulary = currentVocabulary();

  for (const recipe of childrenFirst(found)) {
    const name = recipe.name.trim();
    if (name === "") {
      report.failed.push({ name: "(no name)", error: "The recipe has no name" });
      continue;
    }
    const here = existing(recipe);
    if (here !== null) {
      report.skipped.push(here);
      continue;
    }
    try {
      const reviewed = review.rowsFromExport(recipe, vocabulary);
      const mealie = recipe.source === "mealie" ? (recipe as MealieRecipe) : null;
      const saved = saveRead(
        {
          scraped: recipe,
          sourceUrl: recipe.sourceUrl,
          rows: reviewed.rows,
          // The export's own tags are the household's own, so every one is kept, as the review ticks them.
          ownTags: true,
          // The export named each row's definition itself, so a definition not here yet is made.
          newDefinitions: "named",
          rowSteps: reviewed.rowSteps,
          subRecipeNames: reviewed.subRecipeNames,
          definitionForRecipeNamed,
          notes: mealie?.notes,
          rating: mealie?.rating ?? null,
        },
        vocabulary
      );
      report.definitionsCreated += saved.definitionsCreated.length;
      report.unitsCreated += saved.unitsCreated.length;
      const stored = saved.recipe;
      await keepImage(stored.id, recipe.image);
      report.imported.push({ name: stored.name, slug: stored.slug });
    } catch (error) {
      report.failed.push({ name, error: error instanceof Error ? error.message : String(error) });
    }
  }
  return report;
}
