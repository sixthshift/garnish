// The library is read-only and never revised in place, so what can be checked
// is checked: the shipped content has no problems, and each kind of problem is
// caught.
import { describe, expect, test } from "vitest";
import { CONTENTS, contentsProblems, type Entry, library, libraryProblems } from "../../../../src/domain/library/library";
import { CONTENT } from "../../../../src/domain/library/library/content/all";

describe("the shipped library", () => {
  test("has no problems", () => {
    expect(libraryProblems(CONTENT)).toEqual([]);
  });

  test("every ingredient entry's names belong to it alone, so an ingredient matches one entry, not two siblings", () => {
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
  const term = (slug: string, extra: Partial<Entry> = {}): Entry =>
    ({ slug, kind: "term", name: slug, summary: "s", body: "b", sources: [{ work: "mcgee" }], ...extra }) as Entry;

  test("a slug used twice, or unfit for an address", () => {
    expect(libraryProblems([term("fond"), term("fond")])).toContain("fond: the slug is used twice");
    expect(libraryProblems([term("Fond Two")])).toContain("Fond Two: a slug is lower case words joined by hyphens");
  });

  test("a practice recipe with nothing to cook, or no whole number served", () => {
    const practice = { name: "Shin", serves: 4, shows: "s", ingredients: ["1 kg beef shin"], steps: ["Braise it."] };
    expect(libraryProblems([term("fond", { practice: [practice] })])).toEqual([]);
    expect(libraryProblems([term("fond", { practice: [{ ...practice, steps: [] }] })])).toContain('fond: "Shin" needs ingredients and steps');
    expect(libraryProblems([term("fond", { practice: [{ ...practice, serves: 0 }] })])).toContain('fond: "Shin" serves a whole number');
    expect(libraryProblems([term("fond", { practice: [{ ...practice, shows: " " }] })])).toContain('fond: what "Shin" shows is blank');
    expect(libraryProblems([term("fond", { practice: [practice] }), term("jus", { practice: [{ ...practice, name: "shin" }] })])).toContain(
      'jus: "shin" is already practised in fond'
    );
  });

  test("a glance row with no label or no value", () => {
    expect(libraryProblems([term("fond", { glance: [{ label: "Oven", value: "" }] })])).toContain('fond: the glance\'s "Oven" is blank');
    expect(libraryProblems([term("fond", { glance: [{ label: " ", value: "160 °C" }] })])).toContain("fond: a glance's label is blank");
  });

  test("a name that does not resolve", () => {
    expect(libraryProblems([term("fond", { related: ["nowhere"] })])).toContain('fond: related "nowhere" is not an entry');
    expect(libraryProblems([term("fond", { see: "nowhere" } as Partial<Entry>)])).toContain('fond: see "nowhere" is not an entry');
  });

  test("a parent that is missing or not a family, and a family its own ancestor", () => {
    const ingredient = (slug: string, parent: string): Entry => ({
      slug,
      kind: "ingredient",
      parent,
      name: slug,
      summary: "s",
      body: "b",
      sources: [{ work: "mcgee" }],
    });
    expect(libraryProblems([ingredient("shin", "beef")])).toContain('shin: parent "beef" is not an entry');
    expect(libraryProblems([term("beef"), ingredient("shin", "beef")])).toContain('shin: parent "beef" is not a family');
    const family = (slug: string, parent: string): Entry => ({
      slug,
      kind: "family",
      parent,
      name: slug,
      summary: "s",
      body: "b",
      sources: [{ work: "mcgee" }],
    });
    expect(libraryProblems([family("a", "b"), family("b", "a")])).toContain("a: is its own ancestor");
  });

  test("a group holding a stranger, a ragged table, a blank field, a month that is not one", () => {
    const family: Entry = {
      slug: "beef",
      kind: "family",
      name: "Beef",
      summary: "s",
      body: "b",
      sources: [{ work: "mcgee" }],
      groups: [{ title: "Fast", members: ["fond"] }],
    };
    expect(libraryProblems([family, term("fond")])).toContain('beef: group "Fast" holds "fond", which is not a member');
    const table: Entry = { slug: "t", kind: "table", name: "T", summary: "s", body: "b", sources: [{ work: "mcgee" }], columns: ["a", "b"], rows: [["1"]] };
    expect(libraryProblems([table])).toContain("t: row 1 has 1 cells for 2 columns");
    expect(libraryProblems([term("fond", { summary: " " })])).toContain("fond: the summary is blank");
    const roma = { slug: "roma", kind: "ingredient", name: "Roma", summary: "s", body: "b", sources: [{ work: "mcgee" }], months: [13] } as unknown as Entry;
    expect(libraryProblems([roma])).toContain("roma: 13 is not a month");
  });

  test("an article with an empty section, a source missing, unknown or cited twice", () => {
    expect(libraryProblems([term("fond", { body: "Opening.\n\n## Empty\n\n## Full\n\nText." })])).toContain('fond: the section "Empty" is empty');
    expect(libraryProblems([term("fond", { sources: [] })])).toContain("fond: cites no source");
    expect(libraryProblems([term("fond", { sources: [{ work: "nobody" }] } as unknown as Partial<Entry>)])).toContain(
      'fond: "nobody" is not in the bibliography'
    );
    expect(libraryProblems([term("fond", { sources: [{ work: "mcgee" }, { work: "mcgee" }] })])).toContain('fond: cites "mcgee" twice');
    expect(
      libraryProblems([
        term("fond", {
          sources: [
            { work: "mcgee", where: "Chapter 2" },
            { work: "mcgee", where: "Chapter 3" },
          ],
        }),
      ])
    ).toEqual([]);
  });
});

describe("the contents", () => {
  test("reach every entry once and name only entries there are", () => {
    expect(contentsProblems(CONTENTS, library.all)).toEqual([]);
  });

  test("are written, every article in them", () => {
    const planned = CONTENTS.flatMap((chapter) => chapter.items.filter((each) => !library.get(each.slug)).map((each) => each.slug));
    expect(planned).toEqual([]);
  });

  test("number the chapters in order", () => {
    expect(CONTENTS.map((chapter) => chapter.number)).toEqual(CONTENTS.map((_, index) => index + 1));
  });

  test("catch an entry they miss, one named twice, and one written as another kind; one not written yet is planned", () => {
    const term = (slug: string): Entry => ({ slug, kind: "term", name: slug, summary: "s", body: "b", sources: [{ work: "mcgee" }] });
    const chapter = {
      slug: "c",
      number: 1,
      title: "C",
      intro: "i",
      items: [
        { name: "A", kind: "term" as const, slug: "a" },
        { name: "A again", kind: "term" as const, slug: "a" },
        { name: "Ghost", kind: "term" as const, slug: "ghost" },
        { name: "C", kind: "essay" as const, slug: "c" },
      ],
    };
    expect(contentsProblems([chapter], [term("a"), term("b"), term("c")])).toEqual([
      'c: "a" is in the contents twice',
      'c: "c" is planned as an essay but written as a term',
      "b: not in the contents",
    ]);
  });
});
