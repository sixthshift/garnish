// Plan the week's choices as the page holds them (M54.7, decisions.md row 264).
import { expect, test } from "vitest";
import {
  breakdown,
  brokenLine,
  keptNights,
  pointsText,
  type ReasonView,
  reasonLine,
  sessionEntries,
} from "../../../../../src/domain/plan/components/fill/fill";

const reasons: ReasonView[] = [
  { rule: "template", name: "Your week", text: "Friday is fish", tier: "must", broken: false, points: null },
  { rule: "overdue", name: "Bring back what is due", text: "Last had 5 weeks ago, wanted every 3 weeks", tier: "score", broken: false, points: 1.5 },
  { rule: "season", name: "In season", text: "In season for summer", tier: "score", broken: false, points: 1 },
];

test("a night's line: its kept reasons, must first, at most two; what it breaks on a line of its own", () => {
  expect(reasonLine(reasons)).toBe("Friday is fish · Last had 5 weeks ago, wanted every 3 weeks");
  expect(brokenLine(reasons)).toBeNull();
  const breaking: ReasonView[] = [
    { rule: "cap", name: "Each cuisine at most twice a week", text: "Italian 3 times this week", tier: "must", broken: true, points: null },
    ...reasons.slice(1),
  ];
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

test("a night's breakdown: one list, what gave way first, then the rules kept, then the points, most first; and the total", () => {
  const night: ReasonView[] = [
    ...reasons,
    { rule: "once", name: "Once a week", text: "Already on this week", tier: "must", broken: true, points: null },
    { rule: "liked", name: "Favourites and high ratings", text: "A favourite", tier: "score", broken: false, points: 1 },
    { rule: "shared", name: "Shared fresh food", text: "Shares the coriander with Larb", tier: "score", broken: false, points: 2 },
  ];
  expect(breakdown(night)).toEqual({
    lines: [
      { name: "Once a week", text: "Already on this week", points: null, broken: true },
      { name: "Your week", text: "Friday is fish", points: null, broken: false },
      { name: "Shared fresh food", text: "Shares the coriander with Larb", points: 2, broken: false },
      { name: "Bring back what is due", text: "Last had 5 weeks ago, wanted every 3 weeks", points: 1.5, broken: false },
      { name: "In season", text: "In season for summer", points: 1, broken: false },
      { name: "Favourites and high ratings", text: "A favourite", points: 1, broken: false },
    ],
    total: 5.5,
  });
  expect(breakdown([])).toEqual({ lines: [], total: 0 });
});

test("points read as a person reads them: a sign on a line, none on a total, at most two places", () => {
  expect(pointsText(2.25)).toBe("+2.25");
  expect(pointsText(1)).toBe("+1");
  expect(pointsText(1.6931471805599454)).toBe("+1.69");
  expect(pointsText(0)).toBe("+0");
  expect(pointsText(3.5, false)).toBe("3.5");
});
