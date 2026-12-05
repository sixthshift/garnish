// The pure helpers behind offering a merge when a rename collides with another food's name.
import { expect, test } from "vitest";
import { mergeTargets, NEW_FOOD, sameName } from "../../../../../../src/app/features/settings/components/food/useFoodActions";

const food = (id: string, name: string) => ({ ...NEW_FOOD, id, name });
const foods = [food("a", "butter"), food("b", "salt"), food("c", "Plain flour")];

test("sameName finds another food of that name, case-insensitively, never the one being edited", () => {
  expect(sameName(foods, " SALT ", "a")?.id).toBe("b");
  expect(sameName(foods, "plain flour", "a")?.id).toBe("c");
  expect(sameName(foods, "salt", "b")).toBeUndefined();
  expect(sameName(foods, "pepper", "a")).toBeUndefined();
});

test("mergeTargets leads with the food the rename collided with, and leaves out the source", () => {
  expect(mergeTargets(foods, "a", "c").map((row) => row.id)).toEqual(["c", "b"]);
  expect(mergeTargets(foods, "a", null).map((row) => row.id)).toEqual(["b", "c"]);
});
