// The chooser against brute force (decisions.md rows 264 and 267): on small random weeks
// over the real rules, in random orders and with random penalties, with and without the vegetarian count
// and a standing dinner beside the week, the search finds exactly the weeks an
// exhaustive look finds, best first, each a different set of recipes. And at a
// household's size, under the default budget, a count rule the library can
// keep is kept.
import { expect, test } from "vitest";
import {
  type ChosenWeek,
  chooseWeek,
  compareWeeks,
  DEFAULT_PLAN_RULES,
  judgeWeek,
  type PlanRecipe,
  rulesFrom,
  type Snapshot,
  type StoredPlanRule,
  shiftDate,
} from "../../../../src/domain/plan/planner";
import { planRecipe } from "../../../helpers/planRecipe";

const MON = "2026-12-14";

function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

const ids = (week: ChosenWeek<PlanRecipe>) => week.nights.map((n) => n.recipe.id).join(",");

test("on 200 small random weeks the search finds exactly what brute force finds", () => {
  const rnd = random(12345);
  const pick = <T>(values: readonly T[]) => values[Math.floor(rnd() * values.length)]!;
  for (let t = 0; t < 200; t++) {
    const n = 5 + Math.floor(rnd() * 3);
    const s = 2 + Math.floor(rnd() * 2);
    const recipes = Array.from({ length: n }, (_, i) =>
      planRecipe(`R${i}`, {
        id: `r${i}`,
        facets: {
          mainIngredient: rnd() < 0.7 ? [pick(["beef", "chicken", "fish"] as const)] : [],
          cuisine: rnd() < 0.7 ? [pick(["italian", "thai"] as const)] : [],
          diet: rnd() < 0.4 ? ["vegetarian"] : [],
          week: rnd() < 0.5 ? [pick(["weeknight", "weekend"] as const)] : [],
          season: rnd() < 0.3 ? ["summer"] : [],
        },
        totalTime: rnd() < 0.5 ? pick([20, 60]) : null,
        favourite: rnd() < 0.2,
        lastMade: rnd() < 0.6 ? shiftDate(MON, -Math.floor(rnd() * 40) - 1) : null,
        foods: rnd() < 0.5 ? [pick(["a", "b", "c"])] : [],
        added: shiftDate(MON, -Math.floor(rnd() * 60)),
      })
    );
    const days = [0, 1, 2, 3, 4, 5, 6]
      .sort(() => rnd() - 0.5)
      .slice(0, s)
      .sort();
    const slots = days.map((d) => ({ date: shiftDate(MON, d), meal: "dinner" as const }));
    const standing = rnd() < 0.5 ? [{ date: shiftDate(MON, -1), meal: "dinner" as const, recipeId: pick(recipes).id, text: "" }] : [];
    const order = [0, 1, 2, 3, 4, 5].sort(() => rnd() - 0.5);
    // Penalties from a wall down to a nudge, so a week can trade a broken rule for points (row 267).
    const stored = DEFAULT_PLAN_RULES.map((r, i) => ({
      ...r,
      params: "points" in r.params && r.params.points < 0 ? { ...r.params, points: -pick([25, 100, 200, 1000]) } : r.params,
      enabled: r.type === "vegetarian" ? rnd() < 0.7 : true,
      position: i < 6 ? order[i]! : r.position,
    })) as StoredPlanRule[];
    const rules = rulesFrom(stored);
    const snapshot: Snapshot<PlanRecipe> = { monday: MON, today: shiftDate(MON, -1), slots, recipes, history: [], standing };

    const every: ChosenWeek<PlanRecipe>[] = [];
    const at = slots.map(() => 0);
    for (;;) {
      every.push(
        judgeWeek(
          snapshot,
          rules,
          slots.map((slot, i) => ({ slot, recipe: recipes[at[i]!]! }))
        )
      );
      let k = 0;
      while (k < s && ++at[k]! === n) at[k++] = 0;
      if (k === s) break;
    }
    every.sort(compareWeeks);
    const seen = new Set<string>();
    const best: string[] = [];
    for (const week of every) {
      const key = week.nights
        .map((x) => x.recipe.id)
        .sort()
        .join(",");
      if (seen.has(key)) continue;
      seen.add(key);
      best.push(ids(week));
      if (best.length === 3) break;
    }
    const found = chooseWeek(snapshot, rules, { weeks: 3, budget: Number.POSITIVE_INFINITY });
    expect(found.complete).toBe(true);
    expect(found.weeks.map(ids), `case ${t}`).toEqual(best);
  }
});

test("a household's library, vegetarian nights on, the default budget: the count is kept when the library can keep it", () => {
  const rnd = random(7);
  // A hundred and fifty dinners, the vegetarian ones eaten more lately than the rest, so the most overdue are all meat.
  const recipes = Array.from({ length: 150 }, (_, i) => {
    const veg = i % 7 === 0;
    return planRecipe(`R${i}`, {
      id: `r${i}`,
      facets: {
        diet: veg ? ["vegetarian"] : [],
        mainIngredient: [veg ? (["legumes", "tofu", "eggs", "vegetables"] as const)[i % 4]! : rnd() < 0.5 ? "beef" : "chicken"],
      },
      lastMade: shiftDate(MON, veg ? -10 - Math.floor(rnd() * 10) : -60 - Math.floor(rnd() * 200)),
    });
  });
  const rules = rulesFrom(DEFAULT_PLAN_RULES.map((r) => (r.type === "vegetarian" ? { ...r, enabled: true } : r)));
  const slots = [0, 1, 2, 3, 4, 5, 6].map((d) => ({ date: shiftDate(MON, d), meal: "dinner" as const }));
  const week = chooseWeek({ monday: MON, today: shiftDate(MON, -1), slots, recipes, history: [], standing: [] }, rules).weeks[0]!;
  expect(week.broken).toEqual([]);
  expect(week.nights.filter((n) => n.recipe.facets.diet.includes("vegetarian"))).toHaveLength(2);
});
