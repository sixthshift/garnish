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
import { shoppingItemLabel } from "../../../../src/domain/shopping/shopping/groups";
import { mergeIntoList as mergeAt, type ShoppingAddition, type ShoppingAdditionSource } from "../../../../src/domain/shopping/shopping/merge";

/** The moment every merge here runs at, unless a test about check-ins says another. */
const NOW = new Date("2026-12-22T00:00:00.000Z");
const mergeIntoList = (items: Parameters<typeof mergeAt>[0], additions: Parameters<typeof mergeAt>[1], now: Date = NOW) => mergeAt(items, additions, now);

import { type ShoppingItem, shoppingItemInputSchema, shoppingItemSchema, shoppingItemSourceSchema } from "../../../../src/domain/shopping/shopping/schema";
import { amountToBuy, recipeAdditions, subRecipeAdditions } from "../../../../src/domain/shopping/shopping/subRecipe";

const id = "11111111-1111-4111-8111-111111111111";
const stamp = "2026-09-13T00:00:00.000Z";

test("an input line fills in every default around its ingredient", () => {
  expect(shoppingItemInputSchema.parse({ definitionId: id })).toEqual({
    quantity: null,
    unitId: null,
    definitionId: id,
    text: "",
    ticked: false,
    assumed: false,
    sources: [],
  });
});

