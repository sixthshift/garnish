import type { Entry } from "./entry";
import { infoOf } from "./reading";

/**
 * The source of `content/index.gen.ts`: every entry as the index holds it
 * (`infoOf`), in the contents' order, with the file it is written in. One
 * string the module parses, rather than a literal for the compiler to read.
 * Pure, so a test can hold the file to what the content now says.
 */
export function indexSource(byFile: readonly (readonly [file: string, entries: readonly Entry[]])[]): string {
  const infos = byFile.flatMap(([file, entries]) => entries.map((entry) => infoOf(entry, file)));
  return `// Made by \`bun run library:index\` from \`all.ts\`: do not edit. Every entry as the index holds it
// (\`EntryInfo\`), everything but its article and practice, which load with its file (\`loadEntry\`).
import type { EntryInfo } from "../entry";

export const INDEX: readonly EntryInfo[] = JSON.parse(${JSON.stringify(JSON.stringify(infos))});
`;
}
