import { createRoute } from "@tanstack/react-router";
import { z } from "zod";
import { listPlanWeek } from "../../../api/rpc/plan";
import { getPlanSuggestion } from "../../../api/rpc/planner";
import { lazyPage } from "../../../lib/lazyPage";
import { toastError } from "../../../lib/toast";
import { nextMonday, type PlanDay, todayIso, weekMonday } from "../plan";
import { plan } from "./plan";

/** `?week=` is the Monday's date; anything else falls back to this week. */
export const PlanSearch = z.object({ week: z.string().optional() });

export type PlanWeekData = {
  monday: string;
  days: PlanDay[];
  /** The week after: a desktop's board shows the chosen week and the next one together (decisions.md row 207). */
  nextDays: PlanDay[];
  /** Both weeks' suggested dinners not yet added, by date: the recipe's name (decisions.md row 272). */
  suggested: Record<string, string>;
};

export const planIndex = createRoute({
  getParentRoute: () => plan,
  path: "/",
  validateSearch: PlanSearch,
  loaderDeps: ({ search: { week } }) => ({ week }),
  loader: async ({ deps }): Promise<PlanWeekData> => {
    const monday = weekMonday(deps.week);
    const today = todayIso();
    // A suggestion that cannot be read leaves the plan itself shown, and says so rather than looking like none (principle 5).
    const suggestion = (week: string) =>
      getPlanSuggestion({ data: { monday: week, today } }).catch((error) => {
        toastError("Couldn't read the week planned on its own", error);
        return null;
      });
    const [days, nextDays, these, next] = await Promise.all([
      listPlanWeek({ data: { monday } }),
      listPlanWeek({ data: { monday: nextMonday(monday) } }),
      suggestion(monday),
      suggestion(nextMonday(monday)),
    ]);
    const suggested = Object.fromEntries([...(these?.nights ?? []), ...(next?.nights ?? [])].map((night) => [night.date, night.name]));
    return { monday, days, nextDays, suggested };
  },
  component: lazyPage(() => import("../pages/PlanPage"), "PlanPage"),
});
