// An imported recipe's lines put in the household's terms where there is no model to do it (`readWhole.ts`): an imperial
// amount with no metric twin beside it is converted, and a line that is two ingredients, joined by "+" or sharing an
// amount, becomes two lines. Pure, and safe to run twice: a converted line has no imperial left. With a model these never
// run: it reads the author's own words and says what is a measure, and only the arithmetic (`form/metric.ts`) is shared.
// Nobody reads after these, so a line they cannot be sure of is left alone.

import { bothInMetric, degreesApart, type ImperialUnit, IN_METRIC, NUMBER, numberOf, poundsAndOunces, sidesInMetric } from "../form";
import type { ScrapedRecipe } from "./scraped/types";

const CELSIUS = /\d\s*(?:°|º|degrees?\s*)?\s*C\b/i;

/** Several tins, after a size: what is before the "x" is then how many. */
const TINS = /^\s*(?:[a-z-]+\s+){0,3}(?:tins|pans|dishes|moulds|molds|rounds|cakes)\b/i;

type Measure = {
  name: ImperialUnit;
  /** The imperial unit, after the number. */
  unit: RegExp;
  /** A metric amount of the same kind, which beside it makes the imperial one its twin. */
  twin: RegExp;
  /** The least value it is read as; a bare "F" is a temperature only on a number an oven has. */
  from?: number;
};

