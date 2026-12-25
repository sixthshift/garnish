import { describe, expect, test } from "vitest";
import {
  type DisplayDefinition,
  type DisplayIngredient,
  type DisplayUnit,
  formatIngredient,
  inflectIngredient,
} from "../../../../src/domain/recipes/ingredient/format";

const unit = (overrides: Partial<DisplayUnit>): DisplayUnit => ({
  name: "cup",
  pluralName: "cups",
  abbreviation: "cup",
  useAbbreviation: false,
  fraction: true,
  portion: false,
  ...overrides,
});

const cup = unit({});
const gram = unit({ name: "gram", pluralName: "grams", abbreviation: "g", useAbbreviation: true, fraction: false });
const tsp = unit({ name: "teaspoon", pluralName: "teaspoons", abbreviation: "tsp", useAbbreviation: true });
const clove = unit({ name: "clove", pluralName: "cloves", abbreviation: "clove" });
const slice = unit({ name: "slice", pluralName: "slices", abbreviation: "slice", portion: true });

const flour: DisplayDefinition = { name: "flour", pluralName: null };
const egg: DisplayDefinition = { name: "egg", pluralName: "eggs" };
const salt: DisplayDefinition = { name: "salt", pluralName: "" }; // empty plural falls back to the name
const garlic: DisplayDefinition = { name: "garlic", pluralName: null };
const blueberry: DisplayDefinition = { name: "blueberry", pluralName: "blueberries" };
const lemon: DisplayDefinition = { name: "lemon", pluralName: "lemons" };

const ingredient = (overrides: Partial<DisplayIngredient>): DisplayIngredient => ({
  quantity: null,
  unit: null,
  definition: null,
  note: "",
  originalText: "",
  ...overrides,
});

describe("inflectIngredient", () => {
  const definition = (quantity: number | null, u: DisplayUnit | null, f: DisplayDefinition | null) => {
    const tokens = inflectIngredient(ingredient({ quantity, unit: u, definition: f }));
    return tokens.raw ? tokens.text : tokens.definition;
  };

  describe("a bare count: singular at 1 or below, plural above", () => {
    test.each([
      [2, egg, "eggs"],
      [1.5, egg, "eggs"],
      [12, egg, "eggs"],
      [1, egg, "egg"],
      [0.5, egg, "egg"],
      // no amount reads as plural
      [0, egg, "eggs"],
      [null, egg, "eggs"],
    ])("%s x %o -> %s", (quantity, f, expected) => {
      expect(definition(quantity, null, f)).toBe(expected);
    });
  });

  describe("a measure: plural whatever the amount", () => {
    test.each([
      [1, cup, blueberry, "blueberries"],
      [0.5, cup, blueberry, "blueberries"],
      [2, cup, blueberry, "blueberries"],
      [1, gram, egg, "eggs"],
      [0.25, tsp, lemon, "lemons"],
    ])("%s %o x %o -> %s", (quantity, u, f, expected) => {
      expect(definition(quantity, u, f)).toBe(expected);
    });
  });

  describe("a portion: the ingredient stays singular", () => {
    test.each([
      [1, lemon, "lemon"],
      [2, lemon, "lemon"],
      [0.5, lemon, "lemon"],
    ])("%s slice x %o -> %s", (quantity, f, expected) => {
      expect(definition(quantity, slice, f)).toBe(expected);
    });
  });

  test("a unit without an amount is skipped, so the ingredient reads as a bare count", () => {
    expect(definition(null, slice, lemon)).toBe("lemons");
    expect(definition(0, cup, blueberry)).toBe("blueberries");
  });

  test("no plural: the name", () => {
    expect(definition(2, null, flour)).toBe("flour");
    expect(definition(null, null, flour)).toBe("flour");
    expect(definition(2, null, salt)).toBe("salt");
    expect(definition(1, cup, salt)).toBe("salt");
  });

  test("tokens: each piece formatted, none joined", () => {
    expect(inflectIngredient(ingredient({ quantity: 1.5, unit: cup, definition: blueberry, note: " washed " }))).toEqual({
      raw: false,
      quantity: "1½",
      unit: "cups",
      definition: "blueberries",
      note: "washed",
    });
    expect(inflectIngredient(ingredient({ unit: cup, definition: flour }))).toEqual({ raw: false, quantity: "", unit: "", definition: "flour", note: "" });
    expect(inflectIngredient(ingredient({}))).toEqual({ raw: false, quantity: "", unit: "", definition: "", note: "" });
  });

  test("no ingredient but an originalText: the raw line, verbatim", () => {
    expect(inflectIngredient(ingredient({ quantity: 2, unit: cup, note: "sifted", originalText: " a handful of basil " }))).toEqual({
      raw: true,
      text: "a handful of basil",
    });
  });
});

