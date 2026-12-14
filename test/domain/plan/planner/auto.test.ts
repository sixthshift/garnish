// Planning on its own (decisions.md row 272): when the set hour is, in the
// household's zone, and which week a run plans.
import { expect, test } from "vitest";
import { type AutoPlan, dueWeek, localTime, mondayAfter, nextRun, previousRun } from "../../../../src/domain/plan/planner";

const SYDNEY: AutoPlan = { enabled: true, weekday: 5, hour: 9, minute: 0, timeZone: "Australia/Sydney" };
const at = (iso: string) => Date.parse(iso);

test("the set hour is the household's: Friday 9am in Sydney is Thursday 22:00 UTC in summer", () => {
  // Monday 15 December 2026, midday in Sydney (AEDT, UTC+11).
  const now = at("2026-12-15T01:00:00Z");
  expect(new Date(nextRun(now, SYDNEY)).toISOString()).toBe("2026-12-17T22:00:00.000Z");
  expect(localTime(nextRun(now, SYDNEY), SYDNEY.timeZone)).toEqual({ date: "2026-12-18", hour: 9 });
  expect(new Date(previousRun(now, SYDNEY)).toISOString()).toBe("2026-12-10T22:00:00.000Z");
});

test("across daylight saving the hour stays nine on the kitchen's clock", () => {
  // Sydney leaves daylight saving on 5 April 2026: Friday 10 April 9am is 23:00 UTC the day before.
  expect(new Date(nextRun(at("2026-04-06T00:00:00Z"), SYDNEY)).toISOString()).toBe("2026-04-09T23:00:00.000Z");
});

test("the week a run plans is the Monday after, whichever day it runs", () => {
  expect(mondayAfter("2026-12-18")).toBe("2026-12-21"); // Friday
  expect(mondayAfter("2026-12-20")).toBe("2026-12-21"); // Sunday
  expect(mondayAfter("2026-12-21")).toBe("2026-12-28"); // Monday: the next one, not today
});

test("a run is due once a week: after the set hour, before its week begins, and not twice", () => {
  // Friday 18 December, 10am in Sydney: the 9am run is due, for Monday 21.
  const friday = at("2026-12-17T23:00:00Z");
  expect(dueWeek(friday, SYDNEY, null)).toBe("2026-12-21");
  expect(dueWeek(friday, SYDNEY, "2026-12-21")).toBeNull();
  // A server down over the weekend catches up on Sunday...
  expect(dueWeek(at("2026-12-20T01:00:00Z"), SYDNEY, "2026-12-14")).toBe("2026-12-21");
  // ...but not once that week has begun.
  expect(dueWeek(at("2026-12-21T01:00:00Z"), SYDNEY, "2026-12-14")).toBeNull();
  // Off is never due.
  expect(dueWeek(friday, { ...SYDNEY, enabled: false }, null)).toBeNull();
});

test("a time with minutes, in a zone half an hour off UTC, is found exactly (Adelaide is UTC+10:30 in summer)", () => {
  const adelaide: AutoPlan = { enabled: true, weekday: 5, hour: 9, minute: 15, timeZone: "Australia/Adelaide" };
  const now = at("2026-12-15T01:00:00Z");
  // Friday 18 December, 9:15 in Adelaide, is Thursday 22:45 UTC.
  expect(new Date(nextRun(now, adelaide)).toISOString()).toBe("2026-12-17T22:45:00.000Z");
  expect(new Date(previousRun(now, adelaide)).toISOString()).toBe("2026-12-10T22:45:00.000Z");
  // At the very minute, that run is the previous one and the next is a week on.
  const there = at("2026-12-17T22:45:00Z");
  expect(previousRun(there, adelaide)).toBe(there);
  expect(new Date(nextRun(there, adelaide)).toISOString()).toBe("2026-12-24T22:45:00.000Z");
});
