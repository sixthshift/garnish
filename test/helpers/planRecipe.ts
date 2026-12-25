// A recipe as the planner's rules read it, for tests: a name and whatever facets the test says.
import type { PlanRecipe } from "../../src/domain/plan/planner";
import { type Facets, noFacets } from "../../src/domain/recipes/recipe";

let next = 0;

export function planRecipe(name: string, over: Partial<Omit<PlanRecipe, "facets">> & { facets?: Partial<Facets> } = {}): PlanRecipe {
  next += 1;
  const { facets, ...rest } = over;
  return {
    id: name.toLowerCase().replaceAll(" ", "-") || `recipe-${next}`,
    name,
    facets: { ...noFacets(), ...facets },
    totalTime: null,
    favourite: false,
    rating: null,
    lastMade: null,
    definitions: [],
    added: "2026-01-01",
    ...rest,
  };
}
