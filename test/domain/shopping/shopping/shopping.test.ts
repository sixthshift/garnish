// The shopping list document: defaults, the one rule a line must satisfy, and
// the patch's "absent means leave alone".
import { describe, expect, test } from "vitest";
import {
  type Ingredient,
  mergeIngredients,
  type Recipe,
  recipeSchema,
  type SubRecipe,
  scaleRecipe,
  subRecipeScale,
} from "../../../../src/domain/recipes/recipe";
import { ingredientAddition } from "../../../../src/domain/shopping/shopping/additions";
import {
  groupByAisle,
  mealKeysOf,
  mealsOf,
  shoppingItemLabel,
  shoppingMeals,
  TICKED_GROUP,
  UNASSIGNED_GROUP,
} from "../../../../src/domain/shopping/shopping/groups";
import { mergeIntoList as mergeAt, type ShoppingAddition, type ShoppingAdditionSource } from "../../../../src/domain/shopping/shopping/merge";

/** The moment every merge here runs at, unless a test about check-ins says another. */
const NOW = new Date("2026-12-22T00:00:00.000Z");
const mergeIntoList = (items: Parameters<typeof mergeAt>[0], additions: Parameters<typeof mergeAt>[1], now: Date = NOW) => mergeAt(items, additions, now);

import { type ShoppingItem, shoppingItemInputSchema, shoppingItemSchema, shoppingItemSourceSchema } from "../../../../src/domain/shopping/shopping/schema";
import { amountToBuy, recipeAdditions, subRecipeAdditions } from "../../../../src/domain/shopping/shopping/subRecipe";

const id = "11111111-1111-4111-8111-111111111111";
const stamp = "2026-09-13T00:00:00.000Z";

test("an input line fills in every default around its food", () => {
  expect(shoppingItemInputSchema.parse({ foodId: id })).toEqual({
    quantity: null,
    unitId: null,
    foodId: id,
    text: "",
    ticked: false,
    assumed: false,
    sources: [],
  });
});

test("a line needs a food or some text", () => {
  expect(shoppingItemInputSchema.safeParse({ text: "Batteries" }).success).toBe(true);
  expect(shoppingItemInputSchema.safeParse({ foodId: id }).success).toBe(true);
  expect(shoppingItemInputSchema.safeParse({}).success).toBe(false);
  expect(shoppingItemInputSchema.safeParse({ text: "   " }).success).toBe(false);
});

test("a negative quantity is rejected on a line and on a source", () => {
  expect(shoppingItemInputSchema.safeParse({ text: "Milk", quantity: -1 }).success).toBe(false);
  expect(shoppingItemSourceSchema.safeParse({ id, quantity: -1 }).success).toBe(false);
});

test("a source defaults to no recipe, no names and no amounts", () => {
  expect(shoppingItemSourceSchema.parse({ id })).toEqual({
    id,
    recipeId: null,
    recipeSlug: null,
    recipeImage: null,
    recipeName: "",
    partName: "",
    servings: null,
    quantity: null,
    unit: null,
    planDate: null,
  });
});

test("a source keeps its copied names with no recipe id, which is what outlives a delete", () => {
  const parsed = shoppingItemSourceSchema.parse({
    id,
    recipeId: null,
    recipeName: "Lemon tart",
    partName: "Pastry",
    servings: 4,
    quantity: 250,
  });
  expect(parsed.recipeId).toBeNull();
  expect(parsed.recipeName).toBe("Lemon tart");
});

test("a stored line parses with its nested food and unit null and no sources", () => {
  const item = shoppingItemSchema.parse({
    id,
    position: 0,
    quantity: null,
    text: "Batteries",
    createdAt: stamp,
    updatedAt: stamp,
  });
  expect(item).toMatchObject({ food: null, unit: null, ticked: false, sources: [] });
});

test("a stored line needs its position, id and timestamps", () => {
  expect(shoppingItemSchema.safeParse({ id, text: "Milk", createdAt: stamp, updatedAt: stamp }).success).toBe(false);
  expect(shoppingItemSchema.safeParse({ id, position: -1, text: "Milk", createdAt: stamp, updatedAt: stamp }).success).toBe(false);
  expect(shoppingItemSchema.safeParse({ position: 0, text: "Milk", createdAt: stamp, updatedAt: stamp }).success).toBe(false);
});

// --- mergeIntoList -----------------------------------------------------------

