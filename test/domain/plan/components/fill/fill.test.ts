import { expect, test } from "vitest";
import {
  fillNights,
  fromProposal,
  missedRecipes,
  nightReason,
  openDays,
  reasonKey,
  reasonLabel,
  sessionEntries,
  swapNight,
  swapPool,
  weekendShelf,
  weeknightPool,
} from "../../../../../src/domain/plan/components/fill/fill";
import { type PlanDay, planEntrySchema } from "../../../../../src/domain/plan/plan";
import type { Facets, RecipeSummary } from "../../../../../src/domain/recipes/recipe";
import { noFacets } from "../../../../../src/domain/recipes/recipe";

const MONDAY = "2026-09-14";

let n = 0;
function recipe(name: string, over: Partial<RecipeSummary> = {}): RecipeSummary {
  n += 1;
  return {
    id: `11111111-1111-4111-8111-${String(n).padStart(12, "0")}`,
    slug: name.toLowerCase().replaceAll(" ", "-"),
    name,
    image: null,
    rating: null,
    prepTime: null,
    performTime: null,
    totalTime: null,
    lastMade: null,
    favourite: false,
    facets: noFacets(),
    tags: [],
    ingredientPreview: [],
    ...over,
  };
}

function day(date: string, recipes: RecipeSummary[] = [], text: string[] = []): PlanDay {
  const entries = [
    ...recipes.map((r) => ({ recipe: { id: r.id, slug: r.slug, name: r.name, image: null }, text: r.name })),
    ...text.map((t) => ({ text: t })),
  ].map((over, i) => {
    n += 1;
    return planEntrySchema.parse({ id: `99999999-9999-4999-8999-${String(n).padStart(12, "0")}`, date, position: i, ...over });
  });
  return { date, entries };
}

test("open days are the empty ones from today on, split into weeknights and the weekend", () => {
  const days = [
    day("2026-09-14"),
    day("2026-09-15", [], ["Out"]),
    day("2026-09-16"),
    day("2026-09-17"),
    day("2026-09-18"),
    day("2026-09-19"),
    day("2026-09-20", [], ["Mum's"]),
  ];
  expect(openDays(MONDAY, days, "2026-09-10")).toEqual({ weeknights: ["2026-09-14", "2026-09-16", "2026-09-17", "2026-09-18"], weekend: ["2026-09-19"] });
  expect(openDays(MONDAY, days, "2026-09-17")).toEqual({ weeknights: ["2026-09-17", "2026-09-18"], weekend: ["2026-09-19"] });
});

test("a day with only a breakfast or a lunch on it still has its dinner open", () => {
  const lunch = planEntrySchema.parse({ id: "99999999-9999-4999-8999-aaaaaaaaaaa1", date: "2026-09-15", position: 0, text: "Soup", meal: "lunch" });
  const dinner = planEntrySchema.parse({ id: "99999999-9999-4999-8999-aaaaaaaaaaa2", date: "2026-09-16", position: 0, text: "Tacos", meal: "dinner" });
  const days = [day("2026-09-14", [], ["Out"]), { date: "2026-09-15", entries: [lunch] }, { date: "2026-09-16", entries: [dinner] }];
  expect(openDays(MONDAY, days, "2026-09-10").weeknights).toEqual(["2026-09-15", "2026-09-17", "2026-09-18"]);
});

test("a recipe planned on a day gone by and not made since is missed; one made that day or after is not", () => {
  const made = recipe("Tacos", { lastMade: "2026-09-08T19:00:00.000Z" });
  const notMade = recipe("Fried rice", { lastMade: "2026-08-01T19:00:00.000Z" });
  const never = recipe("Dal");
  const later = recipe("Risotto");
  const map = new Map([made, notMade, never, later].map((r) => [r.id, r]));
  const days = [day("2026-09-07", [made]), day("2026-09-08", [notMade, never]), day("2026-09-12", [later])];
  expect(missedRecipes(days, map, "2026-09-10").map((r) => r.name)).toEqual(["Fried rice", "Dal"]);
});

test("the weeknight pool is the weeknight recipes alone, never made first then the longest since made, less the excluded", () => {
  const a = recipe("Laksa", { facets: { ...noFacets(), week: ["weeknight"] }, lastMade: "2026-09-01T00:00:00.000Z" });
  const b = recipe("Dal", { facets: { ...noFacets(), week: ["weeknight"] }, lastMade: "2026-07-01T00:00:00.000Z" });
  const c = recipe("Kofta", { facets: { ...noFacets(), week: ["weeknight"] } });
  const d = recipe("Lamb", { facets: { ...noFacets(), week: ["weekend"] } });
  const e = recipe("Tacos", { facets: { ...noFacets(), week: ["weeknight"] }, lastMade: "2026-06-01T00:00:00.000Z" });
  expect(weeknightPool([a, b, c, d, e], new Set([e.id])).map((r) => r.name)).toEqual(["Kofta", "Dal", "Laksa"]);
});

