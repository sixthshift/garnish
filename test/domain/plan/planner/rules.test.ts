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
  return { snapshot: snap, others: [], recipe: (id) => byId.get(id), open: 0, ...over };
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
    ...DEFAULT_TEMPLATE,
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
  expect(overdue.judge(ragu, night("2026-12-17"), view({}, snap))).toEqual({ points: 100, reason: "Last had 4 weeks ago, wanted every 4 weeks" });
  // A favourite twice as often: two weeks gone is due.
  expect(overdue.judge(fave, night("2026-12-14"), view({}, snap))?.points).toBe(100);
  // Never made: counted from the day it was added, due two weeks on.
  expect(overdue.judge(planRecipe("New", { added: "2026-11-30" }), night("2026-12-14"), view({}, snap))).toEqual({
    points: 100,
    reason: "Not made yet, added 2 weeks ago",
  });
  expect(overdue.judge(planRecipe("Fresh", { added: "2026-12-12" }), night("2026-12-14"), view({}, snap))?.reason).toBe("Not made yet, just added");
  // Long gone counts for more, but slowly, and a longer absence always more.
  const year = overdue.judge(planRecipe("Year", { lastMade: "2025-12-15" }), night("2026-12-14"), view({}, snap))!.points;
  const twoYears = overdue.judge(planRecipe("Two years", { lastMade: "2024-12-16" }), night("2026-12-14"), view({}, snap))!.points;
  // 1 + ln(13), in steps of 25 on a scale of 100.
  expect(year).toBe(350);
  expect(twoYears).toBeGreaterThan(year);
  expect(twoYears).toBeLessThan(500);
});

test("the auto rhythm is the library over the dinners a week", () => {
  expect(autoWeeks(16, 7)).toBeCloseTo(16 / 7);
  expect(autoWeeks(150, 7)).toBeCloseTo(150 / 7);
  expect(autoWeeks(3, 7)).toBe(1);
  // Five planned nights a week: the template's nights off count against it.
  const template = { ...DEFAULT_TEMPLATE, days: DEFAULT_TEMPLATE.days.map((day, i) => (i >= 5 ? { ...day, plan: false } : day)) };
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
  expect(rulesFrom(DEFAULT_PLAN_RULES).map((r) => r.id)).toEqual([
    "once",
    "template",
    "recent",
    "running",
    "cap",
    "new",
    "overdue",
    "season",
    "liked",
    "shared",
  ]);
  const reordered = DEFAULT_PLAN_RULES.map((r) => (r.type === "template" ? { ...r, enabled: false } : r.type === "cap" ? { ...r, position: 0.5 } : r));
  expect(
    rulesFrom(reordered)
      .map((r) => r.id)
      .slice(0, 3)
  ).toEqual(["once", "cap", "recent"]);
});

test("not again so soon: anything in the whole week before, last Monday included; a favourite too unless let back", () => {
  const base = DEFAULT_PLAN_RULES.find((r) => r.type === "recent")!;
  const recent = rulesFrom([base]).find((r) => r.id === "recent") as MustRule<PlanRecipe>;
  const ragu = planRecipe("Ragu");
  const at = (date: string) => view({}, snapshot({ history: [{ date, recipeId: "ragu", source: "planned" }] }));
  expect(recent.judge(ragu, night(MON), at("2026-12-07"))).toEqual({ allowed: false, reason: "Had it 7 days ago" });
  expect(recent.judge(ragu, night(MON), at("2026-12-06"))).toBeNull();
  const fave = planRecipe("Ragu", { favourite: true });
  expect(recent.judge(fave, night(MON), at("2026-12-13"))).toEqual({ allowed: false, reason: "Had it just now" });
  const lenient = rulesFrom([{ ...base, params: { weeks: 1, favourites: true } } as typeof base]).find((r) => r.id === "recent") as MustRule<PlanRecipe>;
  expect(lenient.judge(fave, night(MON), at("2026-12-13"))).toBeNull();
});

