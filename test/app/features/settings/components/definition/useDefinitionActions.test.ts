// The pure helpers behind offering a merge when a rename collides with another definition's name.
import { expect, test } from "vitest";
import { mergeTargets, NEW_DEFINITION, sameName } from "../../../../../../src/app/features/settings/components/definition/useDefinitionActions";

const definition = (id: string, name: string) => ({ ...NEW_DEFINITION, id, name });
const definitions = [definition("a", "butter"), definition("b", "salt"), definition("c", "Plain flour")];

test("sameName finds another ingredient of that name, case-insensitively, never the one being edited", () => {
  expect(sameName(definitions, " SALT ", "a")?.id).toBe("b");
  expect(sameName(definitions, "plain flour", "a")?.id).toBe("c");
  expect(sameName(definitions, "salt", "b")).toBeUndefined();
  expect(sameName(definitions, "pepper", "a")).toBeUndefined();
});

test("mergeTargets leads with the ingredient the rename collided with, and leaves out the source", () => {
  expect(mergeTargets(definitions, "a", "c").map((row) => row.id)).toEqual(["c", "b"]);
  expect(mergeTargets(definitions, "a", null).map((row) => row.id)).toEqual(["b", "c"]);
});
