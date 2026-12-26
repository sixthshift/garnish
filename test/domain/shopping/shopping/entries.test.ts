// The list as the page draws it: a definition once, in one place, and the three ways to read what is to buy.
import { describe, expect, test } from "vitest";
import {
  byAisle,
  byDay,
  byMeal,
  entryAmount,
  entryLabel,
  entryMeals,
  entryName,
  pastMeals,
  quantityWithout,
  shoppingState,
} from "../../../../src/domain/shopping/shopping";
import { makeUnit } from "../../../helpers/recipe";
import { asked, definition, line } from "../../../helpers/shoppingList";

const TODAY = "2026-12-22";
const unit = (id: string, name: string, abbreviation: string, extra: Record<string, unknown> = {}) =>
  makeUnit(name, {
    id: `aaaaaaaa-aaaa-4aaa-8aaa-${id.padStart(12, "0")}`,
    pluralName: `${name}s`,
    abbreviation,
    useAbbreviation: true,
    fraction: false,
    ...extra,
  });
const gram = unit("1", "gram", "g");
const kilogram = unit("2", "kilogram", "kg", { standardQuantity: 1000, standardUnitId: gram.id });
const ml = unit("3", "millilitre", "ml");
const tbsp = unit("4", "tablespoon", "tbsp", { fraction: true, standardQuantity: 20, standardUnitId: ml.id });
const cup = unit("5", "cup", "cup", { useAbbreviation: false, fraction: true, standardQuantity: 250, standardUnitId: ml.id });
const clove = unit("6", "clove", "clove", { useAbbreviation: false, fraction: true });
const bunch = unit("7", "bunch", "bunch", { pluralName: "bunches", useAbbreviation: false, fraction: true });
const units = [gram, kilogram, ml, tbsp, cup, clove, bunch];

const produce = { id: "11111111-aaaa-4aaa-8aaa-111111111111", name: "Fruit & veg", position: 0 };
const dairy = { id: "22222222-aaaa-4aaa-8aaa-222222222222", name: "Dairy", position: 1 };
const garlic = definition("garlic", { aisle: produce });
const only = (items: Parameters<typeof shoppingState>[0]) => shoppingState(items).buy[0]!;

describe("shoppingState", () => {
  test("two lines of one ingredient are one thing to pick up; two typed lines alike are two", () => {
    const parsley = definition("parsley");
    const { buy } = shoppingState([
      line({ definition: parsley, quantity: 2, unit: tbsp }),
      line({ text: "Batteries" }),
      line({ definition: parsley, quantity: 2, unit: bunch }),
      line({ text: "Batteries" }),
    ]);
    expect(buy.map((entry) => entry.items.length)).toEqual([2, 1, 1]);
    expect(entryLabel(buy[0]!)).toBe("2 tbsp parsley + 2 bunches parsley");
  });

  test("an ingredient with a check-in waits in the cupboard until the household is out of it; never and no check-in do not", () => {
    const state = shoppingState([
      line({ definition: definition("soy sauce", { checkIn: "3m" }), quantity: 2 }),
      line({ definition: definition("cumin", { checkIn: "6m" }), quantity: 1, wanted: true }),
      line({ definition: definition("salt", { checkIn: "never" }) }),
      line({ definition: garlic, quantity: 1 }),
    ]);
    expect(state.cupboard.map(entryName)).toEqual(["Soy sauce"]);
    expect(state.buy.map(entryName)).toEqual(["Cumin", "Salt", "Garlic"]);
  });

  test("what was left out is apart from the trolley, which has the latest first", () => {
    const state = shoppingState([
      line({ text: "Milk", ticked: true, updatedAt: "2026-12-22T01:00:00.000Z" }),
      line({ text: "Eggs", ticked: true, updatedAt: "2026-12-22T01:05:00.000Z" }),
      line({ definition: definition("water", { checkIn: "never" }), ticked: true, assumed: true }),
      line({ definition: definition("oil", { checkIn: "never" }), ticked: true, assumed: true }),
    ]);
    expect(state.trolley.map(entryName)).toEqual(["Eggs", "Milk"]);
    expect(state.assumed.map(entryName)).toEqual(["Oil", "Water"]);
  });
});

