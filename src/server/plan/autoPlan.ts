// Planning on its own (decisions.md row 272): a clock armed for the household's
// set time, which plans next week's empty nights by the rules and keeps them as
// a suggestion, then tells every device with alerts on. Like the timer alarms,
// nothing polls: one timer for the next run, re-armed after every run and every
// change to the setting. A server down at the set time catches up when it starts,
// while that week has not begun; no week is planned twice.

import type { PlannerRepository } from "../../db/models/planner/repo";
import type { SuggestedLine, SuggestedNight } from "../../db/models/planner/schema";
import { type AutoPlan, dueWeek, localTime, mondayAfter, nextRun, shiftDate } from "../../domain/plan/planner";

/** What a run planned: the week's dinners and its nights off's lines; none when the week had no empty night. */
export type AutoPlanned = { nights: SuggestedNight[]; lines: SuggestedLine[] };

export type AutoPlannerDeps = {
  repo: Pick<PlannerRepository, "auto" | "suggestions">;
  /** The rules' best week for `monday`'s empty nights, as of `today`. */
  plan: (monday: string, today: string) => AutoPlanned;
  /** Tell the household a week is suggested. */
  notify: (monday: string, dinners: number) => Promise<void>;
  /** A run that failed, for Settings › Diagnostics: a clock with nobody watching must not fail silently. */
  report: (error: unknown) => void;
  now: () => number;
  setTimer: (callback: () => void, ms: number) => unknown;
  clearTimer: (handle: unknown) => void;
};

/** `setTimeout`'s ceiling; a longer wait is re-armed when it lands. */
const MAX_DELAY_MS = 2_147_483_647;
/** A moment past the set time, so a timer landing a hair early still finds it begun. */
const GRACE_MS = 1000;

export function createAutoPlanner(deps: AutoPlannerDeps) {
  let handle: unknown = null;
  let running: Promise<unknown> = Promise.resolve();

  /**
   * Plan `monday` and keep it as a suggestion, unless one is kept already
   * (`replace` plans it afresh: Plan now). A week with no empty night keeps
   * nothing and tells nobody. Weeks already begun lose their suggestions.
   */
  async function run(
    monday: string,
    setting: AutoPlan,
    replace = false,
    today = localTime(deps.now(), setting.timeZone).date
  ): Promise<{ monday: string; dinners: number }> {
    // A suggestion lapses once its week has begun.
    deps.repo.suggestions.removeBefore(shiftDate(today, 1));
    // Marked before planning, so a week whose run fails is reported once and not tried again in a loop; Plan now still plans it.
    deps.repo.auto.planned(monday);
    const kept = deps.repo.suggestions.get(monday);
    if (kept && !replace) return { monday, dinners: kept.nights.length };
    const planned = deps.plan(monday, today);
    if (planned.nights.length === 0) {
      deps.repo.suggestions.remove(monday);
      return { monday, dinners: 0 };
    }
    deps.repo.suggestions.put(monday, planned.nights, planned.lines);
    await deps.notify(monday, planned.nights.length);
    return { monday, dinners: planned.nights.length };
  }

  /** (Re)arm for the next set time, running first if a run is due now. Safe to call at any time. */
  function arm(): void {
    if (handle !== null) {
      deps.clearTimer(handle);
      handle = null;
    }
    const setting = deps.repo.auto.get();
    if (!setting.enabled) return;
    const due = dueWeek(deps.now(), setting, setting.lastMonday);
    if (due !== null) {
      // Caught inside the chain: a rejected `running` would skip every later run and re-arm into a run still due, at once and forever.
      running = running
        .then(() => run(due, setting))
        .catch(deps.report)
        .finally(arm);
      return;
    }
    const wait = Math.min(MAX_DELAY_MS, nextRun(deps.now(), setting) - deps.now() + GRACE_MS);
    handle = deps.setTimer(() => {
      handle = null;
      arm();
    }, wait);
  }

  return {
    arm,
    /** Plan next week now, replacing a suggestion it already has; `today` is the page's, the kitchen's clock, else the household's zone's. */
    planNow(today?: string): Promise<{ monday: string; dinners: number }> {
      const setting = deps.repo.auto.get();
      const day = today ?? localTime(deps.now(), setting.timeZone).date;
      // The page's day decides the week and, within it, which nights are open and what counts as eaten.
      const result = running.then(() => run(mondayAfter(day), setting, true, day));
      running = result.catch(() => {});
      return result;
    },
    /** Whatever run is under way, for a test to await. */
    settled: () => running.then(() => {}),
    stop() {
      if (handle !== null) deps.clearTimer(handle);
      handle = null;
    },
  };
}

export type AutoPlanner = ReturnType<typeof createAutoPlanner>;
