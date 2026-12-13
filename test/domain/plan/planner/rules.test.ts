// The first rules (M54.3, decisions.md row 264): the week's template, how
// overdue a recipe is, and a recipe once a week, judged on their own.
import { expect, test } from "vitest";
import {
  DEFAULT_PLAN_RULES,
  DEFAULT_TEMPLATE,
  describeRule,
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

test("overdue is the weeks since eaten over the rhythm, counted to the Monday, capped", () => {
  const overdue = rule<ScoreRule<PlanRecipe>>("overdue");
  const ragu = planRecipe("Ragu");
  const fave = planRecipe("Fave", { favourite: true });
  const history = [
    { date: "2026-11-16", recipeId: "ragu", source: "planned" as const },
    { date: "2026-11-30", recipeId: "fave", source: "made" as const },
  ];
  const snap = snapshot({ history });
  // Four weeks to the Monday over a four-week rhythm.
  expect(overdue.judge(ragu, night("2026-12-17"), snap)).toEqual({ points: 1, reason: "Last had 4 weeks ago, wanted every 4 weeks" });
  // A favourite's two weeks: two weeks gone is exactly due.
  expect(overdue.judge(fave, night("2026-12-14"), snap)?.points).toBe(1);
  expect(overdue.judge(planRecipe("New"), night("2026-12-14"), snap)).toEqual({ points: 1, reason: "Not made yet" });
  const ancient = planRecipe("Ancient", { lastMade: "2024-01-01" });
  expect(overdue.judge(ancient, night("2026-12-14"), snap)?.points).toBe(2);
});

test("a rhythm by kind: the shortest that matches, and a favourite's when shorter", () => {
  const params = { weeks: 4, favouriteWeeks: 2, rhythms: [{ layer: "mainIngredient" as const, value: "fish", weeks: 1 }], cap: 2, neverEaten: 1 };
  expect(rhythmOf(planRecipe("Fish", { facets: { mainIngredient: ["fish"] } }), params)).toBe(1);
  expect(rhythmOf(planRecipe("Fave", { favourite: true }), params)).toBe(2);
  expect(rhythmOf(planRecipe("Plain"), params)).toBe(4);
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