const gram = {
  id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  name: "gram",
  pluralName: "grams",
  abbreviation: "g",
  useAbbreviation: true,
  fraction: false,
  portion: false,
  standardQuantity: null,
  standardUnitId: null,
};

const cup = {
  id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  name: "cup",
  pluralName: "cups",
  abbreviation: "cup",
  useAbbreviation: false,
  fraction: true,
  portion: false,
  standardQuantity: null,
  standardUnitId: null,
};

const flour = {
  id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  name: "flour",
  pluralName: null,
  aliases: [],
  aisle: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  conversions: [],
};
const butter = {
  id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  name: "butter",
  pluralName: null,
  aliases: [],
  aisle: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  conversions: [],
};
const garlic = {
  id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
  name: "garlic",
  pluralName: null,
  aliases: [],
  aisle: null,
  recipeId: null,
  checkIn: "never" as const,
  lastGotAt: null,
  conversions: [],
};
const bayLeaf = {
  id: "ffffffff-ffff-4fff-8fff-ffffffffffff",
  name: "bay leaf",
  pluralName: "bay leaves",
  aliases: [],
  aisle: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  conversions: [],
};

let nextItemId = 0;
function existingItem(overrides: Partial<ShoppingItem> = {}): ShoppingItem {
  nextItemId += 1;
  const suffix = String(nextItemId).padStart(12, "0");
  return shoppingItemSchema.parse({
    id: `99999999-9999-4999-8999-${suffix}`,
    position: nextItemId,
    quantity: null,
    createdAt: stamp,
    updatedAt: stamp,
    ...overrides,
  });
}

function addition(overrides: Partial<ShoppingAddition> = {}): ShoppingAddition {
  return {
    quantity: null,
    unit: null,
    food: null,
    originalText: "",
    fixed: false,
    source: { recipeId: null, recipeName: "Lemon tart", partName: "", servings: 4 },
    ...overrides,
  };
}

