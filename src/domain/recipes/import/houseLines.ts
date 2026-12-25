// An imported recipe's lines put in the household's terms before anyone sees
// them: an imperial amount with no metric twin beside it
// is converted, and a line that is two ingredients, joined by "+" or sharing an amount, becomes two
// lines. Pure, and safe to run twice: a converted line has no imperial left. What is changed here is changed before the
// model or any check reads the recipe, so nothing after can find a mistake: a line it cannot be sure of is left alone.

import type { ScrapedRecipe } from "./scraped/types";

/** A number as recipes write it: "3", "1.5", "1/2", "½", "1 1/2", "1-1/2", "1½". */
const NUMBER = String.raw`\d+(?:\.\d+)?(?:(?:\s+|-)\d+\/\d+|\s*[½⅓⅔¼¾⅛⅜⅝⅞])?|\d+\/\d+|[½⅓⅔¼¾⅛⅜⅝⅞]`;

const GLYPHS: Record<string, number> = { "½": 1 / 2, "⅓": 1 / 3, "⅔": 2 / 3, "¼": 1 / 4, "¾": 3 / 4, "⅛": 1 / 8, "⅜": 3 / 8, "⅝": 5 / 8, "⅞": 7 / 8 };

/** The value of a number `NUMBER` matched. */
function amountOf(text: string): number {
  let total = 0;
  for (const piece of text.trim().split(/[\s-]+/)) {
    const glyph = /^(\d*)([½⅓⅔¼¾⅛⅜⅝⅞])$/.exec(piece);
    if (glyph) total += Number(glyph[1] || 0) + GLYPHS[glyph[2]!]!;
    else if (piece.includes("/")) {
      const [top, bottom] = piece.split("/").map(Number);
      total += top! / bottom!;
    } else total += Number(piece);
  }
  return total;
}

/** A metric number written plainly: whole, or one decimal place without a trailing zero. */
function plain(value: number): string {
  return String(Math.round(value * 10) / 10);
}

/** A small amount to the unit, since a quarter ounce of yeast is 7 g and not 5, then to 5 under 100 and to 10 above. */
function rounded(value: number): number {
  const to = value < 10 ? 1 : value < 100 ? 5 : 10;
  return Math.max(1, Math.round(value / to) * to);
}

/** Grams as a cook would round them, then from a kilo kilograms to one decimal. */
function grams(value: number): string {
  if (value >= 1000) return `${plain(value / 1000)} kg`;
  return `${rounded(value)} g`;
}

/** Millilitres the same way, then litres. */
function millilitres(value: number): string {
  if (value >= 1000) return `${plain(value / 1000)} l`;
  return `${rounded(value)} ml`;
}

/** A size: millimetres under an inch, then centimetres to the half. */
function length(mm: number): string {
  return mm < 25 ? `${Math.round(mm)} mm` : `${plain(Math.round(mm / 5) / 2)} cm`;
}

const CELSIUS = /\d\s*(?:°|º|degrees?\s*)?\s*C\b/i;

function celsius(fahrenheit: number): string {
  return `${Math.round(((fahrenheit - 32) * 5) / 9)}°C`;
}

/** Several tins, after a size: what is before the "x" is then how many. */
const TINS = /^\s*(?:[a-z-]+\s+){0,3}(?:tins|pans|dishes|moulds|molds|rounds|cakes)\b/i;

type Measure = {
  /** The imperial unit, after the number. */
  unit: RegExp;
  /** A metric amount of the same kind, which beside it makes the imperial one its twin. */
  twin: RegExp;
  convert: (value: number) => string;
  /** The least value it is read as; a bare "F" is a temperature only on a number an oven has. */
  from?: number;
};

