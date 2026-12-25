// An import's Review as markup: where the import is, and what it says when the draft cannot be saved yet.
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { ImportReview } from "../../../../../src/domain/recipes/components/new/ImportReview";
import { ImportSteps } from "../../../../../src/domain/recipes/components/new/ImportSteps";
import { draftFromInput, emptyDraft } from "../../../../../src/domain/recipes/draft";
import { recipeInputSchema } from "../../../../../src/domain/recipes/recipe";

/** Render inside a throwaway router, since the stage navigates after Save. */
async function renderWithRouter(component: () => ReactNode): Promise<string> {
  const rootRoute = createRootRoute({ component });
  const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: () => null });
  const router = createRouter({ routeTree: rootRoute.addChildren([indexRoute]), history: createMemoryHistory({ initialEntries: ["/"] }) });
  await router.load();
  return renderToString(<RouterProvider router={router} />);
}

describe("ImportSteps", () => {
  test("ticks the stages before the current one and marks the current one for a screen reader", () => {
    const html = renderToString(<ImportSteps current="Review" model />);
    expect(html.match(/data-state="complete"/g)).toHaveLength(1);
    expect(html).toMatch(/aria-current="step"[^>]*>.*Review/);
    expect(html).toContain('aria-label="Import steps"');
    expect(html).not.toContain("Check");
    expect(html).toContain("Save");
  });

  test("without a model the reading is checked instead", () => {
    const html = renderToString(<ImportSteps current="Check" model={false} />);
    expect(html).not.toContain("Review");
    expect(html.match(/data-state="complete"/g)).toHaveLength(1);
    expect(html).toMatch(/aria-current="step"[^>]*>.*Check/);
  });
});

describe("ImportReview", () => {
  test("a draft that does not validate is sent to the editor rather than put in the form", async () => {
    const html = await renderWithRouter(() => (
      <ImportReview
        read={{ draft: emptyDraft(), knownDefinitions: new Set(), note: null, duplicate: null }}
        filled={{ current: null }}
        draft={emptyDraft()}
        picture={null}
        units={[]}
        onDraft={() => {}}
        onEdit={() => {}}
        onCancel={() => {}}
      />
    ));
    expect(html).toContain('data-testid="import-review-invalid"');
    expect(html).toContain("Edit details");
    expect(html).not.toContain('data-testid="style-space"');
  });

  test("a valid draft waits on its form, with Save, Edit details and Cancel, and says what it is doing", async () => {
    const draft = draftFromInput(
      recipeInputSchema.parse({ name: "Kung pao chicken", parts: [{ name: "", ingredients: [], steps: [{ text: "Toast the peanuts." }] }] })
    );
    const html = await renderWithRouter(() => (
      <ImportReview
        read={{ draft: emptyDraft(), knownDefinitions: new Set(), note: null, duplicate: null }}
        filled={{ current: null }}
        draft={draft}
        picture={null}
        units={[]}
        onDraft={() => {}}
        onEdit={() => {}}
        onCancel={() => {}}
      />
    ));
    expect(html).toContain('data-testid="style-space"');
    expect(html).toContain("Save recipe");
    expect(html).toContain("Edit details");
    // What Garnish decided comes with the finished recipe.
    expect(html).not.toContain("import-decided");
    expect(html).toContain('data-testid="style-wait"');
    expect(html).toContain("Putting this in your house style…");
    expect(html).toContain("sorted into one action a line, then checked against the original");
    expect(html).toContain("Skip, keep the author’s words");
    expect(html).toContain(">Cancel<");
  });
});