describe("mergeIntoList", () => {
  test("an addition with the same food and unit as an unticked item adds its quantity and appends its source", () => {
    const existing = existingItem({ quantity: 200, unit: gram, food: flour });
    const plan = mergeIntoList([existing], [addition({ quantity: 50, unit: gram, food: flour })]);

    expect(plan.additions).toEqual([]);
    expect(plan.merges).toHaveLength(1);
    expect(plan.merges[0]).toMatchObject({
      id: existing.id,
      quantity: 250,
      sources: [{ recipeName: "Lemon tart", quantity: 50 }],
    });
  });

  test("a ticked item is left alone and a new line is made", () => {
    const ticked = existingItem({ quantity: 200, unit: gram, food: flour, ticked: true });
    const plan = mergeIntoList([ticked], [addition({ quantity: 50, unit: gram, food: flour })]);

    expect(plan.merges).toEqual([]);
    expect(plan.additions).toHaveLength(1);
    expect(plan.additions[0]).toMatchObject({ foodId: flour.id, unitId: gram.id, quantity: 50 });
  });

  test("a free-text addition never merges, even with an identical existing free-text line", () => {
    const existing = existingItem({ text: "Batteries" });
    const plan = mergeIntoList([existing], [addition({ originalText: "Batteries" })]);

    expect(plan.merges).toEqual([]);
    expect(plan.additions).toHaveLength(1);
    expect(plan.additions[0]).toMatchObject({ foodId: null, text: "Batteries" });
  });

  test("an on-hand food arrives as a new line already ticked", () => {
    const plan = mergeIntoList([], [addition({ quantity: 2, food: garlic })]);

    expect(plan.merges).toEqual([]);
    expect(plan.additions).toEqual([
      {
        quantity: 2,
        unitId: null,
        foodId: garlic.id,
        text: "",
        ticked: true,
        assumed: true,
        sources: [{ recipeId: null, recipeName: "Lemon tart", partName: "", servings: 4, quantity: 2, unitId: null, planDate: null }],
      },
    ]);
  });

  test("an on-hand food joins its ticked line, and an unticked one first when there is one", () => {
    const tickedGarlic = existingItem({ quantity: 1, food: garlic, ticked: true });
    expect(mergeIntoList([tickedGarlic], [addition({ quantity: 2, food: garlic })]).merges).toMatchObject([{ id: tickedGarlic.id, quantity: 3 }]);

    const toBuy = existingItem({ quantity: 1, food: garlic });
    const plan = mergeIntoList([tickedGarlic, toBuy], [addition({ quantity: 2, food: garlic })]);
    expect(plan.merges).toMatchObject([{ id: toBuy.id, quantity: 3 }]);
    expect(plan.additions).toEqual([]);
  });

  test("a food with a check-in is left out until it comes round, and is a line to buy from then on", () => {
    const cumin = { ...garlic, id: "abababab-abab-4bab-8bab-abababababab", name: "cumin", checkIn: "6m" as const, lastGotAt: "2026-10-01T00:00:00.000Z" };
    const added = [addition({ quantity: 2, food: cumin })];

    expect(mergeIntoList([], added, new Date("2027-03-31T23:59:59.000Z")).additions).toMatchObject([{ foodId: cumin.id, ticked: true, assumed: true }]);
    expect(mergeIntoList([], added, new Date("2027-04-01T00:00:00.000Z")).additions).toMatchObject([{ foodId: cumin.id, ticked: false, assumed: false }]);
  });

  test("a food given a length but not got since is listed: the clock starts at its first tick", () => {
    const cumin = { ...garlic, id: "abababab-abab-4bab-8bab-abababababab", name: "cumin", checkIn: "6m" as const, lastGotAt: null };
    expect(mergeIntoList([], [addition({ quantity: 2, food: cumin })]).additions).toMatchObject([{ ticked: false, assumed: false }]);
  });

  test("a food with no length is listed however lately it was got", () => {
    const onion = { ...garlic, id: "cdcdcdcd-cdcd-4dcd-8dcd-cdcdcdcdcdcd", name: "onion", checkIn: null, lastGotAt: NOW.toISOString() };
    expect(mergeIntoList([], [addition({ quantity: 2, food: onion })]).additions).toMatchObject([{ ticked: false, assumed: false }]);
  });

  test("a text-only ingredient (no food) becomes a free-text line with its originalText", () => {
    const plan = mergeIntoList([], [addition({ quantity: 1, originalText: "a pinch of this and that" })]);

    expect(plan.additions).toEqual([
      {
        quantity: null,
        unitId: null,
        foodId: null,
        text: "a pinch of this and that",
        ticked: false,
        sources: [{ recipeId: null, recipeName: "Lemon tart", partName: "", servings: 4, quantity: null, unitId: null, planDate: null }],
      },
    ]);
  });

  test("a null-quantity food addition never merges, even with a matching food and unit", () => {
    const existing = existingItem({ quantity: null, unit: null, food: flour });
    const plan = mergeIntoList([existing], [addition({ quantity: null, food: flour })]);

    expect(plan.merges).toEqual([]);
    expect(plan.additions).toHaveLength(1);
    expect(plan.additions[0]).toMatchObject({ foodId: flour.id, quantity: null });
  });

  test("fixed amounts for the same food and unit add up like any other: three lasagnes' butter for the dish is one line", () => {
    const tbsp = { ...cup, id: "77777777-7777-4777-8777-777777777777", name: "tablespoon", abbreviation: "tbsp" };
    const fixedButter = (recipeName: string) =>
      addition({ quantity: 1, unit: tbsp, food: butter, fixed: true, source: { recipeId: null, recipeName, partName: "", servings: 4 } });
    const plan = mergeIntoList([], [fixedButter("Lasagne"), fixedButter("Lasagne"), fixedButter("Lasagne")]);

    expect(plan.additions).toHaveLength(1);
    expect(plan.additions[0]).toMatchObject({ foodId: butter.id, unitId: tbsp.id, quantity: 3 });
    expect(plan.additions[0]!.sources).toHaveLength(3);

    const existing = existingItem({ quantity: 1, unit: cup, food: bayLeaf });
    const merged = mergeIntoList([existing], [addition({ quantity: 1, unit: cup, food: bayLeaf, fixed: true })]);
    expect(merged.merges).toMatchObject([{ id: existing.id, quantity: 2 }]);
  });

  test("two additions with the same food and unit and no existing line merge into one new line", () => {
    const plan = mergeIntoList(
      [],
      [
        addition({ quantity: 200, unit: gram, food: flour }),
        addition({ quantity: 50, unit: gram, food: flour, source: { recipeId: null, recipeName: "Scones", partName: "", servings: 8 } }),
      ]
    );

    expect(plan.additions).toHaveLength(1);
    expect(plan.additions[0]).toMatchObject({ foodId: flour.id, unitId: gram.id, quantity: 250 });
    expect(plan.additions[0]!.sources).toEqual([
      { recipeId: null, recipeName: "Lemon tart", partName: "", servings: 4, quantity: 200, unitId: gram.id, planDate: null },
      { recipeId: null, recipeName: "Scones", partName: "", servings: 8, quantity: 50, unitId: gram.id, planDate: null },
    ]);
  });

  test("a cup and 300 g of flour merge into one line in the metric unit (M32.2)", () => {
    const convertibleFlour = {
      ...flour,
      conversions: [{ id: "aaaaaaaa-1111-4111-8111-111111111111", unitId: cup.id, quantity: 1, toUnitId: gram.id, toQuantity: 125 }],
    };
    const plan = mergeIntoList(
      [],
      [
        addition({ quantity: 1, unit: cup, food: convertibleFlour }),
        addition({ quantity: 300, unit: gram, food: convertibleFlour, source: { recipeId: null, recipeName: "Scones", partName: "", servings: 8 } }),
      ]
    );

    expect(plan.additions).toHaveLength(1);
    // 1 cup -> 125 g, plus the 300 g addition: 425 g, in the metric unit.
    expect(plan.additions[0]).toMatchObject({ foodId: convertibleFlour.id, unitId: gram.id, quantity: 425 });
  });

  test("an addition merges into an existing persisted line's unit even when the addition's unit differs but converts", () => {
    const convertibleFlour = {
      ...flour,
      conversions: [{ id: "aaaaaaaa-2222-4222-8222-222222222222", unitId: cup.id, quantity: 1, toUnitId: gram.id, toQuantity: 125 }],
    };
    const existing = existingItem({ quantity: 100, unit: gram, food: convertibleFlour });
    const plan = mergeIntoList([existing], [addition({ quantity: 1, unit: cup, food: convertibleFlour })]);

    expect(plan.additions).toEqual([]);
    expect(plan.merges).toHaveLength(1);
    // The stored line stays in grams (a merge can't change a persisted unit): 100 + 125.
    expect(plan.merges[0]).toMatchObject({ id: existing.id, quantity: 225 });
  });

  test("a whole recipe at scale 2: merges an overlapping food into the list, ticks the on-hand one, keeps fixed apart", () => {
    const recipe = recipeSchema.parse({
      id: "10000000-0000-4000-8000-000000000000",
      slug: "buttered-toast",
      name: "Buttered toast",
      recipeServings: 4,
      parts: [
        {
          id: "20000000-0000-4000-8000-000000000000",
          name: "",
          ingredients: [
            { id: "30000000-0000-4000-8000-000000000000", quantity: 100, unit: gram, food: flour },
            { id: "40000000-0000-4000-8000-000000000000", quantity: 20, unit: gram, food: butter },
            { id: "50000000-0000-4000-8000-000000000000", quantity: 1, unit: null, food: garlic },
            { id: "60000000-0000-4000-8000-000000000000", quantity: 1, unit: cup, food: bayLeaf, fixed: true },
          ],
        },
        {
          id: "70000000-0000-4000-8000-000000000000",
          name: "Topping",
          ingredients: [{ id: "80000000-0000-4000-8000-000000000000", quantity: 50, unit: gram, food: flour }],
        },
      ],
      createdAt: stamp,
      updatedAt: stamp,
    }) as Recipe;

    const scaled = scaleRecipe(recipe, 8); // scale 2x
    const ingredients = mergeIngredients(scaled);

    const additions: ShoppingAddition[] = ingredients.map((ingredient) => ({
      quantity: ingredient.quantity,
      unit: ingredient.unit,
      food: ingredient.food,
      originalText: ingredient.originalText,
      fixed: ingredient.fixed,
      source: { recipeId: recipe.id, recipeName: recipe.name, partName: "", servings: scaled.recipeServings },
    }));

    const existingFlour = existingItem({ quantity: 100, unit: gram, food: flour });
    const plan = mergeIntoList([existingFlour], additions);

    // flour: 100 (part 1, x2) + 50 (topping, x2) = 300 merged by mergeIngredients,
    // on top of the existing 100g line
    expect(plan.merges).toEqual([
      {
        id: existingFlour.id,
        quantity: 400,
        sources: [{ recipeId: recipe.id, recipeName: "Buttered toast", partName: "", servings: 8, quantity: 300, unitId: gram.id, planDate: null }],
      },
    ]);

    // butter is new, doubled
    expect(plan.additions).toHaveLength(3); // butter, bay leaf (fixed), garlic (on hand)
    expect(plan.additions.find((a) => a.foodId === butter.id)).toMatchObject({ quantity: 40, ticked: false });
    expect(plan.additions.find((a) => a.foodId === bayLeaf.id)).toMatchObject({ quantity: 1, ticked: false });
    expect(plan.additions.find((a) => a.foodId === garlic.id)).toMatchObject({ quantity: 2, ticked: true });
  });
});

