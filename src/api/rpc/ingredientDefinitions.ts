import { createServerFn } from "@tanstack/react-start";
import definitions from "../../db/models/ingredientDefinition/repo";
import recipes from "../../db/models/recipe/repo";
import {
  DefinitionCreate,
  DefinitionMerge,
  DefinitionPacks,
  DefinitionUpdate,
  IdInput,
  ListQuery,
  RecipeDefinitionInput,
} from "../../domain/recipes/reference";
import { definitionNameOf } from "../../lib/names";
import { required } from "../../server/core/errors";
import { notFoundMiddleware } from "../../server/core/fn";
import { releaseImages } from "../../server/core/imageRefs";

export const listDefinitions = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .validator(ListQuery)
  .handler(async ({ data }) => definitions.list(data.q));

/** How many recipes use each definition, for Settings › Ingredients' Recipes column. */
export const listDefinitionUsage = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .handler(async () => definitions.usage());

/** Every definition as a summary: the home filter's vocabulary, without the rows' conversions and aliases. */
export const listDefinitionSummaries = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .handler(async () => definitions.summaries());

export const createDefinition = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(DefinitionCreate)
  .handler(async ({ data }) => definitions.create(data));

export const updateDefinition = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(DefinitionUpdate)
  .handler(async ({ data: { id, ...patch } }) => {
    const before = definitions.get(id)?.image ?? null;
    const definition = required(definitions.update(id, patch), "definition", id);
    if (before !== null && definition.image === null) releaseImages([{ kind: "definition", file: before }]);
    return definition;
  });

/** Every size every definition is sold in: what the shopping list rounds a line up to. */
export const listDefinitionPacks = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .handler(async () => definitions.packs());

/** This definition's sizes, replaced wholesale: the definition editor's "Sold in", and the list's own. */
export const setDefinitionPacks = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(DefinitionPacks)
  .handler(async ({ data: { id, packs } }) => required(definitions.setPacks(id, packs), "definition", id));

/** Deletes and returns the row, as Mealie does. */
export const deleteDefinition = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(IdInput)
  .handler(async ({ data }) => {
    const definition = required(definitions.get(data.id), "definition", data.id);
    definitions.remove(data.id);
    if (definition.image !== null) releaseImages([{ kind: "definition", file: definition.image }]);
    return definition;
  });

/**
 * The definition this recipe is: the existing definition of
 * the recipe's name, or a new one, with `recipeId` pointing back at the
 * recipe. Idempotent — running it twice on the same recipe returns the same
 * definition, which is what "create or link" means. Not-found when the recipe is
 * unknown.
 */
export const definitionForRecipe = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(RecipeDefinitionInput)
  .handler(async ({ data }) => {
    const recipe = required(recipes.getById(data.recipeId), "recipe", data.recipeId);
    const definition = definitions.findOrCreate(definitionNameOf(recipe.name));
    if (definition.recipeId === recipe.id) return definition;
    return required(definitions.update(definition.id, { recipeId: recipe.id }), "definition", definition.id);
  });

/** The recipes with an ingredient of this definition, for the delete/merge confirm dialogs. */
export const usingDefinition = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .validator(IdInput)
  .handler(async ({ data }) => recipes.query({ by: "definition", id: data.id }));

/**
 * Merge `sourceId` into `targetId`: every ingredient using the source is
 * repointed to the target, then the source is deleted, in one transaction.
 * Not-found when either id is unknown.
 */
export const mergeDefinition = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(DefinitionMerge)
  .handler(async ({ data: { sourceId, targetId } }) => {
    const source = required(definitions.get(sourceId), "definition", sourceId);
    required(definitions.get(targetId), "definition", targetId);
    const merged = required(definitions.merge(sourceId, targetId), "definition", targetId);
    // Kept when the target took it over: a file goes only once no row names it.
    if (source.image !== null) releaseImages([{ kind: "definition", file: source.image }]);
    return merged;
  });