describe("formatIngredient", () => {
  describe("full lines", () => {
    test.each([
      [ingredient({ quantity: 1.5, unit: cup, definition: flour, note: "sifted" }), "1½ cups flour, sifted"],
      [ingredient({ quantity: 250, unit: gram, definition: flour }), "250 g flour"],
      [ingredient({ quantity: 2, unit: cup, definition: egg }), "2 cups eggs"],
      [ingredient({ quantity: 1, unit: cup, definition: blueberry }), "1 cup blueberries"], // a measure takes the plural at 1
      [ingredient({ quantity: 2, unit: slice, definition: lemon }), "2 slices lemon"], // a portion keeps the definition singular
      [ingredient({ quantity: 0.5, unit: tsp, definition: salt }), "½ tsp salt"],
      [ingredient({ quantity: 2, unit: clove, definition: garlic, note: "crushed" }), "2 cloves garlic, crushed"],
      [ingredient({ quantity: 1, unit: clove, definition: garlic }), "1 clove garlic"],
    ])("%o -> %s", (ing, expected) => {
      expect(formatIngredient(ing)).toBe(expected);
    });
  });

  describe("ingredient null, originalText present: the original line verbatim", () => {
    test("with a parsed amount, the amount is not prefixed", () => {
      const ing = ingredient({ quantity: 2, unit: cup, note: "sifted", originalText: "2 cups plain flour, sifted" });
      expect(formatIngredient(ing)).toBe("2 cups plain flour, sifted");
    });

    test("with nothing else parsed", () => {
      expect(formatIngredient(ingredient({ originalText: "a handful of fresh basil" }))).toBe("a handful of fresh basil");
    });

    test("the note is not appended twice", () => {
      const ing = ingredient({ note: "to taste", originalText: "salt to taste" });
      expect(formatIngredient(ing)).toBe("salt to taste");
    });

    test("surrounding whitespace is trimmed", () => {
      expect(formatIngredient(ingredient({ originalText: "  2 cups flour  " }))).toBe("2 cups flour");
    });

    test("an ingredient present ignores originalText", () => {
      const ing = ingredient({ quantity: 2, unit: cup, definition: flour, originalText: "2 cups plain flour" });
      expect(formatIngredient(ing)).toBe("2 cups flour");
    });

    test("whitespace-only originalText counts as absent", () => {
      expect(formatIngredient(ingredient({ quantity: 2, unit: cup, originalText: "   " }))).toBe("2 cups");
    });
  });

  describe("ingredient null, originalText null: amount and note only", () => {
    test.each([
      [ingredient({ quantity: 2, unit: cup, note: "water" }), "2 cups, water"],
      [ingredient({ quantity: 2, unit: cup }), "2 cups"],
      [ingredient({ quantity: 3, note: "large" }), "3, large"],
      [ingredient({ note: "to taste" }), "to taste"],
    ])("%o -> %s", (ing, expected) => {
      expect(formatIngredient(ing)).toBe(expected);
    });
  });

  describe("quantity null or 0: unit skipped, ingredient and note only", () => {
    test.each([
      [ingredient({ unit: tsp, definition: salt, note: "to taste" }), "salt, to taste"],
      [ingredient({ unit: cup, definition: flour }), "flour"],
      [ingredient({ quantity: 0, unit: cup, definition: egg }), "eggs"],
      [ingredient({ unit: cup, note: "for dusting" }), "for dusting"], // no definition either: unit still skipped
      [ingredient({ definition: egg }), "eggs"],
    ])("%o -> %s", (ing, expected) => {
      expect(formatIngredient(ing)).toBe(expected);
    });
  });

  describe("unit null: quantity and ingredient", () => {
    test.each([
      [ingredient({ quantity: 2, definition: egg }), "2 eggs"],
      [ingredient({ quantity: 1, definition: egg }), "1 egg"],
      [ingredient({ quantity: 1.5, definition: egg }), "1.5 eggs"], // no unit: decimals
      [ingredient({ quantity: 3, definition: egg, note: "beaten" }), "3 eggs, beaten"],
    ])("%o -> %s", (ing, expected) => {
      expect(formatIngredient(ing)).toBe(expected);
    });
  });

  test("note null: no trailing note or comma", () => {
    expect(formatIngredient(ingredient({ quantity: 2, unit: cup, definition: flour }))).toBe("2 cups flour");
    expect(formatIngredient(ingredient({ quantity: 2, unit: cup, definition: flour, note: "  " }))).toBe("2 cups flour");
  });

  test("everything null: empty string", () => {
    expect(formatIngredient(ingredient({}))).toBe("");
    expect(formatIngredient(ingredient({ quantity: 0 }))).toBe("");
  });

  test("is pure: the input is not mutated", () => {
    const ing = ingredient({ quantity: 1.5, unit: cup, definition: flour, note: "sifted" });
    const before = structuredClone(ing);
    formatIngredient(ing);
    expect(ing).toEqual(before);
  });
});

