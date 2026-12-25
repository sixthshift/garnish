// Meal plan server functions against a temp DATA_DIR: one test per function,
// the validation each rejects, and not-found for the writes that name an entry
// by id.
import { isNotFound } from "@tanstack/react-router";
import { expect, test } from "vitest";
import { addPlanEntry, addPlanWeekToShopping, listPlanWeek, movePlanEntry, removePlanEntry, updatePlanEntry } from "../../../src/api/rpc/plan";
import { createRecipe, deleteRecipe } from "../../../src/api/rpc/recipes";
import { listShoppingItems } from "../../../src/api/rpc/shopping";
import unitRepo from "../../../src/db/models/unit/repo";
import { dayLabel, planDaySchema } from "../../../src/domain/plan/plan";
import type { RecipeInput } from "../../../src/domain/recipes/recipe";
import type { NotFoundData } from "../../../src/server/core/fn";
import { callServerFn, useTempDataDir } from "../../helpers/server";

useTempDataDir();

const MISSING = "00000000-0000-4000-8000-000000000000";
const MONDAY = "2026-09-14";
const TUESDAY = "2026-09-15";

async function notFoundData(promise: Promise<unknown>): Promise<NotFoundData> {
  const caught = await promise.catch((e: unknown) => e);
  expect(isNotFound(caught)).toBe(true);
  return (caught as { data: NotFoundData }).data;
}

const newRecipe = (name = "Lemon tart") => callServerFn(createRecipe, { name, parts: [{ name: "", ingredients: [], steps: [] }] } as RecipeInput);

/** The week's entry labels day by day. */
async function labels(monday = MONDAY): Promise<string[][]> {
  const week = await callServerFn(listPlanWeek, { monday });
  return week.map((day) => day.entries.map((e) => e.recipe?.name ?? e.text));
}

test("the week starts as seven empty days", async () => {
  const week = await callServerFn(listPlanWeek, { monday: MONDAY });
  expect(week).toHaveLength(7);
  expect(week.map((d) => d.date)[0]).toBe(MONDAY);
  expect(week.map((d) => d.date)[6]).toBe("2026-09-20");
  expect(week.every((d) => planDaySchema.safeParse(d).success)).toBe(true);
});

test("listPlanWeek rejects a monday that is not a date", async () => {
  await expect(callServerFn(listPlanWeek, { monday: "next week" } as never)).rejects.toThrow();
  await expect(callServerFn(listPlanWeek, { monday: "2026-02-30" } as never)).rejects.toThrow();
});

test("addPlanEntry plans a recipe with the summary fields the week draws", async () => {
  const recipe = await newRecipe();
  const entry = await callServerFn(addPlanEntry, { date: TUESDAY, recipeId: recipe.id, servings: 6 });

  expect(entry).toMatchObject({
    date: TUESDAY,
    position: 0,
    servings: 6,
    text: "",
    recipe: { id: recipe.id, slug: recipe.slug, name: "Lemon tart", image: null },
  });
  expect(await labels()).toEqual([[], ["Lemon tart"], [], [], [], [], []]);
});

test("addPlanEntry gives a recipe entry added without servings its recipe's own, and leaves one with none unset", async () => {
  const serves6 = await callServerFn(createRecipe, { name: "Curry", recipeServings: 6, parts: [{ name: "", ingredients: [], steps: [] }] } as RecipeInput);
  expect(await callServerFn(addPlanEntry, { date: MONDAY, recipeId: serves6.id, text: serves6.name })).toMatchObject({ servings: 6 });
  expect(await callServerFn(addPlanEntry, { date: MONDAY, recipeId: serves6.id, text: serves6.name, servings: 2 })).toMatchObject({ servings: 2 });
  const unsaid = await newRecipe("Toast");
  expect(await callServerFn(addPlanEntry, { date: MONDAY, recipeId: unsaid.id, text: unsaid.name })).toMatchObject({ servings: null });
});

test("addPlanEntry plans a plain line, and refuses an entry that is neither", async () => {
  const entry = await callServerFn(addPlanEntry, { date: MONDAY, text: "Leftovers" });
  expect(entry).toMatchObject({ date: MONDAY, text: "Leftovers", recipe: null, servings: null });

  await expect(callServerFn(addPlanEntry, { date: MONDAY } as never)).rejects.toThrow();
  await expect(callServerFn(addPlanEntry, { date: MONDAY, text: "  " } as never)).rejects.toThrow();
  await expect(callServerFn(addPlanEntry, { date: MONDAY, text: "x", servings: 0 } as never)).rejects.toThrow();
});

