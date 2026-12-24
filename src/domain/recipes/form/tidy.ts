// The mechanical tidying of printed words: numbers, units and emphasis written
// one way. No rule converts a figure or changes its value, and a figure given
// in two systems loses its imperial half only when the two agree. Where a
// pattern could be ordinary prose the rule leaves it alone.
import { sameMeasure } from "./measures";
import { ANY_NUMBER, amountOf, NUMBER } from "./numbers";

const FRACTIONS: Record<string, string> = {
  "1/2": "½",
  "1/3": "⅓",
  "2/3": "⅔",
  "1/4": "¼",
  "3/4": "¾",
  "1/8": "⅛",
  "3/8": "⅜",
  "5/8": "⅝",
  "7/8": "⅞",
};

/**
 * "1/2" is "½" and "2 1/2" or "2-1/2" is "2½". Before a hyphenated unit the
 * whole number stays apart, since "2 1/2-inch pieces" may be two pieces. Pure.
 */
function fractions(text: string): string {
  return text.replace(
    /(?<![\d.,:/])(?:(\d+)( |-))?(\d\/\d)(?![\d/]|\.\d)(-[a-z])?/gi,
    (match, whole: string | undefined, gap: string | undefined, fraction: string, unit = "") => {
      const glyph = FRACTIONS[fraction];
      if (glyph === undefined) return match;
      if (whole === undefined) return glyph + unit;
      return whole + (unit !== "" && gap === " " ? " " : "") + glyph + unit;
    }
  );
}

const RANGE = new RegExp(String.raw`(${NUMBER})(\s+to\s+|\s*[-–—]\s*)(${ANY_NUMBER})(?![\d/]|[.,:]\d|[-–—]\d)`, "g");

/** Before two numbers, words that make them something other than a range: "from 3 to 5", "a ratio of 1 to 2", "Step 1 - 20 minutes". */
const NOT_A_RANGE = /\b(?:from|ratio(?: of)?|step|stage|day|part|note)\s+$/i;

/** "3 to 5", "3-5" and "3 - 5" are "3–5" where the second number is the larger. Pure. */
function ranges(text: string): string {
  return text.replace(RANGE, (match, low: string, _join: string, high: string, offset: number) => {
    const before = text.slice(0, offset);
    const after = text.slice(offset + match.length);
    if (amountOf(low) >= amountOf(high) || NOT_A_RANGE.test(before) || /^\s+ratio\b/i.test(after)) return match;
    return `${low}–${high}`;
  });
}

/** One figure or a tidied range of them; `NEXT_SPAN` is the same just after a slash, where a number does not usually start. */
const SPAN = `${NUMBER}(?:–${ANY_NUMBER})?`;
const NEXT_SPAN = `${ANY_NUMBER}(?:–${ANY_NUMBER})?`;
const celsius = (span: string) => String.raw`(${span})\s*(?:°|º|degrees)?\s*C\b(\s+fan\b)?`;
const fahrenheit = (span: string) => String.raw`(${span})\s*(?:°|º|degrees)?\s*F\b`;

const metricAmount = (span: string) => String.raw`(${span})\s*-?(mm|cm|kg|g|ml|l)\b`;
const imperialAmount = (span: string) => String.raw`(${span})[\s-]*(inch(?:es)?\b|in\b|["″]|fl\.? ?oz\b|oz\b|ounces?\b|lbs?\b|pounds?\b)`;

