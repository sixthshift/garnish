import { describe, expect, test } from "vitest";
import { splitIngredient, suitsByFamily } from "../../../../src/domain/library/components/Lesson";
import {
  CONTENTS,
  chapterStats,
  firstToRead,
  library,
  minutesToRead,
  numberOf,
  PARTS,
  partsProblems,
  placeOf,
  readingTime,
} from "../../../../src/domain/library/library";

const heat = CONTENTS.find((chapter) => chapter.number === 3)!;

describe("where an entry is read", () => {
  test("a lesson is numbered in its chapter's reading order, with the written entries either side", () => {
    const place = placeOf("braising", library)!;
    expect(place.chapter.slug).toBe("heat-and-its-methods");
    expect(place.number).toBe("3.13");
    expect(place.previous?.slug).toBe("steaming");
    expect(place.next?.slug).toBe("stewing");
  });

  test("a term is in its chapter but unnumbered; a cut is read in its family's chapter", () => {
    expect(numberOf(heat, "fond")).toBeUndefined();
    expect(placeOf("fond", library)?.number).toBeUndefined();
    const cut = placeOf("beef-shin", library)!;
    expect(cut.chapter.number).toBe(5);
    expect(cut.number).toBeUndefined();
    expect(cut.next).toBeUndefined();
  });

  test("the first of a chapter is where it starts, and nothing comes before it", () => {
    expect(firstToRead(heat, library)?.slug).toBe("choosing-a-method");
    expect(placeOf("choosing-a-method", library)?.previous).toBeUndefined();
  });
});

describe("how long, and how much", () => {
  test("reading time counts the article and its recipes, and is never nothing", () => {
    const braising = library.get("braising")!;
    expect(minutesToRead(braising)).toBeGreaterThan(minutesToRead({ ...braising, practice: [] }));
    expect(minutesToRead({ ...braising, body: "One.", practice: [] })).toBe(1);
  });

  test("reading time reads as minutes, then hours to five minutes", () => {
    expect(readingTime(45)).toBe("45 min");
    expect(readingTime(60)).toBe("1 h");
    expect(readingTime(95)).toBe("1 h 35 min");
    expect(readingTime(118)).toBe("2 h");
  });

  test("a chapter counts its lessons and their recipes; the reference chapters have none", () => {
    const stats = chapterStats(heat, library);
    expect(stats.lessons).toBeGreaterThan(10);
    expect(stats.recipes).toBeGreaterThanOrEqual(stats.lessons);
    expect(chapterStats(CONTENTS.find((chapter) => chapter.number === 15)!, library).lessons).toBe(0);
  });
});

describe("the parts", () => {
  test("every chapter is in one part", () => {
    expect(partsProblems(PARTS)).toEqual([]);
  });

  test("a chapter left out, put in twice, or one that is not there", () => {
    expect(partsProblems([{ title: "A", chapters: [1, 1, 99] }], CONTENTS.slice(0, 2))).toEqual([
      "chapter 1 is in two parts",
      "A: there is no chapter 99",
      "chapter 2 is in no part",
    ]);
  });
});

describe("a practice recipe's lines", () => {
  test("split into the amount, the food and its preparation", () => {
    expect(splitIngredient("1.5 kg beef shin, cut into 5 cm pieces")).toEqual({ amount: "1.5 kg", food: "beef shin", preparation: "cut into 5 cm pieces" });
    expect(splitIngredient("3 cloves garlic, crushed")).toEqual({ amount: "3 cloves", food: "garlic", preparation: "crushed" });
    expect(splitIngredient("1 brown onion, diced")).toEqual({ amount: "1", food: "brown onion", preparation: "diced" });
    expect(splitIngredient("salt, to taste")).toEqual({ amount: "", food: "salt", preparation: "to taste" });
    expect(splitIngredient("2 bay leaves")).toEqual({ amount: "2", food: "bay leaves", preparation: undefined });
  });
});

test("what a technique suits is grouped by the animal each sits under", () => {
  expect(
    suitsByFamily(["beef-chuck", "lamb-shoulder", "pork-shoulder", "nowhere"]).map((group) => [group.family, group.entries.map((each) => each.name)])
  ).toEqual([
    ["Beef", ["Chuck"]],
    ["Lamb", ["Shoulder"]],
    ["Pork", ["Shoulder"]],
  ]);
});
