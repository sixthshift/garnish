import { createRoute } from "@tanstack/react-router";
import { z } from "zod";
import { lazyPage } from "../../../lib/lazyPage";
import { library } from "./library";

/** `?q=` is the search, kept in the address so Back returns to it; `?view=az` the A to Z rather than the contents. */
export const LibrarySearch = z.object({ q: z.string().optional(), view: z.enum(["az"]).optional() });

/** The shelves, the search and what is in season. The content ships with the page, so there is nothing to load. */
export const libraryIndex = createRoute({
  getParentRoute: () => library,
  path: "/",
  validateSearch: LibrarySearch,
  head: () => ({ meta: [{ title: "Library" }] }),
  component: lazyPage(() => import("../pages/LibraryPage"), "LibraryPage"),
});