test("variety: no main ingredient two nights running, Sunday's beside Monday; a cuisine at most twice", () => {
  const rules = rulesFrom(DEFAULT_PLAN_RULES);
  const running = rules.find((r) => r.id === "running") as MustRule<PlanRecipe>;
  const cap = rules.find((r) => r.id === "cap") as MustRule<PlanRecipe>;
  const ragu = planRecipe("Ragu", { facets: { mainIngredient: ["beef"], cuisine: ["italian"] } });
  const stew = planRecipe("Stew", { facets: { mainIngredient: ["beef"] } });
  const pasta = planRecipe("Pasta", { facets: { cuisine: ["italian"] } });
  const plain = planRecipe("Plain");
  const snap = snapshot({ recipes: [stew], standing: [{ date: "2026-12-13", meal: "dinner", recipeId: "stew", text: "" }] });
  expect(running.judge(ragu, night(MON), view({}, snap))).toEqual({ allowed: false, reason: "beef two nights running" });
  expect(running.judge(ragu, night("2026-12-15"), view({}, snap))).toBeNull();
  expect(running.judge(plain, night(MON), view({}, snap))).toBeNull();
  const twoItalian = view({
    others: [
      { slot: night("2026-12-15"), recipe: ragu },
      { slot: night("2026-12-17"), recipe: pasta },
    ],
  });
  expect(cap.judge(planRecipe("Risotto", { facets: { cuisine: ["italian"] } }), night("2026-12-19"), twoItalian)).toEqual({
    allowed: false,
    reason: "Italian 3 times this week",
  });
  expect(cap.judge(plain, night("2026-12-19"), twoItalian)).toBeNull();
});

test("counts: at most two never made; the vegetarian nights a week asks for", () => {
  const on = DEFAULT_PLAN_RULES.map((r) => (r.type === "vegetarian" ? { ...r, enabled: true } : r));
  const rules = rulesFrom(on);
  const fresh = rules.find((r) => r.id === "new") as MustRule<PlanRecipe>;
  const veg = rules.find((r) => r.id === "vegetarian") as MustRule<PlanRecipe>;
  expect(veg.early).not.toBe(false);
  expect(veg.scope).toBe("week");
  const a = planRecipe("A");
  const b = planRecipe("B");
  const made = planRecipe("Made", { lastMade: "2026-10-01" });
  const two = view({
    others: [
      { slot: night("2026-12-15"), recipe: a },
      { slot: night("2026-12-16"), recipe: b },
    ],
  });
  expect(fresh.judge(planRecipe("C"), night(MON), two)).toEqual({ allowed: false, reason: "One recipe not made yet over the 2 your rules take", times: 1 });
  expect(fresh.scope).toBe("week");
  expect(fresh.judge(made, night(MON), two)).toBeNull();
  const dal = planRecipe("Dal", { facets: { diet: ["vegetarian"] } });
  expect(veg.judge(dal, night(MON), view())).toEqual({ allowed: true, reason: "A vegetarian night" });
  expect(veg.judge(made, night(MON), view({ others: [{ slot: night("2026-12-15"), recipe: dal }] }))).toEqual({
    allowed: false,
    reason: "One vegetarian night short of the 2 your rules ask for",
    times: 1,
  });
  // None of them vegetarian, nothing left to place: two short, so its penalty twice.
  expect(veg.judge(made, night(MON), view())).toMatchObject({ times: 2, reason: "2 vegetarian nights short of the 2 your rules ask for" });
  // A night still to place could be the second: not broken yet.
  expect(veg.judge(made, night(MON), view({ others: [{ slot: night("2026-12-15"), recipe: dal }], open: 1 }))).toBeNull();
});

