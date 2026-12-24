// The facts a restyle must keep: numbers with their units, normalised so "180C" and "180 °C" are one, and the foods the original steps mention. A unitless number inside a bracketed remark of four words or more is an aside, not a fact.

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

/** The imperial units, each with the metric ones it is written beside. */
const PAIRS: ReadonlyMap<string, readonly string[]> = new Map([
  ["f", ["c"]],
  ["oz", ["g", "kg", "ml", "l"]],
  ["lb", ["g", "kg"]],
  ["in", ["cm", "mm"]],
]);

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
 * "Step 3 above". The house style's no-chatter statement removes these on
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
 * cooker and pressure cooker)". The no-chatter statement drops these on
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

/** One figure as it is read: the number, or both of a range's or a size's, each with the unit it carries; the word after it that is no unit; and the author's spelling. */
type Figure = { numbers: { number: string; unit: string }[]; word: boolean; span: string };

/** Every figure of one text, in the order it was read, but the ones that are no fact: an enumerator, a pointer, an aside. */
function figuresOf(text: string): Figure[] {
  const read = withoutAsides(text.replace(ENUMERATOR, "")).replace(REFERENCE, " ");
  return [...read.matchAll(FACT)].map((match) => {
    const [whole, low, join, high, after] = match;
    const unit = normaliseUnit(after) ?? "";
    // "2 x 400g" is two tins, not a size: only a length is given to both of its sides.
    const counted = /^[x×]$/iu.test(join ?? "") && !LENGTHS.has(unit);
    const word = unit === "" && after !== undefined;
    return {
      numbers: [{ number: normaliseNumber(low!), unit: counted ? "" : unit }, ...(high === undefined ? [] : [{ number: normaliseNumber(high), unit }])],
      word,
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

/**
 * The imperial facts that are one half of a conversion pair: an imperial figure
 * written in the same step as a metric one it could be, as "800g / 28oz" and
 * "Heat the oven to 350°F (180°C)" both are. The metric statement drops these on
 * purpose, and the figure is not a second quantity but the first said again, so
 * the check must not report the recipe as having lost one.
 *
 * Within one string rather than across the recipe, because a recipe that gives
 * grams in one step and ounces in another is giving two quantities. Pure.
 */
export function pairedImperial(prose: readonly string[]): Set<string> {
  const paired = new Set<string>();
  for (const text of prose) {
    const found = figuresOf(text).flatMap((figure) => figure.numbers);
    const units = new Set(found.map((fact) => fact.unit));
    for (const { number, unit } of found) if (PAIRS.get(unit)?.some((name) => units.has(name))) paired.add(number + unit);
  }
  return paired;
}

/**
 * The bare numbers that are an amount said again without its unit: "leave for
 * 12 to 18 hours… in winter it takes the full 18". Each is mapped to the facts
 * it stands for in the same step ("18h"), so a rewrite that says "18 hours"
 * has kept it. Only a number with no word after it, wherever it is written:
 * "4 pieces" beside "4 minutes" is a count of its own. Pure.
 */
export function elidedUnits(prose: readonly string[]): Map<string, Set<string>> {
  const elided = new Map<string, Set<string>>();
  const counts = new Set<string>();
  for (const text of prose) {
    const bare = new Set<string>();
    const measured = new Map<string, Set<string>>();
    for (const { numbers, word } of figuresOf(text)) {
      for (const { number, unit } of numbers) {
        if (unit !== "") measured.set(number, (measured.get(number) ?? new Set()).add(number + unit));
        else if (word) counts.add(number);
        else bare.add(number);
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
  const escaped = name.trim().replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
  if (escaped === "") return false;
  return new RegExp(String.raw`(?<![\p{L}\p{N}])${escaped}(?![\p{L}\p{N}])`, "iu").test(text);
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

/** A food's name without the words that say which kind it is: "unsalted butter" is "butter". The name itself where that is all it has. */
function shortName(name: string): string {
  const words = name.trim().split(/\s+/u);
  while (words.length > 1 && KINDS.has(words[0]!.toLowerCase())) words.shift();
  return words.join(" ");
}

/**
 * Whether `steps` still name a food by the main part of its name, "the butter"
 * for the line marked unsalted butter. Only where no line of another food has
 * that word: beside brown sugar, "the sugar" does not name the white. Pure.
 */
export function namedInShort(steps: readonly string[], name: string, ingredients: OriginalPart["ingredients"]): boolean {
  const names = ingredients.flatMap((row) => (row.food?.name === name ? [name, row.food.pluralName ?? ""] : []));
  const short = [...new Set(names.filter((each) => each.trim() !== "").map(shortName))];
  const others = ingredients.filter((row) => row.food?.name !== name).map((row) => `${row.food?.name ?? ""} ${row.line ?? row.originalText ?? ""}`);
  const text = steps.join("\n");
  return !short.some((word) => others.some((line) => mentions(line, word))) && short.some((word) => mentions(text, word));
}
