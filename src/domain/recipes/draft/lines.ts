/** A list of plain lines as it is saved and shown: each trimmed, a blank one left out. Pure. */
export function writtenLines(lines: readonly string[]): string[] {
  return lines.map((line) => line.trim()).filter((line) => line !== "");
}
