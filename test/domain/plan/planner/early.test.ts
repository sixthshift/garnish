// The `early` promise (rule.ts): a must rule judged on a half-planned week
// may break a night only if placing the rest never lifts it, because the search
// drops what breaks early and never looks at it again. Checked here for every
// must rule the planner builds, over random complete weeks of recipes that vary
// every input some rule reads (every facet layer, time, favourite, rating,
// servings, last made, definitions, when added), with history and standing dinners
// beside them, and with every household rule switched on and limits of each
// shape. Each night is judged with the nights placed before it in a random
// order, then on the complete week: a break said part-way must still be there,
// and never fewer times.
import { expect, test } from "vitest";
import {
  DEFAULT_PLAN_RULES,
  type MustRule,
  type Night,
  type PlanRecipe,
  rulesFrom,
  type Snapshot,
  type StoredPlanRule,
  shiftDate,
  type WeekView,
} from "../../../../src/domain/plan/planner";
import { FACET_VALUES, type FacetLayer } from "../../../../src/domain/recipes/recipe";
import { planRecipe } from "../../../helpers/planRecipe";

const MON = "2026-12-14";

function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

/** Every household rule on, vegetarian nights included, with limits of each shape: one value each, values counted together, and "none of these". */
function everyRule(): StoredPlanRule[] {
  return DEFAULT_PLAN_RULES.map((rule) => {
    if (rule.type === "vegetarian") return { ...rule, enabled: true, params: { nights: 3, points: -500 } };
    if (rule.type === "new") return { ...rule, params: { max: 1, points: -500 } };
    if (rule.type === "cap")
      return {
        ...rule,
        params: {
          limits: [
            { layer: "cuisine", values: [], max: 2, points: -500, enabled: true },
            { layer: "mainIngredient", values: ["beef", "lamb"], max: 1, points: -300, enabled: true },
            { layer: "method", values: ["bbq"], max: 0, points: -200, enabled: true },
          ],
        },
      };
    return rule;
  }) as StoredPlanRule[];
}

/** A violation of the promise: the rule, the night, and what it said part-way and on the complete week. */
type Lifted = { rule: string; night: string; partway: string; complete: string };

/**
 * Judge each night of `nights` part-way (the nights before it in `order` placed, the rest open) and on the complete
 * week, and list every break said part-way that the complete week lifts or says fewer times. Pure.
 */
export function liftedBreaks(
  rule: MustRule<PlanRecipe>,
  snapshot: Snapshot<PlanRecipe>,
  nights: readonly Night<PlanRecipe>[],
  order: readonly number[]
): Lifted[] {
  const byId = new Map(snapshot.recipes.map((recipe) => [recipe.id, recipe]));
  const recipe = (id: string) => byId.get(id);
  const lifted: Lifted[] = [];
  order.forEach((index, depth) => {
    const night = nights[index]!;
    const placed = order.slice(0, depth).map((i) => nights[i]!);
    const partway: WeekView<PlanRecipe> = { snapshot, others: placed, recipe, open: nights.length - depth - 1 };
    const complete: WeekView<PlanRecipe> = { snapshot, others: nights.filter((_, i) => i !== index), recipe, open: 0 };
    const early = rule.judge(night.recipe, night.slot, partway);
    if (early === null || early.allowed) return;
    const late = rule.judge(night.recipe, night.slot, complete);
    if (late === null || late.allowed || (late.times ?? 1) < (early.times ?? 1))
      lifted.push({
        rule: rule.id,
        night: night.slot.date,
        partway: `${early.reason} ×${early.times ?? 1}`,
        complete: late === null || late.allowed ? "kept" : `${late.reason} ×${late.times ?? 1}`,
      });
  });
  return lifted;
}

