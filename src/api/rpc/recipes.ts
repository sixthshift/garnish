import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import recipes, { type RecipeQuery } from "../../db/models/recipe/repo";
import { duplicateInput, facetsSchema, type RecipeSummary, recipeInputSchema, scaleRecipe } from "../../domain/recipes/recipe";
import { NotFound, required } from "../../server/core/errors";
import { notFoundMiddleware } from "../../server/core/fn";
import { checkRecipeImages, loggedImageRefs, recipeImageRefs, releaseImages } from "../../server/core/imageRefs";
import { copyImage, deleteImage, imageDir } from "../../server/core/images";

const recipeId = z.uuid();

/**
 * The list page's search params, as the URL carries them, turned into the
 * repository's query: `q` trimmed and empty dropped, the legacy singular `tag`
 * folded into `tags`, slugs trimmed and de-duplicated, food ids de-duplicated.
 */
export const ListRecipesInput = z
  .object({
    /** Words of the recipe name, folded for case and accents and lightly stemmed (src/lib/search.ts). */
    q: z.string().optional(),
    /** Tag slug; only recipes carrying that tag. Folded into `tags`. */
    tag: z.string().optional(),
    /** Tag slugs; combined with `tag`, de-duplicated. */
    tags: z.array(z.string()).optional(),
    /** How `tags` combine: any of them (default) or all of them. */
    match: z.enum(["any", "all"]).optional(),
    /** Food ids; only recipes with an ingredient using one of these foods. */
    foods: z.array(z.uuid()).optional(),
    /** Only favourited recipes when true. */
    favourite: z.boolean().optional(),
    /** Facets: any of a layer's values, every layer given (decisions.md row 209). */
    facets: facetsSchema.optional(),
    /** Only recipes never made when true. */
    neverMade: z.boolean().optional(),
    /** Sort key. Unset keeps the original newest-first order. */
    sort: z.enum(["name", "created", "updated", "lastMade", "rating", "random"]).optional(),
    /** Sort direction. Unset defaults per key; ignored for `sort: "random"`. */
    dir: z.enum(["asc", "desc"]).optional(),
    /** Shuffle seed for `sort: "random"`, so paging stays stable across requests using the same seed. */
    seed: z.string().optional(),
  })
  .transform(
    ({ q, tag, tags, foods, ...rest }): RecipeQuery => ({
      by: "filter",
      ...rest,
      q: q?.trim() || undefined,
      tags: [...new Set([tag, ...(tags ?? [])].map((t) => t?.trim()).filter((t): t is string => Boolean(t)))],
      foods: foods && [...new Set(foods)],
    })
  );

export const GetRecipeInput = z.object({
  slug: z.string().trim().min(1),
  /** Target servings. When given, the document comes back scaled to it. */
  servings: z.number().positive().finite().optional(),
});

export const CreateRecipeInput = recipeInputSchema;

export const UpdateRecipeInput = z.object({
  id: recipeId,
  doc: recipeInputSchema,
  /**
   * The `updatedAt` of the recipe the caller loaded and edited. When given, a
   * recipe saved since is not overwritten: the save is refused with
   * "This recipe changed elsewhere — reload".
   */
  expectedUpdatedAt: z.string().optional(),
});

export const DeleteRecipeInput = z.object({ id: recipeId });

export const DuplicateRecipeInput = z.object({ id: recipeId });

export const SubRecipesInput = z.object({ id: recipeId });

export const SetFavouriteInput = z.object({ id: recipeId, favourite: z.boolean() });

/** Every layer at once; a layer left out or empty is cleared (decisions.md row 209). */
export const SetFacetsInput = z.object({ id: recipeId, facets: facetsSchema });

/** `rating` is 0 to 5; 0 means "no rating" and clears the column to null, as pressing the current star does. */
export const SetRatingInput = z.object({ id: recipeId, rating: z.number().min(0).max(5) });

/** Card summaries, newest first by default, optionally filtered by words of the name and tag slug, and sorted or shuffled per `sort`/`dir`/`seed`. */
export const listRecipes = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .validator(ListRecipesInput)
  .handler(async ({ data }) => recipes.query(data));

/** How many recipes each shelf holds (everything, To try), for a desktop's filters column. */
export const recipeShelfCounts = createServerFn({ method: "GET" }).handler(async () => recipes.shelfCounts());

/** How many recipes carry each facet value, over the whole library: a value none has is absent. */
export const recipeFacetCounts = createServerFn({ method: "GET" }).handler(async () => recipes.facetCounts());

/** What the import's duplicate warning needs of a match: the name to show and the slug to link to. */
const nameAndSlug = (found?: RecipeSummary): { name: string; slug: string } | null => (found ? { name: found.name, slug: found.slug } : null);

export const RecipeBySourceInput = z.object({ sourceUrl: z.string().trim().min(1) });

/** A recipe already imported from this address, for the import's duplicate warning. Null when there is none. */
export const recipeBySource = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .validator(RecipeBySourceInput)
  .handler(async ({ data }) => nameAndSlug(recipes.query({ by: "url", url: data.sourceUrl })[0]));

export const RecipeByNameInput = z.object({ name: z.string().trim().min(1) });

