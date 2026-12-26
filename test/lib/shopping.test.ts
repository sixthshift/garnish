// One "Add to shopping list" tap (M31.3), driven through a fake writer: what
// the sheet's Add actually sends, and what the toast counts.
import { describe, expect, test } from "vitest";
import { type Part, scaledForServings } from "../../src/domain/recipes/recipe";
import { additionsFor, type ShoppingAdditionInput } from "../../src/domain/shopping/shopping";
import { addedCount, addedMessage, addToShoppingList, type ShoppingWriter } from "../../src/lib/shopping";
import { makeDefinition, makeIngredient, makeRecipe, makeUnit } from "../helpers/recipe";

const definition = (name: string) => makeDefinition(name, { id: `definition-${name}` });

const gram = makeUnit("gram", { id: "unit-g" });

const part = (name: string, ingredients: Part["ingredients"]): Part => ({ id: `part-${name || "main"}`, name, ingredients, steps: [] });

const FLOUR = makeIngredient({ id: "ing-flour", quantity: 200, unit: gram, definition: definition("flour") });
const LEMON = makeIngredient({ id: "ing-lemon", quantity: 2, definition: definition("lemon") });

/** A 4-serving tart: 200 g flour in the pastry, 2 lemons in the filling. */
const tart = makeRecipe({ id: "recipe-tart", recipeServings: 4, parts: [part("Pastry", [FLOUR]), part("Filling", [LEMON])] });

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
