import { createRoute, redirect } from "@tanstack/react-router";
import { listDefinitionPacks } from "../../../api/rpc/ingredientDefinitions";
import { listPlanWeek } from "../../../api/rpc/plan";
import { getPlanSuggestion } from "../../../api/rpc/planner";
import { listRecipes } from "../../../api/rpc/recipes";
import { listShoppingItems } from "../../../api/rpc/shopping";
import { listUnits } from "../../../api/rpc/units";
import { lazyPage } from "../../../lib/lazyPage";
import { Route as rootRoute } from "../../../routes/root";
import { nextMonday, todayIso, weekMonday } from "../../plan/plan";
import { RecipeListSearch } from "../../recipes/routes/recipesIndex";
import { shoppingState } from "../../shopping/shopping";
import type { HomeData } from "../home";

export const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  // `/` was the recipe grid. An old link or bookmark
  // carrying its filters (`/?tag=weeknight`) goes on to the grid with them.
  beforeLoad: ({ location }) => {
    const filters = Object.fromEntries(Object.entries(location.search as Record<string, unknown>).filter(([key]) => key in RecipeListSearch.shape));
    if (Object.keys(filters).length === 0) return;
    // A value the grid no longer accepts is dropped rather than failing the page.
    const parsed = RecipeListSearch.safeParse(filters);
    throw redirect({ to: "/recipes", search: parsed.success ? parsed.data : {} });
  },
  loader: async (): Promise<HomeData> => {
    const today = todayIso();
    const monday = weekMonday(undefined, today);
    const [days, nextDays, items, recipes, suggestion, packs, units] = await Promise.all([
      listPlanWeek({ data: { monday } }),
      listPlanWeek({ data: { monday: nextMonday(monday) } }),
      listShoppingItems().catch(() => null),
      listRecipes({ data: { sort: "created", dir: "desc" } }),
      // A week planned on its own, waiting to be added; Home still draws without it.
      getPlanSuggestion({ data: { monday: nextMonday(monday), today } }).catch(() => null),
      listDefinitionPacks().catch(() => []),
      listUnits({ data: {} }).catch(() => []),
    ]);
    return {
      today,
      monday,
      days,
      nextDays,
      toBuy: items === null ? null : shoppingState(items).buy.length,
      items,
      packs,
      units,
      recipes,
      suggested: suggestion?.nights.length ?? 0,
    };
  },
  component: lazyPage(() => import("../pages/HomePage"), "HomePage"),
});
