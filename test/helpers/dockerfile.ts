// Reading a Dockerfile as the tests of the image and of its build need it.

/** Instruction lines, comments and blank lines dropped, continuation lines joined. Pure. */
export function instructions(text: string): string[] {
  return text
    .replace(/\\\n\s*/g, " ")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));
}

/** `image:tag` from a FROM line, the `AS name` alias dropped. Pure. */
export function fromImage(line: string): string {
  const match = /^FROM\s+(\S+)/i.exec(line);
  if (!match) throw new Error(`Not a FROM line: ${line}`);
  return match[1]!;
}
