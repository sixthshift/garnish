// A week planned from plain data (M54.3): the open nights, the nights off, and
// the chooser over the household's rules.
import { expect, test } from "vitest";
import {
  DEFAULT_PLAN_RULES,
  DEFAULT_TEMPLATE,
  judgePlannedWeek,
  nightChoices,
  openNights,
  type PlanInput,
  planWeek,
  type StoredPlanRule,
  swapPlannedNight,
} from "../../../../src/domain/plan/planner";
import { planRecipe } from "../../../helpers/planRecipe";

const MON = "2026-12-14";

test("open nights: from today on, not a day with its dinner, not a night the template takes off", () => {
  const template = {
    ...DEFAULT_TEMPLATE,
    days: DEFAULT_TEMPLATE.days.map((day, i) => (i === 3 ? { ...day, plan: false, text: "Leftovers" } : i === 6 ? { ...day, plan: false } : day)),
  };
  const entries = [
    { date: "2026-12-16", meal: null, recipeId: null, text: "Dinner at Mum's" },
    { date: "2026-12-18", meal: "lunch" as const, recipeId: null, text: "Sandwiches" },
  ];
  const { slots, nightsOff } = openNights(MON, "2026-12-15", entries, template);
  expect(slots.map((s) => s.date)).toEqual(["2026-12-15", "2026-12-18", "2026-12-19"]);
  expect(nightsOff).toEqual([{ date: "2026-12-17", text: "Leftovers" }]);
});

test("a week planned: weeknights quick, the weekend's long cook, the most overdue in, the recent left out", () => {
  const recipes = [
    planRecipe("Ragu", { facets: { week: ["weeknight"] }, totalTime: 40 }),
    planRecipe("Stir fry", { facets: { week: ["weeknight"] }, totalTime: 25, lastMade: "2026-11-01" }),
    planRecipe("Dal", { facets: { week: ["weeknight"] }, totalTime: 35 }),
    planRecipe("Tacos", { facets: { week: ["weeknight"] }, totalTime: 30, lastMade: "2026-11-02" }),
    planRecipe("Soup", { facets: { week: ["weeknight"] }, totalTime: 30, lastMade: "2026-11-03" }),
    planRecipe("Pie", { facets: { week: ["weeknight"] }, totalTime: 40 }),
    planRecipe("Lamb", { facets: { week: ["weekend"] }, totalTime: 240, lastMade: "2026-10-01" }),
    planRecipe("Roast", { facets: { week: ["weekend"] }, totalTime: 120, lastMade: "2026-10-02" }),
  ];
  const entries = [
    { date: "2026-12-10", meal: "dinner" as const, recipeId: "pie", text: "" },
    { date: "2026-11-01", meal: "dinner" as const, recipeId: "ragu", text: "" },
  ];
  const input: PlanInput = { monday: MON, today: "2026-12-13", recipes, entries, cooks: [{ date: "2026-12-12", recipeId: "dal" }], rules: DEFAULT_PLAN_RULES };
  const week = planWeek(input, { weeks: 2 });
  expect(week.complete).toBe(true);
  const best = week.weeks[0]!;
  expect(best.broken.map((b) => b.rule)).toEqual(["recent"]);
  const byDate = Object.fromEntries(best.nights.map((n) => [n.slot.date, n.recipe.name]));
  expect(new Set([byDate["2026-12-19"], byDate["2026-12-20"]])).toEqual(new Set(["Lamb", "Roast"]));
  // Five weeknights from six: the dal, logged yesterday, is the one left out; the pie, planned four days before the Monday, is less recent.
  const weeknights = Object.entries(byDate)
    .filter(([d]) => d < "2026-12-19")
    .map(([, name]) => name);
  expect(weeknights).not.toContain("Dal");
  expect(weeknights).toContain("Pie");
  expect(weeknights).toContain("Ragu");
  expect(best.nights.find((n) => n.recipe.name === "Ragu")?.reasons.map((r) => r.text)).toEqual(["Last had 6 weeks ago, wanted every week"]);
  expect(week.weeks[1]).toBeDefined();
});

test("with no template, every open night is planned and any recipe goes anywhere", () => {
  const rules: StoredPlanRule[] = DEFAULT_PLAN_RULES.filter((r) => r.type !== "template");
  const recipes = [planRecipe("A"), planRecipe("B")];
  const week = planWeek({ monday: MON, today: "2026-12-19", recipes, entries: [], cooks: [], rules });
  expect(week.slots.map((s) => s.date)).toEqual(["2026-12-19", "2026-12-20"]);
  expect(week.weeks[0]!.broken).toEqual([]);
});

test("planning on a Sunday, tonight's dinner counts as eaten for the week ahead", () => {
  const recipes = [planRecipe("Roast", { facets: { week: ["weekend"] } }), planRecipe("Pie", { facets: { week: ["weekend"] } })];
  const rules = DEFAULT_PLAN_RULES;
  // Last eaten long ago, the roast is more overdue: unless tonight's roast counts.
  const entries = [
    { date: "2026-12-13", meal: "dinner" as const, recipeId: "roast", text: "" },
    { date: "2026-10-01", meal: "dinner" as const, recipeId: "pie", text: "" },
  ];
  const week = planWeek({ monday: MON, today: "2026-12-13", recipes, entries, cooks: [], rules });
  const saturday = week.weeks[0]!.nights.find((n) => n.slot.date === "2026-12-19")!;
  expect(saturday.recipe.name).toBe("Pie");
});