test("updatePlanEntry patches one entry and misses on an unknown id", async () => {
  const recipe = await newRecipe();
  const entry = await callServerFn(addPlanEntry, { date: MONDAY, recipeId: recipe.id });

  expect(await callServerFn(updatePlanEntry, { id: entry.id, servings: 4 })).toMatchObject({ servings: 4 });
  expect(await callServerFn(updatePlanEntry, { id: entry.id, recipeId: null, text: "Out" })).toMatchObject({
    recipe: null,
    text: "Out",
  });

  expect(await notFoundData(callServerFn(updatePlanEntry, { id: MISSING, servings: 2 }))).toMatchObject({
    entity: "plan entry",
    id: MISSING,
  });
});

test("movePlanEntry moves between days and renumbers both, and misses on an unknown id", async () => {
  const one = await callServerFn(addPlanEntry, { date: MONDAY, text: "One" });
  await callServerFn(addPlanEntry, { date: MONDAY, text: "Two" });
  await callServerFn(addPlanEntry, { date: TUESDAY, text: "Three" });

  expect(await callServerFn(movePlanEntry, { id: one.id, date: TUESDAY, position: 0 })).toMatchObject({
    date: TUESDAY,
    position: 0,
  });
  expect(await labels()).toEqual([["Two"], ["One", "Three"], [], [], [], [], []]);

  expect(await notFoundData(callServerFn(movePlanEntry, { id: MISSING, date: MONDAY, position: 0 }))).toMatchObject({
    entity: "plan entry",
  });
  await expect(callServerFn(movePlanEntry, { id: one.id, date: MONDAY, position: -1 } as never)).rejects.toThrow();
});

test("removePlanEntry deletes one entry and misses on an unknown id", async () => {
  const one = await callServerFn(addPlanEntry, { date: MONDAY, text: "One" });
  await callServerFn(addPlanEntry, { date: MONDAY, text: "Two" });

  expect(await callServerFn(removePlanEntry, { id: one.id })).toEqual({ id: one.id });
  expect(await labels()).toEqual([["Two"], [], [], [], [], [], []]);
  await notFoundData(callServerFn(removePlanEntry, { id: one.id }));
});

test("deleting a planned recipe leaves the day's entry behind", async () => {
  const recipe = await newRecipe();
  const entry = await callServerFn(addPlanEntry, { date: MONDAY, recipeId: recipe.id, text: "Lemon tart" });

  await callServerFn(deleteRecipe, { id: recipe.id });

  const week = await callServerFn(listPlanWeek, { monday: MONDAY });
  expect(week[0]!.entries).toHaveLength(1);
  expect(week[0]!.entries[0]).toMatchObject({ id: entry.id, recipe: null, text: "Lemon tart" });
});

// --- addPlanWeekToShopping (M33.3) --------------------------------------------

const definitionRef = (id: string, name: string, over: Record<string, unknown> = {}) => ({
  id,
  name,
  pluralName: null,
  aliases: [],
  aisle: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  ...over,
});

test("addPlanWeekToShopping adds a week's two recipes, each stamped with its day, and not its text line", async () => {
  const tart = await callServerFn(createRecipe, {
    name: "Lemon tart",
    recipeServings: 4,
    parts: [
      {
        name: "",
        ingredients: [
          { quantity: 200, definition: definitionRef("11111111-1111-4111-8111-111111111111", "flour") },
          { quantity: 1, definition: definitionRef("22222222-2222-4222-8222-222222222222", "garlic", { checkIn: "never", lastGotAt: null }) },
        ],
        steps: [],
      },
    ],
  } as RecipeInput);

  const soup = await callServerFn(createRecipe, {
    name: "Soup",
    recipeServings: 4,
    parts: [{ name: "Broth", ingredients: [{ quantity: 500, definition: definitionRef("33333333-3333-4333-8333-333333333333", "butter") }], steps: [] }],
  } as RecipeInput);

  await callServerFn(addPlanEntry, { date: MONDAY, recipeId: tart.id, text: tart.name }); // the recipe's own servings
  await callServerFn(addPlanEntry, { date: TUESDAY, recipeId: soup.id, text: soup.name, servings: 8 }); // scaled up
  await callServerFn(addPlanEntry, { date: "2026-09-16", text: "Leftovers" });

  const result = await callServerFn(addPlanWeekToShopping, { monday: MONDAY });
  expect(result).toEqual({ added: 3, meals: 2, skipped: 0 }); // flour, garlic and butter: "Leftovers" is nothing to buy

  const list = await callServerFn(listShoppingItems);
  expect(list).toHaveLength(3);
  expect(list.find((item) => item.definition?.name === "garlic")).toMatchObject({ ticked: true }); // on hand: listed, ticked off

  const flourLine = list.find((item) => item.definition?.name === "flour");
  expect(flourLine).toMatchObject({ quantity: 200 });
  expect(flourLine!.sources[0]).toMatchObject({
    recipeId: tart.id,
    recipeName: "Lemon tart",
    partName: dayLabel(MONDAY),
    servings: 4,
  });

  const butterLine = list.find((item) => item.definition?.name === "butter");
  expect(butterLine).toMatchObject({ quantity: 1000 }); // 500 at 4 servings, scaled to the entry's 8
  expect(butterLine!.sources[0]).toMatchObject({
    recipeId: soup.id,
    recipeName: "Soup",
    partName: dayLabel(TUESDAY),
    servings: 8,
  });
  expect(list.find((item) => item.definition === null)).toBeUndefined();
});

