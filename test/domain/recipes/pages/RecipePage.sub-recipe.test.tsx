// M32.3 end to end on the view route: the loader fetches the recipes its
// ingredient definitions are made by, and the row renders the definition as a link to the
// child with the derived servings under it.
import { afterEach, expect, test, vi } from "vitest";
import { definitionForRecipe } from "../../../../src/api/rpc/ingredientDefinitions";
import { createRecipe } from "../../../../src/api/rpc/recipes";
import unitRepo from "../../../../src/db/models/unit/repo";
import { renderRoute } from "../../../helpers/routes";
import { callServerFn, useTempDataDir } from "../../../helpers/server";

const local = vi.hoisted(() => async (importOriginal: () => Promise<Record<string, unknown>>) => {
  const { runLocally } = await import("../../../helpers/server");
  return runLocally(await importOriginal());
});
vi.mock("../../../../src/api/rpc/recipes", local);
vi.mock("../../../../src/api/rpc/timeline", local);
vi.mock("../../../../src/api/rpc/ingredientDefinitions", local);
vi.mock("../../../../src/api/rpc/units", local);

useTempDataDir();
afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

/** A pastry recipe yielding 500 g at 4 servings, made into a definition, of which a tart takes 250 g. */
async function seedTartOverPastry() {
  const gram = unitRepo.findOrCreate("gram");
  const pastry = await callServerFn(createRecipe, {
    name: "Sweet pastry",
    recipeServings: 4,
    recipeYieldQuantity: 500,
    yieldUnit: gram,
    parts: [{ name: "", steps: [{ text: "Rub it together." }] }],
  });
  const definition = await callServerFn(definitionForRecipe, { recipeId: pastry.id });
  await callServerFn(createRecipe, {
    name: "Lemon tart",
    recipeServings: 8,
    parts: [
      {
        name: "",
        ingredients: [{ quantity: 250, unit: gram, definition: { id: definition.id, name: definition.name } }],
        steps: [{ text: "Line the tin." }],
      },
    ],
  });
}

test("an ingredient made by a recipe links to it and says how many servings to make, at the page's own scale", async () => {
  await seedTartOverPastry();
  const html = await renderRoute("/recipes/lemon-tart");
  expect(html).toContain('data-sub-recipe="true"');
  expect(html).toContain('href="/recipes/sweet-pastry?servings=2"');
  expect(html).toContain("Make 2 servings");

  // The row is scaled before the hint is derived.
  const doubled = await renderRoute("/recipes/lemon-tart?servings=16");
  expect(doubled).toContain('href="/recipes/sweet-pastry?servings=4"');
  expect(doubled).toContain("Make 4 servings");
});
