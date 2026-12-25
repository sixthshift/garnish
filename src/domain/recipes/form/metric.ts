// The arithmetic of putting a measure in metric, and nothing else: which words are a measure, and of what, is said by whoever
// calls it. A model puts its measures in braces (`withMeasures`), a row has its unit (`metricAmount`), and with no model the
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

/** What a measure in a step's words can be in, and the ways a model spells it. */
const SPELLINGS = {
  fahrenheit: ["°f", "f", "degrees fahrenheit", "degrees f"],
  inch: ["inches", "in", '"'],
  ounce: ["ounces", "oz"],
  pound: ["pounds", "lb", "lbs"],
  "fluid ounce": ["fluid ounces", "fl oz"],
  "british pint": ["british pints"],
  pint: ["pints"],
  quart: ["quarts"],
  gallon: ["gallons"],
} as const satisfies Record<ImperialUnit, readonly string[]>;

/**
 * One measure of a step's words: the author's figures, untouched, and what
 * they are to each other: one figure, the ends of a range, a choice of two,
 * the sides of a tin, or a rise or fall.
 */
export type Measure = { kind: "exact" | "range" | "choice" | "size" | "change"; amounts: number[]; unit: ImperialUnit | "pound and ounce" };

const UNIT_OF = new Map<string, ImperialUnit>(
  (Object.entries(SPELLINGS) as [ImperialUnit, readonly string[]][]).flatMap(([unit, others]) => [unit, ...others].map((name) => [name, unit] as const))
);
const FIGURES = new RegExp(String.raw`^(change\s+(?:of\s+)?)?((?:${NUMBER})(?:.*?[\d½⅓⅔¼¾⅛⅜⅝⅞])?)[\s-]*([^\d]+)$`, "i");
const POUNDS_AND_OUNCES = new RegExp(String.raw`^(${NUMBER})\s*(?:pounds?|lbs?)(?:\s+and)?\s+(${NUMBER})\s*(?:ounces?|oz)$`, "i");
const ONE = new RegExp(`^(?:${NUMBER})$`);
const RANGE = new RegExp(String.raw`^(${NUMBER})\s*(?:-|–|to)\s*(${NUMBER})$`);

/**
 * What stands between two braces as the measures it names, joined by "or":
 * "350 fahrenheit", "2-3 pound", "8 or 9 inch", "9 x 13 inch", "8 x 4 or 9 x 5
 * inch", "1 pound 2 ounce", "change 25 fahrenheit". Null for anything else. Pure.
 */
export function measuresIn(inside: string): Measure[] | null {
  const text = inside.trim();
  const both = POUNDS_AND_OUNCES.exec(text);
  if (both) return [{ kind: "exact", amounts: [numberOf(both[1]!), numberOf(both[2]!)], unit: "pound and ounce" }];
  const [, change, figures, name] = FIGURES.exec(text) ?? [];
  const unit = name === undefined ? undefined : UNIT_OF.get(name.trim().toLowerCase());
  if (figures === undefined || unit === undefined) return null;
  const options = figures.split(/\s+or\s+/i).map((option): Measure | null => {
    const one = option.trim();
    if (ONE.test(one)) return { kind: change ? "change" : "exact", amounts: [numberOf(one)], unit };
    const range = RANGE.exec(one);
    if (range) return { kind: change ? "change" : "range", amounts: [numberOf(range[1]!), numberOf(range[2]!)], unit };
    const sides = one.split(/\s*[x×]\s*/i);
    return !change && (sides.length === 2 || sides.length === 3) && sides.every((side) => ONE.test(side))
      ? { kind: "size", amounts: sides.map(numberOf), unit }
      : null;
  });
  const read = options.flatMap((option) => option ?? []);
  if (read.length < options.length) return null;
  if (read.length === 2 && read.every(({ kind }) => kind === "exact")) return [{ kind: "choice", amounts: read.flatMap(({ amounts }) => amounts), unit }];
  return read;
}

const two = (amounts: readonly number[]) => amounts.length === 2;

/** The measure in metric, as text; null when its fields do not make one, such as a tin's sides in pounds. Pure. */
function inMetric({ kind, amounts, unit }: Measure): string | null {
  const [first, second] = amounts as [number, number?];
  if (unit === "pound and ounce") return kind === "exact" && two(amounts) ? poundsAndOunces(first, second!) : null;
  if (kind === "size") return unit === "inch" && amounts.length > 1 ? sidesInMetric(amounts) : null;
  if (amounts.length > 2) return null;
  if (kind === "change") {
    if (unit !== "fahrenheit") return null;
    return second === undefined ? degreesApart(first) : `${degreesApart(first).replace("°C", "")}–${degreesApart(second)}`;
  }
  if (second === undefined) return IN_METRIC[unit](first);
  if (kind === "exact" || (kind === "range" && first >= second)) return null;
  return bothInMetric(unit, first, second, kind === "choice");
}

const SHORT: Record<Measure["unit"], string> = {
  fahrenheit: "°F",
  inch: " inch",
  ounce: " oz",
  pound: " lb",
  "pound and ounce": "",
  "fluid ounce": " fl oz",
  pint: " pint",
  "british pint": " british pint",
  quart: " quart",
  gallon: " gallon",
};

/** The measure as the author gave it, for a reader comparing the two: "350°F", "9 x 13 inch". Pure. */
export function asGiven({ kind, amounts, unit }: Measure): string {
  const figures = amounts.map((amount) => String(Math.round(amount * 1000) / 1000));
  if (unit === "pound and ounce") return figures.map((figure, i) => `${figure} ${i === 0 ? "lb" : "oz"}`).join(" ");
  const joint = { exact: " ", range: "–", choice: " or ", size: " x ", change: "–" }[kind];
  return `${kind === "change" ? "a change of " : ""}${figures.join(joint)}${SHORT[unit]}`;
}

/** A place in the words that holds a measure, with the article before it. */
const PLACE = /(?:\b(an?)(\s+))?\{([^{}]*)\}/gi;

/**
 * `text` with each measure in braces put in metric: "Heat the oven to {350
 * fahrenheit}" is "Heat the oven to 177°C". One there is no arithmetic for is
 * as the author gave it, and braces that hold no measure are left, to be
 * found. "An {8 inch} tin" is "a 20.5 cm tin": the article is the new
 * number's. `after` is what to put behind each one, and `as` how each is said. Pure.
 */
export function withMeasures(text: string, after: (given: string) => string = () => "", as: (measure: Measure) => string | null = inMetric): string {
  return text.replace(PLACE, (place, article: string | undefined, gap: string | undefined, inside: string) => {
    const measures = measuresIn(inside);
    if (measures === null) return place;
    const metric = measures.map((measure) => as(measure) ?? asGiven(measure)).join(" or ");
    const said = `${metric}${after(measures.map(asGiven).join(" or "))}`;
    return article === undefined ? said : `${article[0]}${/^(?:8|1[18](?!\d))/.test(metric) ? "n" : ""}${gap}${said}`;
  });
}