describe("what a row says", () => {
  test("the name is apart from the amount, plural when there is more than one", () => {
    const lemon = definition("lemon", { pluralName: "lemons" });
    expect(entryName(only([line({ definition: lemon, quantity: 0.5 })]))).toBe("Lemon");
    expect(entryName(only([line({ definition: lemon, quantity: 4.7 })]))).toBe("Lemons");
    expect(entryName(only([line({ definition: lemon, quantity: 1, unit: kilogram })]))).toBe("Lemons");
    expect(entryName(only([line({ text: "a parmesan rind, if you have one" })]))).toBe("a parmesan rind, if you have one");
  });

  test("an amount nobody sells by is rounded up to one", () => {
    const amount = (quantity: number | null, of: typeof gram | null) => entryAmount(only([line({ definition: garlic, quantity, unit: of })]), [], units);
    expect(amount(93.33, gram)).toBe("100 g");
    expect(amount(20, gram)).toBe("20 g");
    expect(amount(333.33, gram)).toBe("350 g");
    expect(amount(0.88, kilogram)).toBe("900 g");
    expect(amount(2.67, kilogram)).toBe("2.7 kg");
    expect(amount(458.33, ml)).toBe("500 ml");
    expect(amount(3.92, null)).toBe("4");
    expect(amount(1.5, cup)).toBe("1½ cups");
    expect(amount(null, null)).toBe("");
  });

  test("an ingredient with sizes says what to take off the shelf, lines of one named size added before rounding", () => {
    const heads = [{ quantity: 10, unit: clove, name: "head" }];
    expect(entryAmount(only([line({ definition: garlic, quantity: 24, unit: clove })]), heads, units)).toBe("3 heads");
    const bunches = [
      { quantity: 1, unit: bunch, name: "bunch" },
      { quantity: 1, unit: cup, name: "bunch" },
    ];
    const parsley = definition("parsley");
    const both = only([line({ definition: parsley, quantity: 2, unit: tbsp }), line({ definition: parsley, quantity: 2.67, unit: bunch })]);
    expect(entryAmount(both, bunches, units)).toBe("3 bunches");
  });

  test("each dish that asked, by day, with its share as the recipe says it", () => {
    const entry = only([
      line({
        definition: garlic,
        quantity: 7,
        unit: clove,
        sources: [asked("Curry", "2026-12-24", 3), asked("Dal", "2026-12-22", 2), asked("Dal", "2026-12-22", 1), asked("Bread", null, 1)],
      }),
    ]);
    expect(entryMeals(entry).map((meal) => [meal.name, meal.date, meal.amount])).toEqual([
      ["Dal", "2026-12-22", "3 cloves"],
      ["Curry", "2026-12-24", "3 cloves"],
      ["Bread", null, "1 clove"],
    ]);
  });

  test("a sliver of a whole thing is a little", () => {
    const entry = only([
      line({ definition: definition("carrot"), quantity: 1.13, sources: [asked("Stock", "2026-12-22", 0.13), asked("Salad", "2026-12-23", 1)] }),
    ]);
    expect(entryMeals(entry).map((meal) => meal.amount)).toEqual(["a little", "1"]);
  });
});

test("a share is said as a recipe says it, not as arithmetic leaves it", () => {
  const share = (quantity: number, of: typeof gram | null) =>
    entryMeals(only([line({ definition: garlic, quantity, unit: of, sources: [asked("Stew", "2026-12-24", quantity)] })]), units)[0]!.amount;
  expect(share(0.5, null)).toBe("½");
  expect(share(1.42, null)).toBe("1½");
  expect(share(6.25, null)).toBe("6¼");
  expect(share(166.67, ml)).toBe("167 ml");
  expect(share(0.13, kilogram)).toBe("130 g");
  expect(share(1.2, kilogram)).toBe("1.2 kg");
});

describe("the slices", () => {
  const dal = asked("Dal", "2026-12-20", 1);
  const items = [
    line({ text: "Batteries" }),
    line({ definition: definition("milk", { aisle: dairy }), quantity: 1, sources: [asked("Pudding", "2026-12-24", 1)] }),
    line({ definition: garlic, quantity: 3, sources: [dal, asked("Pudding", "2026-12-24", 2)] }),
    line({ definition: definition("onion", { aisle: produce }), quantity: 1, sources: [asked("Soup", null, 1)] }),
    line({ definition: definition("rice"), quantity: 1, ticked: true, sources: [asked("Pilaf", "2026-12-23", 1)] }),
    line({ definition: definition("cumin", { checkIn: "6m" }), quantity: 1, sources: [asked("Dal", "2026-12-20", 1)] }),
  ];
  const state = shoppingState(items);

  test("by aisle, in the shop's order, what has none last", () => {
    expect(byAisle(state.buy).map((aisle) => [aisle.name, aisle.entries.map(entryName)])).toEqual([
      ["Fruit & veg", ["Garlic", "Onion"]],
      ["Dairy", ["Milk"]],
      [null, ["Batteries"]],
    ]);
  });

  test("by meal: a shared ingredient under each with its own share, one all bought still named, and its cupboard", () => {
    const { meals, others } = byMeal(state);
    expect(meals.map((meal) => [meal.name, meal.entries.map(({ entry, amount }) => `${entryName(entry)} ${amount}`), meal.cupboard.map(entryName)])).toEqual([
      ["Dal", ["Garlic 1"], ["Cumin"]],
      ["Pilaf", [], []],
      ["Pudding", ["Milk 1", "Garlic 2"], []],
      ["Soup", ["Onion 1"], []],
    ]);
    expect(others.map(entryName)).toEqual(["Batteries"]);
  });

  test("by day: each ingredient once, under the first day it is needed", () => {
    expect(byDay(state.buy, TODAY).map((day) => [day.key, day.entries.map(entryName)])).toEqual([
      ["past", ["Garlic"]],
      ["2026-12-24", ["Milk"]],
      ["any", ["Batteries", "Onion"]],
    ]);
  });

  test("a meal has passed when its day has and something of its is still to get", () => {
    expect(pastMeals(state, TODAY).map((meal) => meal.name)).toEqual(["Dal"]);
    expect(pastMeals(state, "2026-12-20")).toEqual([]);
    expect(pastMeals(shoppingState([line({ text: "x", ticked: true, sources: [dal] })]), TODAY)).toEqual([]);
  });
});

test("a line without a dish has that dish's share taken off, in the line's own unit, and is left alone when it cannot be said", () => {
  const flour = definition("flour");
  const item = line({
    definition: flour,
    quantity: 700,
    unit: gram,
    sources: [asked("Bread", "2026-12-20", 0.5, { unit: kilogram }), asked("Cake", "2026-12-24", 200)],
  });
  expect(quantityWithout(item, [item.sources[0]!])).toBe(200);
  const odd = line({ definition: flour, quantity: 700, unit: gram, sources: [asked("Bread", "2026-12-20", 1, { unit: bunch })] });
  expect(quantityWithout(odd, odd.sources)).toBe(700);
});
