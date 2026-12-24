// A number as a method writes it, once its fractions are glyphs: "3", "1,500", "2.5", "½", "2½".

export const GLYPHS: Record<string, number> = { "½": 1 / 2, "⅓": 1 / 3, "⅔": 2 / 3, "¼": 1 / 4, "¾": 3 / 4, "⅛": 1 / 8, "⅜": 3 / 8, "⅝": 5 / 8, "⅞": 7 / 8 };

const GLYPH = `[${Object.keys(GLYPHS).join("")}]`;

/** Regex source for a whole number wherever it stands: for one just after a slash or a dash, "¼-inch/6mm". */
export const ANY_NUMBER = String.raw`(?:\d+(?:,\d{3})*(?:\.\d+)?${GLYPH}?|${GLYPH})`;

/** Regex source for a number that starts here: never the tail of a longer one, a clock time or a date. */
export const NUMBER = String.raw`(?<![\d.,:/–-]|${GLYPH})${ANY_NUMBER}`;

/** The value of a number `NUMBER` matched. Pure. */
export function amountOf(number: string): number {
  const glyph = GLYPHS[number.at(-1)!];
  const whole = glyph === undefined ? number : number.slice(0, -1);
  return Number(whole.replaceAll(",", "") || 0) + (glyph ?? 0);
}
