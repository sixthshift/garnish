import { createRoute, lazyRouteComponent, notFound } from "@tanstack/react-router";
import { library } from "./library";

/** One chapter of the contents: its articles by what they are. The contents ship with the page; an unknown chapter is not found. */
export const libraryChapter = createRoute({
  getParentRoute: () => library,
  path: "chapters/$chapter",
  loader: async ({ params }): Promise<{ title: string }> => {
    const { chapterOf } = await import("../library");
    const chapter = chapterOf(params.chapter);
    if (!chapter) throw notFound();
    return { title: chapter.title };
  },
  head: ({ loaderData }) => (loaderData === undefined ? {} : { meta: [{ title: loaderData.title }] }),
  component: lazyRouteComponent(() => import("../pages/LibraryChapterPage"), "LibraryChapterPage"),
});
