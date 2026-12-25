// The arithmetic of putting a measure in metric, and nothing else: which words are a measure, and of what, is said by whoever
// calls it. A model marks its measures (`markedInMetric`), a row has its unit (`metricAmount`), and with no model the
// import's rules find them in the text (`import/houseLines.ts`). Rounded as a cook would round.

/** A number as recipes write it: "3", "1.5", "1/2", "½", "1 1/2", "1-1/2", "1½". */
export const NUMBER = String.raw`\d+(?:\.\d+)?(?:(?:\s+|-)\d+\/\d+|\s*[½⅓⅔¼¾⅛⅜⅝⅞])?|\d+\/\d+|[½⅓⅔¼¾⅛⅜⅝⅞]`;

const GLYPHS: Record<string, number> = { "½": 1 / 2, "⅓": 1 / 3, "⅔": 2 / 3, "¼": 1 / 4, "¾": 3 / 4, "⅛": 1 / 8, "⅜": 3 / 8, "⅝": 5 / 8, "⅞": 7 / 8 };

/** The value of a number `NUMBER` matched. */
export function numberOf(text: string): number {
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

const toTenth = (value: number) => Math.round(value * 10) / 10;

/** A small amount to the unit, since a quarter ounce of yeast is 7 g and not 5, then to 5 under 100 and to 10 above. */
function rounded(value: number): number {
  const to = value < 10 ? 1 : value < 100 ? 5 : 10;
  return Math.max(1, Math.round(value / to) * to);
}

/** Grams, then from a kilo kilograms to one decimal. */
const grams = (value: number) => (value >= 1000 ? `${toTenth(value / 1000)} kg` : `${rounded(value)} g`);
/** Millilitres the same way, then litres. */
const millilitres = (value: number) => (value >= 1000 ? `${toTenth(value / 1000)} l` : `${rounded(value)} ml`);
/** Millimetres under an inch, then centimetres to the half. */
const length = (mm: number) => (mm < 25 ? `${Math.round(mm)} mm` : `${Math.round(mm / 5) / 2} cm`);

const GRAMS = { ounce: 28.3495, pound: 453.592 };
const MILLILITRES = { "fluid ounce": 29.5735, "british pint": 568.261, pint: 473.176, quart: 946.353, gallon: 3785.41 };

/** What each imperial unit's figure is in metric, as text. Volumes are American, but for the British pint, which is a fifth more. */
export const IN_METRIC = {
  ounce: (value: number) => grams(value * GRAMS.ounce),
  pound: (value: number) => grams(value * GRAMS.pound),
  "fluid ounce": (value: number) => millilitres(value * MILLILITRES["fluid ounce"]),
  "british pint": (value: number) => millilitres(value * MILLILITRES["british pint"]),
  pint: (value: number) => millilitres(value * MILLILITRES.pint),
  quart: (value: number) => millilitres(value * MILLILITRES.quart),
  gallon: (value: number) => millilitres(value * MILLILITRES.gallon),
  inch: (value: number) => length(value * 25.4),
  fahrenheit: (value: number) => `${Math.round(((value - 32) * 5) / 9)}°C`,
} as const;
export type ImperialUnit = keyof typeof IN_METRIC;

/** "1 lb 2 oz" as one amount. */
export const poundsAndOunces = (pounds: number, ounces: number) => grams(pounds * GRAMS.pound + ounces * GRAMS.ounce);
/** A change of temperature, which has no 32 in it. */
export const degreesApart = (fahrenheit: number) => `${Math.round((fahrenheit * 5) / 9)}°C`;
/** A size of two or three sides, each to the half centimetre. */
export const sidesInMetric = (inches: readonly number[]) => `${inches.map((side) => Math.round(side * 5.08) / 2).join(" x ")} cm`;

/** Both ends of a range or a choice, the unit said once where it is the same: "540–680 g", "20.5 or 23 cm". */
export function bothInMetric(unit: ImperialUnit, low: number, high: number, or = false): string {
  const [from, to] = [IN_METRIC[unit](low), IN_METRIC[unit](high)];
  const between = or ? " or " : "–";
  const unitOf = (amount: string) => amount.replace(/^[\d.]+/, "");
  return unitOf(from) === unitOf(to) ? `${from.slice(0, from.length - unitOf(from).length)}${between}${to}` : `${from}${between}${to}`;
}

/** The weights and volumes an ingredient's amount may be given in. */
export const IMPERIAL_AMOUNTS: readonly string[] = [...Object.keys(GRAMS), ...Object.keys(MILLILITRES)];

/** An amount and the name of the metric unit it is now in. */
export type MetricAmount = { quantity: number; quantityMax: number | null; unit: "gram" | "kilogram" | "millilitre" | "litre" };

/**
 * An ingredient's amount in metric, by its unit's name; null for a unit that
 * is not imperial, and for no amount. A range is in the unit of its lower end,
 * so that both ends are in one. Pure.
 */
export function metricAmount(quantity: number | null, quantityMax: number | null, unit: string): MetricAmount | null {
  const name = unit.trim().toLowerCase();
  const weight = GRAMS[name as keyof typeof GRAMS];
  const size = weight ?? MILLILITRES[name as keyof typeof MILLILITRES];
  if (size === undefined || quantity === null || quantity <= 0) return null;
  const large = quantity * size >= 1000;
  const put = (value: number) => (large ? toTenth((value * size) / 1000) : rounded(value * size));
  const top = quantityMax === null ? null : put(quantityMax);
  return {
    quantity: put(quantity),
    // Two ends that round to one amount are no range.
    quantityMax: top !== null && top > put(quantity) ? top : null,
    unit: weight === undefined ? (large ? "litre" : "millilitre") : large ? "kilogram" : "gram",
  };
}

/** How a marked measure may spell its unit. */
const SPELLINGS: [ImperialUnit, RegExp][] = [
  ["fluid ounce", /^fl(?:uid|\.)?[\s-]*(?:oz|ounces?)$/],
  ["ounce", /^(?:oz|ounces?)$/],
  ["pound", /^(?:lbs?|pounds?)$/],
  ["british pint", /^british pints?$/],
  ["pint", /^(?:pts?|pints?)$/],
  ["quart", /^(?:qts?|quarts?)$/],
  ["gallon", /^(?:gals?|gallons?)$/],
  ["inch", /^(?:in|inch|inches|["”″])$/],
  ["fahrenheit", /^(?:°|º|degrees?)?\s*f(?:ahrenheit)?$/],
];
const unitCalled = (word: string) => SPELLINGS.find(([, spelling]) => spelling.test(word.trim().toLowerCase().replace(/\.$/, "")))?.[0] ?? null;

/** Every spelling of a unit, for finding one inside a mark; the longest first, so "fl oz" is not "oz". */
const UNIT = String.raw`(?:fl(?:uid|\.)?[\s-]*(?:oz|ounces?)|oz|ounces?|lbs?|pounds?|(?:british )?pints?|pts?|qts?|quarts?|gals?|gallons?|inch(?:es)?|in|["”″]|(?:(?:°|º|degrees?)\s*)?f(?:ahrenheit)?)(?![\p{L}])\.?`;
/** A figure with its unit, which only the last of several has to say: "9-inch x 13-inch", "8- or 9-inch". */
const FIGURE = String.raw`(${NUMBER})[\s-]*?(${UNIT})?`;
const LAST = String.raw`(${NUMBER})[\s-]*(${UNIT})`;
/** What may stand round a measure inside its mark, and is kept: "about 2 inches", "1 inch thick". */
const mark = (measure: string) => new RegExp(String.raw`^(\p{L}[\p{L} ]*\s)?${measure}(\s\p{L}[\p{L} ]*)?$`, "iu");
const A_NUMBER = /^\d+(?:\.\d+)?$/;
const CHANGE = /^(?:change of (.+)|(.+) change)$/i;
const TWO_UNITS = mark(String.raw`(${NUMBER})[\s-]*(?:lbs?|pounds?)\.?,?\s*(?:and\s+)?(${NUMBER})[\s-]*(?:oz|ounces?)\.?`);
const SIDES = mark(String.raw`${FIGURE}[\s-]*(?:x|×|by)[\s-]*(?:${FIGURE}[\s-]*(?:x|×|by)[\s-]*)?${LAST}`);
const RANGE = mark(String.raw`${FIGURE}[\s-]*(-|–|\bto\b|\bor\b)\s*${LAST}`);
const ONE = mark(LAST);

/** One marked measure in metric, or null when it is not a measure this can read. */
function markInMetric(written: string): string | null {
  // "1⁄2" and "1,000" are numbers too, and ℉ is one sign for two.
  const text = written
    .replace(/⁄/g, "/")
    .replace(/(\d),(?=\d{3}\b)/g, "$1")
    .replace(/℉/g, "°F");
  const change = CHANGE.exec(text);
  if (change) {
    const by = /^(.+?)(?:\s*(?:-|–|to|or)\s*([\d.]+))?\s*(?:°|º|degrees?)?\s*f(?:ahrenheit)?$/i.exec(change[1] ?? change[2]!);
    const [low, high] = [by?.[1], by?.[2]].map((side) =>
      side !== undefined && A_NUMBER.test(side.replace(/\s*(?:°|º|degrees?)?\s*f?$/i, "")) ? Number.parseFloat(side) : null
    );
    if (low == null || (by![2] !== undefined && high == null)) return null;
    return high == null ? degreesApart(low) : `${degreesApart(low).replace("°C", "")}–${degreesApart(high)}`;
  }
  const kept = (measure: string, before = "", after = "") => `${before}${measure}${after}`;
  const two = TWO_UNITS.exec(text);
  if (two) return kept(poundsAndOunces(numberOf(two[2]!), numberOf(two[3]!)), two[1], two[4]);
  const sides = SIDES.exec(text);
  if (sides) {
    const [, before, first, , second, , last, unit, after] = sides;
    if (unitCalled(unit!) !== "inch") return null;
    return kept(sidesInMetric([first, second, last].filter((side) => side !== undefined).map(numberOf)), before, after);
  }
  // Before a range, since "1-1/2 lb" is one number.
  const one = ONE.exec(text);
  const unit = one && unitCalled(one[3]!);
  if (one && unit) return kept(IN_METRIC[unit](numberOf(one[2]!)), one[1], one[4]);
  const range = RANGE.exec(text);
  if (!range) return null;
  const [, before, low, lowUnit, joint, high, highUnit, after] = range;
  const [ends, shared] = [[numberOf(low!), numberOf(high!)] as const, unitCalled(highUnit!)];
  if (!shared || (lowUnit !== undefined && unitCalled(lowUnit) !== shared) || ends[0] >= ends[1]) return null;
  return kept(bothInMetric(shared, ...ends, joint!.toLowerCase() === "or"), before, after);
}

const METRIC_FIGURE = String.raw`\d+(?:\.\d+)?\s*(?:°\s*)?(?:C|cm|mm|kg|g|ml|l)\b`;
/** A mark with the author's own metric figure beside it, "{325°F}/170°C" or "170°C ({325°F})". */
const BEFORE_ITS_TWIN = new RegExp(String.raw`\{([^{}]*)\}(?:\s*/\s*(${METRIC_FIGURE})|\s*\((${METRIC_FIGURE})\))`, "gi");
const AFTER_ITS_TWIN = new RegExp(String.raw`(${METRIC_FIGURE})(?:\s*/\s*\{([^{}]*)\}|\s*\(\{([^{}]*)\}\))`, "gi");

/** Whether two metric figures are one amount, rounded by two people: 10°C apart, or a fifth. */
function near(a: string, b: string): boolean {
  const [one, other] = [a, b].map((figure) => ({ value: Number.parseFloat(figure), unit: figure.replace(/[\d.\s°]/g, "").toLowerCase() }));
  if (one!.unit !== other!.unit) return false;
  return one!.unit === "c" ? Math.abs(one!.value - other!.value) <= 10 : Math.abs(one!.value / other!.value - 1) <= 0.2;
}

/** `text` without each mark that says again what the author gave in metric beside it: their figure is the one to keep. Pure. */
function withoutTwins(text: string): string {
  const twin = (written: string, metric: string) => near(markInMetric(written.trim()) ?? "", metric);
  return text
    .replace(BEFORE_ITS_TWIN, (match, written: string, a?: string, b?: string) => (twin(written, (a ?? b)!) ? (a ?? b)! : match))
    .replace(AFTER_ITS_TWIN, (match, metric: string, a?: string, b?: string) => (twin((a ?? b)!, metric) ? metric : match));
}

/**
 * `text` with every measure marked in braces put in metric: "Heat the oven to
 * {350°F}" is "Heat the oven to 177°C". The one who wrote it marked what is a
 * measure and in what unit, so nothing is guessed: what is not marked is left,
 * and a mark that cannot be read loses its braces and stays as it was written.
 * "An {8 inch} tin" is "a 20.5 cm tin": the article is the new number's. Pure.
 */
export function markedInMetric(text: string): string {
  return withoutTwins(text).replace(/(?:\b(an?)(\s+))?\{([^{}]*)\}/gi, (_, article: string | undefined, gap: string | undefined, written: string) => {
    const metric = markInMetric(written.trim());
    if (article === undefined) return metric ?? written;
    if (metric === null || !/^\d/.test(metric)) return `${article}${gap}${metric ?? written}`;
    return `${article[0]}${/^(?:8|1[18](?!\d))/.test(metric) ? "n" : ""}${gap}${metric}`;
  });
}
