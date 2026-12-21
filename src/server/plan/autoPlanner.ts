// The one auto planner over the application database, planning by the
// household's rules and telling every device with alerts on (decisions.md row 272).

import plan from "../../db/models/plan/repo";
import planner from "../../db/models/planner/repo";
import pushRepo from "../../db/models/push/repo";
import recipes from "../../db/models/recipe/repo";
import timeline from "../../db/models/timeline/repo";
import { planWeek } from "../../domain/plan/planner";
import { plannedPush } from "../../sw/push";
import diagnostics from "../core/diagnostics";
import { sendPush } from "../push/send";
import { vapidKeys, vapidSubject } from "../push/vapid";
import { type AutoPlanned, createAutoPlanner } from "./autoPlan";
import { planInputFrom } from "./planInput";

/** The rules' best week for `monday`'s empty nights, with the template's nights off's lines. */
export function planForSuggestion(monday: string, today: string): AutoPlanned {
  const planned = planWeek(planInputFrom({ plan, recipes, timeline }, monday, today, planner.planRules.list()));
  const best = planned.weeks[0];
  return {
    nights: best ? best.nights.map((night) => ({ date: night.slot.date, recipeId: night.recipe.id })) : [],
    lines: planned.nightsOff.filter((off) => off.text !== "").map((off) => ({ date: off.date, text: off.text })),
  };
}

/** Tell every device with alerts on; a device its push service says is gone is forgotten. */
async function notify(monday: string, dinners: number): Promise<void> {
  const subscriptions = pushRepo.listSubscriptions();
  if (subscriptions.length === 0) return;
  const keys = vapidKeys();
  for (const subscription of subscriptions) {
    const outcome = await sendPush(subscription, plannedPush(monday, dinners), keys, vapidSubject());
    if (!outcome.ok && outcome.gone) pushRepo.removeSubscription(subscription.id);
  }
}

export const autoPlanner = createAutoPlanner({
  repo: planner,
  plan: planForSuggestion,
  notify,
  report: (error) =>
    diagnostics.record({
      source: "server",
      level: "error",
      name: "auto-plan",
      message: `Planning on its own failed: ${error instanceof Error ? error.message : String(error)}`,
    }),
  now: Date.now,
  setTimer: (callback, ms) => setTimeout(callback, ms),
  clearTimer: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
});
