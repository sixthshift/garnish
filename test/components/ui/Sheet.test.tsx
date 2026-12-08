import { expect, test } from "vitest";
import { sheetSide } from "../../../src/components/ui/Sheet";

test("a sheet rises from the bottom on a phone and comes in from the right on a desktop", () => {
  expect(sheetSide("mobile")).toBe("bottom");
  expect(sheetSide("desktop")).toBe("right");
});

test("a side the call names is kept", () => {
  expect(sheetSide("mobile", "left")).toBe("left");
  expect(sheetSide("desktop", "bottom")).toBe("bottom");
});
