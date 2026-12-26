// A note's number: counted when the recipe is drawn, in the notes' order, and only for one something points at.
import { expect, test } from "vitest";
import { linksTo, noteNumbers } from "../../../../src/domain/recipes/recipe";

const recipe = {
  notes: [{ id: "make-ahead" }, { id: "corn" }, { id: "oil" }],
  parts: [
    { ingredients: [{ noteIds: ["oil"] }, {}], steps: [{ actions: null }] },
    { ingredients: [], steps: [{ actions: [{ noteIds: ["corn", "gone"] }, {}] }] },
  ],
};

test("only a note something points at has a number, in the notes' order and not the order they are pointed at", () => {
  expect([...noteNumbers(recipe)]).toEqual([
    ["corn", 1],
    ["oil", 2],
  ]);
});

test("a note moved takes its new place's number, and one taken away gives its up", () => {
  expect([...noteNumbers({ ...recipe, notes: [{ id: "oil" }, { id: "corn" }] })]).toEqual([
    ["oil", 1],
    ["corn", 2],
  ]);
  expect([...noteNumbers({ ...recipe, notes: [{ id: "oil" }] })]).toEqual([["oil", 1]]);
});

test("linksTo keeps each known id once, and is no field at all when none is left", () => {
  expect(linksTo(["a", "b", "a"], (id) => id !== "b")).toEqual({ noteIds: ["a"] });
  expect(linksTo(["b"], (id) => id !== "b")).toEqual({});
  expect(linksTo(null, () => true)).toEqual({});
});
