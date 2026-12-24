// The facts a restyle must keep: numbers with their units, normalised so "180C" and "180 °C" are one, and the foods the original steps mention. A unitless number inside a bracketed remark of four words or more is an aside, not a fact.

import { sameMeasure } from "../form";
import type { OriginalPart } from "./restyleCheck";

/** Every vulgar fraction glyph a page or an editor can emit, as the ASCII fraction it stands for. */
const GLYPH_FRACTIONS: ReadonlyMap<string, string> = new Map([
  ["⅒", "1/10"],
  ["⅑", "1/9"],
  ["⅛", "1/8"],
  ["⅐", "1/7"],
  ["⅙", "1/6"],
  ["⅕", "1/5"],
  ["¼", "1/4"],
  ["⅓", "1/3"],
  ["⅜", "3/8"],
  ["⅖", "2/5"],
  ["½", "1/2"],
  ["⅗", "3/5"],
  ["⅝", "5/8"],
  ["⅔", "2/3"],
  ["¾", "3/4"],
  ["⅘", "4/5"],
  ["⅚", "5/6"],
  ["⅞", "7/8"],
]);

/**
 * The unit words that attach to a number, each mapped to the one form the fact
 * is written in. A word outside this map is prose, and its number stands alone.
 */
const UNIT_WORDS: ReadonlyMap<string, string> = new Map([
  ["minutes", "min"],
  ["minute", "min"],
  ["mins", "min"],
  ["min", "min"],
  ["hours", "h"],
  ["hour", "h"],
  ["hrs", "h"],
  ["hr", "h"],
  ["h", "h"],
  ["seconds", "s"],
  ["second", "s"],
  ["secs", "s"],
  ["sec", "s"],
  ["grams", "g"],
  ["gram", "g"],
  ["g", "g"],
  ["kilograms", "kg"],
  ["kilogram", "kg"],
  ["kilos", "kg"],
  ["kilo", "kg"],
  ["kg", "kg"],
  ["millilitres", "ml"],
  ["millilitre", "ml"],
  ["milliliters", "ml"],
  ["milliliter", "ml"],
  ["ml", "ml"],
  ["litres", "l"],
  ["litre", "l"],
  ["liters", "l"],
  ["liter", "l"],
  ["l", "l"],
  ["tablespoons", "tbsp"],
  ["tablespoon", "tbsp"],
  ["tbsp", "tbsp"],
  ["teaspoons", "tsp"],
  ["teaspoon", "tsp"],
  ["tsp", "tsp"],
  ["cups", "cup"],
  ["cup", "cup"],
  ["millimetres", "mm"],
  ["millimetre", "mm"],
  ["millimeters", "mm"],
  ["millimeter", "mm"],
  ["mm", "mm"],
  ["centimetres", "cm"],
  ["centimetre", "cm"],
  ["centimeters", "cm"],
  ["centimeter", "cm"],
  ["cm", "cm"],
  ["celsius", "c"],
  ["c", "c"],
  ["fahrenheit", "f"],
  ["f", "f"],
  // Imperial, recognised so that "800g / 28oz" reads as one quantity written
  // twice rather than a gram fact and a bare 28: `pairedImperial` needs to see
  // the unit to know the pair.
  ["ounces", "oz"],
  ["ounce", "oz"],
  ["oz", "oz"],
  ["pounds", "lb"],
  ["pound", "lb"],
  ["lbs", "lb"],
  ["lb", "lb"],
  ["inches", "in"],
  ["inch", "in"],
  ['"', "in"],
  ["″", "in"],
  ["fl", "fl"],
]);

/** Units of length: the ones a size gives both its sides in ("7 x 1.5cm"), where "2 x 400g" is two of something. */
const LENGTHS: ReadonlySet<string> = new Set(["mm", "cm", "in"]);

/** A decimal's part after the point, to two places, as the kitchen fraction it stands for: a list line prints "0.5 apple" where the method says "½ apple". */
const DECIMAL_FRACTIONS: ReadonlyMap<string, string> = new Map([
  ["0.13", "1/8"],
  ["0.25", "1/4"],
  ["0.33", "1/3"],
  ["0.38", "3/8"],
  ["0.50", "1/2"],
  ["0.63", "5/8"],
  ["0.67", "2/3"],
  ["0.75", "3/4"],
  ["0.88", "7/8"],
]);

