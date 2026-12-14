// Another recipe, or another week to plan, is another page (decisions.md row
// 271): the router would otherwise keep the page mounted, with its state seeded
// from the first (a sheet left open writing onto the second, a week's picks
// written onto another week's dates).
import { expect, test } from "vitest";
import { planFill } from "../../../../src/domain/plan/routes/fill";
import { recipeEdit } from "../../../../src/domain/recipes/routes/edit";
import { recipeIndex } from "../../../../src/domain/recipes/routes/recipeIndex";
import { recipeReview } from "../../../../src/domain/recipes/routes/review";
import { recipeStyle } from "../../../../src/domain/recipes/routes/style";

type Deps = (options: unknown) => unknown;

test("each recipe page mounts afresh for another recipe", () => {
  for (const route of [recipeIndex, recipeEdit, recipeStyle, recipeReview]) {
    const remount = route.options.remountDeps as unknown as Deps;
    expect(remount({ params: { slug: "laksa" } })).toBe("laksa");
    expect(remount({ params: { slug: "ragu" } })).not.toBe(remount({ params: { slug: "laksa" } }));
  }
});

test("Plan the week mounts afresh for another week", () => {
  const remount = planFill.options.remountDeps as unknown as Deps;
  expect(remount({ loaderDeps: { week: "2026-12-21" } })).toBe("2026-12-21");
  expect(remount({ loaderDeps: { week: "2026-12-28" } })).toBe("2026-12-28");
});