// --- subRecipeAdditions (M32.5) ----------------------------------------------

const CHILD_ID = "12121212-1212-4212-8212-121212121212";

/** A food made by the child recipe: "2 cups of pastry" links here. */
const pastry = {
  id: "56565656-5656-4565-8565-565656565656",
  name: "pastry",
  pluralName: null,
  aliases: [],
  aisle: null,
  recipeId: CHILD_ID,
  checkIn: null,
  lastGotAt: null,
  conversions: [],
};

const sweetPastry: SubRecipe = { id: CHILD_ID, slug: "sweet-pastry", name: "Sweet pastry", recipeServings: 4, recipeYieldQuantity: 500, yieldUnit: gram };

const parentSource: ShoppingAdditionSource = { recipeId: "recipe-tart", recipeName: "Lemon tart", partName: "Pastry", servings: 4 };

/** The parent's row: 250 g of pastry, half of the child's 500 g yield — 2 of its 4 servings. */
function pastryRow(overrides: Partial<Ingredient> = {}): Ingredient {
  return {
    id: "ing-pastry",
    quantity: 250,
    quantityMax: null,
    unit: gram,
    food: pastry,
    note: "",
    originalText: "",
    fixed: false,
    alternatives: [],
    ...overrides,
  };
}

/** The child recipe already scaled to `recipeServings` (as `getRecipe({ servings })` would return it): flour to buy, salt on hand. */
function childDoc(recipeServings: number): Recipe {
  return recipeSchema.parse({
    id: CHILD_ID,
    slug: "sweet-pastry",
    name: "Sweet pastry",
    recipeServings,
    parts: [
      {
        id: "90000000-0000-4000-8000-000000000000",
        name: "",
        ingredients: [
          { id: "a0000000-0000-4000-8000-000000000000", quantity: 100, unit: gram, food: flour },
          { id: "b0000000-0000-4000-8000-000000000000", quantity: 1, unit: null, food: garlic },
        ],
      },
    ],
    createdAt: stamp,
    updatedAt: stamp,
  }) as Recipe;
}

