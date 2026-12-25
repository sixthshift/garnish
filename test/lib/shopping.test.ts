// One "Add to shopping list" tap (M31.3), driven through a fake writer: what
// the sheet's Add actually sends, and what the toast counts.
import { describe, expect, test } from "vitest";
import { noFacets, type Part, type Recipe, scaledForServings } from "../../src/domain/recipes/recipe";
import type { IngredientDefinition, Unit } from "../../src/domain/recipes/reference";
import { additionsFor, type ShoppingAdditionInput } from "../../src/domain/shopping/shopping";
import { addedCount, addedMessage, addToShoppingList, type ShoppingWriter } from "../../src/lib/shopping";

const definition = (name: string): IngredientDefinition => ({
  id: `definition-${name}`,
  name,
  pluralName: null,
  aliases: [],
  aisle: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
});

const gram: Unit = {
  id: "unit-g",
  name: "gram",
  pluralName: "grams",
  abbreviation: "g",
  useAbbreviation: true,
  fraction: false,
  portion: false,
  standardQuantity: null,
  standardUnitId: null,
};

const part = (name: string, ingredients: Part["ingredients"]): Part => ({ id: `part-${name || "main"}`, name, ingredients, steps: [] });

const FLOUR = {
  id: "ing-flour",
  quantity: 200,
  quantityMax: null,
  unit: gram,
  definition: definition("flour"),
  note: "",
  originalText: "",
  fixed: false,
  alternatives: [],
};
const LEMON = {
  id: "ing-lemon",
  quantity: 2,
  quantityMax: null,
  unit: null,
  definition: definition("lemon"),
  note: "",
  originalText: "",
  fixed: false,
  alternatives: [],
};

/** A 4-serving tart: 200 g flour in the pastry, 2 lemons in the filling. */
const tart: Recipe = {
  id: "recipe-tart",
  slug: "lemon-tart",
  name: "Lemon tart",
  description: "",
  image: null,
  rating: null,
  lastMade: null,
  recipeServings: 4,
  recipeYieldQuantity: 0,
  yieldUnit: null,
  recipeYield: "",
  prepTime: null,
  performTime: null,
  sourceUrl: null,
  favourite: false,
  facets: noFacets(),
  equipment: [],
  keeping: [],
  notes: [],
  tags: [],
  parts: [part("Pastry", [FLOUR]), part("Filling", [LEMON])],
  restyledAt: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

function fakeWriter(added = 0) {
  const sent = { calls: 0, additions: [] as ShoppingAdditionInput[] };
  const writer: ShoppingWriter = {
    addMerged: async (additions) => {
      sent.calls += 1;
      sent.additions.push(...additions);
      return { added };
    },
  };
  return { writer, sent };
}

describe("addedMessage", () => {
  test.each([
    [1, "1 item added"],
    [3, "3 items added"],
    [0, "0 items added"],
  ])("%i -> %s", (count, expected) => {
    expect(addedMessage(count)).toBe(expected);
  });
});

describe("addedCount", () => {
  test("counts the lines created plus the lines topped up", () => {
    expect(addedCount({ merges: [{ id: "a", quantity: 1, sources: [] }], additions: [{ text: "Milk" }, { text: "Bread" }] })).toBe(3);
  });
});

describe("addToShoppingList", () => {
  test("sends only the included rows, at the scaled quantities, by ids, with the recipe as source, in one call", async () => {
    // The page is showing 8 servings of a 4-serving recipe, and the lemons
    // have been tapped off in the sheet.
    const shown = scaledForServings(tart, 8);
    const additions = additionsFor(shown, new Set([LEMON.id]));
    const { writer, sent } = fakeWriter(1);

    expect(await addToShoppingList(additions, writer)).toBe(1);
    // One request: the server reads the list and merges, so nothing can land between a read and a write.
    expect(sent.calls).toBe(1);
    expect(sent.additions).toEqual([
      {
        quantity: 400, // 200 g at 4 servings, doubled
        unitId: "unit-g",
        definitionId: "definition-flour",
        originalText: "400 g flour",
        fixed: false,
        source: { recipeId: "recipe-tart", recipeName: "Lemon tart", partName: "Pastry", servings: 8, planDate: null },
      },
    ]);
  });

  test("answers the server's count of lines touched", async () => {
    const { writer } = fakeWriter(2);
    expect(await addToShoppingList(additionsFor(tart), writer)).toBe(2);
  });

  test("an empty batch writes nothing at all", async () => {
    const { writer, sent } = fakeWriter();
    expect(await addToShoppingList([], writer)).toBe(0);
    expect(sent.calls).toBe(0);
  });
});