const MEASURES: Measure[] = [
  { name: "fluid ounce", unit: /(?:fl\.?\s*oz|fluid\s+ounces?)\b/, twin: /\d\s*(?:ml|millilitres?|l|litres?)\b/i },
  { name: "pound", unit: /(?:lbs?|pounds?)\b/, twin: /\d\s*(?:g|kg|grams?|kilograms?)\b/i },
  { name: "ounce", unit: /(?:oz|ounces?)\b/, twin: /\d\s*(?:g|kg|grams?|kilograms?)\b/i },
  { name: "pint", unit: /(?:pints?)\b/, twin: /\d\s*(?:ml|l|litres?)\b/i },
  { name: "quart", unit: /(?:quarts?)\b/, twin: /\d\s*(?:ml|l|litres?)\b/i },
  { name: "gallon", unit: /(?:gallons?)\b/, twin: /\d\s*(?:ml|l|litres?)\b/i },
  {
    name: "inch",
    unit: /(?:inch(?:es)?\b|″|["”](?=\s+(?:round|square|cake|pie|tart|loaf|springform|pans?|tins?|skillet|dish|circles?)\b))/,
    twin: /\d\s*(?:mm|cm)\b/i,
  },
  { name: "fahrenheit", unit: /(?:°|º|degrees?\s*)\s*F(?:ahrenheit)?\b/, twin: CELSIUS },
  { name: "fahrenheit", unit: /F\b/, twin: CELSIUS, from: 100 },
];

/** Pounds and ounces said together, "1 lb 2 oz": one amount. */
const POUNDS_AND_OUNCES = new RegExp(String.raw`(${NUMBER})[\s-]*(?:lbs?|pounds?)\b\.?,?\s*(?:and\s+)?(${NUMBER})[\s-]*(?:oz|ounces?)\b`, "gi");

/** A change of temperature, "lower the oven by 25°F", which has no 32 in it. */
const DEGREES_BY = new RegExp(String.raw`\bby\s+(${NUMBER})\s*(?:°|º|degrees?\s*)?\s*F\b`, "gi");

/** A size of two or three sides, the inches said once at the end or on each: "9x13-inch", "9-by-13-inch", `9" x 5"`. */
const INCH = String.raw`[\s-]*(?:inch(?:es)?\b|["”″])`;
const SIDES = new RegExp(String.raw`(${NUMBER})(?:${INCH})?[\s-]*(?:x|×|by)[\s-]*(${NUMBER})(?:(?:${INCH})?[\s-]*(?:x|×|by)[\s-]*(${NUMBER}))?${INCH}`, "gi");

/** How far either side of an imperial amount a metric twin may sit: "(¼-inch/6mm thick)", "1 lb / 500g". */
const NEAR = 14;

/**
 * Every imperial amount in `text` that has no metric twin beside it, in
 * metric: "3 pounds beef chuck" is "1.4 kg beef chuck", "325°F" is "163°C",
 * "cut into 2-inch pieces" is "cut into 5 cm pieces". A range converts both
 * ends ("1.2 - 1.5 lb" is "540–680 g"), and so does a choice ("an 8- or 9-inch
 * tin"). A size converts every side ("9x13-inch" is "23 x 33 cm"). An amount written beside its metric
 * twin is left for the house style, which keeps the metric one.
 */
export function metricText(text: string): string {
  const twinned = (twin: RegExp, match: string, offset: number, whole: string) =>
    twin.test(whole.slice(Math.max(0, offset - NEAR), offset)) || twin.test(whole.slice(offset + match.length, offset + match.length + NEAR));
  let out = text
    // The full stop of "8 oz. pasta" is the abbreviation's, and goes with it; one before a capital ends a sentence.
    .replace(/\b([Oo][Zz]|[Ll][Bb][Ss]?)\.(?=\)|\s+[\p{Ll}(])/gu, "$1")
    .replace(POUNDS_AND_OUNCES, (match, pounds: string, ounces: string, offset: number, whole: string) =>
      twinned(/\d\s*(?:g|kg|grams?|kilograms?)\b/i, match, offset, whole) ? match : poundsAndOunces(numberOf(pounds), numberOf(ounces))
    )
    .replace(DEGREES_BY, (match, value: string, offset: number, whole: string) =>
      twinned(CELSIUS, match, offset, whole) ? match : `by ${degreesApart(numberOf(value))}`
    )
    .replace(SIDES, (match, ...found: unknown[]) => {
      const [offset, whole] = found.slice(3) as [number, string];
      if (twinned(/\d\s*(?:mm|cm)\b/i, match, offset, whole)) return match;
      const sides = (found.slice(0, 3) as (string | undefined)[]).filter((side) => side !== undefined);
      // "2 x 8-inch tins" is two tins: the count stays, and the inches are converted below.
      if (sides.length === 2 && numberOf(sides[0]!) <= 6 && TINS.test(whole.slice(offset + match.length))) return match;
      return sidesInMetric(sides.map(numberOf));
    });
  for (const measure of MEASURES) {
    const pattern = new RegExp(String.raw`(${NUMBER})(?:(\s*[-–]\s*|[\s-]*\bto\b\s*|[\s-]*\bor\b\s*)(${NUMBER}))?([\s-]*${measure.unit.source})`, "gi");
    out = out.replace(pattern, (match, low: string, joint: string | undefined, high: string | undefined, _unit: string, offset: number, whole: string) => {
      if (twinned(measure.twin, match, offset, whole) || numberOf(low) < (measure.from ?? 0)) return match;
      if (high === undefined) return IN_METRIC[measure.name](numberOf(low));
      // "4 - 3/4-inch slices" goes down, so it is a count and a size, not a range.
      if (numberOf(high) < numberOf(low)) return `${low}${joint}${IN_METRIC[measure.name](numberOf(high))}`;
      return bothInMetric(measure.name, numberOf(low), numberOf(high), /or/i.test(joint!));
    });
  }
  return out;
}

/** The units a line may give its amount in, as recipes write them. */
const UNIT = String.raw`(?:cups?|tablespoons?|tbsps?|tbs|teaspoons?|tsps?|t|sticks?|pinch(?:es)?|dash(?:es)?|handfuls?|kilograms?|kg|grams?|g|millilitres?|milliliters?|ml|litres?|liters?|l|fl\.?\s*oz|fluid\s+ounces?|ounces?|oz|pounds?|lbs?|pints?|quarts?|gallons?)\b\.?`;

/** An amount and its unit, with whatever the brackets after them say, at a line's start. */
const MEASURED = new RegExp(String.raw`^(?:${NUMBER})(?![\d/])\s*(?:${UNIT}\s*)?(?:\([^)]*\)\s*)?`, "i");

/** Whether a piece of a line names something once its amount is off it: not "1 cup", nor "2 tbsp for the pan". */
function namesDefinition(piece: string): boolean {
  const rest = piece.replace(MEASURED, "").trim();
  return rest !== "" && !/^(?:,|for\b|to\b|more\b|extra\b|of\s*$)/i.test(rest);
}

/**
 * A line that is two ingredients joined by "+" or "plus", each with its own
 * amount, as two lines: "1 large egg + 1 egg yolk, at room temperature" is
 * "1 large egg, at room temperature" and "1 egg yolk, at room temperature" —
 * a note after the second is said of both when the first has none of its own.
 * "2 and 1/4 cups" is one amount, not two ingredients, and stays; so does "1
 * cup plus 2 tablespoons flour", which is one amount said in two measures.
 */
export function splitCombined(line: string): string[] {
  const match = new RegExp(String.raw`^(.*?\S)\s*(?:\+|\bplus\b)\s*((?:${NUMBER})\s+\S.*)$`, "i").exec(line.trim());
  if (match === null || !new RegExp(String.raw`^(?:${NUMBER})\s`).test(match[1]!)) return [line];
  const [, first, second] = match;
  if (!namesDefinition(first!) || !namesDefinition(second!)) return [line];
  const comma = second!.indexOf(",");
  const note = comma === -1 ? "" : second!.slice(comma);
  return [first!.includes(",") || note === "" ? first!.replace(/,$/, "") : `${first}${note}`, second!];
}

const EACH = new RegExp(String.raw`^((?:${NUMBER}|an?)\s*${UNIT})\s+each:?\s+(?:of\s+)?(.+?),?\s+(?:and|&)\s+([^,]+)(,.*)?$`, "i");

/**
 * A line that gives several definitions one amount each, as a line for each: "1/2
 * tsp each salt and pepper" is "1/2 tsp salt" and "1/2 tsp pepper". Only a
 * plain list of names, a note after the last said of them all.
 */
export function splitEach(line: string): string[] {
  const match = EACH.exec(line.trim());
  if (match === null) return [line];
  const [, amount, names, last, note = ""] = match;
  const definitions = [...names!.split(","), last!].map((name) => name.trim());
  if (definitions.some((name) => !/^[\p{L}'’-]+(?: [\p{L}'’-]+){0,3}$/u.test(name) || /\b(?:and|or|plus)\b/i.test(name))) return [line];
  return definitions.map((name) => `${amount} ${name}${note}`);
}

/** The recipe with every ingredient line split and converted, and every step converted. */
export function houseLines(recipe: ScrapedRecipe): ScrapedRecipe {
  return {
    ...recipe,
    parts: recipe.parts.map((part) => ({
      ...part,
      ingredients: part.ingredients.flatMap(splitCombined).flatMap(splitEach).map(metricText),
      steps: part.steps.map(metricText),
    })),
  };
}
