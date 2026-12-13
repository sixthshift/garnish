// The simulator (M54.4, decisions.md row 264): weeks planned one after another,
// each taken as eaten, and the measures of a good run. A budget keeps these
// quick: fourteen identical recipes tie everywhere, so proving a week the best
// would take the whole default effort.
import { expect, test } from "vitest";
import { DEFAULT_PLAN_RULES, simulate, simulationLines } from "../../../../src/domain/plan/planner";
import { planRecipe } from "../../../helpers/planRecipe";

const recipes = Array.from({ length: 14 }, (_, i) => planRecipe(`Dish ${i + 1}`, { added: "2026-06-01", lastMade: "2026-10-01" }));
let tick = 0;
const clock = () => (tick += 5);

test("fourteen recipes over four weeks: each comes up twice, none two weeks running, nothing broken", () => {
  const report = simulate({ recipes, entries: [], cooks: [], rules: DEFAULT_PLAN_RULES }, "2026-12-14", 4, { clock, budget: 20_000 });
  expect(report.nights).toBe(28);
  expect(report.empty).toBe(0);
  expect(report.broken).toEqual({});
  expect(report.used).toBe(14);
  expect(report.timesUsed).toEqual({ min: 2, median: 2, max: 2 });
  expect(report.backToBack).toBe(0);
  expect(report.forgotten).toEqual([]);
  expect(report.msPerWeek.mean).toBe(5);
  expect(report.demand.plannedPerFourWeeks).toBe(28);
});

test("the same run twice gives the same report", () => {
  const input = { recipes, entries: [], cooks: [], rules: DEFAULT_PLAN_RULES };
  const fixed = () => 0;
  expect(simulate(input, "2026-12-14", 3, { clock: fixed, budget: 20_000 })).toEqual(simulate(input, "2026-12-14", 3, { clock: fixed, budget: 20_000 }));
});

test("a library too small for its template leaves nights empty, and says so", () => {
  const report = simulate({ recipes: [], entries: [], cooks: [], rules: DEFAULT_PLAN_RULES }, "2026-12-14", 1, { clock, budget: 20_000 });
  expect(report.empty).toBe(7);
  expect(simulationLines(report)[0]).toBe("Weeks 1 · dinners 7 · left empty 7");
});
