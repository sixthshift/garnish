import { asc, eq, inArray } from "drizzle-orm";
import { formatIngredient, totalMinutes } from "../../../domain/recipes/ingredient";
import type { RecipeSummary } from "../../../domain/recipes/recipe";
import type { Tag } from "../../../domain/recipes/reference";
import type { Db } from "../../connection/client";
import { ingredientDefinition } from "../ingredientDefinition/schema";
import { tag } from "../tag/schema";
import { unit } from "../unit/schema";
import { selectFacetsOf } from "./facets";
import { ingredient, part, recipe, recipeTag } from "./schema";

// How a RecipeSummary is made from the recipe table: the columns a query
// selects, and the reads that finish the rows, batched for a whole list. Pure over the handle.

/** How many ingredient lines a summary carries. */
export const INGREDIENT_PREVIEW_LIMIT = 6;

/** The recipe columns a summary needs. The shape `summarise` reads. */
export const summaryColumns = {
  id: recipe.id,
  slug: recipe.slug,
  name: recipe.name,
  image: recipe.image,
  rating: recipe.rating,
  prepMinutes: recipe.prepMinutes,
  cookMinutes: recipe.cookMinutes,
  lastMade: recipe.lastMade,
  favourite: recipe.favourite,
};

export type SummaryRow = Pick<
  typeof recipe.$inferSelect,
  "id" | "slug" | "name" | "image" | "rating" | "prepMinutes" | "cookMinutes" | "lastMade" | "favourite"
>;

/** A recipe's tags by name. Shared with document assembly. */
export function selectTags(dz: Db, recipeId: string): Tag[] {
  return selectTagsOf(dz, [recipeId]).get(recipeId)!;
}

/** `selectTags` for many recipes in one read: every id given has an entry, empty when it has no tags. */
function selectTagsOf(dz: Db, recipeIds: readonly string[]): Map<string, Tag[]> {
  const byRecipe = new Map<string, Tag[]>(recipeIds.map((id) => [id, []]));
  if (recipeIds.length === 0) return byRecipe;
  const rows = dz
    .select({ recipeId: recipeTag.recipeId, id: tag.id, name: tag.name, slug: tag.slug })
    .from(recipeTag)
    .innerJoin(tag, eq(tag.id, recipeTag.tagId))
    .where(inArray(recipeTag.recipeId, [...recipeIds]))
    .orderBy(asc(tag.name))
    .all();
  for (const { recipeId, ...each } of rows) byRecipe.get(recipeId)?.push(each);
  return byRecipe;
}

/**
 * Each recipe's first `INGREDIENT_PREVIEW_LIMIT` ingredient lines, part order
 * then row order, formatted the same way the recipe page's rows are. One read
 * for every recipe given; every id has an entry.
 */
function selectIngredientPreviews(dz: Db, recipeIds: readonly string[]): Map<string, string[]> {
  const byRecipe = new Map<string, string[]>(recipeIds.map((id) => [id, []]));
  if (recipeIds.length === 0) return byRecipe;
  const rows = dz
    .select({
      recipeId: part.recipeId,
      quantity: ingredient.quantity,
      quantityMax: ingredient.quantityMax,
      note: ingredient.note,
      originalText: ingredient.originalText,
      unitName: unit.name,
      unitPluralName: unit.pluralName,
      unitAbbreviation: unit.abbreviation,
      unitUseAbbreviation: unit.useAbbreviation,
      unitFraction: unit.fraction,
      unitPortion: unit.portion,
      definitionName: ingredientDefinition.name,
      definitionPluralName: ingredientDefinition.pluralName,
    })
    .from(ingredient)
    .innerJoin(part, eq(part.id, ingredient.partId))
    .leftJoin(unit, eq(unit.id, ingredient.unitId))
    .leftJoin(ingredientDefinition, eq(ingredientDefinition.id, ingredient.definitionId))
    .where(inArray(part.recipeId, [...recipeIds]))
    .orderBy(asc(part.recipeId), asc(part.position), asc(ingredient.position))
    .all();
  for (const row of rows) {
    const lines = byRecipe.get(row.recipeId);
    if (!lines || lines.length >= INGREDIENT_PREVIEW_LIMIT) continue;
    lines.push(
      formatIngredient({
        quantity: row.quantity,
        quantityMax: row.quantityMax,
        unit:
          row.unitName === null
            ? null
            : {
                name: row.unitName,
                pluralName: row.unitPluralName,
                abbreviation: row.unitAbbreviation!,
                useAbbreviation: row.unitUseAbbreviation!,
                fraction: row.unitFraction!,
                portion: row.unitPortion!,
              },
        definition: row.definitionName === null ? null : { name: row.definitionName, pluralName: row.definitionPluralName },
        note: row.note,
        originalText: row.originalText,
      })
    );
  }
  return byRecipe;
}

/**
 * Summaries from rows of `summaryColumns`, in their order, each finished with
 * its facets, tags and ingredient preview: three reads for the whole list,
 * however long, not three a recipe.
 */
export function summariseAll(dz: Db, rows: readonly SummaryRow[]): RecipeSummary[] {
  const ids = rows.map((row) => row.id);
  const facets = selectFacetsOf(dz, ids);
  const tags = selectTagsOf(dz, ids);
  const previews = selectIngredientPreviews(dz, ids);
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    image: row.image,
    rating: row.rating,
    prepTime: row.prepMinutes,
    performTime: row.cookMinutes,
    totalTime: totalMinutes(row.prepMinutes, row.cookMinutes),
    lastMade: row.lastMade,
    favourite: row.favourite,
    facets: facets.get(row.id)!,
    tags: tags.get(row.id)!,
    ingredientPreview: previews.get(row.id)!,
  }));
}
