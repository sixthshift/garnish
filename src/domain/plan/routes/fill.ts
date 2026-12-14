import { createRoute } from "@tanstack/react-router";
import { z } from "zod";
import { listPlanWeek } from "../../../api/rpc/plan";
import { type PlanTheWeek, planTheWeek } from "../../../api/rpc/planner";
import { listRecipes } from "../../../api/rpc/recipes";
import { lazyPage } from "../../../lib/lazyPage";
import type { RecipeSummary } from "../../recipes/recipe";
import { addDays, type PlanDay, todayIso, weekMonday } from "../plan";
import { plan } from "./plan";

/** `?week=` is the Monday to fill; without it, next week, since the weekend is when a week is planned. */
export const PlanFillSearch = z.object({ week: z.string().optional() });

export type PlanFillData = {
  today: string;
  monday: string;
  /** The week being filled, as it stands. */
  days: PlanDay[];
  /** Every recipe, to draw the nights by. */
  recipes: RecipeSummary[];
  /** The week the household's rules planned, and the next best (decisions.md row 264). */
  planned: PlanTheWeek;
};

export const planFill = createRoute({
  getParentRoute: () => plan,
  path: "fill",
  validateSearch: PlanFillSearch,
  // A task finished with Add or Cancel: the phone's tab bar steps aside.
  staticData: { hideNav: true },
  loaderDeps: ({ search: { week } }) => ({ week }),
  // Another week is another session: the page holds the first week's choices otherwise, and Add would write them onto the new dates (decisions.md row 271).
  remountDeps: ({ loaderDeps }) => loaderDeps.week,
  loader: async ({ deps }): Promise<PlanFillData> => {
    const today = todayIso();
    const monday = weekMonday(deps.week ?? addDays(today, 7), today);
    const [days, recipes, planned] = await Promise.all([
      listPlanWeek({ data: { monday } }),
      listRecipes({ data: {} }),
      planTheWeek({ data: { monday, today } }),
    ]);
    return { today, monday, days, recipes, planned };
  },
  component: lazyPage(() => import("../pages/PlanFillPage"), "PlanFillPage"),
});
