// The "Serves N" chip and the popover behind it, through the real route tree: what a closed render shows.
import { afterEach, describe, expect, test, vi } from "vitest";
import { createRecipe } from "../../../../src/api/rpc/recipes";
import { renderRoute } from "../../../helpers/routes";
import { callServerFn, useTempDataDir } from "../../../helpers/server";

const local = vi.hoisted(() => async (importOriginal: () => Promise<Record<string, unknown>>) => {
  const { runLocally } = await import("../../../helpers/server");
  return runLocally(await importOriginal());
});
vi.mock("../../../../src/api/rpc/recipes", local);
vi.mock("../../../../src/api/rpc/timeline", local);

useTempDataDir();
afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

const definition = (name: string, pluralName: string | null = null) => ({ id: crypto.randomUUID(), name, pluralName });

async function seedTart() {
  return callServerFn(createRecipe, {
    name: "Lemon tart",
    recipeServings: 4,
    parts: [
      {
        name: "",
        ingredients: [
          { quantity: 200, definition: definition("flour") },
          { quantity: 1, definition: definition("vanilla pod"), fixed: true },
          { quantity: null, definition: definition("salt"), note: "to taste" },
        ],
        steps: [{ text: "Mix." }],
      },
    ],
  });
}

describe("scale control chip and popover", () => {
  test("the servings chip is a popover trigger carrying the current label", async () => {
    await seedTart();
    const html = await renderRoute("/recipes/lemon-tart");
    expect(html).toMatch(/data-testid="servings-chip"[^>]*>Serves 4</);
  });

  test("the chip's popover body (a number input and Set) is closed by default, not in the markup", async () => {
    await seedTart();
    const html = await renderRoute("/recipes/lemon-tart");
    expect(html).not.toContain('aria-label="Servings"');
    expect(html).not.toContain('id="servings-target"');
  });

  test("scaling to 8 moves the chip label and keeps Reset available", async () => {
    await seedTart();
    const html = await renderRoute("/recipes/lemon-tart?servings=8");
    expect(html).toMatch(/data-testid="servings-chip"[^>]*>Serves 8</);
    expect(html).toContain(">Reset<");
  });

  test("a recipe with no servings recorded has no chip", async () => {
    await callServerFn(createRecipe, {
      name: "Toast",
      parts: [{ name: "", ingredients: [{ quantity: 1, definition: definition("bread slice") }], steps: [{ text: "Toast it." }] }],
    });
    const html = await renderRoute("/recipes/toast");
    expect(html).not.toContain('data-testid="servings-chip"');
  });
});
