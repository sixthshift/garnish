// The household's definitions an entry is about: by name, plural or alias, whole
// names only, unless the household has linked a definition by hand.
import { describe, expect, test } from "vitest";
import { catalogue, type DefinitionLink, type Entry } from "../../../../src/domain/library/library";

const entries: Entry[] = [
  { slug: "meat", kind: "family", name: "Meat", summary: "Muscle.", body: "b", sources: [{ work: "mcgee" }] },
  { slug: "beef", kind: "family", parent: "meat", name: "Beef", summary: "A steer.", body: "b", sources: [{ work: "mcgee" }] },
  { slug: "beef-shin", kind: "ingredient", parent: "beef", name: "Shin", summary: "The leg.", aka: ["gravy beef"], body: "b", sources: [{ work: "mcgee" }] },
  { slug: "beef-chuck", kind: "ingredient", parent: "beef", name: "Chuck", summary: "The shoulder.", body: "b", sources: [{ work: "mcgee" }] },
  { slug: "tomato", kind: "ingredient", name: "Tomato", summary: "A fruit.", aka: ["tomatoes"], body: "b", sources: [{ work: "mcgee" }] },
  { slug: "braising", kind: "technique", name: "Braising", summary: "Slow and wet.", body: "b", sources: [{ work: "mcgee" }] },
];
const lib = catalogue(entries);

const definition = (id: string, name: string, pluralName: string | null = null, aliases: string[] = []) => ({ id, name, pluralName, aliases });
const definitions = [
  definition("1", "gravy beef"),
  definition("2", "beef stock"),
  definition("3", "tomato", "tomatoes"),
  definition("4", "stewing steak", null, ["Chuck"]),
  definition("5", "roma tomatoes"),
];
const ids = (list: { id: string }[]) => list.map((f) => f.id);

describe("by name", () => {
  test("an ingredient's name, plural or alias, folded and whole, finds its entry", () => {
    expect(lib.entryOf(definitions[0]!)?.slug).toBe("beef-shin");
    expect(lib.entryOf(definitions[2]!)?.slug).toBe("tomato");
    expect(lib.entryOf(definitions[3]!)?.slug).toBe("beef-chuck");
    expect(lib.entryOf(definitions[1]!)).toBeNull();
    expect(lib.entryOf(definitions[4]!)).toBeNull();
  });

  test("an entry has the ingredients that are it or are under it", () => {
    expect(ids(lib.definitionsOf("beef-shin", definitions, []))).toEqual(["1"]);
    expect(ids(lib.definitionsOf("beef", definitions, []))).toEqual(["1", "4"]);
    expect(ids(lib.definitionsOf("meat", definitions, []))).toEqual(["1", "4"]);
    expect(ids(lib.definitionsOf("braising", definitions, []))).toEqual([]);
  });
});

describe("the household's links", () => {
  test("a link wins over the names: to another entry, or to none", () => {
    const links: DefinitionLink[] = [
      { definitionId: "4", entry: "beef-shin" },
      { definitionId: "5", entry: "tomato" },
      { definitionId: "3", entry: null },
    ];
    expect(ids(lib.definitionsOf("beef-shin", definitions, links))).toEqual(["1", "4"]);
    expect(ids(lib.definitionsOf("beef-chuck", definitions, links))).toEqual([]);
    expect(ids(lib.definitionsOf("tomato", definitions, links))).toEqual(["5"]);
    expect(lib.entryOf(definitions[2]!, links[2])).toBeNull();
  });

  test("a link to an entry the library no longer has, or to one that is not an ingredient, is passed over", () => {
    expect(lib.entryOf(definitions[0]!, { definitionId: "1", entry: "gone" })?.slug).toBe("beef-shin");
    expect(lib.entryOf(definitions[0]!, { definitionId: "1", entry: "braising" })?.slug).toBe("beef-shin");
  });
});