const IMPERIAL_UNITS: ReadonlySet<string> = new Set(["f", "oz", "lb", "in", "fl"]);

const GLYPHS = [...GLYPH_FRACTIONS.keys()].join("");

/**
 * One fact: a number, optionally the upper half of a range, optionally a unit.
 * The number is an ASCII fraction, a decimal (with thousands separators), a
 * whole number or a glyph; the range separator is a dash or "to", or the "x" of
 * a size; the unit is a degree sign, a word, or both, joined by a hyphen or not
 * ("2-inch"), or an inch mark, and is only kept when `UNIT_WORDS` knows it.
 */
// A mixed number ("2 1/2", "2½") is one fact, so it is tried before its whole
// and fractional halves could be taken separately; a rewrite that turns
// "2 1/2 hrs" into "2½ hours" has kept the fact, not dropped one and added one.
const NUMBER = String.raw`\d+\s+\d+\s*/\s*\d+|\d+\s*[${GLYPHS}]|\d+\s*/\s*\d+|\d+(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?|[${GLYPHS}]`;
const FACT = new RegExp(String.raw`(${NUMBER})(?:\s*(-|–|—|to|x|×)\s*(${NUMBER}))?(?:-(?=[a-z])|\s*(?:°\s*)?)([a-z]+\.?|(?<=[\d${GLYPHS}])["″])?`, "giu");

/**
 * A number that is a pointer, not a fact: "(Note 4)", "see note 2", "step 5",
 * "Step 3 above". The house style leaves these out on
 * purpose, and the check must not then report the recipe as having lost a
 * quantity. Matched before the facts are read and blanked out of the text.
 */
const REFERENCE = /\b(?:note|notes|step|steps)\s+\d+(?:\s*(?:-|–|—|to|and|&)\s*\d+)*\b/giu;

/**
 * A step that begins with its own number — "1. For the miso marinade…", "2) Coat
 * the fish" — as an import leaves it when the source numbered its method. The
 * prompt asks for steps with no numbering of their own, so the rewrite strips
 * it, and the check must not then report the recipe as having lost a quantity.
 * The punctuation is required: "2 tbsp of the oil" opens with a real fact.
 */
const ENUMERATOR = /^\s*\d+\s*[.)]\s+/u;

/** A parenthetical with no nesting: what an author's aside looks like. */
const PARENTHETICAL = /\(([^()]*)\)/gu;

/** How many words a bracketed remark needs before it reads as a sentence rather than a quantity. */
const ASIDE_WORDS = 4;

/**
 * An aside is a parenthetical that reads as a remark — four words or more —
 * whose numbers carry no unit: "(I use 2 wooden spoons)", "(Note 5 for slow
 * cooker and pressure cooker)". The house style drops these on
 * purpose, so their numbers are not facts. A short bracket is a quantity the
 * author tucked away — "(2 cloves)", "(about 3)", "(or 6)" — and a bracket
 * with a unit or a degree sign — "(3 - 5 minutes in total)", "(180°C)" — is
 * the method itself; both are kept. Pure.
 */
function withoutAsides(text: string): string {
  return text.replace(PARENTHETICAL, (whole, inner: string) => {
    if (inner.trim().split(/\s+/u).length < ASIDE_WORDS) return whole;
    for (const match of inner.matchAll(FACT)) {
      if (normaliseUnit(match[4]) !== null || /°/u.test(match[0])) return whole;
    }
    return " ";
  });
}