/** A random week: recipes varying every input, a complete week of distinct ones, history, a standing dinner, and a placement order. */
function randomWeek(rnd: () => number) {
  const pick = <T>(values: readonly T[]) => values[Math.floor(rnd() * values.length)]!;
  const some = <T>(values: readonly T[], chance: number): T[] => (rnd() < chance ? [pick(values)] : []);
  const facets = (): Partial<Record<FacetLayer, string[]>> => ({
    course: some(FACET_VALUES.course, 0.6),
    meal: some(FACET_VALUES.meal, 0.5),
    week: some(FACET_VALUES.week, 0.5),
    cuisine: some(FACET_VALUES.cuisine.slice(0, 4), 0.8),
    diet: some(["vegetarian", "vegan"] as const, 0.4),
    mainIngredient: some(["beef", "lamb", "chicken", "fish", "legumes"] as const, 0.8),
    method: some(["bbq", "oven", "stovetop"] as const, 0.6),
    season: some(FACET_VALUES.season, 0.4),
  });
  const recipes: PlanRecipe[] = Array.from({ length: 12 }, (_, i) =>
    planRecipe(`R${i}`, {
      id: `r${i}`,
      facets: facets() as never,
      totalTime: rnd() < 0.6 ? pick([15, 30, 45, 90]) : null,
      favourite: rnd() < 0.2,
      rating: rnd() < 0.6 ? pick([1, 2, 3, 4, 5]) : null,
      servings: rnd() < 0.7 ? pick([2, 4, 6, 8]) : null,
      lastMade: rnd() < 0.5 ? shiftDate(MON, -Math.floor(rnd() * 30) - 1) : null,
      definitions: rnd() < 0.6 ? [pick(["coriander", "cream", "spinach"])] : [],
      added: shiftDate(MON, -Math.floor(rnd() * 60)),
    })
  );
  const count = 3 + Math.floor(rnd() * 5);
  const days = [0, 1, 2, 3, 4, 5, 6]
    .sort(() => rnd() - 0.5)
    .slice(0, count)
    .sort();
  const chosen = [...recipes].sort(() => rnd() - 0.5).slice(0, count);
  const nights = days.map((day, i) => ({ slot: { date: shiftDate(MON, day), meal: "dinner" as const }, recipe: chosen[i]! }));
  const history = recipes
    .filter(() => rnd() < 0.3)
    .map((recipe) => ({ date: shiftDate(MON, -Math.floor(rnd() * 10) - 1), recipeId: recipe.id, source: "planned" as const }));
  // A dinner already on the plan: the Sunday before, or a day of this week left out of the search, sometimes one the week also holds.
  const free = [0, 1, 2, 3, 4, 5, 6].filter((day) => !days.includes(day));
  const standing =
    rnd() < 0.5
      ? [
          {
            date: shiftDate(MON, free.length > 0 && rnd() < 0.6 ? pick(free) : -1),
            meal: "dinner" as const,
            recipeId: pick(rnd() < 0.5 ? chosen : recipes).id,
            text: "",
          },
        ]
      : [];
  const snapshot: Snapshot<PlanRecipe> = { monday: MON, today: shiftDate(MON, -1), slots: nights.map((night) => night.slot), recipes, history, standing };
  const order = nights.map((_, i) => i).sort(() => rnd() - 0.5);
  return { snapshot, nights, order };
}

const mustRules = (stored: StoredPlanRule[]) => rulesFrom(stored).filter((rule): rule is MustRule<PlanRecipe> => rule.tier === "must" && rule.early !== false);

test("every must rule that says it is early keeps every break it said on a half-planned week", () => {
  const rnd = random(20261221);
  const rules = mustRules(everyRule());
  expect(rules.map((rule) => rule.id)).toEqual(
    expect.arrayContaining(["once", "template", "recent", "running", "cap:0", "cap:1", "cap:2", "new", "vegetarian"])
  );
  const lifted: Lifted[] = [];
  const broke = new Set<string>();
  for (let trial = 0; trial < 400; trial++) {
    const { snapshot, nights, order } = randomWeek(rnd);
    for (const rule of rules) {
      lifted.push(...liftedBreaks(rule, snapshot, nights, order));
      if (
        nights.some(
          (night) =>
            rule.judge(night.recipe, night.slot, {
              snapshot,
              others: nights.filter((n) => n !== night),
              recipe: (id) => snapshot.recipes.find((r) => r.id === id),
              open: 0,
            })?.allowed === false
        )
      )
        broke.add(rule.id);
    }
  }
  expect(lifted).toEqual([]);
  // The weeks were varied enough that every rule broke somewhere, so its promise was tried.
  expect([...broke].sort()).toEqual(rules.map((rule) => rule.id).sort());
});

test("a whole-week rule that breaks before the week is done is caught", () => {
  const rnd = random(7);
  const vegetarian = mustRules(everyRule()).find((rule) => rule.id === "vegetarian")!;
  // Says it is early, but counts as if no night were left to place: a week short of vegetarian nights so far is broken at once.
  const hasty: MustRule<PlanRecipe> = { ...vegetarian, judge: (recipe, slot, week) => vegetarian.judge(recipe, slot, { ...week, open: 0 }) };
  const lifted = Array.from({ length: 100 }, () => randomWeek(rnd)).flatMap(({ snapshot, nights, order }) => liftedBreaks(hasty, snapshot, nights, order));
  expect(lifted.length).toBeGreaterThan(0);
});