test("a line needs an ingredient or some text", () => {
  expect(shoppingItemInputSchema.safeParse({ text: "Batteries" }).success).toBe(true);
  expect(shoppingItemInputSchema.safeParse({ definitionId: id }).success).toBe(true);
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

test("a stored line parses with its nested ingredient and unit null and no sources", () => {
  const item = shoppingItemSchema.parse({
    id,
    position: 0,
    quantity: null,
    text: "Batteries",
    createdAt: stamp,
    updatedAt: stamp,
  });
  expect(item).toMatchObject({ definition: null, unit: null, ticked: false, sources: [] });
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
  image: null,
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
  image: null,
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
  image: null,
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
  image: null,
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
    definition: null,
    originalText: "",
    fixed: false,
    source: { recipeId: null, recipeName: "Lemon tart", partName: "", servings: 4 },
    ...overrides,
  };
}

describe("mergeIntoList", () => {
  test("an addition with the same ingredient and unit as an unticked item adds its quantity and appends its source", () => {
    const existing = existingItem({ quantity: 200, unit: gram, definition: flour });
    const plan = mergeIntoList([existing], [addition({ quantity: 50, unit: gram, definition: flour })]);

    expect(plan.additions).toEqual([]);
    expect(plan.merges).toHaveLength(1);
    expect(plan.merges[0]).toMatchObject({
      id: existing.id,
      quantity: 250,
      sources: [{ recipeName: "Lemon tart", quantity: 50 }],
    });
  });

  test("a ticked item is left alone and a new line is made", () => {
    const ticked = existingItem({ quantity: 200, unit: gram, definition: flour, ticked: true });
    const plan = mergeIntoList([ticked], [addition({ quantity: 50, unit: gram, definition: flour })]);

    expect(plan.merges).toEqual([]);
    expect(plan.additions).toHaveLength(1);
    expect(plan.additions[0]).toMatchObject({ definitionId: flour.id, unitId: gram.id, quantity: 50 });
  });

  test("a free-text addition never merges, even with an identical existing free-text line", () => {
    const existing = existingItem({ text: "Batteries" });
    const plan = mergeIntoList([existing], [addition({ originalText: "Batteries" })]);

    expect(plan.merges).toEqual([]);
    expect(plan.additions).toHaveLength(1);
    expect(plan.additions[0]).toMatchObject({ definitionId: null, text: "Batteries" });
  });

  test("an on-hand ingredient arrives as a new line already ticked", () => {
    const plan = mergeIntoList([], [addition({ quantity: 2, definition: garlic })]);

    expect(plan.merges).toEqual([]);
    expect(plan.additions).toEqual([
      {
        quantity: 2,
        unitId: null,
        definitionId: garlic.id,
        text: "",
        ticked: true,
        assumed: true,
        sources: [{ recipeId: null, recipeName: "Lemon tart", partName: "", servings: 4, quantity: 2, unitId: null, planDate: null }],
      },
    ]);
  });

  test("an on-hand ingredient joins its ticked line, and an unticked one first when there is one", () => {
    const tickedGarlic = existingItem({ quantity: 1, definition: garlic, ticked: true });
    expect(mergeIntoList([tickedGarlic], [addition({ quantity: 2, definition: garlic })]).merges).toMatchObject([{ id: tickedGarlic.id, quantity: 3 }]);

    const toBuy = existingItem({ quantity: 1, definition: garlic });
    const plan = mergeIntoList([tickedGarlic, toBuy], [addition({ quantity: 2, definition: garlic })]);
    expect(plan.merges).toMatchObject([{ id: toBuy.id, quantity: 3 }]);
    expect(plan.additions).toEqual([]);
  });

  test("an ingredient with a check-in is left out until it comes round, and is a line to buy from then on", () => {
    const cumin = { ...garlic, id: "abababab-abab-4bab-8bab-abababababab", name: "cumin", checkIn: "6m" as const, lastGotAt: "2026-10-01T00:00:00.000Z" };
    const added = [addition({ quantity: 2, definition: cumin })];

    expect(mergeIntoList([], added, new Date("2027-03-31T23:59:59.000Z")).additions).toMatchObject([{ definitionId: cumin.id, ticked: true, assumed: true }]);
    expect(mergeIntoList([], added, new Date("2027-04-01T00:00:00.000Z")).additions).toMatchObject([{ definitionId: cumin.id, ticked: false, assumed: false }]);
  });

  test("an ingredient given a length but not got since is listed: the clock starts at its first tick", () => {
    const cumin = { ...garlic, id: "abababab-abab-4bab-8bab-abababababab", name: "cumin", checkIn: "6m" as const, lastGotAt: null };
    expect(mergeIntoList([], [addition({ quantity: 2, definition: cumin })]).additions).toMatchObject([{ ticked: false, assumed: false }]);
  });

  test("an ingredient with no length is listed however lately it was got", () => {
    const onion = { ...garlic, id: "cdcdcdcd-cdcd-4dcd-8dcd-cdcdcdcdcdcd", name: "onion", checkIn: null, lastGotAt: NOW.toISOString() };
    expect(mergeIntoList([], [addition({ quantity: 2, definition: onion })]).additions).toMatchObject([{ ticked: false, assumed: false }]);
  });

  test("a text-only ingredient (no ingredient) becomes a free-text line with its originalText", () => {
    const plan = mergeIntoList([], [addition({ quantity: 1, originalText: "a pinch of this and that" })]);

    expect(plan.additions).toEqual([
      {
        quantity: null,
        unitId: null,
        definitionId: null,
        text: "a pinch of this and that",
        ticked: false,
        sources: [{ recipeId: null, recipeName: "Lemon tart", partName: "", servings: 4, quantity: null, unitId: null, planDate: null }],
      },
    ]);
  });

  test("a null-quantity ingredient addition never merges, even with a matching ingredient and unit", () => {
    const existing = existingItem({ quantity: null, unit: null, definition: flour });
    const plan = mergeIntoList([existing], [addition({ quantity: null, definition: flour })]);

    expect(plan.merges).toEqual([]);
    expect(plan.additions).toHaveLength(1);
    expect(plan.additions[0]).toMatchObject({ definitionId: flour.id, quantity: null });
  });

  test("fixed amounts for the same ingredient and unit add up like any other: three lasagnes' butter for the dish is one line", () => {
    const tbsp = { ...cup, id: "77777777-7777-4777-8777-777777777777", name: "tablespoon", abbreviation: "tbsp" };
    const fixedButter = (recipeName: string) =>
      addition({ quantity: 1, unit: tbsp, definition: butter, fixed: true, source: { recipeId: null, recipeName, partName: "", servings: 4 } });
    const plan = mergeIntoList([], [fixedButter("Lasagne"), fixedButter("Lasagne"), fixedButter("Lasagne")]);

    expect(plan.additions).toHaveLength(1);
    expect(plan.additions[0]).toMatchObject({ definitionId: butter.id, unitId: tbsp.id, quantity: 3 });
    expect(plan.additions[0]!.sources).toHaveLength(3);

    const existing = existingItem({ quantity: 1, unit: cup, definition: bayLeaf });
    const merged = mergeIntoList([existing], [addition({ quantity: 1, unit: cup, definition: bayLeaf, fixed: true })]);
    expect(merged.merges).toMatchObject([{ id: existing.id, quantity: 2 }]);
  });

  test("two additions with the same ingredient and unit and no existing line merge into one new line", () => {
    const plan = mergeIntoList(
      [],
      [
        addition({ quantity: 200, unit: gram, definition: flour }),
        addition({ quantity: 50, unit: gram, definition: flour, source: { recipeId: null, recipeName: "Scones", partName: "", servings: 8 } }),
      ]
    );

    expect(plan.additions).toHaveLength(1);
    expect(plan.additions[0]).toMatchObject({ definitionId: flour.id, unitId: gram.id, quantity: 250 });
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
        addition({ quantity: 1, unit: cup, definition: convertibleFlour }),
        addition({ quantity: 300, unit: gram, definition: convertibleFlour, source: { recipeId: null, recipeName: "Scones", partName: "", servings: 8 } }),
      ]
    );

    expect(plan.additions).toHaveLength(1);
    // 1 cup -> 125 g, plus the 300 g addition: 425 g, in the metric unit.
    expect(plan.additions[0]).toMatchObject({ definitionId: convertibleFlour.id, unitId: gram.id, quantity: 425 });
  });

  test("an addition merges into an existing persisted line's unit even when the addition's unit differs but converts", () => {
    const convertibleFlour = {
      ...flour,
      conversions: [{ id: "aaaaaaaa-2222-4222-8222-222222222222", unitId: cup.id, quantity: 1, toUnitId: gram.id, toQuantity: 125 }],
    };
    const existing = existingItem({ quantity: 100, unit: gram, definition: convertibleFlour });
    const plan = mergeIntoList([existing], [addition({ quantity: 1, unit: cup, definition: convertibleFlour })]);

    expect(plan.additions).toEqual([]);
    expect(plan.merges).toHaveLength(1);
    // The stored line stays in grams (a merge can't change a persisted unit): 100 + 125.
    expect(plan.merges[0]).toMatchObject({ id: existing.id, quantity: 225 });
  });

  test("a whole recipe at scale 2: merges an overlapping ingredient into the list, ticks the on-hand one, keeps fixed apart", () => {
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
            { id: "30000000-0000-4000-8000-000000000000", quantity: 100, unit: gram, definition: flour },
            { id: "40000000-0000-4000-8000-000000000000", quantity: 20, unit: gram, definition: butter },
            { id: "50000000-0000-4000-8000-000000000000", quantity: 1, unit: null, definition: garlic },
            { id: "60000000-0000-4000-8000-000000000000", quantity: 1, unit: cup, definition: bayLeaf, fixed: true },
          ],
        },
        {
          id: "70000000-0000-4000-8000-000000000000",
          name: "Topping",
          ingredients: [{ id: "80000000-0000-4000-8000-000000000000", quantity: 50, unit: gram, definition: flour }],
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
      definition: ingredient.definition,
      originalText: ingredient.originalText,
      fixed: ingredient.fixed,
      source: { recipeId: recipe.id, recipeName: recipe.name, partName: "", servings: scaled.recipeServings },
    }));

    const existingFlour = existingItem({ quantity: 100, unit: gram, definition: flour });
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
    expect(plan.additions.find((a) => a.definitionId === butter.id)).toMatchObject({ quantity: 40, ticked: false });
    expect(plan.additions.find((a) => a.definitionId === bayLeaf.id)).toMatchObject({ quantity: 1, ticked: false });
    expect(plan.additions.find((a) => a.definitionId === garlic.id)).toMatchObject({ quantity: 2, ticked: true });
  });
});