describe("subRecipeAdditions", () => {
  test("a derivable scale returns the child's rows, scaled, with the child as source", () => {
    // 250 g asks for half the child's 500 g yield: 2 of its 4 servings, so the
    // fetched child document (already at 2 servings) carries 100 g of flour.
    const additions = subRecipeAdditions(pastryRow(), sweetPastry, childDoc(2), parentSource);

    expect(additions).toHaveLength(2); // flour, and salt, which mergeIntoList ticks
    expect(additions[1]!.food?.checkIn).toBe("never");
    expect(additions[0]).toMatchObject({
      quantity: 100,
      unit: gram,
      food: flour,
      fixed: false,
      source: { recipeId: CHILD_ID, recipeName: "Sweet pastry", partName: "", servings: 2 },
    });
  });

  test("an underivable scale adds the food itself as a line, stamped with the parent", () => {
    // No quantity on the row: nothing to relate to the child's yield.
    const additions = subRecipeAdditions(pastryRow({ quantity: null }), sweetPastry, childDoc(2), parentSource);

    expect(additions).toEqual([{ quantity: null, unit: gram, food: pastry, originalText: expect.any(String), fixed: false, source: parentSource }]);
  });

  test("a ranged row makes enough of the child for its upper bound", () => {
    // 250–500 g of pastry: the whole 500 g yield, all 4 servings.
    expect(subRecipeScale(pastryRow({ quantityMax: 500 }), sweetPastry)).toBe(4);
    const additions = subRecipeAdditions(pastryRow({ quantityMax: 500 }), sweetPastry, null, parentSource);
    expect(additions[0]!.quantity).toBe(500);
  });

  test("a child not fetched yet also falls back to the food line, not an empty result", () => {
    const additions = subRecipeAdditions(pastryRow(), sweetPastry, null, parentSource);

    expect(additions).toHaveLength(1);
    expect(additions[0]!.food).toBe(pastry);
    expect(additions[0]!.source).toEqual(parentSource);
  });
});

