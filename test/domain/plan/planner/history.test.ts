// What was eaten (M54.2, decisions.md row 264): the plan is the evidence, and
// Made this confirms or adds; nothing depends on anyone pressing it.
import { expect, test } from "vitest";
import { daysBetween, eatenFrom, lastEaten, weekday } from "../../../../src/domain/plan/planner";

const TODAY = "2026-12-13";

test("a recipe planned on a day gone by counts as eaten; today and later do not, nor a line of text", () => {
  const history = eatenFrom(
    [
      { date: "2026-12-10", recipeId: "ragu" },
      { date: "2026-12-11", recipeId: null },
      { date: TODAY, recipeId: "dal" },
      { date: "2026-12-15", recipeId: "tacos" },
    ],
    [],
    TODAY
  );
  expect(history).toEqual([{ date: "2026-12-10", recipeId: "ragu", source: "planned" }]);
});

test("Made this confirms a planned dinner once, and adds one never planned", () => {
  const history = eatenFrom(
    [{ date: "2026-12-10", recipeId: "ragu" }],
    [
      { date: "2026-12-10", recipeId: "ragu" },
      { date: "2026-12-08", recipeId: "pie" },
      { date: "2026-12-14", recipeId: "future" },
    ],
    TODAY
  );
  expect(history).toEqual([
    { date: "2026-12-08", recipeId: "pie", source: "made" },
    { date: "2026-12-10", recipeId: "ragu", source: "made" },
  ]);
});

test("lastEaten keeps each recipe's latest day", () => {
  const last = lastEaten([
    { date: "2026-12-01", recipeId: "ragu", source: "planned" },
    { date: "2026-12-09", recipeId: "ragu", source: "made" },
    { date: "2026-11-20", recipeId: "dal", source: "planned" },
  ]);
  expect(Object.fromEntries(last)).toEqual({ ragu: "2026-12-09", dal: "2026-11-20" });
});

test("days between dates and the weekday, Monday 1 to Sunday 7", () => {
  expect(daysBetween("2026-12-01", "2026-12-13")).toBe(12);
  expect(daysBetween("2026-12-13", "2026-12-01")).toBe(-12);
  expect(weekday("2026-12-14")).toBe(1);
  expect(weekday("2026-12-20")).toBe(7);
});
