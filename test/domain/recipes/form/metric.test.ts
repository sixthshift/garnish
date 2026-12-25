// Measures put in metric: the ones a model put in braces in its words, and an ingredient's amount.

import { describe, expect, test } from "vitest";
import { metricAmount, withMeasures } from "../../../../src/domain/recipes/form";

describe("withMeasures", () => {
  test.each<[string, string, string]>([
    ["Heat the oven to {350 fahrenheit}", "Heat the oven to 177°C", "350°F"],
    ["cut into {1/2 inch} dice", "cut into 13 mm dice", "0.5 inch"],
    ["Add {8 ounce} of the butter", "Add 230 g of the butter", "8 oz"],
    ["{1 pound 2 ounce}", "510 g", "1 lb 2 oz"],
    ["{8 fluid ounce}", "240 ml", "8 fl oz"],
    ["{½ british pint}", "280 ml", "0.5 british pint"],
    ["{1 quart} stock", "950 ml stock", "1 quart"],
    ["{2-3 pound}", "910 g–1.4 kg", "2–3 lb"],
    ["{350 to 375 fahrenheit}", "177–191°C", "350–375°F"],
    ["{1-1/2 inch}", "4 cm", "1.5 inch"],
    ["{1/2-3/4 inch}", "13–19 mm", "0.5–0.75 inch"],
    ["a {8 or 9 inch} tin", "a 20.5 or 23 cm tin", "8 or 9 inch"],
    ["a {9 x 13 inch} tin", "a 23 x 33 cm tin", "9 x 13 inch"],
    ["a {9x5x3 inch} tin", "a 23 x 12.5 x 7.5 cm tin", "9 x 5 x 3 inch"],
    // What a real model wrote for two tins, though it is asked for one measure to a pair of braces.
    ["a {8 x 4 or 9 x 5 inch} tin", "a 20.5 x 10 cm or 23 x 12.5 cm tin", "8 x 4 inch or 9 x 5 inch"],
    ["Lower the oven by {change 25 fahrenheit}", "Lower the oven by 14°C", "a change of 25°F"],
    ["by {change 25-50 fahrenheit}", "by 14–28°C", "a change of 25–50°F"],
    ["An {8 inch} tin", "A 20.5 cm tin", "8 inch"],
    ["a {3.25 inch} ring", "an 8.5 cm ring", "3.25 inch"],
    ["at {350°F}, {3 lbs} in {2 inches}", "at 177°C, 1.4 kg in 5 cm", "2 inch"],
  ])("%s is %s", (text, metric, given) => {
    expect(withMeasures(text)).toBe(metric);
    const seen: string[] = [];
    withMeasures(text, (figure) => String(seen.push(figure)));
    expect(seen.at(-1)).toBe(given);
  });

  test("one there is no arithmetic for is said as the author gave it, and braces that hold no measure stay to be found", () => {
    expect(withMeasures("{9 x 13 pound}")).toBe("9 x 13 lb");
    expect(withMeasures("{3-2 pound}")).toBe("3–2 lb");
    for (const said of ["{1}", "{2 cup}", "{180 celsius}", "{warm}", "{}", "350°F"]) expect(withMeasures(`Bake at ${said}`)).toBe(`Bake at ${said}`);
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
