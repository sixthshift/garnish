import { createRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { listFoodSummaries } from "../../../api/rpc/foods";
import { listRecipes, recipeFacetCounts, recipeShelfCounts } from "../../../api/rpc/recipes";
import { listTagUsage } from "../../../api/rpc/tags";
import { lazyPage } from "../../../lib/lazyPage";
import { type FacetCount, facetsFromSearch } from "../components/facets/facetSearch";
import type { RecipeSummary, ShelfCounts } from "../recipe";
import type { FoodSummary, TagUsage } from "../reference";
import { recipes } from "./recipes";

// Every param is caught on its own: a value that does not parse (a hand-edited or stale link) is
// dropped, and the rest of the address still applies, rather than the page failing.
const text = z.string().optional().catch(undefined);
const list = z.array(z.string()).optional().catch(undefined);

export const RecipeListSearch = z.object({
  q: text,
  // `tag` is the single slug the recipe view's tag chips link to; `tags` is the filter bar's list.
  tag: text,
  tags: list,
  match: z.enum(["any", "all"]).optional().catch(undefined),
  foods: list,
  favourite: z.boolean().optional().catch(undefined),
  /** The ones never made, or unset for everything. `rotation` and `weekend` are an old link's, which `beforeLoad` sends on to the week facet (row 219). */
  shelf: z.enum(["try", "rotation", "weekend"]).optional().catch(undefined),
  // What a recipe is, one param a layer (decisions.md row 209). Strings, not the lists' enums: a value
  // the lists dropped narrows by nothing rather than failing the page (facetsFromSearch).
  course: list,
  meal: list,
  week: list,
  cuisine: list,
  diet: list,
  mainIngredient: list,
  method: list,
  season: list,
  sort: z.enum(["name", "created", "updated", "lastMade", "rating", "random"]).optional().catch(undefined),
  dir: z.enum(["asc", "desc"]).optional().catch(undefined),
  seed: text,
});

const isUuid = (value: string) => z.uuid().safeParse(value).success;

/** `shelves` is how many recipes each shelf holds over the whole library, for a desktop's filters column. */
export type RecipeListData = { recipes: RecipeSummary[]; tags: TagUsage[]; foods: FoodSummary[]; shelves: ShelfCounts; facetCounts: FacetCount[] };

/** What the page reads beside the recipes: the same whatever the filters say. */
type ReferenceData = Pick<RecipeListData, "tags" | "foods" | "shelves" | "facetCounts">;

let reference: { deps: string; data: Promise<ReferenceData> } | undefined;

/**
 * The filter-independent reads, kept across a change of filters. Arriving at
 * the page reads them afresh, and so does a reload of the page as it stands
 * (the same filters again: an invalidate after a change made on it); only a
 * new set of filters on a page already open reuses them.
 */
function referenceReads(deps: object, cause: "enter" | "stay" | "preload"): Promise<ReferenceData> {
  const key = JSON.stringify(deps);
  if (cause === "stay" && reference && reference.deps !== key) {
    reference.deps = key;
    return reference.data;
  }
  const data = Promise.all([listTagUsage(), listFoodSummaries(), recipeShelfCounts(), recipeFacetCounts()]).then(([tags, foods, shelves, facetCounts]) => ({
    tags,
    foods,
    shelves,
    facetCounts,
  }));
  // A failed read is not kept: the next load asks again.
  data.catch(() => {
    if (reference?.data === data) reference = undefined;
  });
  reference = { deps: key, data };
  return data;
}

export const recipesIndex = createRoute({
  getParentRoute: () => recipes,
  path: "/",
  validateSearch: RecipeListSearch,
  // The Rotation and Weekend shelves are the week facet since decisions.md row 219: an old link to one goes on to the same recipes.
  beforeLoad: ({ search }) => {
    if (search.shelf !== "rotation" && search.shelf !== "weekend") return;
    throw redirect({ to: "/recipes", search: { ...search, shelf: undefined, week: [search.shelf === "rotation" ? "weeknight" : "weekend"] } });
  },
  loaderDeps: ({ search: { q, tag, tags, match, foods, favourite, shelf, sort, dir, seed, ...layers } }) => ({
    q,
    neverMade: shelf === "try" ? true : undefined,
    tag,
    tags,
    match,
    foods,
    favourite,
    facets: facetsFromSearch(layers),
    sort,
    dir,
    seed,
  }),
  loader: async ({ deps, cause, location }): Promise<RecipeListData> => {
    // Only what could be a food's id is asked for; what could not leaves the address below.
    const asked = { ...deps, foods: deps.foods?.filter(isUuid) };
    const [recipes, { tags, foods, shelves, facetCounts }] = await Promise.all([listRecipes({ data: asked }), referenceReads(deps, cause)]);
    // A tag or food deleted since the link was made would show as a bare id and narrow to nothing: the address drops it.
    const search = RecipeListSearch.parse(location.search);
    const tagSlugs = new Set(tags.map((each) => each.slug));
    const foodIds = new Set(foods.map((each) => each.id));
    const keptTag = search.tag !== undefined && tagSlugs.has(search.tag) ? search.tag : undefined;
    const keptTags = search.tags?.filter((slug) => tagSlugs.has(slug));
    const keptFoods = search.foods?.filter((id) => foodIds.has(id));
    if (keptTag !== search.tag || keptTags?.length !== search.tags?.length || keptFoods?.length !== search.foods?.length) {
      throw redirect({
        to: "/recipes",
        search: { ...search, tag: keptTag, tags: keptTags?.length ? keptTags : undefined, foods: keptFoods?.length ? keptFoods : undefined },
        replace: true,
      });
    }
    return { recipes, tags, foods, shelves, facetCounts };
  },
  component: lazyPage(() => import("../pages/RecipesPage"), "RecipesPage"),
});
