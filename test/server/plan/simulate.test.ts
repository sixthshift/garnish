// The simulator's command line and its made-up library (M54.4).
import { expect, test } from "vitest";
import { parseSimulateFlags } from "../../../src/server/plan/simulateCli";
import { syntheticLibrary } from "../../../src/server/plan/syntheticLibrary";

test("flags: defaults, values, and the mistakes refused", () => {
  expect(parseSimulateFlags([])).toEqual({ weeks: 12, start: null, backup: null, synthetic: null, rules: null, budget: null });
  expect(parseSimulateFlags(["--weeks", "26", "--synthetic", "150", "--start", "2026-12-14"])).toMatchObject({
    weeks: 26,
    synthetic: 150,
    start: "2026-12-14",
  });
  expect(() => parseSimulateFlags(["--weeks", "x"])).toThrow(/whole number/);
  expect(() => parseSimulateFlags(["--weeks"])).toThrow(/needs a value/);
  expect(() => parseSimulateFlags(["--backup", "a.zip", "--synthetic", "5"])).toThrow(/give one/);
  expect(() => parseSimulateFlags(["--nope"])).toThrow(/Unknown flag/);
});

test("the made-up library is the same for the same size and seed, and looks like a household's", () => {
  const a = syntheticLibrary(150);
  expect(syntheticLibrary(150)).toEqual(a);
  expect(syntheticLibrary(150, 7)).not.toEqual(a);
  expect(new Set(a.map((r) => r.id)).size).toBe(150);
  const weekend = a.filter((r) => r.facets.week.includes("weekend")).length;
  expect(weekend).toBeGreaterThan(20);
  expect(weekend).toBeLessThan(60);
});
