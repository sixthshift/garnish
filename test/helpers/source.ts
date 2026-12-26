// The repository's own files, for the tests that hold a rule over the code
// itself: which file may import which, and what no file may say.
import { readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";

/** The repository's root, absolute. */
export const root = resolve(import.meta.dirname, "..", "..");

/** Every file under `dir` whose name `matching` accepts, as an absolute path. Not pure: reads the tree. */
export function filesUnder(dir: string, matching = /\.tsx?$/): string[] {
  return readdirSync(join(root, dir), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && matching.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
}

/** A path as the rules write it: from the root, `src/lib/dates.ts`. Pure. */
export const fromRoot = (path: string): string => relative(root, path);

/** Relative import specifiers in a file, wherever they appear: `from`, a bare `import`, `import()`, `vi.mock`. Pure. */
export function relativeSpecifiers(source: string): string[] {
  return [...source.matchAll(/(?:from\s+|import\s+|import\(\s*|vi\.mock\(\s*)["'](\.\.?\/[^"']+)["']/g)].map((match) => match[1]!);
}