/** A number as it is written in a fact: glyphs spelled out, a kitchen decimal as its fraction ("1.5" is "1 1/2"), thousands separators and spaces gone. */
function normaliseNumber(raw: string): string {
  const glyph = GLYPH_FRACTIONS.get(raw);
  if (glyph !== undefined) return glyph;
  // A mixed number's glyph half is spelled out too, so "2½" and "2 1/2" agree.
  const mixedGlyph = /^(\d+)\s*([^\d\s])$/u.exec(raw);
  if (mixedGlyph !== null) {
    const fraction = GLYPH_FRACTIONS.get(mixedGlyph[2]!);
    if (fraction !== undefined) return `${mixedGlyph[1]} ${fraction}`;
  }
  const mixed = /^(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(raw);
  if (mixed !== null) return `${mixed[1]} ${mixed[2]}/${mixed[3]}`;
  const plain = raw.replace(/[,\s]/g, "");
  const [whole, decimals] = plain.split(".");
  const fraction = decimals === undefined ? undefined : DECIMAL_FRACTIONS.get(Number(`0.${decimals}`).toFixed(2));
  if (fraction === undefined) return plain;
  return Number(whole) === 0 ? fraction : `${whole} ${fraction}`;
}

/** The unit a word stands for, or null when the word is prose rather than a unit. */
function normaliseUnit(raw: string | undefined): string | null {
  if (raw === undefined) return null;
  return UNIT_WORDS.get(raw.toLowerCase().replace(/\.$/, "")) ?? null;
}

/** One figure as it is read: the number, or both of a range's or a size's, each with the unit it carries; whether the author says it is one given before ("the full 18"); the author's spelling; and what stands between it and the figure before. */
type Figure = { numbers: { number: string; unit: string }[]; again: boolean; span: string; gap: string };

/** The words that say a number is one already given. */
const AGAIN = /\b(?:full|whole|entire)\s+$/iu;

/** Every figure of one text, in the order it was read, but the ones that are no fact: an enumerator, a pointer, an aside. */
function figuresOf(text: string): Figure[] {
  const read = withoutAsides(text.replace(ENUMERATOR, "")).replace(REFERENCE, " ");
  let end = 0;
  return [...read.matchAll(FACT)].map((match) => {
    const [whole, low, join, high, after] = match;
    const unit = normaliseUnit(after) ?? "";
    // "2 x 400g" is two tins, not a size: only a length is given to both of its sides.
    const counted = /^[x×]$/iu.test(join ?? "") && !LENGTHS.has(unit);
    const word = unit === "" && after !== undefined;
    const gap = read.slice(end, match.index);
    // The word that is no unit is not the figure's, so it stands before the next one.
    end = match.index + whole.length - (word ? after.length : 0);
    return {
      numbers: [{ number: normaliseNumber(low!), unit: counted ? "" : unit }, ...(high === undefined ? [] : [{ number: normaliseNumber(high), unit }])],
      again: !word && AGAIN.test(gap),
      gap,
      // A word that is not a unit is prose that happened to follow the number: it is not part of the fact.
      span: (word ? whole.slice(0, whole.length - after.length) : whole).trim().replace(/[.-]$/u, ""),
    };
  });
}

/**
 * Every number token in the steps, in the order it was read (duplicates included; `factDiff` reduces them).
 * A range yields both of its ends, each carrying the unit that followed them
 * ("5-7 minutes" is "5min" and "7min"). Pure.
 */
export function factsOf(steps: readonly string[]): string[] {
  return steps.flatMap(figuresOf).flatMap((figure) => figure.numbers.map(({ number, unit }) => number + unit));
}

/**
 * Each fact of `prose` as the author wrote it, the first time it is written:
 * "160c" is "160°C", "0.5tsp" is "0.5 tsp", "7min" (of a range) is "5–7
 * minutes". What a finding shows, since the normalised token is the check's
 * own spelling and nobody wrote it. Pure.
 */
export function factSpans(prose: readonly string[]): Map<string, string> {
  const spans = new Map<string, string>();
  for (const { numbers, span } of prose.flatMap(figuresOf)) {
    for (const { number, unit } of numbers) if (!spans.has(number + unit)) spans.set(number + unit, span);
  }
  return spans;
}

/**
 * The author's sentence a fact was read from — the first sentence of `prose`
 * whose facts include it — so a lost "0.5tsp" can be shown as the words it
 * was in. The fact may be given as its token or as the author's words for it
 * (`factSpans`). Null when none has it. Pure.
 */
export function sentenceWithFact(prose: readonly string[], fact: string): string | null {
  const tokens = factsOf([fact]);
  const wanted = tokens.length > 0 ? tokens : [fact];
  for (const text of prose) {
    for (const sentence of text.split(/(?<=[.!?])\s+/)) {
      const facts = factsOf([sentence]);
      if (facts.includes(fact) || wanted.every((token) => facts.includes(token))) return sentence.trim();
    }
  }
  return null;
}

/** The value of a number as `normaliseNumber` writes it: "1 1/2" is 1.5. */
function amountOf(number: string): number {
  return number.split(" ").reduce((sum, piece) => {
    const [top, bottom] = piece.split("/");
    return sum + Number(top) / Number(bottom ?? 1);
  }, 0);
}

/** One amount as an author measures it: its ends' values in one unit, the facts it is read as, and the figures it runs over. */
type Measure = { from: number; to: number; unit: string; values: number[]; facts: string[] };

/** Each figure that carries a unit, "2 lb 4 oz" being one amount in ounces. */
function measuresOf(figures: readonly Figure[]): Measure[] {
  const facts = (figure: Figure) => figure.numbers.map(({ number, unit }) => number + unit);
  const found: Measure[] = [];
  figures.forEach((figure, i) => {
    const unit = figure.numbers.at(-1)!.unit;
    const values = figure.numbers.map(({ number }) => amountOf(number));
    const pounds = found.at(-1);
    if (unit === "oz" && pounds?.unit === "lb" && pounds.to === i - 1 && pounds.values.length === 1 && values.length === 1 && figure.gap.trim() === "")
      found[found.length - 1] = {
        from: i - 1,
        to: i,
        unit,
        values: [pounds.values[0]! * 16 + values[0]!],
        facts: [...pounds.facts, ...facts(figure)],
      };
    else if (unit !== "") found.push({ from: i, to: i, unit, values, facts: facts(figure) });
  });
  return found;
}

/** Whether a metric amount is an imperial one said again, each end of a range against its own. An "oz" beside millilitres is a fluid one. */
function agrees(metric: Measure, imperial: Measure): boolean {
  const units = imperial.unit === "oz" ? ["oz", "fl"] : [imperial.unit];
  return (
    metric.values.length === imperial.values.length &&
    units.some((unit) => metric.values.every((value, i) => sameMeasure(value, metric.unit, imperial.values[i]!, unit)))
  );
}

/** What may stand between a figure and the same one in the other system: punctuation but a full stop, and words that qualify a figure. */
const JOINS = /^(?:[\s,/()~=–—-]|\b(?:or|about|approx|approximately|around|roughly|fan|forced|conventional|gas|mark|thick|long|wide|high|deep)\b)*$/iu;
/** "2 lb of beef (900 g)": a few words, and then the figure opens a bracket. */
const BRACKETED = /^(?:\s*[\p{L}-]+){1,4}\s*\((?:\s*(?:about|approx|around|or))?\s*$/iu;

/**
 * The imperial facts that are one half of a conversion pair: an imperial figure
 * with the metric one that agrees with it standing beside it, as "800g / 28oz"
 * and "Heat the oven to 350°F (180°C)" both have. The house style drops these on
 * purpose, and the figure is not a second quantity but the first said again, so
 * the check must not report the recipe as having lost one. "2-inch cubes, 1 cm
 * apart" is two measures, and so is one that merely agrees further on.
 *
 * In an ingredient's line (`line`), which measures one thing, the two may stand
 * anywhere in it: "100 g pork mince, 3.5 oz". Pure.
 */
export function pairedImperial(prose: readonly string[], { line = false } = {}): Set<string> {
  const paired = new Set<string>();
  for (const text of prose) {
    const figures = figuresOf(text);
    const measures = measuresOf(figures);
    const beside = (a: Measure, b: Measure) => {
      const [first, second] = a.from < b.from ? [a, b] : [b, a];
      const between = figures
        .slice(first.to + 1, second.from + 1)
        .map((figure) => figure.gap)
        .join(" ");
      return JOINS.test(between) || BRACKETED.test(between);
    };
    const metric = measures.filter(({ unit }) => !IMPERIAL_UNITS.has(unit));
    for (const imperial of measures.filter(({ unit }) => IMPERIAL_UNITS.has(unit)))
      if (metric.some((twin) => agrees(twin, imperial) && (line || beside(twin, imperial)))) for (const fact of imperial.facts) paired.add(fact);
  }
  return paired;
}

/**
 * The bare numbers that are an amount said again without its unit: "leave for
 * 12 to 18 hours… in winter it takes the full 18". Each is mapped to the facts
 * it stands for in the same step ("18h"), so a rewrite that says "18 hours"
 * has kept it. Only where the author says it is the same one, "the full 18":
 * in "divide into 8, bake for 8 minutes" the first 8 is a count of its own. Pure.
 */
export function elidedUnits(prose: readonly string[]): Map<string, Set<string>> {
  const elided = new Map<string, Set<string>>();
  const counts = new Set<string>();
  for (const text of prose) {
    const bare = new Set<string>();
    const measured = new Map<string, Set<string>>();
    for (const { numbers, again } of figuresOf(text)) {
      for (const { number, unit } of numbers) {
        if (unit !== "") measured.set(number, (measured.get(number) ?? new Set()).add(number + unit));
        else if (again) bare.add(number);
        else counts.add(number);
      }
    }
    for (const number of bare) {
      const said = measured.get(number);
      if (said === undefined) counts.add(number);
      else elided.set(number, new Set([...(elided.get(number) ?? []), ...said]));
    }
  }
  for (const number of counts) elided.delete(number);
  return elided;
}

/** Whether `name` appears in `text` as a whole word, case insensitively. Pure. */
function mentions(text: string, name: string): boolean {
  return name.trim() !== "" && wholeWord(name).test(text);
}

function wholeWord(name: string, flags = "iu"): RegExp {
  const escaped = name.trim().replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
  return new RegExp(String.raw`(?<![\p{L}\p{N}])${escaped}(?![\p{L}\p{N}])`, flags);
}

/**
 * The foods of `ingredients` that `steps` name, by the food's own name. A food
 * counts as named when either its name or its plural appears as a whole word.
 * Pure.
 */
export function foodsMentioned(steps: readonly string[], ingredients: OriginalPart["ingredients"]): string[] {
  const text = steps.join("\n");
  const found: string[] = [];
  for (const ingredient of ingredients) {
    const food = ingredient.food;
    if (!food) continue;
    if (found.includes(food.name)) continue;
    const names = [food.name, food.pluralName ?? ""].filter((name) => name.trim() !== "");
    if (names.some((name) => mentions(text, name))) found.push(food.name);
  }
  return found;
}

/** Words before a food's name that say which kind it is and not what it is: "unsalted butter" is butter, where "soy sauce" is not "the sauce". */
const KINDS = new Set(
  "fresh dried salted unsalted white brown black red green yellow dark light plain caster cooking kosher sea table ground raw large small extra virgin".split(
    " "
  )
);

/**
 * What may follow a food's short name for it to be the food, and not a word in
 * another thing's name ("the rice cooker", "a flour-dusted bench") or a food
 * taken away ("the pepper removed"): the clause's end, a figure, a joining
 * word, an adverb, or what a food does in the pan.
 */
const AFTER_FOOD =
  /^(?:$|[^\p{L}\p{N}\s-]|-(?!\p{L})|\s+(?:$|[^\p{L}]|\p{L}+ly\b|(?:a|again|all|an|and|around|as|aside|at|back|before|but|by|down|each|evenly|for|from|has|have|if|in|into|is|are|it|just|nor|of|off|on|once|onto|or|out|over|per|plus|so|that|the|then|through|till|to|together|under|until|up|was|well|when|which|while|with|within|dissolves?|melts?|foams?|bubbles?|browns?|softens?|thickens?)\b))/iu;

/** Whether `text` says `name` as the food itself (`AFTER_FOOD`). */
function namesFood(text: string, name: string): boolean {
  return [...text.matchAll(wholeWord(name, "giu"))].some((match) => AFTER_FOOD.test(text.slice(match.index + match[0].length)));
}

/** A food's name without the words that say which kind it is: "unsalted butter" is "butter". The name itself where that is all it has. */
function shortName(name: string): string {
  const words = name.trim().split(/\s+/u);
  while (words.length > 1 && KINDS.has(words[0]!.toLowerCase())) words.shift();
  return words.join(" ");
}

/**
 * Whether `steps` still name a food by the main part of its name, "the butter"
 * for the line marked unsalted butter, said as the food itself
 * (`AFTER_FOOD`). Only where no line of another food has
 * that word: beside brown sugar, "the sugar" does not name the white. Pure.
 */
export function namedInShort(steps: readonly string[], name: string, ingredients: OriginalPart["ingredients"]): boolean {
  const names = ingredients.flatMap((row) => (row.food?.name === name ? [name, row.food.pluralName ?? ""] : []));
  const short = [...new Set(names.filter((each) => each.trim() !== "").map(shortName))];
  const others = ingredients.filter((row) => row.food?.name !== name).map((row) => `${row.food?.name ?? ""} ${row.line ?? row.originalText ?? ""}`);
  const text = steps.join("\n");
  return !short.some((word) => others.some((line) => mentions(line, word))) && short.some((word) => namesFood(text, word));
}
