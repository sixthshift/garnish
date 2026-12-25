// A form the second reading finds something serious in is not an error: it becomes a warning in Settings › Diagnostics,
// so "the restyle failed" can be explained afterwards. One that passed is not, nor one the reader could not answer about,
// whose failed question is recorded already.
import { expect, test } from "vitest";
import { refusedCheckReport } from "../../../src/server/ai/restyle";
import { finding, styleAnswer } from "../../helpers/restyle";

test("a restyle that passed, or was never read, is not reported", () => {
  expect(refusedCheckReport("Cookies", "sonnet", styleAnswer([]))).toBeNull();
  expect(refusedCheckReport("Cookies", "sonnet", styleAnswer([], { unread: "The model took too long to answer." }))).toBeNull();
});

test("a flagged restyle is a warning naming the recipe, the model and what was found", () => {
  const findings = [finding("The oven temperature is missing.", { quote: "325°F" })];
  expect(refusedCheckReport("Chewy Chocolate Chip Cookies", "sonnet", styleAnswer([], { findings }))).toEqual({
    source: "ai",
    level: "warning",
    name: "restyle",
    message: 'The rewrite of "Chewy Chocolate Chip Cookies" does not say what its author said',
    detail: { recipe: "Chewy Chocolate Chip Cookies", model: "sonnet", findings },
  });
});