// --- subRecipeAdditions (M32.5) ----------------------------------------------

const CHILD_ID = "12121212-1212-4212-8212-121212121212";

/** A definition made by the child recipe: "2 cups of pastry" links here. */
const pastry = {
  id: "56565656-5656-4565-8565-565656565656",
  name: "pastry",
  pluralName: null,
  aliases: [],
  aisle: null,
  recipeId: CHILD_ID,
  checkIn: null,
  lastGotAt: null,
  image: null,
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
    definition: pastry,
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
          { id: "a0000000-0000-4000-8000-000000000000", quantity: 100, unit: gram, definition: flour },
          { id: "b0000000-0000-4000-8000-000000000000", quantity: 1, unit: null, definition: garlic },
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
    expect(additions[1]!.definition?.checkIn).toBe("never");
    expect(additions[0]).toMatchObject({
      quantity: 100,
      unit: gram,
      definition: flour,
      fixed: false,
      source: { recipeId: CHILD_ID, recipeName: "Sweet pastry", partName: "", servings: 2 },
    });
  });

  test("an underivable scale adds the ingredient itself as a line, stamped with the parent", () => {
    // No quantity on the row: nothing to relate to the child's yield.
    const additions = subRecipeAdditions(pastryRow({ quantity: null }), sweetPastry, childDoc(2), parentSource);

    expect(additions).toEqual([{ quantity: null, unit: gram, definition: pastry, originalText: expect.any(String), fixed: false, source: parentSource }]);
  });

  test("a ranged row makes enough of the child for its upper bound", () => {
    // 250–500 g of pastry: the whole 500 g yield, all 4 servings.
    expect(subRecipeScale(pastryRow({ quantityMax: 500 }), sweetPastry)).toBe(4);
    const additions = subRecipeAdditions(pastryRow({ quantityMax: 500 }), sweetPastry, null, parentSource);
    expect(additions[0]!.quantity).toBe(500);
  });

  test("a child not fetched yet also falls back to the ingredient line, not an empty result", () => {
    const additions = subRecipeAdditions(pastryRow(), sweetPastry, null, parentSource);

    expect(additions).toHaveLength(1);
    expect(additions[0]!.definition).toBe(pastry);
    expect(additions[0]!.source).toEqual(parentSource);
  });
});

