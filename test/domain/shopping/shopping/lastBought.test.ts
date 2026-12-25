import { expect, test } from "vitest";
import { lastBoughtNote } from "../../../../src/domain/shopping/shopping";

const now = new Date("2026-12-22T10:00:00.000Z");
const definition = (checkIn: "6m" | "never" | null, lastGotAt: string | null) => ({
  id: "abababab-abab-4bab-8bab-abababababab",
  name: "cumin",
  pluralName: null,
  aliases: [],
  aisle: null,
  recipeId: null,
  checkIn,
  lastGotAt,
  image: null,
  conversions: [],
});
const note = (lastGotAt: string | null, checkIn: "6m" | "never" | null = "6m", ticked = false) =>
  lastBoughtNote({ definition: definition(checkIn, lastGotAt), ticked }, now);

test("says how long ago an ingredient with a length was last bought, in days, then weeks, then months", () => {
  expect(note("2026-12-22T01:00:00.000Z")).toBe("last bought today");
  expect(note("2026-12-21T09:00:00.000Z")).toBe("last bought yesterday");
  expect(note("2026-12-12T10:00:00.000Z")).toBe("last bought 10 days ago");
  expect(note("2026-11-24T10:00:00.000Z")).toBe("last bought 4 weeks ago");
  expect(note("2026-05-20T10:00:00.000Z")).toBe("last bought 7 months ago");
});

test("says nothing for a ticked line, a typed one, or an ingredient with no length, never, or no date", () => {
  expect(note("2026-05-20T10:00:00.000Z", "6m", true)).toBeNull();
  expect(lastBoughtNote({ definition: null, ticked: false }, now)).toBeNull();
  expect(note("2026-05-20T10:00:00.000Z", null)).toBeNull();
  expect(note("2026-05-20T10:00:00.000Z", "never")).toBeNull();
  expect(note(null)).toBeNull();
});