test("Swap holds the other nights, skips what it offered and what other nights have, and starts again at the best when it runs out", () => {
  // Months apart, so each is clearly more overdue than the next.
  const recipes = ["A", "B", "C", "D"].map((name, i) => planRecipe(name, { lastMade: `2026-0${3 + 2 * i}-01` }));
  const rules = DEFAULT_PLAN_RULES.filter((r) => r.type !== "template" && r.type !== "new");
  const input: PlanInput = { monday: MON, today: "2026-12-13", recipes, entries: [], cooks: [], rules };
  const chosen = [
    { date: "2026-12-14", recipeId: "a" },
    { date: "2026-12-15", recipeId: "b" },
  ];
  const on = (week: ReturnType<typeof swapPlannedNight>) => week?.nights.find((n) => n.slot.date === "2026-12-14")?.recipe.id;
  // Monday steps C, then D, never B, which Tuesday has.
  expect(swapPlannedNight(input, chosen, "2026-12-14", ["a"])!.nights.map((n) => n.recipe.id)).toEqual(["c", "b"]);
  expect(on(swapPlannedNight(input, chosen, "2026-12-14", ["a", "c"]))).toBe("d");
  // Everything offered: back to the best that is neither Monday's nor Tuesday's.
  expect(on(swapPlannedNight(input, [{ date: "2026-12-14", recipeId: "d" }, chosen[1]!], "2026-12-14", ["a", "c", "d"]))).toBe("a");
  // Monday off, then on: the best for it with Tuesday held.
  expect(on(swapPlannedNight(input, [chosen[1]!], "2026-12-14", []))).toBe("a");
  expect(swapPlannedNight({ ...input, recipes: [] }, [], "2026-12-14", [])).toBeNull();
});

test("only dinners stand beside the week: Sunday's lunch of pie neither takes the pie from a dinner nor counts as one", () => {
  const pie = planRecipe("Pie", { facets: { mainIngredient: ["beef"] }, lastMade: "2026-09-01" });
  const salad = planRecipe("Salad", { lastMade: "2026-11-30" });
  const rules = DEFAULT_PLAN_RULES.filter((r) => r.type !== "template");
  // A lunch still to come; one gone by is eaten, and "not again so soon" rightly reads it.
  const entries = [{ date: "2026-12-20", meal: "lunch" as const, recipeId: "pie", text: "" }];
  // Planned on the Saturday: the weekend's two nights are open.
  const week = planWeek({ monday: MON, today: "2026-12-19", recipes: [pie, salad], entries, cooks: [], rules });
  expect(week.weeks[0]!.nights.map((n) => n.recipe.id)).toContain("pie");
  expect(week.weeks[0]!.broken).toEqual([]);
});

test("the week as the household left it, judged again: a night taken off, a rule broken by a swap", () => {
  const ragu = planRecipe("Ragu", { facets: { mainIngredient: ["beef"] }, lastMade: "2026-10-01" });
  const stew = planRecipe("Stew", { facets: { mainIngredient: ["beef"] }, lastMade: "2026-10-01" });
  const input: PlanInput = { monday: MON, today: "2026-12-13", recipes: [ragu, stew], entries: [], cooks: [], rules: DEFAULT_PLAN_RULES };
  const judged = judgePlannedWeek(input, [
    { date: "2026-12-14", recipeId: "ragu" },
    { date: "2026-12-15", recipeId: "stew" },
    { date: "2026-12-16", recipeId: "gone" },
  ]);
  expect(judged.nights.map((n) => n.recipe.id)).toEqual(["ragu", "stew"]);
  expect(judged.broken.map((b) => b.rule)).toEqual(["running", "running"]);
});

test("how every recipe stacks up on a night, the others held: by their points, a broken rule's penalty taken off, and why each lost", () => {
  const recipes = [
    planRecipe("A", { lastMade: "2026-03-01", facets: { mainIngredient: ["beef"] } }),
    planRecipe("B", { lastMade: "2026-05-01" }),
    planRecipe("C", { lastMade: "2026-07-01" }),
    // The most overdue of all, and beef.
    planRecipe("D", { lastMade: "2026-02-01", facets: { mainIngredient: ["beef"] } }),
  ];
  const rules = DEFAULT_PLAN_RULES.filter((r) => r.type !== "template" && r.type !== "new");
  const input: PlanInput = { monday: MON, today: "2026-12-13", recipes, entries: [], cooks: [], rules };
  const chosen = [
    { date: "2026-12-14", recipeId: "b" },
    { date: "2026-12-15", recipeId: "a" },
  ];
  const choices = nightChoices(input, chosen, "2026-12-14");
  // B is there and keeps every rule; C less due; D more due than either, but beef the night before Tuesday's beef; A is Tuesday's, and a recipe once a week is absolute.
  expect(choices.map((c) => c.recipeId)).toEqual(["b", "c", "d", "a"]);
  const [b, c, d, a] = choices;
  expect(b).toMatchObject({ current: true, elsewhere: null, breaks: [] });
  expect(c).toMatchObject({ current: false, elsewhere: null, breaks: [] });
  expect(c!.total).toBeLessThan(b!.total);
  // D is the most due, but beef two nights running costs 5: it falls below both.
  expect(d!.total).toBeLessThan(c!.total);
  expect(d!.breaks).toEqual([expect.stringMatching(/two nights running/)]);
  expect(a).toMatchObject({ elsewhere: "2026-12-15" });
  expect(nightChoices(input, chosen, "2026-12-16")).toEqual([]);
});
