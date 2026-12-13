// The first rules (M54.3, decisions.md row 264): the week's template, how
// overdue a recipe is, and a recipe once a week, judged on their own.
import { expect, test } from "vitest";
import {
  autoWeeks,
  DEFAULT_PLAN_RULES,
  DEFAULT_TEMPLATE,
  describeRule,
  dinnersPerWeek,
  type MustRule,
  type PlanRecipe,
  rhythmOf,
  rulesFrom,
  type ScoreRule,
  type Snapshot,
  type TemplateParams,
  type WeekView,
} from "../../../../src/domain/plan/planner";
import { planRecipe } from "../../../helpers/planRecipe";

const MON = "2026-12-14";
const night = (date: string) => ({ date, meal: "dinner" as const });

function snapshot(over: Partial<Snapshot<PlanRecipe>> = {}): Snapshot<PlanRecipe> {
  return { monday: MON, today: "2026-12-13", slots: [], recipes: [], history: [], standing: [], ...over };
}

function view(over: Partial<WeekView<PlanRecipe>> = {}, snap = snapshot()): WeekView<PlanRecipe> {
  const byId = new Map(snap.recipes.map((r) => [r.id, r]));
  return { snapshot: snap, others: [], recipe: (id) => byId.get(id), ...over };
}

function rule<T>(type: string, params?: unknown): T {
  const base = DEFAULT_PLAN_RULES.find((r) => r.type === type)!;
  return rulesFrom([{ ...base, params: params ?? base.params } as typeof base]).find((r) => r.id === type) as T;
}

test("the template keeps a weekend recipe off a weeknight, and a long cook off a quick night", () => {
  const template = rule<MustRule<PlanRecipe>>("template");
  const lamb = planRecipe("Lamb shoulder", { facets: { week: ["weekend"] }, totalTime: 240 });
  const ragu = planRecipe("Ragu", { facets: { week: ["weeknight", "weekend"] }, totalTime: 90 });
  const quick = planRecipe("Quick", { totalTime: 30 });
  const unsaid = planRecipe("Unsaid");
  expect(template.judge(lamb, night("2026-12-14"), view())).toEqual({ allowed: false, reason: "Marked weekend, and Monday is a weeknight" });
  expect(template.judge(lamb, night("2026-12-19"), view())).toBeNull();
  expect(template.judge(ragu, night("2026-12-15"), view())).toEqual({ allowed: false, reason: "Takes 90 minutes; Tuesday asks for under 45" });
  // Friday is a weeknight with no time limit; a recipe that has said nothing passes anywhere.
  expect(template.judge(ragu, night("2026-12-18"), view())).toBeNull();
  expect(template.judge(quick, night("2026-12-14"), view())).toBeNull();
  expect(template.judge(unsaid, night("2026-12-14"), view())).toBeNull();
});

test("a day that asks for a facet takes only a recipe that says it", () => {
  const fishFriday: TemplateParams = {
    days: DEFAULT_TEMPLATE.days.map((day, i) => (i === 4 ? { ...day, facets: [{ layer: "mainIngredient", values: ["fish", "seafood"] }] } : day)),
  };
  const template = rule<MustRule<PlanRecipe>>("template", fishFriday);
  const fish = planRecipe("Fish tacos", { facets: { mainIngredient: ["fish"] } });
  const unsaid = planRecipe("Unsaid");
  expect(template.judge(fish, night("2026-12-18"), view())).toEqual({ allowed: true, reason: "Friday is fish or seafood" });
  expect(template.judge(unsaid, night("2026-12-18"), view())).toEqual({ allowed: false, reason: "Friday asks for fish or seafood" });
  expect(describeRule({ type: "template", params: fishFriday })).toContain("Fri weeknight, fish or seafood");
});