/** A recipe already here under this name, for the Mealie import's duplicate warning. Null when there is none. */
export const recipeByName = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .validator(RecipeByNameInput)
  .handler(async ({ data }) => nameAndSlug(recipes.query({ by: "name", name: data.name })[0]));

/**
 * One recipe by slug. With `servings`, the document is scaled to that many
 * (Cooklang rules, see src/domain/recipes/recipe/scale.ts). A recipe whose stored servings is
 * 0 has no factor to scale by and is returned as stored.
 */
/**
 * The link-and-scale facts the view page needs about the recipes this one's
 * ingredient foods are made by. One call for the whole page, so a sub-recipe
 * row costs no fetch of its own. Empty for a recipe with none, and for an
 * unknown id.
 */
export const subRecipesOf = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .validator(SubRecipesInput)
  .handler(async ({ data }) => recipes.ref(data.id).subRecipes());

export const getRecipe = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .validator(GetRecipeInput)
  .handler(async ({ data }) => {
    const doc = required(recipes.get(data.slug), "recipe", data.slug);
    if (data.servings === undefined || doc.recipeServings <= 0) return doc;
    return scaleRecipe(doc, data.servings);
  });

/** Insert a recipe; the slug is derived from the name. A photo it names must be a stored one. Returns the stored document. */
export const createRecipe = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(CreateRecipeInput)
  .handler(async ({ data }) => {
    checkRecipeImages(data, null);
    return recipes.create(data);
  });

/**
 * Replace the recipe `id` with `doc`, keeping id, created_at and the last-made
 * date. Refused when `expectedUpdatedAt` is given and the recipe was saved
 * since, and when a photo it names is not a stored one. A photo the save let
 * go of goes from the disk once nothing names it. Returns the stored document.
 */
export const updateRecipe = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(UpdateRecipeInput)
  .handler(async ({ data }) => {
    const before = required(recipes.getById(data.id), "recipe", data.id);
    checkRecipeImages(data.doc, before);
    const stored = required(recipes.ref(data.id).replace(data.doc, data.expectedUpdatedAt), "recipe", data.id);
    releaseImages(recipeImageRefs(before));
    return stored;
  });

/** Flip the favourite flag alone. Returns the flag as stored. Not-found for an unknown id. */
export const setFavourite = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(SetFavouriteInput)
  .handler(async ({ data }) => {
    if (!recipes.ref(data.id).favourite(data.favourite)) throw new NotFound("recipe", data.id);
    return { id: data.id, favourite: data.favourite };
  });

/** Set the facets alone, every layer. Returns them as stored. Not-found for an unknown id. */
export const setFacets = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(SetFacetsInput)
  .handler(async ({ data }) => {
    if (!recipes.ref(data.id).facets(data.facets)) throw new NotFound("recipe", data.id);
    return { id: data.id, facets: data.facets };
  });

/**
 * Set the rating alone, 0 to 5. Zero clears it: the stars have no separate
 * "un-rate" control, so pressing the star that is already the rating comes
 * through as 0 and the column goes back to null (Mealie's behaviour).
 * Returns the rating as stored. Not-found for an unknown id.
 */
export const setRating = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(SetRatingInput)
  .handler(async ({ data }) => {
    const rating = data.rating === 0 ? null : data.rating;
    if (!recipes.ref(data.id).rate(rating)) throw new NotFound("recipe", data.id);
    return { id: data.id, rating };
  });

/**
 * Copy the recipe `id` into a new one: the same document under a new name
 * ("... (copy)") with a fresh slug and fresh child ids, no last-made date and
 * not favourited (see src/domain/recipes/recipe/duplicate.ts). Its photos are
 * copies of the original's files under the copy's own names, so replacing or
 * deleting one recipe's photo never takes the other's. Returns the stored copy.
 */
export const duplicateRecipe = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(DuplicateRecipeInput)
  .handler(async ({ data }) => {
    const source = required(recipes.getById(data.id), "recipe", data.id);
    const doc = recipeInputSchema.parse({ ...duplicateInput(source), id: crypto.randomUUID() });
    const copied: { dir: string; file: string }[] = [];
    const copy = (dir: string, file: string | null, id: string) => {
      const name = copyImage(dir, file, id);
      if (name !== null) copied.push({ dir, file: name });
      return name;
    };
    doc.image = copy(imageDir("recipe"), doc.image, doc.id!);
    for (const part of doc.parts) for (const step of part.steps) step.image = copy(imageDir("step"), step.image, step.id!);
    try {
      return recipes.create(doc);
    } catch (cause) {
      for (const { dir, file } of copied) deleteImage(dir, file);
      throw cause;
    }
  });

/** Delete the recipe `id`, and its photos and its cook log's once nothing else names them. Returns the document as it was, the way Mealie does. */
export const deleteRecipe = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(DeleteRecipeInput)
  .handler(async ({ data }) => {
    const doc = required(recipes.getById(data.id), "recipe", data.id);
    const logged = loggedImageRefs(data.id);
    if (!recipes.remove(data.id)) throw new NotFound("recipe", data.id);
    releaseImages([...recipeImageRefs(doc), ...logged]);
    return doc;
  });
