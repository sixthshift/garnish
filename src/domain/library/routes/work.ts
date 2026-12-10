import { createRoute, notFound } from "@tanstack/react-router";
import { lazyPage } from "../../../lib/lazyPage";
import { library } from "./library";

/** One work the library draws on, and the entries that cite it. An unknown work is not found. */
export const libraryWork = createRoute({
  getParentRoute: () => library,
  path: "sources/$work",
  loader: async ({ params }): Promise<{ title: string }> => {
    const { isWorkKey, WORKS } = await import("../library");
    if (!isWorkKey(params.work)) throw notFound();
    return { title: WORKS[params.work].title };
  },
  head: ({ loaderData }) => (loaderData === undefined ? {} : { meta: [{ title: loaderData.title }] }),
  component: lazyPage(() => import("../pages/LibraryWorkPage"), "LibraryWorkPage"),
});
