// The library's catalogue over a few entries of its own: lookup, the family
// tree, the shelves, search, the seasons and the names matched to definitions.
import { describe, expect, test } from "vitest";
import { catalogue, type Entry, foldName } from "../../../../src/domain/library/library";

const entries: Entry[] = [
  { slug: "meat", kind: "family", name: "Meat", summary: "Muscle.", body: "b", sources: [{ work: "mcgee" }] },
  { slug: "beef", kind: "family", parent: "meat", name: "Beef", summary: "A steer.", aka: ["beef"], body: "b", sources: [{ work: "mcgee" }] },
  {
    slug: "beef-shin",
    kind: "ingredient",
    parent: "beef",
    name: "Shin",
    summary: "The lower leg.",
    aka: ["gravy beef", "Osso Buco"],
    body: "b",
    sources: [{ work: "mcgee" }],
  },
  { slug: "roma", kind: "ingredient", name: "Roma", summary: "A plum tomato.", body: "b", sources: [{ work: "mcgee" }], months: [12, 1, 2] },
  { slug: "braising", kind: "technique", name: "Braising", summary: "Slow and wet, for shin.", body: "b", sources: [{ work: "mcgee" }] },
  { slug: "fond", kind: "term", name: "Fond", summary: "Brown bits.", body: "b", sources: [{ work: "mcgee" }] },
];
const lib = catalogue(entries);

describe("catalogue", () => {
  test("folds case, accents and spaces", () => {
    expect(foldName("  Crème   Fraîche ")).toBe("creme fraiche");
  });

  test("the tree: children, descendants, and the trail above an entry", () => {
    expect(lib.children("meat").map((e) => e.slug)).toEqual(["beef"]);
    expect(lib.descendants("meat").map((e) => e.slug)).toEqual(["beef", "beef-shin"]);
    expect(lib.trail("beef-shin").map((e) => e.slug)).toEqual(["meat", "beef"]);
    expect(lib.trail("meat")).toEqual([]);
  });

  test("a shelf holds its entries with nothing above them", () => {
    expect(lib.shelf("ingredients").map((e) => e.slug)).toEqual(["meat", "roma"]);
    expect(lib.shelf("techniques").map((e) => e.slug)).toEqual(["braising"]);
    expect(lib.shelf("glossary").map((e) => e.slug)).toEqual(["fond"]);
  });

  test("search ranks a name's start, then a name, then another name, then the summary", () => {
    expect(lib.search("")).toEqual([]);
    expect(lib.search("shin").map((e) => e.slug)).toEqual(["beef-shin", "braising"]);
    expect(lib.search("gravy").map((e) => e.slug)).toEqual(["beef-shin"]);
    expect(lib.search("OSSO").map((e) => e.slug)).toEqual(["beef-shin"]);
    expect(lib.search("nothing like it")).toEqual([]);
  });

  test("search stems its words and folds accents: braise finds Braising, ROMAS finds Roma", () => {
    expect(lib.search("braise").map((e) => e.slug)).toEqual(["braising"]);
    expect(lib.search("braised").map((e) => e.slug)).toEqual(["braising"]);
    expect(lib.search("ROMAS").map((e) => e.slug)).toEqual(["roma"]);
    expect(lib.search("plum tomatoes").map((e) => e.slug)).toEqual(["roma"]);
  });

  test("the seasons: the ingredients at their best in a month", () => {
    expect(lib.inSeason(1).map((e) => e.slug)).toEqual(["roma"]);
    expect(lib.inSeason(7)).toEqual([]);
  });

  test("a family's ingredient names hold its members', folded; a technique has none", () => {
    expect(lib.foodNames("beef")).toEqual(["beef", "shin", "gravy beef", "osso buco"]);
    expect(lib.foodNames("beef-shin")).toEqual(["shin", "gravy beef", "osso buco"]);
    expect(lib.foodNames("braising")).toEqual([]);
    expect(lib.foodNames("missing")).toEqual([]);
  });
});
