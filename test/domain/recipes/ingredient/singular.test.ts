// A new food's name from a line's words: the singular, the line's plural kept beside it, only where sure.
import { expect, test } from "vitest";
import { singularFood } from "../../../../src/domain/recipes/ingredient";

test.each([
  ["green peppercorns", "green peppercorn"],
  ["tomatoes", "tomato"],
  ["peaches", "peach"],
  ["radishes", "radish"],
  ["grapes", "grape"],
  ["chickpeas", "chickpea"],
  ["eggs", "egg"],
  ["Brussels sprouts", "Brussels sprout"],
])("%j is the food %j with that plural", (text, name) => {
  expect(singularFood(text)).toEqual({ name, pluralName: text });
});

test.each(["hummus", "molasses", "berries", "chillies", "bay leaves", "avocados", "couscous", "watercress", "feta", "gochugaru", "ragù"])(
  "%j is kept as written with no plural",
  (text) => {
    expect(singularFood(text)).toEqual({ name: text, pluralName: null });
  }
);
