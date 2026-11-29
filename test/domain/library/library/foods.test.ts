// The household's foods an entry is about: whole names only, by name, plural or alias.
import { expect, test } from "vitest";
import { matchFoods } from "../../../../src/domain/library/library";

const food = (id: string, name: string, pluralName: string | null = null, aliases: string[] = []) => ({ id, name, pluralName, aliases });
const foods = [
  food("1", "gravy beef"),
  food("2", "beef stock"),
  food("3", "tomato", "tomatoes"),
  food("4", "chuck", null, ["Beef Chuck"]),
  food("5", "roma tomatoes"),
];

test("matches a food by its name, its plural or an alias, folded, and never a word inside a name", () => {
  expect(matchFoods(["gravy beef", "beef"], foods).map((f) => f.id)).toEqual(["1"]);
  expect(matchFoods(["Tomatoes"], foods).map((f) => f.id)).toEqual(["3"]);
  expect(matchFoods(["beef chuck"], foods).map((f) => f.id)).toEqual(["4"]);
  expect(matchFoods(["roma tomatoes"], foods).map((f) => f.id)).toEqual(["5"]);
});

test("no names, no foods", () => {
  expect(matchFoods([], foods)).toEqual([]);
});
