// The planner's server functions (decisions.md rows 264 and 265): the rules,
// each its own or its default, set, reordered and put back; a week planned
// from the database by them, a night swapped and the week judged again; and a
// planned week written, its nights off as lines.
import { expect, test } from "vitest";
import { addPlanEntry, listPlanWeek } from "../../../src/api/rpc/plan";
import {
  applyPlanProposal,
  dismissPlanSuggestion,
  getAutoPlan,
  getPlanSuggestion,
  judgePlanWeek,
  listNightChoices,
  listPlanRules,
  planNextWeekNow,
  planTheWeek,
  reorderPlanRules,
  resetPlanRules,
  swapPlanNight,
  updateAutoPlan,
  updatePlanRule,
} from "../../../src/api/rpc/planner";
import { createRecipe } from "../../../src/api/rpc/recipes";
import { DEFAULT_AUTO_PLAN, DEFAULT_PLAN_RULES, DEFAULT_TEMPLATE } from "../../../src/domain/plan/planner";
import { noFacets } from "../../../src/domain/recipes/recipe";
import { callServerFn, useTempDataDir } from "../../helpers/server";

useTempDataDir();

const MONDAY = "2026-12-14";
const TODAY = "2026-12-13";

async function dinner(name: string, week: ("weeknight" | "weekend")[], lastMade: string | null = "2026-10-01T08:00:00.000Z") {
  return callServerFn(createRecipe, { name, parts: [{ name: "" }], facets: { ...noFacets(), course: ["main"], week }, lastMade });
}

test("the rules read back as the defaults until set; settings are checked by the type's own schema", async () => {
  expect(await callServerFn(listPlanRules)).toEqual(DEFAULT_PLAN_RULES);
  const set = await callServerFn(updatePlanRule, { type: "running", params: { layers: ["cuisine"], points: -400 } });
  expect(set.find((r) => r.type === "running")?.params).toEqual({ layers: ["cuisine"], points: -400 });
  // Every setting, the points among them: one left out is refused rather than quietly set back; a broken rule's points are negative (row 268).
  await expect(callServerFn(updatePlanRule, { type: "running", params: { layers: ["cuisine"] } })).rejects.toThrow("missing points");
  await expect(callServerFn(updatePlanRule, { type: "running", params: { layers: ["cuisine"], points: 400 } })).rejects.toThrow();
  // The limits are a list, written whole (row 269).
  const limits = [
    { layer: "cuisine" as const, values: [], max: 2, points: -500, enabled: true },
    { layer: "mainIngredient" as const, values: ["beef", "lamb"], max: 2, points: -300, enabled: false },
  ];
  const capped = await callServerFn(updatePlanRule, { type: "cap", params: { limits } });
  expect(capped.find((r) => r.type === "cap")?.params).toEqual({ limits });
  const off = await callServerFn(updatePlanRule, { type: "season", enabled: false });
  expect(off.find((r) => r.type === "season")?.enabled).toBe(false);
  await expect(callServerFn(updatePlanRule, { type: "cap", params: { limits: [{ layer: "cuisine", max: 99 }] } })).rejects.toThrow();
  await expect(callServerFn(updatePlanRule, { type: "recent", params: { layer: "cuisine", max: 2 } } as never)).rejects.toThrow();
  const moved = await callServerFn(reorderPlanRules, { types: ["cap"] });
  expect(moved[0]?.type).toBe("cap");
  expect(await callServerFn(resetPlanRules)).toEqual(DEFAULT_PLAN_RULES);
});

test("invalid settings cannot silently turn into a switch-only update", async () => {
  const before = await callServerFn(listPlanRules);
  await expect(callServerFn(updatePlanRule, { type: "running", params: { layers: ["cuisine"], points: 400 }, enabled: false })).rejects.toThrow();
  expect(await callServerFn(listPlanRules)).toEqual(before);
});