const MEASURES: Measure[] = [
  { unit: /(?:fl\.?\s*oz|fluid\s+ounces?)\b/, twin: /\d\s*(?:ml|millilitres?|l|litres?)\b/i, convert: (v) => millilitres(v * 29.5735) },
  { unit: /(?:lbs?|pounds?)\b/, twin: /\d\s*(?:g|kg|grams?|kilograms?)\b/i, convert: (v) => grams(v * 453.592) },
  { unit: /(?:oz|ounces?)\b/, twin: /\d\s*(?:g|kg|grams?|kilograms?)\b/i, convert: (v) => grams(v * 28.3495) },
  { unit: /(?:pints?)\b/, twin: /\d\s*(?:ml|l|litres?)\b/i, convert: (v) => millilitres(v * 473.176) },
  { unit: /(?:quarts?)\b/, twin: /\d\s*(?:ml|l|litres?)\b/i, convert: (v) => millilitres(v * 946.353) },
  { unit: /(?:gallons?)\b/, twin: /\d\s*(?:ml|l|litres?)\b/i, convert: (v) => millilitres(v * 3785.41) },
  {
    unit: /(?:inch(?:es)?\b|″|["”](?=\s+(?:round|square|cake|pie|tart|loaf|springform|pans?|tins?|skillet|dish|circles?)\b))/,
    twin: /\d\s*(?:mm|cm)\b/i,
    convert: (v) => length(v * 25.4),
  },
  { unit: /(?:°|º|degrees?\s*)\s*F(?:ahrenheit)?\b/, twin: CELSIUS, convert: celsius },
  { unit: /F\b/, twin: CELSIUS, convert: celsius, from: 100 },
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
      twinned(/\d\s*(?:g|kg|grams?|kilograms?)\b/i, match, offset, whole) ? match : grams(amountOf(pounds) * 453.592 + amountOf(ounces) * 28.3495)
    )
    .replace(DEGREES_BY, (match, value: string, offset: number, whole: string) =>
      twinned(CELSIUS, match, offset, whole) ? match : `by ${Math.round((amountOf(value) * 5) / 9)}°C`
    )
    .replace(SIDES, (match, ...found: unknown[]) => {
      const [offset, whole] = found.slice(3) as [number, string];
      if (twinned(/\d\s*(?:mm|cm)\b/i, match, offset, whole)) return match;
      const sides = (found.slice(0, 3) as (string | undefined)[]).filter((side) => side !== undefined);
      // "2 x 8-inch tins" is two tins: the count stays, and the inches are converted below.
      if (sides.length === 2 && amountOf(sides[0]!) <= 6 && TINS.test(whole.slice(offset + match.length))) return match;
      return `${sides.map((side) => plain(Math.round(amountOf(side) * 5.08) / 2)).join(" x ")} cm`;
    });
  for (const measure of MEASURES) {
    const pattern = new RegExp(String.raw`(${NUMBER})(?:(\s*[-–]\s*|[\s-]*\bto\b\s*|[\s-]*\bor\b\s*)(${NUMBER}))?([\s-]*${measure.unit.source})`, "gi");
    out = out.replace(pattern, (match, low: string, joint: string | undefined, high: string | undefined, _unit: string, offset: number, whole: string) => {
      if (twinned(measure.twin, match, offset, whole) || amountOf(low) < (measure.from ?? 0)) return match;
      const from = measure.convert(amountOf(low));
      if (high === undefined) return from;
      // "4 - 3/4-inch slices" goes down, so it is a count and a size, not a range.
      if (amountOf(high) < amountOf(low)) return `${low}${joint}${measure.convert(amountOf(high))}`;
      const to = measure.convert(amountOf(high));
      const [fromNumber, fromUnit] = splitUnit(from);
      const [toNumber, toUnit] = splitUnit(to);
      const between = /or/i.test(joint!) ? " or " : "–";
      return fromUnit === toUnit ? `${fromNumber}${between}${toNumber}${fromUnit}` : `${from}${between}${to}`;
    });
  }
  return out;
}

/** "540 g" as ["540", " g"], "163°C" as ["163", "°C"]. */
function splitUnit(amount: string): [string, string] {
  const match = /^([\d.]+)(.*)$/.exec(amount);
  return match ? [match[1]!, match[2]!] : [amount, ""];
}

/** The units a line may give its amount in, as recipes write them. */
const UNIT = String.raw`(?:cups?|tablespoons?|tbsps?|tbs|teaspoons?|tsps?|t|sticks?|pinch(?:es)?|dash(?:es)?|handfuls?|kilograms?|kg|grams?|g|millilitres?|milliliters?|ml|litres?|liters?|l|fl\.?\s*oz|fluid\s+ounces?|ounces?|oz|pounds?|lbs?|pints?|quarts?|gallons?)\b\.?`;

/** An amount and its unit, with whatever the brackets after them say, at a line's start. */
const MEASURED = new RegExp(String.raw`^(?:${NUMBER})(?![\d/])\s*(?:${UNIT}\s*)?(?:\([^)]*\)\s*)?`, "i");

/** Whether a piece of a line names something once its amount is off it: not "1 cup", nor "2 tbsp for the pan". */
function namesFood(piece: string): boolean {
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
  if (!namesFood(first!) || !namesFood(second!)) return [line];
  const comma = second!.indexOf(",");
  const note = comma === -1 ? "" : second!.slice(comma);
  return [first!.includes(",") || note === "" ? first!.replace(/,$/, "") : `${first}${note}`, second!];
}

const EACH = new RegExp(String.raw`^((?:${NUMBER}|an?)\s*${UNIT})\s+each:?\s+(?:of\s+)?(.+?),?\s+(?:and|&)\s+([^,]+)(,.*)?$`, "i");

/**
 * A line that gives several foods one amount each, as a line for each: "1/2
 * tsp each salt and pepper" is "1/2 tsp salt" and "1/2 tsp pepper". Only a
 * plain list of names, a note after the last said of them all.
 */
export function splitEach(line: string): string[] {
  const match = EACH.exec(line.trim());
  if (match === null) return [line];
  const [, amount, names, last, note = ""] = match;
  const foods = [...names!.split(","), last!].map((name) => name.trim());
  if (foods.some((name) => !/^[\p{L}'’-]+(?: [\p{L}'’-]+){0,3}$/u.test(name) || /\b(?:and|or|plus)\b/i.test(name))) return [line];
  return foods.map((name) => `${amount} ${name}${note}`);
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
