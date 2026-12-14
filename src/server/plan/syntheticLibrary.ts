// A made-up library for the simulator (decisions.md row 264): a household's
// worth of dinners with facets spread as a real one's are, some marked and
// some not, so the rules can be judged at a size the household's own library
// has not reached. The same size and seed always give the same library.

import type { PlanRecipe } from "../../domain/plan/planner";
import { CUISINES, type Facets, MAIN_INGREDIENTS, noFacets, SEASONS } from "../../domain/recipes/recipe";

function random(seed: number): () => number {
  let state = seed % 2147483647 || 1;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function pick<T>(next: () => number, values: readonly T[]): T {
  return values[Math.floor(next() * values.length)]!;
}

/** `size` dinners: four in five weeknight, a fifth weekend, one in ten neither said; a quarter with no main ingredient said. Pure. */
export function syntheticLibrary(size: number, seed = 42): PlanRecipe[] {
  const next = random(seed);
  const cuisines = CUISINES.slice(0, 12);
  return Array.from({ length: size }, (_, i): PlanRecipe => {
    const facets: Facets = noFacets();
    facets.course = ["main"];
    const roll = next();
    facets.week = roll < 0.1 ? [] : roll < 0.75 ? ["weeknight"] : roll < 0.85 ? ["weeknight", "weekend"] : ["weekend"];
    if (next() < 0.75) facets.mainIngredient = [pick(next, MAIN_INGREDIENTS)];
    if (next() < 0.8) facets.cuisine = [pick(next, cuisines)];
    if (facets.mainIngredient.some((m) => ["vegetables", "legumes", "tofu", "cheese", "eggs"].includes(m)) && next() < 0.8) facets.diet = ["vegetarian"];
    if (next() < 0.3) facets.season = [pick(next, SEASONS)];
    const weekend = facets.week.length === 1 && facets.week[0] === "weekend";
    const totalTime = next() < 0.2 ? null : weekend ? 60 + Math.floor(next() * 200) : 15 + Math.floor(next() * 50);
    const made = next() < 0.7 ? `2026-${String(1 + Math.floor(next() * 11)).padStart(2, "0")}-${String(1 + Math.floor(next() * 28)).padStart(2, "0")}` : null;
    return {
      id: `synthetic-${String(i).padStart(4, "0")}`,
      name: `Dinner ${i + 1}`,
      facets,
      totalTime,
      favourite: next() < 0.1,
      rating: next() < 0.5 ? 1 + Math.floor(next() * 5) : null,
      lastMade: made,
      foods: Array.from({ length: 3 + Math.floor(next() * 6) }, () => `food-${Math.floor(next() * 120)}`),
      // From the index, not the generator, so the rest of the library comes out as it always has.
      servings: [4, 4, 6, 2, 8][i % 5]!,
      added: `2025-${String(1 + Math.floor(next() * 12)).padStart(2, "0")}-${String(1 + Math.floor(next() * 28)).padStart(2, "0")}`,
    };
  });
}
