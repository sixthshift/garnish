// A recipe page kept mounted from one recipe to another (a sub-recipe's link;
// decisions.md row 271) reads the new recipe's timers and ticks, not the first's.
import { renderHook } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import { setIngredientTicked } from "../../src/lib/ticks";
import { startTimer } from "../../src/lib/timers";
import { useAnyTicked } from "../../src/lib/useTicks";
import { useTimers } from "../../src/lib/useTimers";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

test("the timers follow the recipe", () => {
  startTimer(window.sessionStorage, A, { id: "t", label: "Simmer", seconds: 600 }, Date.now());
  const { result, rerender } = renderHook(({ id }) => useTimers(id), { initialProps: { id: A } });
  expect(result.current.timers.map((timer) => timer.id)).toEqual(["t"]);
  rerender({ id: B });
  expect(result.current.timers).toEqual([]);
});

test("whether anything is ticked follows the recipe", () => {
  setIngredientTicked(window.sessionStorage, A, "flour", true);
  const { result, rerender } = renderHook(({ id }) => useAnyTicked(id), { initialProps: { id: A } });
  expect(result.current).toBe(true);
  rerender({ id: B });
  expect(result.current).toBe(false);
});
