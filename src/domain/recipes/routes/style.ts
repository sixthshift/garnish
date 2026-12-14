import { createRoute } from "@tanstack/react-router";
import { aiAvailable } from "../../../api/rpc/ai";
import { getRecipe } from "../../../api/rpc/recipes";
import { lazyPage } from "../../../lib/lazyPage";
import type { Recipe } from "../recipe";
import { recipe } from "./recipe";

export type StyleRecipeData = { recipe: Recipe; aiAvailable: boolean };

export const recipeStyle = createRoute({
  getParentRoute: () => recipe,
  path: "style",
  // Another recipe is another page: the router would keep this one mounted and its state seeded from the first recipe (decisions.md row 271).
  remountDeps: ({ params }) => params.slug,
  // A task finished with Save or Cancel: the phone tab bar steps aside (decision 143).
  staticData: { hideNav: true },
  loader: async ({ params }): Promise<StyleRecipeData> => {
    const [recipe, ai] = await Promise.all([getRecipe({ data: { slug: params.slug } }), aiAvailable().catch(() => ({ available: false }))]);
    return { recipe, aiAvailable: ai.available };
  },
  component: lazyPage(() => import("../pages/StyleRecipePage"), "StyleRecipePage"),
});
