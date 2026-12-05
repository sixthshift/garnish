// Writes the library's index (src/domain/library/library/content/index.gen.ts)
// from its content: run after a content file is added or changed. A test fails
// while the index is behind the content.
import { join } from "node:path";
import { CONTENT_BY_FILE } from "../src/domain/library/library/content/all";
import { indexSource } from "../src/domain/library/library/indexSource";

const path = join(import.meta.dirname, "../src/domain/library/library/content/index.gen.ts");
const source = indexSource(CONTENT_BY_FILE);
await Bun.write(path, source);
console.log(`${path}: ${CONTENT_BY_FILE.reduce((n, [, entries]) => n + entries.length, 0)} entries, ${Math.round(source.length / 1024)} KB`);
