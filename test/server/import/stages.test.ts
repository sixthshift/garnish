// Where a reading has got to, kept for the screen that waits on it only while it runs.
import { expect, test } from "vitest";
import { staged, stageOf } from "../../../src/server/import/stages";

test("a reading's stage is told by its id while it runs, and gone once it ends, well or badly", async () => {
  expect(stageOf("a")).toBeNull();
  const answer = await staged("a", async (onStage) => {
    onStage("check");
    expect([stageOf("a"), stageOf("b")]).toEqual(["check", null]);
    return "read";
  });
  expect([answer, stageOf("a")]).toEqual(["read", null]);
  const failed = staged("a", async (onStage) => {
    onStage("interpret");
    throw new Error("timed out");
  });
  await expect(failed).rejects.toThrow("timed out");
  expect(stageOf("a")).toBeNull();
});