/** An imperial unit as `sameMeasure` names it. */
function imperial(unit: string): string {
  if (/^(?:in|["″])/i.test(unit)) return "in";
  if (/^fl/i.test(unit)) return "fl";
  return /^o/i.test(unit) ? "oz" : "lb";
}

/** Whether both ends of two spans agree. A span against a single figure does not. */
function agree(a: string, b: string, near: (a: number, b: number) => boolean): boolean {
  const left = a.split("–").map(amountOf);
  const right = b.split("–").map(amountOf);
  return left.length === right.length && left.every((value, i) => near(value, right[i]!));
}

const sameHeat = (c: string, f: string) => agree(c, f, (inC, inF) => sameMeasure(inC, "c", inF, "f"));

function sameAmount(metric: string, metricUnit: string, other: string, otherUnit: string): boolean {
  return agree(metric, other, (m, i) => sameMeasure(m, metricUnit.toLowerCase(), i, imperial(otherUnit)));
}

/** `first` beside `second`, as an author writes one figure two ways: "a/b", "a or b", "a (b)". */
const beside = (figure: (span: string) => string, other: (span: string) => string) => {
  const first = figure(SPAN);
  const second = other(NEXT_SPAN);
  return new RegExp(String.raw`${first}(?:\s*/\s*${second}|\s+or\s+${second}|\s*\(${second}\))`, "gi");
};

/** The groups of whichever of `beside`'s three spellings matched, first figure then second. */
function sides(groups: unknown[], first: number, second: number): [(string | undefined)[], (string | undefined)[]] {
  const found = groups.slice(0, first + second * 3) as (string | undefined)[];
  const start = [0, 1, 2].map((i) => first + i * second).find((at) => found[at] !== undefined)!;
  return [found.slice(0, first), found.slice(start, start + second)];
}

/** "175C / 350F" is "175°C", "240C / 220C fan" is "240°C (220°C fan)", and a bare "175C" is "175°C". Pure. */
function temperatures(text: string): string {
  return (
    text
      .replace(beside(celsius, fahrenheit), (match, ...groups) => {
        const [[c, fan = ""], [f]] = sides(groups, 2, 1);
        return sameHeat(c!, f!) ? `${c}°C${fan}` : match;
      })
      .replace(beside(fahrenheit, celsius), (match, ...groups) => {
        const [[f], [c, fan = ""]] = sides(groups, 1, 2);
        return sameHeat(c!, f!) ? `${c}°C${fan}` : match;
      })
      .replace(
        new RegExp(String.raw`(${SPAN})\s*[°º]?\s*C\s*/\s*(${NEXT_SPAN})\s*[°º]?\s*C\s+fan\b(?:\s*/\s*${fahrenheit(NEXT_SPAN)})?`, "gi"),
        (match, oven: string, fan: string, f: string | undefined) => (f === undefined || sameHeat(oven, f) ? `${oven}°C (${fan}°C fan)` : match)
      )
      // "2 C" is two cups to some authors, so a figure with no degree sign needs two digits, or three when it stands apart.
      .replace(/(\d)\s*(?:[°º]|degrees)\s*C\b/g, "$1°C")
      .replace(/(\d{2}C|\d{3} C)\b/g, (figure) => figure.replace(/\s?C/, "°C"))
  );
}

/** "¼-inch/6mm" is "6 mm", and "6mm" alone is "6 mm". Pure. */
function measures(text: string): string {
  return text
    .replace(beside(imperialAmount, metricAmount), (match, ...groups) => {
      const [[amount, unit], [metric, metricUnit]] = sides(groups, 2, 2);
      // "2 ¼-inch/6mm slices" is two slices, and "2 6 mm slices" would read as another size.
      if (/\d\s+$/.test(text.slice(0, groups.at(-2) as number))) return match;
      return sameAmount(metric!, metricUnit!, amount!, unit!) ? `${metric} ${metricUnit}` : match;
    })
    .replace(beside(metricAmount, imperialAmount), (match, ...groups) => {
      const [[metric, metricUnit], [amount, unit]] = sides(groups, 2, 2);
      return sameAmount(metric!, metricUnit!, amount!, unit!) ? `${metric} ${metricUnit}` : match;
    })
    .replace(/(\d)(mm|cm|kg|g|ml)\b/g, "$1 $2");
}

/** An abbreviation's full stop, if it has one. */
const DOT = String.raw`(\.)?`;
/** What follows a full stop that ended no sentence: a small letter, or a bracket that opens with one or a figure, or a comma. */
const CARRIES_ON = /^(?:\s+(?:\p{Ll}|\([\p{Ll}\d])|,)/u;
/** The full stop an abbreviation had, dropped only where the sentence plainly carries on. */
const stop = (dot: string | undefined, rest: string) => (dot === undefined || CARRIES_ON.test(rest) ? "" : dot);
const SPOON = new RegExp(
  String.raw`(${NUMBER}(?:–\S+?)?[\s-]*(?:(?:heaped|heaping|level|rounded|scant)\s+)?)(tablespoons?|tbsps?|teaspoons?|tsps?)\b${DOT}`,
  "gi"
);
const SHORT_TIME = new RegExp(String.raw`(${NUMBER}(?:–([^\s–a-z-]+))?)([\s-]*)(mins?|hrs?)\b${DOT}`, "gi");

/** Spoons are "tbsp" and "tsp" after a number; minutes and hours are spelled out. "Drop tablespoons of batter" is left. Pure. */
function units(text: string): string {
  return text
    .replace(SPOON, (match, amount: string, spoon: string, dot: string | undefined, at: number, whole: string) => {
      return amount + (/^ta?b/i.test(spoon) ? "tbsp" : "tsp") + stop(dot, whole.slice(at + match.length));
    })
    .replace(SHORT_TIME, (match, amount: string, high: string | undefined, gap: string, unit: string, dot: string | undefined, at: number, whole: string) => {
      const word = /^m/i.test(unit) ? "minute" : "hour";
      const one = gap.includes("-") || amountOf(high ?? amount) <= 1;
      return `${amount}${gap || " "}${word}${one ? "" : "s"}${stop(dot, whole.slice(at + match.length))}`;
    })
    .replace(/\bmins\b/g, "minutes")
    .replace(/\bhrs\b/g, "hours");
}

/** Written in capitals on an appliance's own dial. */
const SETTINGS = new Set(["LOW", "HIGH", "WARM"]);
/** Four letters or more and still not shouting. */
const LONG_ACRONYMS = new Set(["EVOO", "RSPCA"]);
/** The short words authors shout. Any other of two or three letters is taken for an acronym (BBQ, MSG, AP). */
const SHORT_WORDS = new Set(
  "ADD ALL AND ANY ARE AS AT BE BUT BY CAN DID DO DRY FOR HAS GET HOT IF IN IS IT LET MAY NO NOT NOW OF OFF ON ONE OR OUT SO THE TO TOO TWO UP USE VERY WET YES YOU".split(
    " "
  )
);

/** The longer words authors shout. Any other alone in capitals is taken for a name (KEWPIE mayo) and left. */
const SHOUTED = new Set(
  "AFTER AGAIN ALWAYS ALSO BEFORE BOIL CAREFUL CAREFULLY COLD COMPLETELY CONSTANTLY COVER DON'T DOESN'T CAN'T WON'T ENTIRELY EVERY EXTRA FULLY GENTLY GENEROUSLY HEAT IMMEDIATELY JUST KEEP LEAVE LESS LIGHTLY MEDIUM MORE MUCH MUST NEVER ONLY QUICKLY REALLY REST SLOWLY STIR STOP THAT THEN THICK THIN THIS UNTIL WAIT WELL WHILE WITH WITHOUT".split(
    " "
  )
);

const WORD = String.raw`\p{Lu}(?:[\p{Lu}'’-]*\p{Lu})?`;
const CAPITALS = new RegExp(String.raw`(?<![\p{L}\p{N}])${WORD}(?:\s+${WORD})*(?![\p{L}\p{N}])`, "gu");

const isShouted = (word: string) => (word.length > 3 ? !LONG_ACRONYMS.has(word) : SHORT_WORDS.has(word));
const isKnown = (word: string) => SHORT_WORDS.has(word) || SHOUTED.has(word.replace("’", "'"));

/**
 * "STOP STIRRING" is "Stop stirring" at the start of a sentence and "stop
 * stirring" inside one. A run of capitals is shouting where one of its words is
 * one authors shout, or where it is three words or more; any other may be a
 * name. A dial's setting is kept but beside MEDIUM, which no dial has. Pure.
 */
function shouting(text: string): string {
  return text.replace(CAPITALS, (run, offset: number) => {
    const pieces = run.split(/[\s-]+/);
    if (!pieces.some(isKnown) && run.trim().split(/\s+/).length < 3) return run;
    const stove = pieces.includes("MEDIUM");
    let shouted = false;
    const words = run.split(/(\s+)/).map((word) => {
      if (SETTINGS.has(word) && !stove) return word;
      const quiet = word
        .split("-")
        .map((piece) => (isShouted(piece) || (stove && SETTINGS.has(piece)) ? piece.toLowerCase() : piece))
        .join("-");
      if (quiet !== word) shouted = true;
      return quiet;
    });
    if (!shouted) return run;
    const quiet = words.map((word, i) => (word === "A" && i > 0 ? "a" : word)).join("");
    const opens = /(?:^|[.!?]["”’)]*\s+)$/.test(text.slice(0, offset));
    return opens ? quiet.charAt(0).toUpperCase() + quiet.slice(1) : quiet;
  });
}

/** An exclamation mark is a full stop, a comma where the sentence carries on, or nothing beside other punctuation. Pure. */
function exclamations(text: string): string {
  return text.replace(/([.?]?)\s*!+(?=(\s+\p{Ll})|([.,;:?)"”’])|)/gu, (_match, before: string, carriesOn?: string, punctuated?: string) => {
    if (before !== "" || punctuated !== undefined) return before;
    return carriesOn === undefined ? "." : ",";
  });
}

/**
 * `text` with its numbers, units and emphasis written the one way: "3–5", "½",
 * "tbsp", "minutes", metric where the author gave both, no shouting. Safe to
 * run twice. Pure.
 */
export function tidy(text: string): string {
  return [fractions, ranges, temperatures, measures, units, shouting, exclamations].reduce((out, rule) => rule(out), text);
}
