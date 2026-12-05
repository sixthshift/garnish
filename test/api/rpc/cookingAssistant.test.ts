// The cooking assistant's question as the server reads it.
import { expect, test } from "vitest";
import { AskCookingInput } from "../../../src/api/rpc/cookingAssistant";

test("a running timer on a long step is cut to 200 characters, not refused", () => {
  const longStep = `Simmer ${"gently, stirring now and then, ".repeat(20)}until thick.`;
  expect(longStep.length).toBeGreaterThan(200);
  const parsed = AskCookingInput.parse({
    recipeId: "11111111-1111-4111-8111-111111111111",
    message: "Is it thick enough?",
    context: { timers: [{ label: longStep, remaining: "4:59" }] },
  });
  const label = parsed.context.timers[0]!.label;
  expect(label.length).toBe(200);
  expect(label.startsWith("Simmer gently")).toBe(true);
  expect(label.endsWith("…")).toBe(true);
});
