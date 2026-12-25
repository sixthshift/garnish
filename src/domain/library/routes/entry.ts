import { createRoute, notFound } from "@tanstack/react-router";
import { listDefinitions } from "../../../api/rpc/ingredientDefinitions";
import { listDefinitionLinks } from "../../../api/rpc/library";
import { listRecipes } from "../../../api/rpc/recipes";
import { lazyPage } from "../../../lib/lazyPage";
import type { RecipeSummary } from "../../recipes/recipe";
import type { Entry } from "../library";
import { library } from "./library";

export type LibraryEntryData = {
  /** The entry written out in full: its article and practice, loaded with its content file. */
  entry: Entry;
  /** The entry's name, for the tab's title. */
  name: string;
  /** The household's definitions the entry matched, by their names: what "Your recipes" was found by. */
  definitions: string[];
  /** The household's recipes that use one of those definitions, by name; null when the entry is not a definition or they could not be asked for (offline): the page still reads. */
  recipes: RecipeSummary[] | null;
};

/**
 * One entry. The entry itself is read from its content file, a chunk of its
 * own loaded now (the contents and the search read only the index); what is
 * asked of the server is the household's side, the recipes made with what the entry is
 * about, matched through the household's definitions by the names it goes by, or by
 * the household's own links where it has corrected a match.
 * When that ask fails the page reads without it.
 */
export const libraryEntry = createRoute({
  getParentRoute: () => library,
  path: "$slug",
  loader: async ({ params }): Promise<LibraryEntryData> => {
    // The content is the page's chunk, not the route tree's: imported here, not at the top.
    const { library: catalogue, isFoodEntry, loadEntry } = await import("../library");
    const entry = await loadEntry(params.slug);
    if (!entry) throw notFound();
    const name = entry.name;
    if (!isFoodEntry(entry)) return { entry, name, definitions: [], recipes: null };
    try {
      const [all, links] = await Promise.all([listDefinitions({ data: {} }), listDefinitionLinks()]);
      const definitions = catalogue.definitionsOf(params.slug, all, links);
      const recipes =
        definitions.length === 0 ? [] : await listRecipes({ data: { definitions: definitions.map((definition) => definition.id), sort: "name" } });
      return { entry, name, definitions: definitions.map((definition) => definition.name), recipes };
    } catch {
      return { entry, name, definitions: [], recipes: null };
    }
  },
  head: ({ loaderData }) => (loaderData === undefined ? {} : { meta: [{ title: loaderData.name }] }),
  component: lazyPage(() => import("../pages/LibraryEntryPage"), "LibraryEntryPage"),
});
