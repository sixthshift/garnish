// The library ships as an index and a file a chapter (decisions.md row 231):
// the contents, the shelves and the search read the index up front, and an
// entry's article loads with its own file. The index must say what the
// content says, and every file must be one the app can load.
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, test } from "vitest";
import { library, loadEntry } from "../../../../src/domain/library/library";
import { CONTENT_FILES } from "../../../../src/domain/library/library/content";
import { CONTENT, CONTENT_BY_FILE } from "../../../../src/domain/library/library/content/all";
import { indexSource } from "../../../../src/domain/library/library/indexSource";

const root = resolve(import.meta.dirname, "../../../..");
const folder = join(root, "src/domain/library/library/content");

describe("the index", () => {
  test("is what the content says now (run `bun run library:index` after changing it)", () => {
    expect(readFileSync(join(folder, "index.gen.ts"), "utf8")).toBe(indexSource(CONTENT_BY_FILE));
  });

  test("holds every entry, in order, without its article or practice, and with what they count", () => {
    expect(library.all.map((entry) => entry.slug)).toEqual(CONTENT.map((entry) => entry.slug));
    const shin = library.get("beef-shin")!;
    expect(shin).not.toHaveProperty("body");
    expect(shin).not.toHaveProperty("practice");
    const full = CONTENT.find((entry) => entry.slug === "beef-shin")!;
    expect(shin.practices).toBe(full.practice?.length ?? 0);
    expect(shin.minutes).toBeGreaterThan(0);
  });

  test("is a fraction of the content's size", () => {
    const content = CONTENT_BY_FILE.reduce((n, [file]) => n + readFileSync(join(folder, `${file}.ts`), "utf8").length, 0);
    expect(readFileSync(join(folder, "index.gen.ts"), "utf8").length).toBeLessThan(content / 4);
  });
});

describe("the content files", () => {
  test("are each loadable, by the names the index gives them, and every file in the folder is one", () => {
    const names = CONTENT_BY_FILE.map(([file]) => file);
    expect(Object.keys(CONTENT_FILES)).toEqual(names);
    const files = readdirSync(folder)
      .filter((name) => name.endsWith(".ts") && !["index.ts", "all.ts", "index.gen.ts"].includes(name))
      .map((name) => name.replace(/\.ts$/, ""));
    expect([...files].sort()).toEqual([...names].sort());
  });

  test("an entry loads written out in full; a slug the library lacks loads nothing", async () => {
    const shin = await loadEntry("beef-shin");
    expect(shin).toEqual(CONTENT.find((entry) => entry.slug === "beef-shin"));
    expect(shin?.body.length).toBeGreaterThan(0);
    expect(await loadEntry("no-such-entry")).toBeUndefined();
  });

  test("all of them at once is the tests' and the index's alone: the app never imports it", () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((each) =>
        each.isDirectory() ? walk(join(dir, each.name)) : /\.tsx?$/.test(each.name) ? [join(dir, each.name)] : []
      );
    const importers = walk(join(root, "src")).filter((file) => /from "[./]*(?:content\/)?all"/.test(readFileSync(file, "utf8")));
    expect(importers).toEqual([]);
  });
});