// --- Reading the list (M31.4) ------------------------------------------------

describe("shoppingItemLabel", () => {
  test("an ingredient line reads as amount then ingredient, pluralised", () => {
    expect(shoppingItemLabel(existingItem({ quantity: 500, unit: gram, definition: flour }))).toBe("500 g flour");
    expect(shoppingItemLabel(existingItem({ quantity: 2, definition: bayLeaf }))).toBe("2 bay leaves");
  });

  test("no quantity drops the amount, and a free-text line is its own text", () => {
    expect(shoppingItemLabel(existingItem({ quantity: null, unit: gram, definition: flour }))).toBe("flour");
    expect(shoppingItemLabel(existingItem({ text: "  Batteries  " }))).toBe("Batteries");
  });

  test("a count of the thing itself is bought whole: 0.75 onion is 1, 1.5 bay leaves is 2", () => {
    expect(shoppingItemLabel(existingItem({ quantity: 0.75, definition: flour }))).toBe("1 flour");
    expect(shoppingItemLabel(existingItem({ quantity: 1.5, definition: bayLeaf }))).toBe("2 bay leaves");
    expect(shoppingItemLabel(existingItem({ quantity: 3, definition: bayLeaf }))).toBe("3 bay leaves");
    // A measured amount is left as it is.
    expect(shoppingItemLabel(existingItem({ quantity: 0.75, unit: cup, definition: flour }))).toBe("¾ cup flour");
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
    expect(shoppingItemLabel(existingItem({ quantity: 1000, unit: gram, definition: flour }), units)).toBe("1 kg flour");
    expect(shoppingItemLabel(existingItem({ quantity: 1500, unit: gram, definition: flour }), units)).toBe("1.5 kg flour");
    expect(shoppingItemLabel(existingItem({ quantity: 750, unit: gram, definition: flour }), units)).toBe("750 g flour");
    // Without the household's kilogram there is nothing to step to.
    expect(shoppingItemLabel(existingItem({ quantity: 1500, unit: gram, definition: flour }))).toBe("1500 g flour");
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
          ingredients: [{ id: "e0000000-0000-4000-8000-000000000000", quantity: 1, quantityMax: 2, definition: pastry }],
        },
      ],
      createdAt: "2026-11-08T00:00:00.000Z",
      updatedAt: "2026-11-08T00:00:00.000Z",
    });
    const additions = recipeAdditions(scaleRecipe(tart, 4), () => parentSource);
    expect(additions.map((addition) => addition.quantity)).toEqual([4]);
  });
});
