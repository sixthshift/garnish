// The household's foods an entry is about: by name, plural or alias, whole
// names only, unless the household has linked a food by hand (decisions.md row 233).
import { describe, expect, test } from "vitest";
import { catalogue, type Entry, type FoodLink } from "../../../../src/domain/library/library";

const entries: Entry[] = [
  { slug: "meat", kind: "family", name: "Meat", summary: "Muscle.", body: "b", sources: [{ work: "mcgee" }] },
  { slug: "beef", kind: "family", parent: "meat", name: "Beef", summary: "A steer.", body: "b", sources: [{ work: "mcgee" }] },
  { slug: "beef-shin", kind: "ingredient", parent: "beef", name: "Shin", summary: "The leg.", aka: ["gravy beef"], body: "b", sources: [{ work: "mcgee" }] },
  { slug: "beef-chuck", kind: "ingredient", parent: "beef", name: "Chuck", summary: "The shoulder.", body: "b", sources: [{ work: "mcgee" }] },
  { slug: "tomato", kind: "ingredient", name: "Tomato", summary: "A fruit.", aka: ["tomatoes"], body: "b", sources: [{ work: "mcgee" }] },
  { slug: "braising", kind: "technique", name: "Braising", summary: "Slow and wet.", body: "b", sources: [{ work: "mcgee" }] },
];
const lib = catalogue(entries);

const food = (id: string, name: string, pluralName: string | null = null, aliases: string[] = []) => ({ id, name, pluralName, aliases });
const foods = [
  food("1", "gravy beef"),
  food("2", "beef stock"),
  food("3", "tomato", "tomatoes"),
  food("4", "stewing steak", null, ["Chuck"]),
  food("5", "roma tomatoes"),
];
const ids = (list: { id: string }[]) => list.map((f) => f.id);

describe("by name", () => {
  test("a food's name, plural or alias, folded and whole, finds its entry", () => {
    expect(lib.entryOf(foods[0]!)?.slug).toBe("beef-shin");
    expect(lib.entryOf(foods[2]!)?.slug).toBe("tomato");
    expect(lib.entryOf(foods[3]!)?.slug).toBe("beef-chuck");
    expect(lib.entryOf(foods[1]!)).toBeNull();
    expect(lib.entryOf(foods[4]!)).toBeNull();
  });

  test("an entry has the foods that are it or are under it", () => {
    expect(ids(lib.foodsOf("beef-shin", foods, []))).toEqual(["1"]);
    expect(ids(lib.foodsOf("beef", foods, []))).toEqual(["1", "4"]);
    expect(ids(lib.foodsOf("meat", foods, []))).toEqual(["1", "4"]);
    expect(ids(lib.foodsOf("braising", foods, []))).toEqual([]);
  });
});

describe("the household's links", () => {
  test("a link wins over the names: to another entry, or to none", () => {
    const links: FoodLink[] = [
      { foodId: "4", entry: "beef-shin" },
      { foodId: "5", entry: "tomato" },
      { foodId: "3", entry: null },
    ];
    expect(ids(lib.foodsOf("beef-shin", foods, links))).toEqual(["1", "4"]);
    expect(ids(lib.foodsOf("beef-chuck", foods, links))).toEqual([]);
    expect(ids(lib.foodsOf("tomato", foods, links))).toEqual(["5"]);
    expect(lib.entryOf(foods[2]!, links[2])).toBeNull();
  });

  test("a link to an entry the library no longer has, or to one that is not a food, is passed over", () => {
    expect(lib.entryOf(foods[0]!, { foodId: "1", entry: "gone" })?.slug).toBe("beef-shin");
    expect(lib.entryOf(foods[0]!, { foodId: "1", entry: "braising" })?.slug).toBe("beef-shin");
  });
});
