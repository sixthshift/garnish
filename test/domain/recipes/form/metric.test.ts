// Measures put in metric: the ones a model captured in fields and named in the words by number, and an ingredient's amount.

import { describe, expect, test } from "vitest";
import { asGiven, type Measure, measureSchema, metricAmount, withMeasures } from "../../../../src/domain/recipes/form";

const measure = (kind: Measure["kind"], amounts: number[], unit: Measure["unit"], id = 1): Measure => ({ id, kind, amounts, unit });

describe("withMeasures", () => {
  test.each<[string, Measure, string, string]>([
    ["Heat the oven to {1}", measure("exact", [350], "fahrenheit"), "Heat the oven to 177°C", "350°F"],
    ["cut into {1} dice", measure("exact", [0.5], "inch"), "cut into 13 mm dice", "0.5 inch"],
    ["Add {1} of the butter", measure("exact", [8], "ounce"), "Add 230 g of the butter", "8 oz"],
    ["{1}", measure("exact", [1, 2], "pound and ounce"), "510 g", "1 lb 2 oz"],
    ["{1}", measure("exact", [8], "fluid ounce"), "240 ml", "8 fl oz"],
    ["{1}", measure("exact", [0.5], "british pint"), "280 ml", "0.5 british pint"],
    ["{1} stock", measure("exact", [1], "quart"), "950 ml stock", "1 quart"],
    ["{1}", measure("range", [2, 3], "pound"), "910 g–1.4 kg", "2–3 lb"],
    ["{1}", measure("range", [350, 375], "fahrenheit"), "177–191°C", "350–375°F"],
    ["a {1} tin", measure("choice", [8, 9], "inch"), "a 20.5 or 23 cm tin", "8 or 9 inch"],
    ["a {1} tin", measure("size", [9, 13], "inch"), "a 23 x 33 cm tin", "9 x 13 inch"],
    ["a {1} tin", measure("size", [9, 5, 3], "inch"), "a 23 x 12.5 x 7.5 cm tin", "9 x 5 x 3 inch"],
    ["Lower the oven by {1}", measure("change", [25], "fahrenheit"), "Lower the oven by 14°C", "a change of 25°F"],
    ["by {1}", measure("change", [25, 50], "fahrenheit"), "by 14–28°C", "a change of 25–50°F"],
    ["An {1} tin", measure("exact", [8], "inch"), "A 20.5 cm tin", "8 inch"],
    ["a {1} ring", measure("exact", [3.25], "inch"), "an 8.5 cm ring", "3.25 inch"],
  ])("%s of %j is %s", (text, one, metric, given) => {
    expect(withMeasures(text, [one])).toBe(metric);
    expect(asGiven(one)).toBe(given);
  });

  test("each place takes the measure of its own number, and one named twice is said twice", () => {
    const measures = [measure("exact", [8], "inch", 1), measure("exact", [350], "fahrenheit", 12)];
    expect(withMeasures("two {1} tins at {12}, or one {1} tin", measures)).toBe("two 20.5 cm tins at 177°C, or one 20.5 cm tin");
  });

  test("fields that make no measure are said as the author gave them, and a number not on the list stays to be found", () => {
    expect(withMeasures("{1}", [measure("size", [9, 13], "pound")])).toBe("9 x 13 lb");
    expect(withMeasures("{1}", [measure("range", [3, 2], "pound")])).toBe("3–2 lb");
    expect(withMeasures("Bake at {4}", [measure("exact", [350], "fahrenheit")])).toBe("Bake at {4}");
    expect(withMeasures("Bake at 350°F", [])).toBe("Bake at 350°F");
  });

  test("a unit or a kind there is no arithmetic for is refused", () => {
    expect(measureSchema.safeParse({ id: 1, kind: "exact", amounts: [2], unit: "cup" }).success).toBe(false);
    expect(measureSchema.safeParse({ id: 1, kind: "exact", amounts: [], unit: "inch" }).success).toBe(false);
  });
});

describe("metricAmount", () => {
  test("a British pint is a fifth more than an American one", () => {
    expect([metricAmount(1, null, "british pint"), metricAmount(1, null, "pint")]).toMatchObject([{ quantity: 570 }, { quantity: 470 }]);
  });

  test("an imperial weight or volume is metric, rounded, in one unit at both ends", () => {
    expect(metricAmount(8, null, "ounce")).toEqual({ quantity: 230, quantityMax: null, unit: "gram" });
    expect(metricAmount(3, null, "Pound")).toEqual({ quantity: 1.4, quantityMax: null, unit: "kilogram" });
    expect(metricAmount(2, 3, "pound")).toEqual({ quantity: 910, quantityMax: 1360, unit: "gram" });
    expect(metricAmount(2, null, "quart")).toEqual({ quantity: 1.9, quantityMax: null, unit: "litre" });
  });

  test("ends that round to one amount are no range, and no amount or another unit is nothing to convert", () => {
    expect(metricAmount(8, 8.1, "ounce")).toMatchObject({ quantity: 230, quantityMax: null });
    for (const [quantity, unit] of [
      [null, "ounce"],
      [0, "ounce"],
      [2, "cup"],
      [2, ""],
      [500, "gram"],
    ] as const)
      expect(metricAmount(quantity, null, unit)).toBeNull();
  });
});
