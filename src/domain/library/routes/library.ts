import { createRoute } from "@tanstack/react-router";
import { Route as rootRoute } from "../../../routes/root";

/** The library's addresses, under `/library`: a path only, so nothing wraps its pages (decisions.md row 231). */
export const library = createRoute({
  getParentRoute: () => rootRoute,
  path: "library",
});
