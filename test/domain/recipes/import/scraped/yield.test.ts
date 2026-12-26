// What a page says a recipe makes, read as servings or as an amount.
import { describe, expect, test } from "vitest";
import { parseYield } from "../../../../../src/domain/recipes/import/scraped/yield";

describe("parseYield", () => {
  test.each([
    ["12 muffins", { servings: 12, yieldText: "muffins" }],
    ["4 servings", { servings: 4, yieldText: "" }],
    ["4 Servings", { servings: 4, yieldText: "" }],
    ["1 loaf", { servings: 1, yieldText: "loaf" }],
    ["4", { servings: 4, yieldText: "" }],
    [4, { servings: 4, yieldText: "" }],
    ["a big tray", { servings: 0, yieldText: "a big tray" }],
    [undefined, { servings: 0, yieldText: "" }],
  ])("%s", (value, expected) => {
    expect(parseYield(value)).toEqual(expected);
  });

  test.each([
    ["Makes 20", { servings: 20, yieldText: "" }],
    ["Serves 4", { servings: 4, yieldText: "" }],
    ["Makes 12 muffins", { servings: 12, yieldText: "muffins" }],
    ["Makes about 20 biscuits", { servings: 20, yieldText: "biscuits" }],
    ["Yields: 6", { servings: 6, yieldText: "" }],
    ["approximately 8 slices", { servings: 8, yieldText: "slices" }],
  ])("a leading verb is stripped: %s", (value, expected) => {
    // Found against BBC Good Food, which writes "Makes 20".
    expect(parseYield(value)).toEqual(expected);
  });

  test("a list prefers the entry that carries a number", () => {
    expect(parseYield(["a tray", "12 muffins"])).toEqual({ servings: 12, yieldText: "muffins" });
    expect(parseYield(["a tray", "Makes 20"])).toEqual({ servings: 20, yieldText: "" });
    expect(parseYield(["a tray", "a dish"])).toEqual({ servings: 0, yieldText: "a tray" });
  });
});
