// Settings › Planner as it renders: the week, the rules and their points.
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { beforeAll, describe, expect, test } from "vitest";
import { PlannerTab } from "../../../../../../src/app/features/settings/components/tabs/PlannerTab";
import { DEFAULT_PLAN_RULES } from "../../../../../../src/domain/plan/planner";
import type { RecipeSummary } from "../../../../../../src/domain/recipes/recipe";
import { noFacets } from "../../../../../../src/domain/recipes/recipe";
import { makeSummary } from "../../../../../helpers/recipe";

function summary(id: string, name: string): RecipeSummary {
  return makeSummary({ id, slug: name.toLowerCase(), name });
}

/** Render a component inside a throwaway router, so a `Link` it renders resolves. */
async function renderWithRouter(component: () => ReactNode): Promise<string> {
  const rootRoute = createRootRoute({ component });
  const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: () => null });
  const router = createRouter({ routeTree: rootRoute.addChildren([indexRoute]), history: createMemoryHistory({ initialEntries: ["/"] }) });
  await router.load();
  return renderToString(<RouterProvider router={router} />);
}

describe("PlannerTab render", () => {
  const recipes: RecipeSummary[] = [
    {
      ...summary("11111111-1111-4111-8111-111111111111", "Ragu"),
      facets: { ...noFacets(), course: ["main"], week: ["weeknight"], mainIngredient: ["beef"] },
      totalTime: 40,
    },
    { ...summary("22222222-2222-4222-8222-222222222222", "Lamb"), facets: { ...noFacets(), week: ["weekend"] } },
    { ...summary("33333333-3333-4333-8333-333333333333", "Salsa verde"), facets: { ...noFacets(), course: ["sauce"] } },
  ];
  let html = "";
  beforeAll(async () => {
    html = await renderWithRouter(() => <PlannerTab rules={DEFAULT_PLAN_RULES} recipes={recipes} />);
  });

  test("the sections: the week, the rules with their points, how due is worked out, what the planner can see", () => {
    const at = (title: string) => html.indexOf(`>${title}</h2>`);
    expect(at("Your week")).toBeGreaterThan(-1);
    expect(at("Your week")).toBeLessThan(at("Rules"));
    expect(at("Rules")).toBeLessThan(at("How what is due is worked out"));
    expect(at("How what is due is worked out")).toBeLessThan(at("What the planner can see"));
  });

  test("the week a tile a day, each saying what kind of night and what it asks", () => {
    expect(html).toContain('aria-label="Edit Monday: Weeknight, Under 45 min"');
    expect(html).toContain('aria-label="Edit Friday: Weeknight"');
    expect(html).toContain('aria-label="Edit Sunday: Weekend"');
  });

  test("the rules one list, each with its points: what breaking one costs, what an extra adds", () => {
    expect(html).toContain('aria-label="Your week: points when broken"');
    expect(html).toMatch(/aria-label="Not two weeks running: points when broken"[^>]*value="-800"/);
    expect(html).toMatch(/aria-label="Not two nights running: points when broken"[^>]*value="-500"/);
    expect(html).toContain('aria-label="Edit Not two nights running"');
    // Each limit a row of its own, with a row to add another.
    expect(html).toMatch(/aria-label="Each cuisine at most twice a week: points when broken"[^>]*value="-500"/);
    expect(html).toContain('aria-label="Edit Each cuisine at most twice a week"');
    expect(html).toContain("Add a limit");
    expect(html).toMatch(/aria-label="Rated two or less: points"[^>]*value="-100"/);
    expect(html).toMatch(/aria-label="Cook extra before leftovers"[^>]*value="100"/);
    expect(html).toContain("No night is a leftovers night yet: switch one on in its day.");
    expect(html).toContain(">0 to 500<");
    expect(html).not.toContain('aria-label="Move ');
    // Every rule can be switched off, the week and what is due among them.
    for (const name of [
      "Your week",
      "Not two weeks running",
      "Vegetarian nights",
      "Bring back what is due",
      "A favourite",
      "Rated four or more",
      "In season",
      "Shared fresh ingredients",
      "Each cuisine at most twice a week",
      "Rated two or less",
      "Cook extra before leftovers",
    ]) {
      expect(html).toMatch(new RegExp(`role="switch"[^>]*aria-label="${name}"`));
    }
    expect(html.indexOf("Not two weeks running</span>")).toBeLessThan(html.indexOf("Shared fresh ingredients</span>"));
  });

  test("the points: how often, with the auto rhythm said in weeks, a rhythm added in a sheet, and the extras", () => {
    expect(html).toContain("As the library allows: about every");
    expect(html).toContain("Add a rhythm");
    expect(html).not.toContain('aria-label="Which"');
    expect(html).toContain('aria-label="Shared fresh ingredients"');
    expect(html).toContain('aria-label="A favourite"');
    expect(html).toContain("Put the rules back as they were");
  });

  test("what the planner can see: the dinners counted, the sauce left out, the weeknight ones a link to them", () => {
    expect(html).toMatch(/Dinners<\/span>[\s\S]*?>2</);
    expect(html).toContain('aria-label="Show the recipes marked weeknight (1)"');
    expect(html).toContain('href="/recipes?week=%5B%22weeknight%22%5D"');
  });
});