describe("a range", () => {
  const tbsp = unit({ name: "tablespoon", pluralName: "tablespoons", abbreviation: "tbsp", useAbbreviation: true });
  test.each([
    [{ quantity: 5, quantityMax: 6, unit: tbsp, definition: flour }, "5–6 tbsp flour"],
    [{ quantity: 600, quantityMax: 750, unit: gram, definition: flour }, "600–750 g flour"],
    [{ quantity: 1.5, quantityMax: 2, unit: cup, definition: flour }, "1½–2 cups flour"],
    [{ quantity: 0.5, quantityMax: 1, unit: cup, definition: blueberry }, "½–1 cup blueberries"],
    [{ quantity: 1, quantityMax: 2, unit: clove, definition: garlic }, "1–2 cloves garlic"],
    [{ quantity: 0.5, quantityMax: 1, unit: null, definition: lemon }, "0.5–1 lemon"],
    [{ quantity: 1, quantityMax: 2, unit: null, definition: lemon, note: "juiced" }, "1–2 lemons, juiced"],
  ])("%j reads %s", (row, line) => {
    expect(formatIngredient(ingredient(row))).toBe(line);
  });

  test("the upper bound decides the plural: one to two limes are limes, a cup or two is cups", () => {
    expect(inflectIngredient(ingredient({ quantity: 1, quantityMax: 2, unit: null, definition: lemon }))).toMatchObject({
      quantity: "1–2",
      definition: "lemons",
    });
    expect(inflectIngredient(ingredient({ quantity: 1, quantityMax: 2, unit: cup, definition: flour }))).toMatchObject({ quantity: "1–2", unit: "cups" });
  });

  test("no range, or one that does not rise, reads as one amount", () => {
    expect(formatIngredient(ingredient({ quantity: 2, quantityMax: null, unit: null, definition: lemon }))).toBe("2 lemons");
    expect(formatIngredient(ingredient({ quantity: 2, quantityMax: 2, unit: null, definition: lemon }))).toBe("2 lemons");
    expect(formatIngredient(ingredient({ quantity: 2, unit: null, definition: lemon }))).toBe("2 lemons");
  });

  test("bounds that round to the same text read as one", () => {
    expect(formatIngredient(ingredient({ quantity: 2, quantityMax: 2.001, unit: gram, definition: flour }))).toBe("2 g flour");
  });
});
