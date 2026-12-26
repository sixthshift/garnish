// An amount, a unit and an ingredient's name as they are typed and matched.
import { describe, expect, test } from "vitest";
import {
  addIngredient,
  definitionReference,
  emptyDraft,
  filterUnits,
  matchUnit,
  newIngredient,
  parseQuantity,
  parseQuantityRange,
  quantityText,
  unitReference,
  updateIngredient,
  validateDraft,
} from "../../../../src/domain/recipes/draft";
import { makeDefinition, makeDefinitionRow, makeUnit } from "../../../helpers/recipe";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const gram = makeUnit("gram");
const cup = {
  ...gram,
  id: "ffffffff-ffff-4fff-8fff-ffffffffffff",
  name: "cup",
  pluralName: "cups",
  abbreviation: "",
  useAbbreviation: false,
  fraction: true,
  portion: false,
};
const units = [gram, cup];

describe("parseQuantity", () => {
  test.each([
    ["", null],
    ["   ", null],
    ["1/2", 0.5],
    ["1 1/2", 1.5],
    ["1  1/2", 1.5],
    ["0.5", 0.5],
    [".5", 0.5],
    ["2", 2],
    ["2.", 2],
    ["abc", null],
    ["1/0", null],
    ["1 1", null],
    ["½", 0.5],
    ["1½", 1.5],
    ["2 ¾", 2.75],
    ["-1", -1],
    ["-1/2", -0.5],
    ["1.5.2", null],
  ])("parseQuantity(%j) -> %s", (text, expected) => {
    expect(parseQuantity(text)).toBe(expected);
  });

  test.each([
    ["5–6", { quantity: 5, quantityMax: 6 }],
    ["5-6", { quantity: 5, quantityMax: 6 }],
    ["5 - 6", { quantity: 5, quantityMax: 6 }],
    ["1½ to 2", { quantity: 1.5, quantityMax: 2 }],
    ["1/2-1", { quantity: 0.5, quantityMax: 1 }],
    ["6–5", { quantity: 6, quantityMax: 5 }],
    ["5", { quantity: 5, quantityMax: null }],
    ["-1", { quantity: -1, quantityMax: null }],
    ["5-", { quantity: null, quantityMax: null }],
    ["5-x", { quantity: null, quantityMax: null }],
    ["", { quantity: null, quantityMax: null }],
  ])("parseQuantityRange(%j)", (text, expected) => {
    expect(parseQuantityRange(text)).toEqual(expected);
  });

  test("quantityText shows a range with an en dash", () => {
    expect(quantityText(5, 6)).toBe("5–6");
    expect(quantityText(5, null)).toBe("5");
    expect(parseQuantityRange(quantityText(1.5, 2))).toEqual({ quantity: 1.5, quantityMax: 2 });
  });

  test("a range the wrong way round is refused on save, on the quantity field", () => {
    const draft = emptyDraft();
    draft.name = "Limes";
    draft.parts[0]!.ingredients = [{ ...newIngredient(), quantity: 6, quantityMax: 5, originalText: "limes" }];
    const result = validateDraft(draft);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors["parts.0.ingredients.0.quantity"]).toBe("The second amount must be more than the first");
  });

  test("quantityText is the inverse for committed values", () => {
    expect(quantityText(null)).toBe("");
    expect(quantityText(undefined)).toBe("");
    expect(quantityText(1.5)).toBe("1.5");
    expect(quantityText(0)).toBe("0");
  });
});

describe("ingredientReference and unitReference", () => {
  test("a listDefinitions row becomes a document ingredient with a null aisle", () => {
    const ref = definitionReference(makeDefinitionRow("Flour", { id: gram.id, aliases: ["plain flour"], aisleId: "aisle-1" }));
    expect(ref).toEqual(makeDefinition("Flour", { id: gram.id, aliases: ["plain flour"] }));
  });

  test("a name alone becomes a new reference with defaults and a client uuid", () => {
    const ref = definitionReference({ name: "  yeast " });
    expect(ref).toMatchObject({
      name: "yeast",
      pluralName: null,
      aliases: [],
      aisle: null,
      recipeId: null,
      checkIn: null,
      lastGotAt: null,
      image: null,
      conversions: [],
    });
    expect(ref.id).toMatch(UUID);
    const unit = unitReference(" handful ");
    expect(unit).toMatchObject({
      name: "handful",
      pluralName: null,
      abbreviation: "",
      useAbbreviation: false,
      fraction: true,
      portion: false,
      standardQuantity: null,
      standardUnitId: null,
    });
    expect(unit.id).toMatch(UUID);
  });

  test("both pass the document schema inside a recipe", () => {
    const draft = updateIngredient(addIngredient({ ...emptyDraft(), name: "Toast" }, 0), 0, 0, {
      definition: definitionReference({ name: "bread" }),
      unit: unitReference("slice"),
    });
    expect(validateDraft(draft).ok).toBe(true);
  });
});

describe("matchUnit and filterUnits", () => {
  test("matchUnit matches name, abbreviation or plural, ignoring case", () => {
    expect(matchUnit(units, "GRAM")).toBe(gram);
    expect(matchUnit(units, "g")).toBe(gram);
    expect(matchUnit(units, "cups")).toBe(cup);
    expect(matchUnit(units, "")).toBeUndefined();
    expect(matchUnit(units, "gra")).toBeUndefined();
  });

  test("filterUnits is a case-insensitive substring over the same fields; blank is everything", () => {
    expect(filterUnits(units, "")).toEqual(units);
    expect(filterUnits(units, "GR")).toEqual([gram]);
    expect(filterUnits(units, "cups")).toEqual([cup]);
    expect(filterUnits(units, "zzz")).toEqual([]);
  });
});
