// The auto planner's clock (decisions.md row 272), over the real planner
// repository on a fresh database with the planning and the notification
// faked: armed for the set hour, a missed run caught up, a week never planned
// twice, a suggestion kept and told about once, and Plan now replacing it.
import type { Database } from "bun:sqlite";
import { beforeEach, expect, test, vi } from "vitest";
import { type PlannerRepository, plannerRepository } from "../../../src/db/models/planner/repo";
import type { AutoPlan } from "../../../src/domain/plan/planner";
import { type AutoPlanned, createAutoPlanner } from "../../../src/server/plan/autoPlan";
import { migratedDb } from "../../helpers/db";

const SYDNEY: AutoPlan = { enabled: true, weekday: 5, hour: 9, minute: 0, timeZone: "Australia/Sydney" };
const WEEK: AutoPlanned = {
  nights: [
    { date: "2026-12-21", recipeId: "laksa" },
    { date: "2026-12-22", recipeId: "ragu" },
  ],
  lines: [{ date: "2026-12-24", text: "Leftovers" }],
};

let db: Database;
let repo: PlannerRepository;
let now: number;
let timers: { callback: () => void; ms: number }[];
const plan = vi.fn((_monday: string, _today: string) => WEEK);
const notify = vi.fn(async (_monday: string, _dinners: number) => {});
const report = vi.fn((_error: unknown) => {});

function planner() {
  return createAutoPlanner({
    repo,
    plan,
    notify,
    report,
    now: () => now,
    setTimer: (callback, ms) => {
      timers.push({ callback, ms });
      return timers.length;
    },
    clearTimer: () => {},
  });
}

beforeEach(() => {
  db = migratedDb();
  repo = plannerRepository(db);
  timers = [];
  plan.mockClear();
  notify.mockClear();
  report.mockClear();
});

test("off, nothing is armed; on, it waits for the set hour, then plans next week once and says so", async () => {
  now = Date.parse("2026-12-16T01:00:00Z"); // Wednesday midday in Sydney
  const clock = planner();
  clock.arm();
  expect(timers).toEqual([]);

  repo.auto.set(SYDNEY);
  clock.arm();
  // Armed for Friday 9am Sydney, a second past.
  expect(timers.at(-1)!.ms).toBe(Date.parse("2026-12-17T22:00:00Z") - now + 1000);
  expect(plan).not.toHaveBeenCalled();

  now = Date.parse("2026-12-17T22:00:01Z");
  timers.at(-1)!.callback();
  await clock.settled();
  expect(plan).toHaveBeenCalledWith("2026-12-21", "2026-12-18");
  expect(notify).toHaveBeenCalledWith("2026-12-21", 2);
  expect(repo.suggestions.get("2026-12-21")).toEqual({ monday: "2026-12-21", nights: WEEK.nights, lines: WEEK.lines });
  expect(repo.auto.get().lastMonday).toBe("2026-12-21");

  // Armed again, for the Friday after; a restart the same day does not plan the week again.
  planner().arm();
  await clock.settled();
  expect(plan).toHaveBeenCalledOnce();
});

test("a server down at the set hour catches up when it starts, while the week has not begun", async () => {
  repo.auto.set(SYDNEY);
  now = Date.parse("2026-12-19T23:00:00Z"); // Sunday 10am Sydney
  const clock = planner();
  clock.arm();
  await clock.settled();
  expect(plan).toHaveBeenCalledWith("2026-12-21", "2026-12-20");

  // Once that Monday has come, a missed week is let go.
  const late = plannerRepository(migratedDb());
  late.auto.set(SYDNEY);
  now = Date.parse("2026-12-21T01:00:00Z");
  plan.mockClear();
  const other = createAutoPlanner({ repo: late, plan, notify, report, now: () => now, setTimer: () => 0, clearTimer: () => {} });
  other.arm();
  await other.settled();
  expect(plan).not.toHaveBeenCalled();
});

test("a week with no empty night keeps nothing and tells nobody; Plan now replaces a suggestion", async () => {
  repo.auto.set(SYDNEY);
  now = Date.parse("2026-12-16T01:00:00Z");
  const clock = planner();
  plan.mockReturnValueOnce({ nights: [], lines: [] });
  expect(await clock.planNow("2026-12-16")).toEqual({ monday: "2026-12-21", dinners: 0 });
  expect(repo.suggestions.get("2026-12-21")).toBeNull();
  expect(notify).not.toHaveBeenCalled();

  expect(await clock.planNow("2026-12-16")).toEqual({ monday: "2026-12-21", dinners: 2 });
  plan.mockReturnValueOnce({ nights: [WEEK.nights[0]!], lines: [] });
  expect(await clock.planNow("2026-12-16")).toEqual({ monday: "2026-12-21", dinners: 1 });
  expect(repo.suggestions.get("2026-12-21")?.nights).toEqual([WEEK.nights[0]]);
});

test("a suggestion lapses once its week has begun", async () => {
  repo.suggestions.put("2026-12-14", WEEK.nights, []);
  repo.auto.set(SYDNEY);
  now = Date.parse("2026-12-16T01:00:00Z");
  await planner().planNow("2026-12-16");
  expect(repo.suggestions.get("2026-12-14")).toBeNull();
});

// A failed run once rejected the chain every later run waited on, and re-armed into the same due run forever.
test("a run that fails is reported once, not retried in a loop, and later runs and Plan now still work", async () => {
  repo.auto.set(SYDNEY);
  now = Date.parse("2026-12-19T23:00:00Z"); // Sunday 10am Sydney: next week's run is due
  const clock = planner();
  const get = vi.spyOn(repo.auto, "get");
  plan.mockImplementationOnce(() => {
    throw new Error("database is locked");
  });
  clock.arm();
  await clock.settled();
  expect(report).toHaveBeenCalledOnce();
  expect(get.mock.calls.length).toBeLessThan(5);
  // Armed for the next Friday rather than spinning on the failed week.
  expect(timers.at(-1)!.ms).toBeGreaterThan(0);

  expect(await clock.planNow("2026-12-20")).toEqual({ monday: "2026-12-21", dinners: 2 });
});

test("Plan now plans as of the page's day, not the server's", async () => {
  repo.auto.set(SYDNEY);
  now = Date.parse("2026-12-19T23:00:00Z"); // Sunday in Sydney
  const clock = planner();
  await clock.planNow("2026-12-16");
  expect(plan).toHaveBeenCalledWith("2026-12-21", "2026-12-16");
});