test("the nights take what was missed first, then the pool, and run out into nights off", () => {
  const missed = recipe("Fried rice");
  const pool = [recipe("Dal"), recipe("Kofta")];
  expect(fillNights(4, [missed], [pool[0]!, missed, pool[1]!])).toEqual([missed.id, pool[0]!.id, pool[1]!.id, null]);
});

test("a swap takes the next recipe no other night holds, wrapping round, and stays put when there is none", () => {
  const pool = ["A", "B", "C", "D"].map((name) => recipe(name));
  const ids = pool.map((r) => r.id);
  expect(swapNight([ids[0]!, ids[1]!], 0, pool)).toEqual([ids[2], ids[1]]);
  expect(swapNight([ids[3]!, ids[0]!], 0, pool)).toEqual([ids[1], ids[0]]);
  expect(swapNight([ids[0]!, ids[1]!, ids[2]!, ids[3]!], 1, pool)).toEqual(ids);
  // A carried recipe is not in the pool: the swap starts from the top.
  expect(swapNight([recipe("Carried").id], 0, pool)).toEqual([ids[0]]);
});

test("the weekend shelf is the weekend recipes, longest since made first, then the never-made ones with no week said", () => {
  const lamb = recipe("Lamb", { facets: { ...noFacets(), week: ["weekend"] }, lastMade: "2026-09-01T00:00:00.000Z" });
  const ragu = recipe("Ragù", { facets: { ...noFacets(), week: ["weekend"] }, lastMade: "2026-05-01T00:00:00.000Z" });
  const eggplant = recipe("Eggplant");
  const dal = recipe("Dal", { facets: { ...noFacets(), week: ["weeknight"] } });
  expect(weekendShelf([eggplant, lamb, dal, ragu]).map((r) => r.name)).toEqual(["Ragù", "Lamb", "Eggplant"]);
});

test("a night's reason reads as carried, never made, or whole weeks since", () => {
  const r = recipe("Dal", { lastMade: "2026-08-20T19:00:00.000Z" });
  expect(reasonLabel(nightReason(r, new Set([r.id]), "2026-09-14"))).toBe("Didn't happen last week");
  expect(reasonLabel(nightReason(recipe("New"), new Set(), "2026-09-14"))).toBe("Not made yet");
  expect(reasonLabel(nightReason(r, new Set(), "2026-09-14"))).toBe("Last made 3 weeks ago");
  expect(reasonLabel(nightReason(r, new Set(), "2026-08-29"))).toBe("Last made a week ago");
  expect(reasonLabel(nightReason(r, new Set(), "2026-08-22"))).toBe("Made this week");
});

test("a proposal sets the dinners, the other meals and the reasons; a weeknight it left empty or doubled is filled from the fallback", () => {
  const [a, b, c, d] = ["Dal", "Kofta", "Lamb", "Fallback"].map((name) => recipe(name));
  const open = { weeknights: ["2026-09-14", "2026-09-15", "2026-09-16"], weekend: ["2026-09-19"] };
  const week = {
    entries: [
      {
        date: "2026-09-14",
        meal: "dinner" as const,
        recipeId: a!.id,
        reason: "not made since June",
        recipe: { id: a!.id, slug: "dal", name: "Dal", image: null },
      },
      { date: "2026-09-15", meal: "dinner" as const, recipeId: a!.id, reason: "", recipe: { id: a!.id, slug: "dal", name: "Dal", image: null } },
      {
        date: "2026-09-19",
        meal: "dinner" as const,
        recipeId: c!.id,
        reason: "a weekend cook",
        recipe: { id: c!.id, slug: "lamb", name: "Lamb", image: null },
      },
      { date: "2026-09-14", meal: "lunch" as const, recipeId: b!.id, reason: "", recipe: { id: b!.id, slug: "kofta", name: "Kofta", image: null } },
    ],
    dropped: [],
    unfilled: [],
    taken: [],
  };
  const first = fromProposal(week, open, [a!, d!]);
  expect(first.nights).toEqual([a!.id, d!.id, null]);
  expect(first.weekend).toEqual([c!.id]);
  expect(first.others).toEqual([{ date: "2026-09-14", meal: "lunch", recipeId: b!.id, skip: false }]);
  expect(first.reasons).toEqual({ [reasonKey("2026-09-14", a!.id)]: "not made since June", [reasonKey("2026-09-19", c!.id)]: "a weekend cook" });
});

