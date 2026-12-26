// The "Add to shopping list" sheet (M31.3): its pure row builders, and what
// AddToShoppingSheetContent renders.
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { SubRecipesProvider } from "../../../src/components/recipe/SubRecipes";
import { AddToShoppingSheetContent, addToShoppingTitle } from "../../../src/components/shopping/AddToShoppingSheetContent";
import type { Ingredient, Part, Recipe, SubRecipe } from "../../../src/domain/recipes/recipe";
import { noFacets } from "../../../src/domain/recipes/recipe";
import type { IngredientDefinition, Unit } from "../../../src/domain/recipes/reference";
import { additionsFor, additionsForWithSubRecipes, ingredientText, shoppingGroups } from "../../../src/domain/shopping/shopping";

const definition = (name: string, onHand = false, recipeId: string | null = null): IngredientDefinition => ({
  id: `definition-${name}`,
  name,
  pluralName: null,
  aliases: [],
  aisle: null,
  recipeId,
  checkIn: onHand ? "never" : null,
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

let n = 0;
function ingredient(overrides: Partial<Ingredient> = {}): Ingredient {
  n += 1;
  return {
    id: `ing-${n}`,
    quantity: null,
    quantityMax: null,
    unit: null,
    definition: null,
    note: "",
    originalText: "",
    fixed: false,
    alternatives: [],
    ...overrides,
  };
}

function part(name: string, ingredients: Ingredient[]): Part {
  return { id: `part-${name || "main"}`, name, ingredients, steps: [] };
}

function recipeWith(parts: Part[], recipeServings = 4): Recipe {
  return {
    id: "recipe-1",
    slug: "lemon-tart",
    name: "Lemon tart",
    description: "",
    image: null,
    rating: null,
    lastMade: null,
    recipeServings,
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
    parts,
    restyledAt: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

const flour = () => ingredient({ quantity: 400, unit: gram, definition: definition("flour") });
const salt = () => ingredient({ quantity: 1, definition: definition("salt", true) });
const freeText = () => ingredient({ originalText: "a splash of vanilla" });

describe("ingredientText", () => {
  test("prefers the original text", () => {
    expect(ingredientText(freeText())).toBe("a splash of vanilla");
  });

  test("falls back to the formatted line when there is no original", () => {
    expect(ingredientText(flour())).toContain("flour");
  });
});

describe("shoppingGroups", () => {
  test("keeps parts in order and drops the ones with nothing to buy", () => {
    const groups = shoppingGroups(recipeWith([part("Pastry", [flour()]), part("Filling", []), part("", [freeText()])]));
    expect(groups.map((g) => g.name)).toEqual(["Pastry", ""]);
  });

  test("keeps an on-hand ingredient: it reaches the list ticked", () => {
    const groups = shoppingGroups(recipeWith([part("", [flour(), salt()])]));
    expect(groups[0]!.ingredients.map((i) => i.definition?.name)).toEqual(["flour", "salt"]);
  });

  test("drops a row with neither an ingredient nor any text", () => {
    expect(shoppingGroups(recipeWith([part("", [ingredient()])]))).toEqual([]);
  });
});

describe("additionsFor", () => {
  test("stamps every row with the recipe, its part and the servings shown", () => {
    const additions = additionsFor(recipeWith([part("Pastry", [flour()])], 8));
    expect(additions).toHaveLength(1);
    expect(additions[0]!.quantity).toBe(400);
    expect(additions[0]!.source).toEqual({ recipeId: "recipe-1", recipeName: "Lemon tart", partName: "Pastry", servings: 8 });
  });

  test("a recipe with no servings recorded carries no scale on its sources", () => {
    expect(additionsFor(recipeWith([part("", [flour()])], 0))[0]!.source.servings).toBeNull();
  });

  test("excluded ids are left out", () => {
    const kept = flour();
    const dropped = ingredient({ quantity: 2, definition: definition("lemon") });
    const additions = additionsFor(recipeWith([part("", [kept, dropped])]), new Set([dropped.id]));
    expect(additions.map((a) => a.definition?.name)).toEqual(["flour"]);
  });
});

describe("additionsForWithSubRecipes", () => {
  const CHILD_ID = "recipe-hollandaise";
  const child: SubRecipe = { id: CHILD_ID, slug: "hollandaise", name: "Hollandaise", recipeServings: 2, recipeYieldQuantity: 200, yieldUnit: gram };
  const subRecipes = new Map([[CHILD_ID, child]]);

  const pastryRow = () => ingredient({ quantity: 100, unit: gram, definition: definition("hollandaise", false, CHILD_ID) });

  test("a row not marked expanded is unaffected, same as additionsFor", () => {
    const row = pastryRow();
    const recipe = recipeWith([part("", [row])]);
    expect(additionsForWithSubRecipes(recipe, new Set(), new Set(), subRecipes, {})).toEqual(additionsFor(recipe));
  });

  test("an expanded row with its child fetched contributes the child's rows instead, stamped with the child", () => {
    const row = pastryRow();
    const recipe = recipeWith([part("Filling", [row])]);
    const childDoc = recipeWith([part("", [flour()])], 1);
    const stampedChild: Recipe = { ...childDoc, id: CHILD_ID, name: "Hollandaise" };

    const additions = additionsForWithSubRecipes(recipe, new Set(), new Set([row.id]), subRecipes, { [row.id]: stampedChild });

    expect(additions).toHaveLength(1);
    expect(additions[0]!.definition?.name).toBe("flour");
    expect(additions[0]!.source).toEqual({ recipeId: CHILD_ID, recipeName: "Hollandaise", partName: "", servings: 1 });
  });

  test("an expanded row with no scale to derive (or no child fetched yet) falls back to the row itself", () => {
    const row = pastryRow();
    const recipe = recipeWith([part("", [row])]);

    const additions = additionsForWithSubRecipes(recipe, new Set(), new Set([row.id]), subRecipes, {});

    expect(additions).toHaveLength(1);
    expect(additions[0]!.definition?.name).toBe("hollandaise");
    expect(additions[0]!.source.recipeId).toBe(recipe.id);
  });
});

describe("addToShoppingTitle (critique #15c)", () => {
  const titled = (recipeYieldQuantity: number, recipeYield: string, name = "Lemon Tart") =>
    addToShoppingTitle({ name, recipeYieldQuantity, yieldUnit: null, recipeYield });

  test("names the recipe and the yield its rows are scaled to, worded as the recipe header words it", () => {
    expect(titled(8, "servings")).toBe("Add Lemon Tart (serves 8)");
    expect(titled(8, "slices")).toBe("Add Lemon Tart (makes 8 slices)");
  });

  test("a recipe with no yield is just its name", () => {
    expect(titled(0, "")).toBe("Add Lemon Tart");
  });
});

describe("AddToShoppingSheetContent render", () => {
  const render = (recipe: Recipe, busy = false) =>
    renderToString(<AddToShoppingSheetContent recipe={recipe} busy={busy} onAdd={() => {}} onCancel={() => {}} />);

  test("lists every ingredient, ticked to include, and marks the one assumed to be in the house", () => {
    const html = render(recipeWith([part("", [flour(), freeText(), salt()])]));
    expect(html).toContain("Add Lemon tart");
    expect(html.match(/data-testid="shopping-sheet-row"/g)).toHaveLength(3);
    expect(html.match(/>in the house</g)).toHaveLength(1);
    expect(html).toContain('data-included="true"');
    expect(html).not.toContain('data-included="false"');
    expect(html).toContain("a splash of vanilla");
  });

  test("shows the scaled amount, not the stored one", () => {
    expect(render(recipeWith([part("", [flour()])], 8))).toContain("400");
  });

  test("a multi-part recipe gets a heading per named part; the unnamed part gets none", () => {
    const html = render(recipeWith([part("Pastry", [flour()]), part("", [freeText()])]));
    expect(html).toContain("Pastry");
    expect(html).toContain('aria-label="Pastry"');
    expect(html.match(/<section/g)).toHaveLength(2);
  });

  test("offers Add and Cancel, with Add live", () => {
    const html = render(recipeWith([part("", [flour()])]));
    expect(html).toContain(">Add<");
    expect(html).toContain(">Cancel<");
  });

  test("a recipe with nothing to buy says so and cannot be added", () => {
    const html = render(recipeWith([part("", [ingredient()])]));
    expect(html).toContain("Nothing to add");
    expect(html).not.toContain('data-testid="shopping-sheet-row"');
    expect(html).toContain('disabled=""');
  });

  test("while adding, the buttons are disabled", () => {
    const html = render(recipeWith([part("", [flour()])]), true);
    expect(html).toContain("Adding…");
    expect(html).toContain("disabled");
  });
});

describe("AddToShoppingSheetContent render: sub-recipe rows (M32.5)", () => {
  const CHILD_ID = "recipe-hollandaise";
  const child: SubRecipe = { id: CHILD_ID, slug: "hollandaise", name: "Hollandaise", recipeServings: 2, recipeYieldQuantity: 200, yieldUnit: gram };

  const renderWithChild = (recipe: Recipe) =>
    renderToString(
      <SubRecipesProvider subRecipes={[child]}>
        <AddToShoppingSheetContent recipe={recipe} busy={false} onAdd={() => {}} onCancel={() => {}} />
      </SubRecipesProvider>
    );

  test("a row whose ingredient is made by a known recipe offers the child's ingredients instead", () => {
    const row = ingredient({ quantity: 100, unit: gram, definition: definition("hollandaise", false, CHILD_ID) });
    const html = renderWithChild(recipeWith([part("", [row])]));
    expect(html).toContain('data-testid="shopping-sheet-subrecipe-toggle"');
    expect(html).toContain("Add Hollandaise");
    expect(html).toContain("ingredients instead");
  });

  test("a plain row gets no such option", () => {
    const html = renderWithChild(recipeWith([part("", [flour()])]));
    expect(html).not.toContain('data-testid="shopping-sheet-subrecipe-toggle"');
  });
});
