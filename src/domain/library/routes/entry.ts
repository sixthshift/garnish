import { createRoute, lazyRouteComponent, notFound } from "@tanstack/react-router";
import { listFoods } from "../../../api/rpc/foods";
import { listFoodLinks } from "../../../api/rpc/library";
import { listRecipes } from "../../../api/rpc/recipes";
import type { RecipeSummary } from "../../recipes/recipe";
import { library } from "./library";

export type LibraryEntryData = {
  /** The entry's name, for the tab's title. */
  name: string;
  /** The household's foods the entry matched, by their names: what "Your recipes" was found by. */
  foods: string[];
  /** The household's recipes that use one of those foods, by name; null when the entry is not a food or they could not be asked for (offline): the page still reads. */
  recipes: RecipeSummary[] | null;
};

/**
 * One entry. The entry itself ships with the page; what is asked of the
 * server is the household's side, the recipes made with what the entry is
 * about, matched through the household's foods by the names it goes by, or by
 * the household's own links where it has corrected a match (row 233).
 * Offline that ask fails and the page reads without it (the library is
 * cached whole with the app).
 */
export const libraryEntry = createRoute({
  getParentRoute: () => library,
  path: "$slug",
  loader: async ({ params }): Promise<LibraryEntryData> => {
    // The content is the page's chunk, not the route tree's: imported here, not at the top.
    const { library: catalogue, isFoodEntry } = await import("../library");
    const entry = catalogue.get(params.slug);
    if (!entry) throw notFound();
    const name = entry.name;
    if (!isFoodEntry(entry)) return { name, foods: [], recipes: null };
    try {
      const [all, links] = await Promise.all([listFoods({ data: {} }), listFoodLinks()]);
      const foods = catalogue.foodsOf(params.slug, all, links);
      const recipes = foods.length === 0 ? [] : await listRecipes({ data: { foods: foods.map((food) => food.id), sort: "name" } });
      return { name, foods: foods.map((food) => food.name), recipes };
    } catch {
      return { name, foods: [], recipes: null };
    }
  },
  head: ({ loaderData }) => (loaderData === undefined ? {} : { meta: [{ title: loaderData.name }] }),
  component: lazyRouteComponent(() => import("../pages/LibraryEntryPage"), "LibraryEntryPage"),
});