// --- Reading the list (M31.4) ------------------------------------------------

const produce = { id: "11111111-aaaa-4aaa-8aaa-111111111111", name: "Produce", position: 2 };
const dairy = { id: "22222222-aaaa-4aaa-8aaa-222222222222", name: "Dairy", position: 0 };
const bakery = { id: "33333333-aaaa-4aaa-8aaa-333333333333", name: "Bakery", position: 0 };

const withAisle = (food: typeof flour, aisle: typeof produce) => ({ ...food, aisle });

describe("groupByAisle", () => {
  test("groups by aisle in position order, unassigned last", () => {
    const items = [
      existingItem({ quantity: 500, unit: gram, food: withAisle(flour, produce) }),
      existingItem({ text: "Batteries" }),
      existingItem({ quantity: 250, unit: gram, food: withAisle(butter, dairy) }),
      existingItem({ quantity: 2, food: flour }), // a food with no aisle falls in with the text
    ];
    const groups = groupByAisle(items);
    expect(groups.map((group) => group.name)).toEqual(["Dairy", "Produce", UNASSIGNED_GROUP]);
    expect(groups[2]!.items.map((item) => item.id)).toEqual([items[1]!.id, items[3]!.id]);
    expect(groups[0]!.aisle).toEqual(dairy);
    expect(groups[2]!.aisle).toBeNull();
  });

  test("two aisles at the same position read alphabetically", () => {
    const groups = groupByAisle([existingItem({ food: withAisle(flour, dairy) }), existingItem({ food: withAisle(butter, bakery) })]);
    expect(groups.map((group) => group.name)).toEqual(["Bakery", "Dairy"]);
  });

  test("lines keep the order they arrived in within a group", () => {
    const first = existingItem({ food: withAisle(flour, produce) });
    const second = existingItem({ food: withAisle(butter, produce) });
    expect(groupByAisle([first, second])[0]!.items.map((item) => item.id)).toEqual([first.id, second.id]);
  });

  test("every ticked line sinks into one group at the foot, whatever its aisle", () => {
    const groups = groupByAisle([
      existingItem({ food: withAisle(flour, produce), ticked: true }),
      existingItem({ text: "Batteries" }),
      existingItem({ food: withAisle(butter, dairy), ticked: true }),
    ]);
    expect(groups.map((group) => group.name)).toEqual([UNASSIGNED_GROUP, TICKED_GROUP]);
    const last = groups[1]!;
    expect(last.ticked).toBe(true);
    expect(last.items).toHaveLength(2);
  });

  test("an empty list has no groups, and an empty group is never returned", () => {
    expect(groupByAisle([])).toEqual([]);
    expect(groupByAisle([existingItem({ food: withAisle(flour, produce) })]).map((group) => group.name)).toEqual(["Produce"]);
  });
});

