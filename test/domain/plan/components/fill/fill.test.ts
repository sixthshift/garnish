// Plan the week's choices as the page holds them (M54.7, decisions.md row 264).
import { expect, test } from "vitest";
import { brokenLine, keptNights, reasonLine, sessionEntries } from "../../../../../src/domain/plan/components/fill/fill";

const reasons = [
  { text: "Friday is fish", tier: "must" as const, broken: false },
  { text: "Last had 5 weeks ago, wanted every 3 weeks", tier: "score" as const, broken: false },
  { text: "In season for summer", tier: "tiebreak" as const, broken: false },
];

test("a night's line: its kept reasons, must first, at most two; what it breaks on a line of its own", () => {
  expect(reasonLine(reasons)).toBe("Friday is fish · Last had 5 weeks ago, wanted every 3 weeks");
  expect(brokenLine(reasons)).toBeNull();
  const breaking = [{ text: "Italian 3 times this week", tier: "must" as const, broken: true }, ...reasons.slice(1)];
  expect(reasonLine(breaking)).toBe("Last had 5 weeks ago, wanted every 3 weeks · In season for summer");
  expect(brokenLine(breaking)).toBe("Italian 3 times this week");
});

test("the session writes a dinner a kept night and a line a night off that has one", () => {
  const dates = ["2026-12-14", "2026-12-15", "2026-12-16"];
  expect(keptNights(dates, ["a", null, "c"])).toEqual([
    { date: "2026-12-14", recipeId: "a" },
    { date: "2026-12-16", recipeId: "c" },
  ]);
  expect(sessionEntries(dates, ["a", null, "c"], [{ date: "2026-12-17", text: "Leftovers" }])).toEqual({
    entries: [
      { date: "2026-12-14", meal: "dinner", recipeId: "a" },
      { date: "2026-12-16", meal: "dinner", recipeId: "c" },
    ],
    lines: [{ date: "2026-12-17", text: "Leftovers" }],
  });
});
