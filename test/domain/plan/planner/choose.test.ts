// The chooser (M54.1, decisions.md row 264), judged with stand-in rules: the
// real rules come later, and the core must be right without knowing them.
import { expect, test } from "vitest";
import {
  type ChosenWeek,
  chooseWeek,
  type MustRule,
  type Rule,
  type ScoreRule,
  type Slot,
  type Snapshot,
  swapChoices,
} from "../../../../src/domain/plan/planner";

type Dish = { id: string; due: number; main?: string; fish?: boolean; veg?: boolean; coriander?: boolean };

const MON = "2026-12-14";
const night = (date: string): Slot => ({ date, meal: "dinner" });
const mon = night("2026-12-14");
const tue = night("2026-12-15");
const wed = night("2026-12-16");
const fri = night("2026-12-18");

function snapshot(slots: Slot[], recipes: Dish[], monday = MON): Snapshot<Dish> {
  return { monday, today: "2026-12-13", slots, recipes, history: [], standing: [] };
}

const overdue: ScoreRule<Dish> = { id: "overdue", tier: "score", judge: (r) => ({ points: r.due * 10, reason: `due ${r.due}` }) };

const fishFriday: MustRule<Dish> = {
  id: "fish-friday",
  tier: "must",
  judge: (r, slot) => (slot.date !== "2026-12-18" ? null : r.fish ? { allowed: true, reason: "Friday is fish" } : { allowed: false, reason: "Friday is fish" }),
};

const noRepeat: MustRule<Dish> = {
  id: "no-repeat",
  tier: "must",
  judge: (r, _slot, week) => (week.others.some((o) => o.recipe.id === r.id) ? { allowed: false, reason: "already this week" } : null),
};

function dayIndex(date: string): number {
  return Date.parse(`${date}T00:00:00Z`) / 86_400_000;
}

const notTwiceRunning: MustRule<Dish> = {
  id: "not-twice-running",
  tier: "must",
  judge: (r, slot, week) =>
    r.main && week.others.some((o) => o.recipe.main === r.main && Math.abs(dayIndex(o.slot.date) - dayIndex(slot.date)) === 1)
      ? { allowed: false, reason: `${r.main} two nights running` }
      : null,
};

const oneVegetarian: MustRule<Dish> = {
  id: "one-vegetarian",
  tier: "must",
  early: false,
  judge: (r, _slot, week) => (r.veg || week.others.some((o) => o.recipe.veg) ? null : { allowed: false, reason: "no vegetarian night" }),
};

const ragu: Dish = { id: "ragu", due: 1.5, main: "beef" };
const tacos: Dish = { id: "tacos", due: 1.2, fish: true, main: "fish" };
const dal: Dish = { id: "dal", due: 1.0, veg: true, main: "lentils" };
const lemonFish: Dish = { id: "lemon-fish", due: 0.4, fish: true, main: "fish" };

function ids(week: ChosenWeek<Dish>): string[] {
  return week.nights.map((n) => n.recipe.id);
}

test("the same snapshot gives the same week, whatever order the library came in", () => {
  const rules: Rule<Dish>[] = [fishFriday, noRepeat, overdue];
  const a = chooseWeek(snapshot([mon, wed, fri], [ragu, tacos, dal, lemonFish]), rules);
  const b = chooseWeek(snapshot([mon, wed, fri], [lemonFish, dal, tacos, ragu]), rules);
  expect(a.complete).toBe(true);
  expect(ids(a.weeks[0]!)).toEqual(ids(b.weeks[0]!));
  expect(chooseWeek(snapshot([mon, wed, fri], [ragu, tacos, dal, lemonFish]), rules)).toEqual(a);
});

test("the fussy night is not starved: Friday keeps the tacos, and the week is the best whole week", () => {
  const { weeks } = chooseWeek(snapshot([mon, wed, fri], [ragu, tacos, dal, lemonFish]), [fishFriday, noRepeat, overdue]);
  const week = weeks[0]!;
  expect(week.nights[2]!.recipe.id).toBe("tacos");
  // Monday and Wednesday score the same either way round: with no rule caring which night, the seal decides.
  expect(ids(week).slice(0, 2).sort()).toEqual(["dal", "ragu"]);
  expect(week.score).toBeCloseTo(37);
  expect(week.broken).toEqual([]);
  expect(week.nights[2]!.reasons.map((r) => r.text)).toEqual(["Friday is fish", "due 1.2"]);
});

test("points never outweigh a must rule; points of every score rule add up in one total", () => {
  const a: Dish = { id: "a", due: 2 };
  const b: Dish = { id: "b", due: 1 };
  const notA: MustRule<Dish> = { id: "not-a", tier: "must", judge: (r) => (r.id === "a" ? { allowed: false, reason: "no a" } : null) };
  const huge: ScoreRule<Dish> = { id: "huge", tier: "score", judge: (r) => ({ points: r.id === "a" ? 1e6 : 0 }) };
  expect(ids(chooseWeek(snapshot([mon], [a, b]), [notA, huge]).weeks[0]!)).toEqual(["b"]);
  // b is less due (10 against 20) but favoured by 15: 25 beats 20.
  const favourB: ScoreRule<Dish> = { id: "favour-b", tier: "score", judge: (r) => (r.id === "b" ? { points: 15 } : null) };
  const week = chooseWeek(snapshot([mon], [a, b]), [overdue, favourB]).weeks[0]!;
  expect(ids(week)).toEqual(["b"]);
  expect(week.score).toBe(25);
});

