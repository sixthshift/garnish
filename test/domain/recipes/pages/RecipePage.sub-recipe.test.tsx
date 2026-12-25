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

/** A pastry recipe yielding 500 g at 4 servings, made into a definition, used 250 g at a time by a tart. */
async function seedTartOverPastry(quantity: number, unitName: string) {
  const gram = unitRepo.findOrCreate("gram");
  const unit = unitName === "gram" ? gram : unitRepo.findOrCreate(unitName);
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
        ingredients: [{ quantity, unit, definition: { id: definition.id, name: definition.name } }],
        steps: [{ text: "Line the tin." }],
      },
    ],
  });
}

test("an ingredient made by a recipe links to it and says how many servings to make", async () => {
  await seedTartOverPastry(250, "gram");
  const html = await renderRoute("/recipes/lemon-tart");
  expect(html).toContain('data-sub-recipe="true"');
  expect(html).toContain('href="/recipes/sweet-pastry?servings=2"');
  expect(html).toContain("Make 2 servings");
});

test("the hint follows the page's scale, because the row is scaled before it is derived", async () => {
  await seedTartOverPastry(250, "gram");
  const html = await renderRoute("/recipes/lemon-tart?servings=16");
  expect(html).toContain('href="/recipes/sweet-pastry?servings=4"');
  expect(html).toContain("Make 4 servings");
});

test("an amount the child's yield cannot be related to keeps the link and drops the hint", async () => {
  await seedTartOverPastry(1, "cup");
  const html = await renderRoute("/recipes/lemon-tart");
  expect(html).toContain('href="/recipes/sweet-pastry"');
  expect(html).not.toContain('data-testid="sub-recipe-hint"');
});