test("a week planned from the database: every open night, the weekend's from the weekend recipes, nothing written", async () => {
  for (const name of ["Ragu", "Dal", "Tacos", "Soup", "Stir fry", "Pie"]) await dinner(name, ["weeknight"]);
  await dinner("Lamb", ["weekend"]);
  await dinner("Roast", ["weekend"]);
  await callServerFn(addPlanEntry, { date: "2026-12-16", text: "Dinner at Mum's" });
  const planned = await callServerFn(planTheWeek, { monday: MONDAY, today: TODAY });
  expect(planned.dates).toEqual(["2026-12-14", "2026-12-15", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"]);
  const best = planned.weeks[0]!;
  expect(best.broken).toEqual([]);
  expect(planned.weeks.length).toBeGreaterThan(1);
  const weekend = best.nights.filter((n) => n.date >= "2026-12-19");
  expect(weekend).toHaveLength(2);
  expect(best.nights[0]!.reasons.some((r) => r.tier === "score")).toBe(true);
  expect((await callServerFn(listPlanWeek, { monday: MONDAY })).flatMap((d) => d.entries)).toHaveLength(1);
});

test("swap a night with the others held; judge the week again with a night off", async () => {
  const a = await dinner("A", []);
  const b = await dinner("B", []);
  const c = await dinner("C", []);
  const nights = [
    { date: MONDAY, recipeId: a.id },
    { date: "2026-12-15", recipeId: b.id },
  ];
  const swapped = await callServerFn(swapPlanNight, { monday: MONDAY, today: TODAY, nights, date: MONDAY, skip: [a.id] });
  expect(swapped?.nights.map((n) => n.recipeId)).toEqual([c.id, b.id]);
  const judged = await callServerFn(judgePlanWeek, { monday: MONDAY, today: TODAY, nights: [nights[1]!] });
  expect(judged.nights.map((n) => n.date)).toEqual(["2026-12-15"]);
  // Monday's choices: every recipe, A marked as there, B as Tuesday's.
  const choices = await callServerFn(listNightChoices, { monday: MONDAY, today: TODAY, nights, date: MONDAY });
  expect(choices.map((choice) => choice.recipeId).sort()).toEqual([a.id, b.id, c.id].sort());
  expect(choices.find((choice) => choice.current)?.recipeId).toBe(a.id);
  expect(choices.find((choice) => choice.recipeId === b.id)?.elsewhere).toBe("2026-12-15");
});

test("a planned week is written whole: the dinners at the head count, the nights off as lines", async () => {
  const ragu = await dinner("Ragu", ["weeknight"]);
  await callServerFn(updatePlanRule, {
    type: "template",
    params: { ...DEFAULT_TEMPLATE, days: DEFAULT_TEMPLATE.days.map((d, i) => (i === 3 ? { ...d, plan: false, text: "Leftovers" } : d)) },
  });
  await callServerFn(applyPlanProposal, {
    entries: [{ date: MONDAY, meal: "dinner", recipeId: ragu.id }],
    lines: [{ date: "2026-12-17", text: "Leftovers" }],
    servings: 3,
  });
  const week = await callServerFn(listPlanWeek, { monday: MONDAY });
  expect(week[0]!.entries[0]).toMatchObject({ recipe: { name: "Ragu" }, servings: 3, meal: "dinner" });
  expect(week[3]!.entries[0]).toMatchObject({ text: "Leftovers", recipe: null, meal: "dinner" });
  // The night off is the template's: planning the week again does not ask for it.
  const planned = await callServerFn(planTheWeek, { monday: MONDAY, today: TODAY });
  expect(planned.dates).not.toContain("2026-12-17");
  expect(planned.dates).not.toContain(MONDAY);
});

test("an update is refused when its settings are partial, a type is named twice in an order, or a week is not a Monday", async () => {
  await callServerFn(updatePlanRule, {
    type: "overdue",
    params: { weeks: null, favouritesTwice: true, rhythms: [{ layer: "mainIngredient", value: "fish", weeks: 1 }], newWeeks: 2 },
  });
  await expect(callServerFn(updatePlanRule, { type: "overdue", params: { weeks: 3 } } as never)).rejects.toThrow(/missing/);
  expect((await callServerFn(listPlanRules)).find((r) => r.type === "overdue")?.params).toMatchObject({ rhythms: [{ value: "fish" }] });
  await expect(callServerFn(reorderPlanRules, { types: ["cap", "cap"] })).rejects.toThrow();
  await expect(callServerFn(planTheWeek, { monday: "2026-12-15", today: TODAY })).rejects.toThrow();
});

// --- Planning on its own (decisions.md row 272) -----------------------------

test("a week planned on its own is a suggestion: never on the plan, shown on its open nights, opened in Plan the week, gone once added", async () => {
  for (const name of ["Ragu", "Dal", "Tacos", "Soup", "Stir fry", "Pie", "Lamb"]) await dinner(name, []);
  const run = await callServerFn(planNextWeekNow, { today: TODAY });
  expect(run).toEqual({ monday: MONDAY, dinners: 7 });
  // Nothing is written to the plan.
  expect((await callServerFn(listPlanWeek, { monday: MONDAY })).flatMap((d) => d.entries)).toEqual([]);
  const suggestion = await callServerFn(getPlanSuggestion, { monday: MONDAY, today: TODAY });
  expect(suggestion?.nights).toHaveLength(7);
  expect(suggestion?.nights[0]).toMatchObject({ date: MONDAY, name: expect.any(String) });

  // A night planned by hand since drops out of it.
  await callServerFn(addPlanEntry, { date: MONDAY, text: "Dinner at Mum's" });
  const left = await callServerFn(getPlanSuggestion, { monday: MONDAY, today: TODAY });
  expect(left?.nights.map((n) => n.date)).not.toContain(MONDAY);

  // Plan the week opens on it, as it was suggested.
  const planned = await callServerFn(planTheWeek, { monday: MONDAY, today: TODAY });
  expect(planned.suggested).toBe(true);
  expect(planned.weeks[0]!.nights.map((n) => [n.date, n.recipeId])).toEqual(left!.nights.map((n) => [n.date, n.recipeId]));

  // Added, it is no longer a suggestion.
  await callServerFn(applyPlanProposal, { entries: left!.nights.map((n) => ({ date: n.date, meal: "dinner" as const, recipeId: n.recipeId })), lines: [] });
  expect(await callServerFn(getPlanSuggestion, { monday: MONDAY, today: TODAY })).toBeNull();
  expect((await callServerFn(planTheWeek, { monday: MONDAY, today: TODAY })).suggested).toBe(false);
});

test("a suggestion put aside is gone; the setting reads its default, takes a known zone only, and saves", async () => {
  await dinner("Ragu", []);
  await callServerFn(planNextWeekNow, { today: TODAY });
  await callServerFn(dismissPlanSuggestion, { monday: MONDAY });
  expect(await callServerFn(getPlanSuggestion, { monday: MONDAY, today: TODAY })).toBeNull();

  expect(await callServerFn(getAutoPlan)).toEqual({ ...DEFAULT_AUTO_PLAN, lastMonday: MONDAY });
  await expect(callServerFn(updateAutoPlan, { enabled: false, weekday: 5, hour: 18, minute: 0, timeZone: "Middle/Earth" })).rejects.toThrow();
  await expect(callServerFn(updateAutoPlan, { enabled: false, weekday: 8, hour: 18, minute: 0, timeZone: "Australia/Sydney" })).rejects.toThrow();
  expect(await callServerFn(updateAutoPlan, { enabled: false, weekday: 5, hour: 18, minute: 0, timeZone: "Australia/Sydney" })).toEqual({
    enabled: false,
    weekday: 5,
    hour: 18,
    minute: 0,
    timeZone: "Australia/Sydney",
    lastMonday: MONDAY,
  });
});