test("addPlanWeekToShopping merges the same recipe planned twice into one line", async () => {
  const tart = await callServerFn(createRecipe, {
    name: "Lemon tart",
    recipeServings: 4,
    parts: [{ name: "", ingredients: [{ quantity: 200, definition: definitionRef("11111111-1111-4111-8111-111111111111", "flour") }], steps: [] }],
  } as RecipeInput);

  await callServerFn(addPlanEntry, { date: MONDAY, recipeId: tart.id, text: tart.name });
  await callServerFn(addPlanEntry, { date: TUESDAY, recipeId: tart.id, text: tart.name });

  const result = await callServerFn(addPlanWeekToShopping, { monday: MONDAY });
  expect(result).toEqual({ added: 1, meals: 2, skipped: 0 });

  const list = await callServerFn(listShoppingItems);
  expect(list).toHaveLength(1);
  expect(list[0]).toMatchObject({ quantity: 400 });
  expect(list[0]!.sources).toHaveLength(2);
});

test("addPlanWeekToShopping twice adds each meal once; a meal planned since is added, and `again` adds them all", async () => {
  const tart = await callServerFn(createRecipe, {
    name: "Lemon tart",
    recipeServings: 4,
    parts: [{ name: "", ingredients: [{ quantity: 200, definition: definitionRef("11111111-1111-4111-8111-111111111111", "flour") }], steps: [] }],
  } as RecipeInput);
  await callServerFn(addPlanEntry, { date: MONDAY, recipeId: tart.id, text: tart.name });

  expect(await callServerFn(addPlanWeekToShopping, { monday: MONDAY })).toEqual({ added: 1, meals: 1, skipped: 0 });
  expect(await callServerFn(addPlanWeekToShopping, { monday: MONDAY })).toEqual({ added: 0, meals: 0, skipped: 1 });
  expect((await callServerFn(listShoppingItems))[0]).toMatchObject({ quantity: 200 });

  await callServerFn(addPlanEntry, { date: TUESDAY, recipeId: tart.id, text: tart.name });
  expect(await callServerFn(addPlanWeekToShopping, { monday: MONDAY })).toEqual({ added: 1, meals: 1, skipped: 1 });
  expect((await callServerFn(listShoppingItems))[0]).toMatchObject({ quantity: 400 });

  expect(await callServerFn(addPlanWeekToShopping, { monday: MONDAY, again: true })).toEqual({ added: 1, meals: 2, skipped: 0 });
  expect((await callServerFn(listShoppingItems))[0]).toMatchObject({ quantity: 800 });
});

test("addPlanWeekToShopping adds a sub-recipe's own ingredients at the servings its amount asks for", async () => {
  const gram = unitRepo.findOrCreate("gram");
  const ragu = await callServerFn(createRecipe, {
    name: "Ragù",
    recipeServings: 4,
    recipeYieldQuantity: 1000,
    yieldUnit: gram,
    parts: [
      { name: "", ingredients: [{ quantity: 500, unit: gram, definition: definitionRef("44444444-4444-4444-8444-444444444444", "beef mince") }], steps: [] },
    ],
  } as unknown as RecipeInput);
  const lasagne = await callServerFn(createRecipe, {
    name: "Lasagne",
    recipeServings: 4,
    parts: [
      {
        name: "",
        ingredients: [
          { quantity: 750, unit: gram, definition: definitionRef("55555555-5555-4555-8555-555555555555", "ragù", { recipeId: ragu.id }) },
          { quantity: 250, unit: gram, definition: definitionRef("66666666-6666-4666-8666-666666666666", "lasagne sheet") },
        ],
        steps: [],
      },
    ],
  } as unknown as RecipeInput);
  await callServerFn(addPlanEntry, { date: MONDAY, recipeId: lasagne.id, text: lasagne.name });

  await callServerFn(addPlanWeekToShopping, { monday: MONDAY });

  const list = await callServerFn(listShoppingItems);
  // 750 g of a ragù that makes 1000 g: three quarters of it, so 375 g of its 500 g mince, and no "750 g ragù" line.
  expect(list.map((item) => [item.definition?.name, item.quantity])).toEqual([
    ["beef mince", 375],
    ["lasagne sheet", 250],
  ]);
  expect(list[0]!.sources[0]).toMatchObject({ recipeId: lasagne.id, recipeName: "Lasagne", partName: dayLabel(MONDAY), planDate: MONDAY });
});

test("addPlanWeekToShopping rejects a monday that is not a date", async () => {
  await expect(callServerFn(addPlanWeekToShopping, { monday: "next week" } as never)).rejects.toThrow();
});
