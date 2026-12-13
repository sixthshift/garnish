import { expect, test } from "vitest";
import { DEFAULT_SERVINGS, PLANNER_SERVINGS_KEY, readServings, writeServings } from "../../../../../src/domain/plan/components/fill/plannerPrefs";

function memory() {
  const map = new Map<string, string>();
  return { map, storage: { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v) } };
}

test("the head count is remembered, and falls back to four", () => {
  const { map, storage } = memory();
  expect(readServings(storage)).toBe(DEFAULT_SERVINGS);
  writeServings(storage, 6);
  expect(map.get(PLANNER_SERVINGS_KEY)).toBe("6");
  expect(readServings(storage)).toBe(6);
  map.set(PLANNER_SERVINGS_KEY, "-1");
  expect(readServings(storage)).toBe(DEFAULT_SERVINGS);
});