describe("meals", () => {
  const TART = "a1a1a1a1-a1a1-4a1a-8a1a-a1a1a1a1a1a1";
  const CHICKEN = "b2b2b2b2-b2b2-4b2b-8b2b-b2b2b2b2b2b2";
  const tart = { recipeId: TART, recipeName: "Lemon tart", partName: "Mon 26 Oct", planDate: "2026-10-26" };
  const chicken = { recipeId: CHICKEN, recipeName: "Roast chicken", partName: "Wed 28 Oct", planDate: "2026-10-28" };
  let nextSourceId = 0;
  const sourceId = () => {
    nextSourceId += 1;
    return `5a5a5a5a-5a5a-4a5a-8a5a-${String(nextSourceId).padStart(12, "0")}`;
  };
  const source = (from: typeof tart, quantity: number | null, unit: typeof gram | null = null) =>
    shoppingItemSourceSchema.parse({ id: sourceId(), ...from, quantity, unit });

  test("a share in another unit is converted to the line's, and an old source with no unit is in the line's", () => {
    const convertible = {
      ...flour,
      conversions: [{ id: "aaaaaaaa-1111-4111-8111-111111111111", unitId: cup.id, quantity: 1, toUnitId: gram.id, toQuantity: 125 }],
    };
    const line = existingItem({
      quantity: 425,
      unit: gram,
      food: convertible,
      sources: [source(tart, 1, cup), source(tart, 50, null), source(chicken, 250, null)],
    });
    expect(mealsOf(line).map((meal) => meal.amount)).toEqual(["175 g", "250 g"]);
  });

  test("a share that cannot be said is left unsaid", () => {
    const line = existingItem({ quantity: 2, food: butter, sources: [source(tart, null), source(chicken, 1)] });
    expect(mealsOf(line)[0]!.amount).toBe("");
  });

  test("the same recipe on two days is two dishes; from its own page it is one, after the plan's", () => {
    const meals = shoppingMeals([
      existingItem({ quantity: 1, food: butter, sources: [{ ...source(tart, 1), planDate: null, partName: "" }] }),
      existingItem({ quantity: 2, food: flour, sources: [source({ ...tart, planDate: "2026-10-29", partName: "Thu 29 Oct" }, 1), source(tart, 1)] }),
    ]);
    expect(meals.map((meal) => [meal.name, meal.date])).toEqual([
      ["Lemon tart", "2026-10-26"],
      ["Lemon tart", "2026-10-29"],
      ["Lemon tart", null],
    ]);
    expect(new Set(meals.map((meal) => meal.key)).size).toBe(3);
  });

  test("a recipe deleted since is still one dish, by its copied name", () => {
    const meals = shoppingMeals([
      existingItem({ quantity: 1, food: butter, sources: [{ ...source(tart, 1), recipeId: null }] }),
      existingItem({ quantity: 1, food: flour, sources: [{ ...source(tart, 1), recipeId: null }] }),
    ]);
    expect(meals).toHaveLength(1);
    expect(meals[0]).toMatchObject({ name: "Lemon tart", total: 2 });
  });

  test("hand-typed lines and plain plan entries are no dish's", () => {
    const leftovers = existingItem({
      text: "Leftovers",
      sources: [shoppingItemSourceSchema.parse({ id: sourceId(), partName: "Tue 27 Oct", planDate: "2026-10-27" })],
    });
    expect(shoppingMeals([existingItem({ text: "Batteries" }), leftovers])).toEqual([]);
    expect(mealKeysOf(leftovers)).toEqual([]);
    expect(shoppingMeals([])).toEqual([]);
  });

  test("mealsOf names each dish a line is for once, in order, each with its share of a shared line", () => {
    const line = existingItem({
      quantity: 401,
      unit: gram,
      food: butter,
      sources: [
        { ...source(tart, 200, gram), recipeSlug: "lemon-tart" },
        source(chicken, 150, gram),
        source(tart, 50, gram),
        { ...source(tart, 1), planDate: null, partName: "" },
      ],
    });
    expect(mealsOf(line)).toEqual([
      { name: "Lemon tart", date: "2026-10-26", slug: "lemon-tart", amount: "250 g" },
      { name: "Roast chicken", date: "2026-10-28", slug: null, amount: "150 g" },
      { name: "Lemon tart", date: null, slug: null, amount: "1 g" },
    ]);
  });

  test("mealsOf says no amount for a line one dish has to itself, and no dish for a hand-typed line", () => {
    expect(mealsOf(existingItem({ quantity: 250, unit: gram, food: butter, sources: [source(tart, 200, gram), source(tart, 50, gram)] }))).toEqual([
      { name: "Lemon tart", date: "2026-10-26", slug: null, amount: "" },
    ]);
    expect(mealsOf(existingItem({ text: "Batteries" }))).toEqual([]);
  });

  test("shoppingMeals is the desktop's meals key: each dish once, in day order, with its photo and its lines left to buy", () => {
    const shared = existingItem({ quantity: 350, unit: gram, food: butter, sources: [source(chicken, 150, gram), source(tart, 200, gram)] });
    const flourLine = existingItem({
      quantity: 1,
      food: flour,
      ticked: true,
      sources: [{ ...source(tart, 1), recipeSlug: "lemon-tart", recipeImage: "tart.jpg" }],
    });
    const typed = existingItem({ text: "Batteries" });
    const meals = shoppingMeals([shared, flourLine, typed]);
    expect(meals).toEqual([
      { key: mealKeysOf(flourLine)[0], name: "Lemon tart", date: "2026-10-26", slug: "lemon-tart", image: "tart.jpg", left: 1, total: 2 },
      { key: mealKeysOf(shared)[0], name: "Roast chicken", date: "2026-10-28", slug: null, image: null, left: 1, total: 1 },
    ]);
    expect(mealKeysOf(shared)).toEqual([meals[1]!.key, meals[0]!.key]);
    expect(mealKeysOf(typed)).toEqual([]);
  });
});

