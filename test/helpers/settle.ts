// An ingredient line as the model corrects it, in the answer's shape, without restating the slots a test does not care about.

/** The entry for the line numbered `line` from 1, its words copied as asked; everything else empty unless given. */
export function correctedLine(
  line: number,
  text: string,
  reading: Partial<{ amount: number; amountMax: number; unit: string; food: string; newFood: string; note: string }> = {}
) {
  return { line, text, amount: 0, amountMax: 0, unit: "", food: "", newFood: "", note: "", ...reading };
}
