// Settings › Tags as it renders: the table, its dialogs closed, and a rename that clashes.
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { renameClash, TagsTab } from "../../../../../../src/app/features/settings/components/tabs/TagsTab";
import type { TagUsage } from "../../../../../../src/domain/recipes/reference";

function tag(id: string, name: string, recipes = 1): TagUsage {
  return { id, name, slug: name.toLowerCase(), recipes };
}

/** Render a component inside a throwaway router, so a `Link` it renders resolves. */
async function renderWithRouter(component: () => ReactNode): Promise<string> {
  const rootRoute = createRootRoute({ component });
  const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: () => null });
  const router = createRouter({ routeTree: rootRoute.addChildren([indexRoute]), history: createMemoryHistory({ initialEntries: ["/"] }) });
  await router.load();
  return renderToString(<RouterProvider router={router} />);
}

describe("renameClash", () => {
  const weeknight = tag("t1", "Weeknight");
  const dinner = tag("t2", "Weeknight dinners");
  test("a rename onto another tag's name, in any case, is that tag", () => {
    expect(renameClash([weeknight, dinner], dinner, "weeknight")).toBe(weeknight);
    expect(renameClash([weeknight, dinner], dinner, "  #WEEKNIGHT ")).toBe(weeknight);
  });

  test("a new name, or the tag's own in another case, is no clash", () => {
    expect(renameClash([weeknight, dinner], dinner, "School nights")).toBeNull();
    expect(renameClash([weeknight, dinner], weeknight, "weeknight")).toBeNull();
  });
});

describe("TagsTab render", () => {
  test("a table of tags with how many recipes carry each, each name linking to its recipes, with row actions", async () => {
    const html = await renderWithRouter(() => <TagsTab tags={[tag("t1", "Weeknight", 6), tag("t2", "Baking", 0)]} />);
    expect(html).toContain("Recipes");
    expect(html).toMatch(/Weeknight[\s\S]*>6</);
    expect(html).toContain('href="/recipes?tag=baking"');
    expect(html).toContain('href="/recipes?tag=weeknight"');
    expect(html).toContain('aria-label="Actions for Weeknight"');
    expect(html).toContain('aria-label="Select Baking"');
    // No dialog is open by default.
    expect(html).not.toContain("will be deleted");
    expect(html).not.toContain("Merge into");
  });

  test("no tags says so instead of an empty table", async () => {
    expect(await renderWithRouter(() => <TagsTab tags={[]} />)).toContain("No tags yet.");
  });
});