test("the extras: in season by the Southern Hemisphere, a favourite or a high rating, a shared fresh food, each worth its set points", () => {
  const rules = rulesFrom(DEFAULT_PLAN_RULES);
  const season = rules.find((r) => r.id === "season")!;
  const liked = rules.find((r) => r.id === "liked")!;
  const shared = rules.find((r) => r.id === "shared") as ScoreRule<PlanRecipe>;
  const salad = planRecipe("Salad", { facets: { season: ["summer"] }, foods: ["coriander", "lime"] });
  const larb = planRecipe("Larb", { foods: ["coriander", "mince"] });
  const pho = planRecipe("Pho", { foods: ["coriander", "noodles"] });
  type Judge = (r: PlanRecipe, s: ReturnType<typeof night>, w: WeekView<PlanRecipe>) => unknown;
  expect((season.judge as Judge)(salad, night(MON), view())).toEqual({ points: 25, reason: "In season for summer" });
  expect((season.judge as Judge)(salad, night("2026-07-06"), view())).toBeNull();
  expect((liked.judge as Judge)(planRecipe("Fave", { favourite: true, rating: 5 }), night(MON), view())).toEqual({ points: 50, reason: "A favourite" });
  expect((liked.judge as Judge)(planRecipe("Good", { rating: 4.5 }), night(MON), view())).toEqual({ points: 25, reason: "Rated 4.5" });
  // Once, however many nights it shares with.
  const both = view({
    others: [
      { slot: night("2026-12-15"), recipe: larb },
      { slot: night("2026-12-16"), recipe: pho },
    ],
  });
  expect(shared.judge(salad, night(MON), both)).toEqual({ points: 25, reason: "Shares the coriander with Larb" });
  // The most it could give: its points for a recipe sharing a food with something in the library, else nothing.
  // Coriander in two of eight is particular enough to share.
  const plain = Array.from({ length: 5 }, (_, i) => planRecipe(`Plain ${i}`, { foods: [`food ${i}`] }));
  const library = snapshot({ recipes: [salad, larb, planRecipe("Pie", { foods: ["pastry"] }), ...plain] });
  expect(shared.most!(salad, night(MON), library)).toBe(25);
  expect(shared.most!(planRecipe("Pie", { foods: ["pastry"] }), night(MON), library)).toBe(0);
  // Set to other points, or nothing.
  const heavier = rulesFrom(DEFAULT_PLAN_RULES.map((r) => (r.type === "liked" ? { ...r, params: { favourite: 100, rated: 0 } } : r))).find(
    (r) => r.id === "liked"
  )!;
  expect((heavier.judge as Judge)(planRecipe("Fave", { favourite: true }), night(MON), view())).toEqual({ points: 100, reason: "A favourite" });
  expect((heavier.judge as Judge)(planRecipe("Good", { rating: 5 }), night(MON), view())).toBeNull();
  expect(describeRule({ type: "liked", params: { favourite: 50, rated: 0 } })).toBe("A favourite: +50; rated four or more: nothing.");
  expect(describeRule({ type: "cap", params: { layer: "cuisine", max: 2, points: -500 } })).toBe("No cuisine more than twice a week.");
});

test("shared food: what most of the library uses (onion) counts for nothing", () => {
  const shared = rulesFrom(DEFAULT_PLAN_RULES).find((r) => r.id === "shared")!;
  const larb = planRecipe("Larb", { foods: ["onion", "coriander"] });
  const salad = planRecipe("Salad", { foods: ["onion", "coriander"] });
  const stew = planRecipe("Stew", { foods: ["onion"] });
  const pie = planRecipe("Pie", { foods: ["onion"] });
  // Coriander in two of nine recipes is particular; onion in all nine is not.
  const others = Array.from({ length: 5 }, (_, i) => planRecipe(`Other ${i}`, { foods: ["onion"] }));
  const snap = snapshot({ recipes: [larb, salad, stew, pie, ...others] });
  type Judge = (r: PlanRecipe, s: ReturnType<typeof night>, w: WeekView<PlanRecipe>) => unknown;
  expect((shared.judge as Judge)(stew, night(MON), view({ others: [{ slot: night("2026-12-15"), recipe: pie }] }, snap))).toBeNull();
  expect((shared.judge as Judge)(salad, night(MON), view({ others: [{ slot: night("2026-12-15"), recipe: larb }] }, snap))).toEqual({
    points: 25,
    reason: "Shares the coriander with Larb",
  });
});
