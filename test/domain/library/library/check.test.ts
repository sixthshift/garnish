// The library is read-only and never revised in place, so what can be checked
// is checked: the shipped content has no problems, and each kind of problem is
// caught.
import { describe, expect, test } from "vitest";
import { CONTENTS, contentsProblems, type Entry, library, libraryProblems } from "../../../../src/domain/library/library";

describe("the shipped library", () => {
  test("has no problems", () => {
    expect(libraryProblems(library.all)).toEqual([]);
  });

  test("every food entry's names belong to it alone, so a food matches one entry, not two siblings", () => {
    const owner = new Map<string, string>();
    const clashes: string[] = [];
    for (const entry of library.all) {
      if (entry.kind !== "ingredient") continue;
      for (const name of library.foodNames(entry.slug)) {
        const other = owner.get(name);
        if (other && other !== entry.slug) clashes.push(`${name}: ${other} and ${entry.slug}`);
        owner.set(name, entry.slug);
      }
    }
    expect(clashes).toEqual([]);
  });
});

describe("libraryProblems", () => {
  const term = (slug: string, extra: Partial<Entry> = {}): Entry => ({ slug, kind: "term", name: slug, summary: "s", definition: "d", ...extra }) as Entry;

  test("a slug used twice, or unfit for an address", () => {
    expect(libraryProblems([term("fond"), term("fond")])).toContain("fond: the slug is used twice");
    expect(libraryProblems([term("Fond Two")])).toContain("Fond Two: a slug is lower case words joined by hyphens");
  });

  test("a name that does not resolve", () => {
    expect(libraryProblems([term("fond", { related: ["nowhere"] })])).toContain('fond: related "nowhere" is not an entry');
    expect(libraryProblems([term("fond", { see: "nowhere" } as Partial<Entry>)])).toContain('fond: see "nowhere" is not an entry');
  });

  test("a parent that is missing or not a family, and a family its own ancestor", () => {
    const ingredient = (slug: string, parent: string): Entry => ({ slug, kind: "ingredient", parent, name: slug, summary: "s", about: "a", cooking: "c" });
    expect(libraryProblems([ingredient("shin", "beef")])).toContain('shin: parent "beef" is not an entry');
    expect(libraryProblems([term("beef"), ingredient("shin", "beef")])).toContain('shin: parent "beef" is not a family');
    const family = (slug: string, parent: string): Entry => ({ slug, kind: "family", parent, name: slug, summary: "s", about: "a" });
    expect(libraryProblems([family("a", "b"), family("b", "a")])).toContain("a: is its own ancestor");
  });

  test("a group holding a stranger, a ragged table, a blank field, a month that is not one", () => {
    const family: Entry = { slug: "beef", kind: "family", name: "Beef", summary: "s", about: "a", groups: [{ title: "Fast", members: ["fond"] }] };
    expect(libraryProblems([family, term("fond")])).toContain('beef: group "Fast" holds "fond", which is not a member');
    const table: Entry = { slug: "t", kind: "table", name: "T", summary: "s", columns: ["a", "b"], rows: [["1"]] };
    expect(libraryProblems([table])).toContain("t: row 1 has 1 cells for 2 columns");
    expect(libraryProblems([term("fond", { summary: " " })])).toContain("fond: the summary is blank");
    const roma = { slug: "roma", kind: "ingredient", name: "Roma", summary: "s", about: "a", cooking: "c", months: [13] } as unknown as Entry;
    expect(libraryProblems([roma])).toContain("roma: 13 is not a month");
  });
});

describe("the contents", () => {
  test("reach every entry once and name only entries there are", () => {
    expect(contentsProblems(CONTENTS, library.all)).toEqual([]);
  });

  test("number the chapters in order", () => {
    expect(CONTENTS.map((chapter) => chapter.number)).toEqual(CONTENTS.map((_, index) => index + 1));
  });

  test("catch an entry they miss, one named twice, and one that is not there", () => {
    const term = (slug: string): Entry => ({ slug, kind: "term", name: slug, summary: "s", definition: "d" });
    const chapter = {
      slug: "c",
      number: 1,
      title: "C",
      intro: "i",
      items: [
        { name: "A", kind: "term" as const, slug: "a" },
        { name: "A again", kind: "term" as const, slug: "a" },
        { name: "Ghost", kind: "term" as const, slug: "ghost" },
      ],
    };
    expect(contentsProblems([chapter], [term("a"), term("b")])).toEqual([
      'c: "a" is in the contents twice',
      'c: "ghost" is not an entry',
      "b: not in the contents",
    ]);
  });
});
