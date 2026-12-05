import type { Unit } from "./reference";

/**
 * A unit as the seed writes it: a name, and whatever else it says, the rest
 * left to the defaults. `standard` is its standard link by the base unit's
 * name — a kilogram is 1000 grams — which the seed turns into
 * `standardQuantity` and `standardUnitId`, so the shopping list joins and
 * converts the seeded units from the first week (039_unit_standard_links.sql
 * fills the same links into an older database). Australian metric measures: a
 * 20 ml tablespoon, a 250 ml cup.
 */
export type DefaultUnit = Partial<Omit<Unit, "id" | "standardQuantity" | "standardUnitId">> & {
  name: string;
  standard?: readonly [quantity: number, unit: string];
};

/** Default units, en-AU spelling. Fraction off for weights and volumes measured on a scale or jug; portion on for the two that cut one item. */
export const DEFAULT_UNITS: readonly DefaultUnit[] = [
  // metric
  { name: "gram", pluralName: "grams", abbreviation: "g", useAbbreviation: true, fraction: false },
  { name: "kilogram", pluralName: "kilograms", abbreviation: "kg", useAbbreviation: true, fraction: false, standard: [1000, "gram"] },
  { name: "millilitre", pluralName: "millilitres", abbreviation: "ml", useAbbreviation: true, fraction: false },
  { name: "litre", pluralName: "litres", abbreviation: "l", useAbbreviation: true, fraction: false, standard: [1000, "millilitre"] },
  // kitchen measures
  { name: "teaspoon", pluralName: "teaspoons", abbreviation: "tsp", useAbbreviation: true, fraction: true, standard: [5, "millilitre"] },
  { name: "tablespoon", pluralName: "tablespoons", abbreviation: "tbsp", useAbbreviation: true, fraction: true, standard: [20, "millilitre"] },
  { name: "cup", pluralName: "cups", abbreviation: "cup", useAbbreviation: false, fraction: true, standard: [250, "millilitre"] },
  // imperial
  { name: "ounce", pluralName: "ounces", abbreviation: "oz", useAbbreviation: true, fraction: false, standard: [28.35, "gram"] },
  { name: "pound", pluralName: "pounds", abbreviation: "lb", useAbbreviation: true, fraction: false, standard: [453.6, "gram"] },
  // counts
  { name: "pinch", pluralName: "pinches", abbreviation: "pinch", useAbbreviation: false, fraction: true },
  { name: "piece", pluralName: "pieces", abbreviation: "pc", useAbbreviation: false, fraction: true, portion: true },
  { name: "slice", pluralName: "slices", abbreviation: "slice", useAbbreviation: false, fraction: true, portion: true },
  { name: "clove", pluralName: "cloves", abbreviation: "clove", useAbbreviation: false, fraction: true },
  { name: "can", pluralName: "cans", abbreviation: "can", useAbbreviation: false, fraction: true },
  { name: "bunch", pluralName: "bunches", abbreviation: "bunch", useAbbreviation: false, fraction: true },
];
