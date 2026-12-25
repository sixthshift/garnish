// The restyle's facts check refuses without failing: it becomes a warning in
// Settings › Diagnostics, so "the restyle failed" can be explained afterwards. A passing check is not.
import { expect, test } from "vitest";
import type { RestyleCheck } from "../../../src/domain/recipes/style";
import { type RestyleResult, refusedCheckReport } from "../../../src/server/ai/restyle";

const passing: RestyleCheck = {
  rebuilt: false,
  ok: true,
  missingFacts: [],
  missingFoods: [],
  missingConditions: [],
  addedConditions: [],
  addedNumbers: [],
  droppedWords: [],
  rowMismatch: false,
  missingLines: [],
  issues: [],
  parts: [],
};
const okPart = { ...passing, name: "", ok: true };

test("a restyle whose check passed is not reported", () => {
  expect(refusedCheckReport("Cookies", "sonnet", { parts: [], equipment: [], keeping: [], check: passing })).toBeNull();
});

test("a flagged restyle is a warning naming the recipe and model, with only the failing parts' reports", () => {
  const badPart = { ...okPart, name: "Topping", ok: false, missingFacts: ["325°F"] };
  const result: RestyleResult = { parts: [], equipment: [], keeping: [], check: { ...passing, ok: false, missingFacts: ["325°F"], parts: [okPart, badPart] } };
  expect(refusedCheckReport("Chewy Chocolate Chip Cookies", "sonnet", result)).toEqual({
    source: "ai",
    level: "warning",
    name: "restyle",
    message: 'The facts check flagged the rewrite of "Chewy Chocolate Chip Cookies"',
    detail: { recipe: "Chewy Chocolate Chip Cookies", model: "sonnet", check: { ...result.check, parts: [badPart] } },
  });
});
