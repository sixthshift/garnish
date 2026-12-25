// A new definition's name from a line's words: the singular, the line's plural kept beside it, only where sure.
import { expect, test } from "vitest";
import { singularDefinition } from "../../../../src/domain/recipes/ingredient";

test.each([
  ["green peppercorns", "green peppercorn"],
  ["tomatoes", "tomato"],
  ["peaches", "peach"],
  ["radishes", "radish"],
  ["grapes", "grape"],
  ["chickpeas", "chickpea"],
  ["eggs", "egg"],
  ["Brussels sprouts", "Brussels sprout"],
])("%j is the ingredient %j with that plural", (text, name) => {
  expect(singularDefinition(text)).toEqual({ name, pluralName: text });
});

test.each(["hummus", "molasses", "berries", "chillies", "bay leaves", "avocados", "couscous", "watercress", "feta", "gochugaru", "ragù"])(
  "%j is kept as written with no plural",
  (text) => {
    expect(singularDefinition(text)).toEqual({ name: text, pluralName: null });
  }
);
