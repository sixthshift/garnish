// An ingredient line as the model corrects it, in the answer's shape, without restating the slots a test does not care about.

import type { LineAnswer } from "../../src/domain/recipes/import";

/** The entry for the line numbered `line` from 1, its words copied as asked; everything else empty unless given. */
export function correctedLine(line: number, text: string, reading: Partial<Omit<LineAnswer, "line" | "text">> = {}) {
  return { line, text, amount: 0, amountMax: 0, unit: "", ingredient: "", isNew: false, note: "", alternatives: [], ...reading };
}
