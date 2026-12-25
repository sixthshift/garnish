// The arithmetic of metric: a measure a model marked in braces, and a row's own amount. Finding a measure in plain text is
// the import rules' job (test/domain/recipes/import/houseLines.test.ts), and nothing here does it.
import { describe, expect, test } from "vitest";
import { markedInMetric, metricAmount } from "../../../../src/domain/recipes/form";

describe("markedInMetric", () => {
  test.each([
    ["Heat the oven to {350°F}", "Heat the oven to 177°C"],
    ["{350 F}", "177°C"],
    ["{350 degrees F}", "177°C"],
    ["cut into {1/2 inch} dice", "cut into 13 mm dice"],
    ["{1 1/2-inch} pieces", "4 cm pieces"],
    ["{½ in.} slices", "13 mm slices"],
    ["two {8 inch} tins", "two 20.5 cm tins"],
    ["Add {8 oz} of the butter", "Add 230 g of the butter"],
    ["{8 fl oz}", "240 ml"],
    ["{1 lb 2 oz}", "510 g"],
    ["{2-3 lb}", "910 g–1.4 kg"],
    ["{2–2 1/2 oz}", "55–70 g"],
    ["{8 or 9 inch}", "20.5 or 23 cm"],
    ["{350 to 375°F}", "177–191°C"],
    ["a {9 x 13 inch} tin", "a 23 x 33 cm tin"],
    ["a {9×5×3 inch} tin", "a 23 x 12.5 x 7.5 cm tin"],
    ["Lower the oven by {change of 25°F}", "Lower the oven by 14°C"],
    ["{1 quart} stock", "950 ml stock"],
    ["{350°F-375°F}", "177–191°C"],
    ["a {9 by 13 inch} tin", "a 23 x 33 cm tin"],
    ['{9" x 13"}', "23 x 33 cm"],
    ["{9-inch x 13-inch}", "23 x 33 cm"],
    ["{8- or 9-inch}", "20.5 or 23 cm"],
    ["{3- to 4-quart}", "2.8–3.8 l"],
    ["{about 2 inches}", "about 5 cm"],
    ["{1 inch thick}", "2.5 cm thick"],
    ["{1 pound and 2 ounces}", "510 g"],
    ["{12 fluid oz}", "350 ml"],
    ["{25°F change}", "14°C"],
    ["{1-1/2 lb}", "680 g"],
    ["{change of 25 to 50°F}", "14–28°C"],
    ["{change of 25°F-50°F}", "14–28°C"],
    ["gas 3/{325°F}/170°C", "gas 3/170°C"],
    ["170C ({325°F})", "170C"],
    ["{8 oz} (225 g) butter", "225 g butter"],
    ["{350°F}/220°C", "177°C/220°C"],
    ["{1 inch}/170 g", "2.5 cm/170 g"],
    ["{1/2 british pint}", "280 ml"],
    ["An {8 inch} tin", "A 20.5 cm tin"],
    ["a {3 1/4 inch} ring", "an 8.5 cm ring"],
    ["an {11 oz} jar", "a 310 g jar"],
    ["{1⁄2 inch}", "13 mm"],
  ])("%s is %s", (marked, metric) => expect(markedInMetric(marked)).toBe(metric));

  test("what is not marked is left, and a mark that cannot be read stays in its own words", () => {
    for (const text of ["Bake at 350°F", "2 cups", "a 9 x 13 inch tin"]) expect(markedInMetric(text)).toBe(text);
    expect(markedInMetric("{2 cups} of {a handful} at {gas 4}, {} {9 x 13}")).toBe("2 cups of a handful at gas 4,  9 x 13");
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
