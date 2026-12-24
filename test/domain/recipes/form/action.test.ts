import { describe, expect, test } from "vitest";
import { stepActionSchema } from "../../../../src/domain/recipes/form";

const id = "00000000-0000-4000-8000-000000000001";

describe("stepActionSchema", () => {
  test("an action is its clause; everything else is empty until someone says", () => {
    expect(stepActionSchema.parse({ say: "Stir" })).toEqual({
      say: "Stir",
      heat: "",
      during: "",
      until: "",
      time: "",
      when: "",
      repeat: "",
      wait: "none",
      uses: [],
      notes: [],
    });
  });

  test("a use with no portion is all of the ingredient", () => {
    expect(stepActionSchema.parse({ say: "Stir", uses: [{ ingredientId: id }] }).uses).toEqual([{ ingredientId: id, portion: "" }]);
  });

  test.each([
    ["no clause", {}],
    ["a blank clause", { say: "  " }],
    ["an unknown wait", { say: "Stir", wait: "passive" }],
    ["an unknown kind of note", { say: "Stir", notes: [{ kind: "joke", text: "Ha" }] }],
    ["a blank note", { say: "Stir", notes: [{ kind: "tip", text: " " }] }],
    ["a use that names no row by id", { say: "Stir", uses: [{ ingredientId: "#3" }] }],
  ])("%s is refused", (_label, input) => {
    expect(stepActionSchema.safeParse(input).success).toBe(false);
  });
});
