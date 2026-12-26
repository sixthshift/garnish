// The ingredients heading's Clear link, pressed on the real page: a tick anywhere brings it, and it takes every tick off.
import { RouterProvider } from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { recipeSchema } from "../../../../src/domain/recipes/recipe";
import { getTicks, setIngredientTicked, setStepTicked } from "../../../../src/lib/ticks";
import { testRouter } from "../../../helpers/routes";

const rpc = vi.hoisted(() => ({ getRecipe: vi.fn(), subRecipesOf: async () => [], listTimeline: async () => [] }));
vi.mock("../../../../src/api/rpc/recipes", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getRecipe: rpc.getRecipe,
  subRecipesOf: rpc.subRecipesOf,
}));
vi.mock("../../../../src/api/rpc/timeline", async (importOriginal) => ({ ...(await importOriginal<object>()), listTimeline: rpc.listTimeline }));

const FLOUR = "00000000-0000-4000-8000-000000000001";
const MIX = "00000000-0000-4000-8000-000000000002";
const tart = recipeSchema.parse({
  id: "00000000-0000-4000-8000-000000000003",
  slug: "lemon-tart",
  name: "Lemon tart",
  parts: [{ id: "00000000-0000-4000-8000-000000000004", ingredients: [{ id: FLOUR, originalText: "200 g flour" }], steps: [{ id: MIX, text: "Mix." }] }],
  createdAt: "2026-03-04T02:30:00.000Z",
  updatedAt: "2026-03-04T02:30:00.000Z",
});

/** The page, its loader and its chunk in. */
async function open() {
  const router = testRouter("/recipes/lemon-tart");
  await router.load();
  return render(<RouterProvider router={router} />);
}

test("Clear shows once something is ticked, and pressed takes off every tick, ingredients and steps", async () => {
  rpc.getRecipe.mockResolvedValue(tart);
  const page = await open();
  expect(screen.getByTestId("ingredients-heading")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  page.unmount();

  setIngredientTicked(window.sessionStorage, tart.id, FLOUR, true);
  setStepTicked(window.sessionStorage, tart.id, MIX, true);
  await open();
  await userEvent.setup().click(screen.getByRole("button", { name: "Clear" }));
  expect(getTicks(window.sessionStorage, tart.id)).toEqual({ ingredients: [], steps: [] });
  expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
});