test("a score rule that reads the other nights is bounded by its most, and the search still finds the best week", () => {
  const coriander: ScoreRule<Dish> = {
    id: "shares",
    tier: "score",
    judge: (r, _slot, week) => (r.coriander && week.others.some((o) => o.recipe.coriander) ? { points: 5, reason: "shares the coriander" } : null),
    most: (r) => (r.coriander ? 5 : 0),
  };
  // Pie is the most due alone (12 against 10 each), but two that share the coriander make 10 + 5 each: 30 against 22.
  const larb: Dish = { id: "larb", due: 1, coriander: true };
  const pho: Dish = { id: "pho", due: 1, coriander: true };
  const pie: Dish = { id: "pie", due: 1.2 };
  const { weeks, complete } = chooseWeek(snapshot([mon, tue], [pie, larb, pho]), [noRepeat, overdue, coriander]);
  expect(complete).toBe(true);
  expect(ids(weeks[0]!).sort()).toEqual(["larb", "pho"]);
  expect(weeks[0]!.score).toBe(30);
  expect(weeks[0]!.nights[0]!.reasons.map((r) => r.text)).toContain("shares the coriander");
});

test("when the must rules cannot all be kept, the lowest placed breaks, and the week names it", () => {
  const noFish: MustRule<Dish> = { id: "no-fish", tier: "must", judge: (r) => (r.fish ? { allowed: false, reason: "no fish this week" } : null) };
  const first = chooseWeek(snapshot([fri], [ragu, tacos]), [fishFriday, noFish, overdue]).weeks[0]!;
  expect(ids(first)).toEqual(["tacos"]);
  expect(first.broken).toEqual([{ rule: "no-fish", slot: fri, reason: "no fish this week" }]);
  expect(first.nights[0]!.reasons).toContainEqual({ rule: "no-fish", tier: "must", text: "no fish this week", broken: true });

  const second = chooseWeek(snapshot([fri], [ragu, tacos]), [noFish, fishFriday, overdue]).weeks[0]!;
  expect(ids(second)).toEqual(["ragu"]);
  expect(second.broken.map((b) => b.rule)).toEqual(["fish-friday"]);
});

test("a rule about the nights around it is judged across them", () => {
  const stew: Dish = { id: "stew", due: 1.4, main: "beef" };
  const { weeks } = chooseWeek(snapshot([mon, tue], [ragu, stew, dal]), [noRepeat, notTwiceRunning, overdue]);
  expect(ids(weeks[0]!)).toEqual(["ragu", "dal"]);
  expect(weeks[0]!.broken).toEqual([]);
});

test("a rule about the whole week is judged on complete weeks", () => {
  const pale: Dish = { id: "pale-dal", due: 0.1, veg: true };
  const { weeks } = chooseWeek(snapshot([mon, wed], [ragu, tacos, pale]), [noRepeat, oneVegetarian, overdue]);
  expect(ids(weeks[0]!).sort()).toEqual(["pale-dal", "ragu"]);
  expect(weeks[0]!.broken).toEqual([]);
});

test("next best weeks are each a different set of recipes, worse in order", () => {
  const { weeks } = chooseWeek(snapshot([mon, wed, fri], [ragu, tacos, dal, lemonFish]), [fishFriday, noRepeat, overdue], { weeks: 3 });
  expect(weeks).toHaveLength(3);
  const sets = weeks.map((w) => ids(w).sort().join(","));
  expect(new Set(sets).size).toBe(3);
  expect(weeks[0]!.score).toBeGreaterThanOrEqual(weeks[1]!.score);
  expect(weeks[1]!.score).toBeGreaterThanOrEqual(weeks[2]!.score);
});

test("Swap changes only its night and offers the best alternative first", () => {
  const rules: Rule<Dish>[] = [fishFriday, noRepeat, overdue];
  const snap = snapshot([mon, wed, fri], [ragu, tacos, dal, lemonFish]);
  const week = chooseWeek(snap, rules).weeks[0]!;
  const options = swapChoices(snap, rules, week, wed);
  expect(options).toHaveLength(3);
  for (const option of options) {
    expect(option.nights[0]!.recipe.id).toBe(week.nights[0]!.recipe.id);
    expect(option.nights[2]!.recipe.id).toBe(week.nights[2]!.recipe.id);
  }
  expect(options[0]!.nights[1]!.recipe.id).toBe("lemon-fish");
  expect(options.at(-1)?.broken.length).toBeGreaterThan(0);
});

test("the search is bounded: out of steps, it says so", () => {
  const many = Array.from({ length: 40 }, (_, i): Dish => ({ id: `r${i}`, due: 1 }));
  const slots = [mon, tue, wed, night("2026-12-17"), fri];
  expect(chooseWeek(snapshot(slots, many), [noRepeat, overdue], { budget: 10 }).complete).toBe(false);
  expect(chooseWeek(snapshot(slots, [ragu, tacos, dal, lemonFish]), [noRepeat, overdue]).complete).toBe(true);
});

test("no recipes, no weeks; no slots, one empty week", () => {
  expect(chooseWeek(snapshot([mon], []), [overdue]).weeks).toEqual([]);
  expect(chooseWeek(snapshot([], [ragu]), [overdue]).weeks[0]!.nights).toEqual([]);
});

test("a rule about the whole week is counted a night at a time but said once, for the week", () => {
  const fewNew: MustRule<Dish> = { id: "few", tier: "must", scope: "week", judge: () => ({ allowed: false, reason: "too many new" }) };
  const week = chooseWeek(snapshot([mon, tue, wed], [ragu, tacos, dal]), [noRepeat, fewNew, overdue]).weeks[0]!;
  expect(week.must).toEqual([0, 3]);
  expect(week.broken).toEqual([{ rule: "few", slot: null, reason: "too many new" }]);
  expect(week.nights.every((n) => n.reasons.every((r) => !r.broken))).toBe(true);
});