describe("shoppingItemLabel", () => {
  test("a food line reads as amount then food, pluralised", () => {
    expect(shoppingItemLabel(existingItem({ quantity: 500, unit: gram, food: flour }))).toBe("500 g flour");
    expect(shoppingItemLabel(existingItem({ quantity: 2, food: bayLeaf }))).toBe("2 bay leaves");
  });

  test("no quantity drops the amount, and a free-text line is its own text", () => {
    expect(shoppingItemLabel(existingItem({ quantity: null, unit: gram, food: flour }))).toBe("flour");
    expect(shoppingItemLabel(existingItem({ text: "  Batteries  " }))).toBe("Batteries");
  });

  test("a count of the thing itself is bought whole: 0.75 onion is 1, 1.5 bay leaves is 2", () => {
    expect(shoppingItemLabel(existingItem({ quantity: 0.75, food: flour }))).toBe("1 flour");
    expect(shoppingItemLabel(existingItem({ quantity: 1.5, food: bayLeaf }))).toBe("2 bay leaves");
    expect(shoppingItemLabel(existingItem({ quantity: 3, food: bayLeaf }))).toBe("3 bay leaves");
    // A measured amount is left as it is.
    expect(shoppingItemLabel(existingItem({ quantity: 0.75, unit: cup, food: flour }))).toBe("¾ cup flour");
  });

  test("a thousand of a unit steps up to the unit a thousand of it make, when the household has one", () => {
    const kilogram = {
      ...gram,
      id: "eeeeeeee-0000-4000-8000-000000000001",
      name: "kilogram",
      pluralName: "kilograms",
      abbreviation: "kg",
      standardQuantity: 1000,
      standardUnitId: gram.id,
    };
    const tablespoonOfGrams = {
      ...gram,
      id: "eeeeeeee-0000-4000-8000-000000000002",
      name: "tablespoon",
      abbreviation: "tbsp",
      standardQuantity: 15,
      standardUnitId: gram.id,
    };
    const units = [gram, tablespoonOfGrams, kilogram];
    expect(shoppingItemLabel(existingItem({ quantity: 1000, unit: gram, food: flour }), units)).toBe("1 kg flour");
    expect(shoppingItemLabel(existingItem({ quantity: 1500, unit: gram, food: flour }), units)).toBe("1.5 kg flour");
    expect(shoppingItemLabel(existingItem({ quantity: 750, unit: gram, food: flour }), units)).toBe("750 g flour");
    // Without the household's kilogram there is nothing to step to.
    expect(shoppingItemLabel(existingItem({ quantity: 1500, unit: gram, food: flour }))).toBe("1500 g flour");
  });
});

describe("a range on the list", () => {
  test("buys the upper bound, so the household does not run short", () => {
    expect(amountToBuy({ quantity: 1, quantityMax: 2 })).toBe(2);
    expect(amountToBuy({ quantity: 1, quantityMax: null })).toBe(1);
    expect(amountToBuy({ quantity: null, quantityMax: null })).toBeNull();
    expect(ingredientAddition(pastryRow({ quantity: 600, quantityMax: 750 }), parentSource).quantity).toBe(750);
  });

  test("a whole recipe's ranged rows reach the list at their upper bound, scaled", () => {
    const tart = recipeSchema.parse({
      id: "c0000000-0000-4000-8000-000000000000",
      slug: "limes",
      name: "Limes",
      recipeServings: 2,
      parts: [
        {
          id: "d0000000-0000-4000-8000-000000000000",
          name: "",
          ingredients: [{ id: "e0000000-0000-4000-8000-000000000000", quantity: 1, quantityMax: 2, food: pastry }],
        },
      ],
      createdAt: "2026-11-08T00:00:00.000Z",
      updatedAt: "2026-11-08T00:00:00.000Z",
    });
    const additions = recipeAdditions(scaleRecipe(tart, 4), () => parentSource);
    expect(additions.map((addition) => addition.quantity)).toEqual([4]);
  });
});
