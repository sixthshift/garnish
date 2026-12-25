import { describe, expect, test } from "vitest";
import { assumedAt, nextCheckIn } from "../../../../src/domain/recipes/reference";

const got = "2026-08-31T09:30:00.000Z";

describe("nextCheckIn", () => {
  test("is the day the ingredient was got plus its length", () => {
    expect(nextCheckIn({ checkIn: "2w", lastGotAt: got })?.toISOString()).toBe("2026-09-14T09:30:00.000Z");
    expect(nextCheckIn({ checkIn: "3m", lastGotAt: "2026-10-05T00:00:00.000Z" })?.toISOString()).toBe("2027-01-05T00:00:00.000Z");
  });

  test("holds to the last day of a shorter month", () => {
    expect(nextCheckIn({ checkIn: "1m", lastGotAt: got })?.toISOString()).toBe("2026-09-30T09:30:00.000Z");
    expect(nextCheckIn({ checkIn: "6m", lastGotAt: got })?.toISOString()).toBe("2027-02-28T09:30:00.000Z");
  });

  test("is nothing to wait for with no length, never, or an ingredient not got yet", () => {
    expect(nextCheckIn({ checkIn: null, lastGotAt: got })).toBeNull();
    expect(nextCheckIn({ checkIn: "never", lastGotAt: got })).toBeNull();
    expect(nextCheckIn({ checkIn: "6m", lastGotAt: null })).toBeNull();
  });
});

describe("assumedAt", () => {
  test("an ingredient with a length is assumed until its check-in and not from then on", () => {
    const cumin = { checkIn: "6m" as const, lastGotAt: got };
    expect(assumedAt(cumin, new Date("2027-02-28T09:29:59.000Z"))).toBe(true);
    expect(assumedAt(cumin, new Date("2027-02-28T09:30:00.000Z"))).toBe(false);
  });

  test("never is always assumed; no length, or not got yet, never is", () => {
    const now = new Date("2030-01-01T00:00:00.000Z");
    expect(assumedAt({ checkIn: "never", lastGotAt: null }, now)).toBe(true);
    expect(assumedAt({ checkIn: null, lastGotAt: got }, new Date(got))).toBe(false);
    expect(assumedAt({ checkIn: "6m", lastGotAt: null }, now)).toBe(false);
  });
});