test("the session writes its dinners in day order, then the other meals not skipped", () => {
  const open = { weeknights: ["2026-09-14", "2026-09-15"], weekend: ["2026-09-19"] };
  const others = [
    { date: "2026-09-14", meal: "lunch" as const, recipeId: "l1", skip: false },
    { date: "2026-09-15", meal: "breakfast" as const, recipeId: "b1", skip: true },
  ];
  expect(sessionEntries(open, ["n1", null], ["w1"], others)).toEqual([
    { date: "2026-09-14", meal: "dinner", recipeId: "n1" },
    { date: "2026-09-19", meal: "dinner", recipeId: "w1" },
    { date: "2026-09-14", meal: "lunch", recipeId: "l1" },
  ]);
});

test("Swap draws from the weeknight recipes, or from every recipe not marked Weekend while nothing is marked Weeknight", () => {
  const soup = recipe("Soup");
  const lamb = recipe("Lamb", { facets: { ...noFacets(), week: ["weekend"] } });
  const dal = recipe("Dal", { facets: { ...noFacets(), week: ["weeknight"] } });
  expect(swapPool([soup, lamb, dal], new Set()).map((r) => r.name)).toEqual(["Dal"]);
  expect(swapPool([soup, lamb], new Set()).map((r) => r.name)).toEqual(["Soup"]);
  expect(swapPool([soup, lamb], new Set([soup.id]))).toEqual([]);
});

const course = (...values: Facets["course"]): Facets => ({ ...noFacets(), course: values });

test("a sauce marked Weeknight is never planned for a dinner: not by the fill, not by Swap, not on the weekend shelf", () => {
  const salsa = recipe("Salsa verde", { facets: { ...course("sauce"), week: ["weeknight"] } });
  const stock = recipe("Chicken stock", { facets: { ...course("stock"), week: ["weekend"] } });
  const side = recipe("Greens", { facets: course("side") });
  const dal = recipe("Dal", { lastMade: "2026-08-01T00:00:00.000Z", facets: { ...course("main"), week: ["weeknight"] } });
  const laksa = recipe("Laksa", { lastMade: "2026-09-01T00:00:00.000Z", facets: { ...course("soup"), week: ["weeknight"] } });
  const lamb = recipe("Lamb", { facets: { ...course("main"), week: ["weekend"] } });
  const all = [salsa, stock, side, dal, laksa, lamb];

  const pool = weeknightPool(all, new Set());
  expect(pool.map((r) => r.name)).toEqual(["Dal", "Laksa"]);
  expect(fillNights(5, [], pool)).toEqual([dal.id, laksa.id, null, null, null]);
  expect(swapNight([dal.id, laksa.id], 0, swapPool(all, new Set()))).toEqual([dal.id, laksa.id]);
  expect(weekendShelf(all).map((r) => r.name)).toEqual(["Lamb"]);
  // With the weeknight mains excluded, Swap's fallback still leaves the sauce and the side out.
  expect(swapPool(all, new Set([dal.id, laksa.id])).map((r) => r.name)).toEqual([]);
});

test("a library with no course said plans exactly as it did before facets", () => {
  const recipes = [
    recipe("Laksa", { facets: { ...noFacets(), week: ["weeknight"] }, lastMade: "2026-09-01T00:00:00.000Z" }),
    recipe("Dal", { facets: { ...noFacets(), week: ["weeknight"] }, lastMade: "2026-07-01T00:00:00.000Z" }),
    recipe("Kofta", { facets: { ...noFacets(), week: ["weeknight"] } }),
    recipe("Lamb", { facets: { ...noFacets(), week: ["weekend"] }, lastMade: "2026-05-01T00:00:00.000Z" }),
    recipe("Eggplant"),
    recipe("Porridge", { facets: { ...noFacets(), meal: ["breakfast"] } }),
  ];
  const byMade = (a: RecipeSummary, b: RecipeSummary) => (a.lastMade ?? "").localeCompare(b.lastMade ?? "") || a.name.localeCompare(b.name);
  expect(weeknightPool(recipes, new Set())).toEqual(recipes.filter((r) => r.facets.week.includes("weeknight")).sort(byMade));
  expect(swapPool(recipes.slice(3), new Set()).map((r) => r.name)).toEqual(["Eggplant", "Porridge"]);
  expect(weekendShelf(recipes).map((r) => r.name)).toEqual(["Lamb", "Eggplant", "Porridge"]);
});

test("a recipe marked both Weeknight and Weekend is offered on both (row 219)", () => {
  const both = recipe("Roast chicken", { facets: { ...noFacets(), week: ["weeknight", "weekend"] } });
  const dal = recipe("Dal", { facets: { ...noFacets(), week: ["weeknight"] } });
  const lamb = recipe("Lamb", { facets: { ...noFacets(), week: ["weekend"] } });
  expect(weeknightPool([both, dal, lamb], new Set()).map((r) => r.name)).toEqual(["Dal", "Roast chicken"]);
  expect(weekendShelf([both, dal, lamb]).map((r) => r.name)).toEqual(["Roast chicken", "Lamb"]);
});