test("overdue is the weeks since eaten over the rhythm, counted to the Monday, and grows slowly past due", () => {
  const overdue = rule<ScoreRule<PlanRecipe>>("overdue", { weeks: 4, favouritesTwice: true, rhythms: [], newWeeks: 2 });
  const ragu = planRecipe("Ragu");
  const fave = planRecipe("Fave", { favourite: true });
  const history = [
    { date: "2026-11-16", recipeId: "ragu", source: "planned" as const },
    { date: "2026-11-30", recipeId: "fave", source: "made" as const },
  ];
  const snap = snapshot({ history });
  // Four weeks to the Monday over a four-week rhythm, whichever night.
  expect(overdue.judge(ragu, night("2026-12-17"), snap)).toEqual({ points: 1, reason: "Last had 4 weeks ago, wanted every 4 weeks" });
  // A favourite twice as often: two weeks gone is due.
  expect(overdue.judge(fave, night("2026-12-14"), snap)?.points).toBe(1);
  // Never made: counted from the day it was added, due two weeks on.
  expect(overdue.judge(planRecipe("New", { added: "2026-11-30" }), night("2026-12-14"), snap)).toEqual({
    points: 1,
    reason: "Not made yet, added 2 weeks ago",
  });
  expect(overdue.judge(planRecipe("Fresh", { added: "2026-12-12" }), night("2026-12-14"), snap)?.reason).toBe("Not made yet, just added");
  // Long gone counts for more, but slowly, and a longer absence always more.
  const year = overdue.judge(planRecipe("Year", { lastMade: "2025-12-15" }), night("2026-12-14"), snap)!.points;
  const twoYears = overdue.judge(planRecipe("Two years", { lastMade: "2024-12-16" }), night("2026-12-14"), snap)!.points;
  expect(year).toBeCloseTo(1 + Math.log(52 / 4), 1);
  expect(twoYears).toBeGreaterThan(year);
  expect(twoYears).toBeLessThan(5);
});

test("the auto rhythm is the library over the dinners a week", () => {
  expect(autoWeeks(16, 7)).toBeCloseTo(16 / 7);
  expect(autoWeeks(150, 7)).toBeCloseTo(150 / 7);
  expect(autoWeeks(3, 7)).toBe(1);
  // Five planned nights a week: the template's nights off count against it.
  const template = { days: DEFAULT_TEMPLATE.days.map((day, i) => (i >= 5 ? { ...day, plan: false } : day)) };
  expect(dinnersPerWeek([{ type: "template", params: template, enabled: true, position: 0 }])).toBe(5);
  expect(dinnersPerWeek([])).toBe(7);
});

test("a rhythm by kind: the shortest that matches; a favourite's halved", () => {
  const params = { weeks: 4, favouritesTwice: true, rhythms: [{ layer: "mainIngredient" as const, value: "fish", weeks: 1 }], newWeeks: 2 };
  expect(rhythmOf(planRecipe("Fish", { facets: { mainIngredient: ["fish"] } }), params, 3)).toBe(1);
  expect(rhythmOf(planRecipe("Fave", { favourite: true }), params, 3)).toBe(2);
  expect(rhythmOf(planRecipe("Plain"), params, 3)).toBe(4);
  expect(rhythmOf(planRecipe("Plain"), { ...params, weeks: null }, 3)).toBe(3);
});

test("a recipe once a week, whether chosen or already standing", () => {
  const once = rulesFrom([])[0] as MustRule<PlanRecipe>;
  const ragu = planRecipe("Ragu");
  const snap = snapshot({ recipes: [ragu], standing: [{ date: "2026-12-16", meal: "dinner", recipeId: "ragu", text: "" }] });
  expect(once!.judge(ragu, night("2026-12-14"), view({}, snap))).toEqual({ allowed: false, reason: "Already on this week" });
  // Last week's ragu is not this week's.
  const lastWeek = snapshot({ recipes: [ragu], standing: [{ date: "2026-12-12", meal: "dinner", recipeId: "ragu", text: "" }] });
  expect(once!.judge(ragu, night("2026-12-14"), view({}, lastWeek))).toBeNull();
  expect(once!.judge(ragu, night("2026-12-14"), view({ others: [{ slot: night("2026-12-15"), recipe: ragu }] }))).toEqual({
    allowed: false,
    reason: "Already on this week",
  });
});

test("rulesFrom puts once a week first, then the switched-on rules in their order", () => {
  expect(rulesFrom(DEFAULT_PLAN_RULES).map((r) => r.id)).toEqual(["once", "template", "overdue"]);
  expect(rulesFrom(DEFAULT_PLAN_RULES.map((r) => (r.type === "template" ? { ...r, enabled: false } : r))).map((r) => r.id)).toEqual(["once", "overdue"]);
});
