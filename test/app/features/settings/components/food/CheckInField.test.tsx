import { expect, test } from "vitest";
import { checkInSummary } from "../../../../../../src/app/features/settings/components/food/CheckInField";

const now = new Date("2026-12-22T00:00:00.000Z");

test("a food's row says its length and where its check-in stands", () => {
  expect(checkInSummary({ checkIn: null, lastGotAt: "2026-12-01T00:00:00.000Z" }, now)).toBe("");
  expect(checkInSummary({ checkIn: "never", lastGotAt: null }, now)).toBe("always in the house");
  expect(checkInSummary({ checkIn: "6m", lastGotAt: null }, now)).toBe("check in after 6 months · starts when next bought");
  expect(checkInSummary({ checkIn: "6m", lastGotAt: "2026-12-14T02:00:00.000Z" }, now)).toBe("check in after 6 months · next 14 June");
  expect(checkInSummary({ checkIn: "2w", lastGotAt: "2026-12-01T00:00:00.000Z" }, now)).toBe("check in after 2 weeks · due");
});
