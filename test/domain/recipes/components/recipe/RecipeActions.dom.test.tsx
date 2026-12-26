// The recipe page's action menu, opened: what it lists and in what order, and
// its downloads, saved from the export routes the server already has.
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";
import { RecipeActions, type RecipeActionsProps } from "../../../../../src/domain/recipes/components/recipe/RecipeActions";
import type { Recipe } from "../../../../../src/domain/recipes/recipe";
import { noFacets } from "../../../../../src/domain/recipes/recipe";
import { renderInRouter } from "../../../../helpers/dom";

const recipe: Recipe = {
  id: "77777777-7777-4777-8777-777777777777",
  slug: "lemon-tart",
  name: "Lemon tart",
  description: "",
  image: null,
  rating: null,
  lastMade: null,
  favourite: false,
  facets: noFacets(),
  equipment: [],
  keeping: [],
  recipeServings: 4,
  recipeYieldQuantity: 0,
  yieldUnit: null,
  recipeYield: "",
  prepTime: null,
  performTime: null,
  sourceUrl: null,
  notes: [],
  tags: [],
  parts: [{ id: "66666666-6666-4666-8666-666666666666", name: "", ingredients: [], steps: [] }],
  restyledAt: null,
  createdAt: "2026-03-04T02:30:00.000Z",
  updatedAt: "2026-03-04T02:30:00.000Z",
};

afterEach(() => {
  vi.restoreAllMocks();
});

/** Every item in the open menu, in order. */
async function items(props: Partial<RecipeActionsProps> = {}): Promise<string[]> {
  await renderInRouter(<RecipeActions recipe={recipe} {...props} />);
  expect(screen.queryByRole("menuitem")).toBeNull();
  await userEvent.setup().click(screen.getByRole("button", { name: "Recipe actions" }));
  return screen.getAllByRole("menuitem").map((item) => item.textContent ?? "");
}

const BEFORE = ["Duplicate", "Make this an ingredient", "Plan"];
const AFTER = ["Copy link", "Copy ingredients", "Copy as Cooklang", "Download JSON", "Download Cooklang", "Print", "Delete"];

describe("the open menu", () => {
  test("lists everything done to a recipe, with Delete last; Edit and Start cooking are buttons on the page, not here", async () => {
    expect(await items()).toEqual([...BEFORE, ...AFTER]);
  });

  test("offers Restyle steps with a model", async () => {
    expect(await items({ aiAvailable: true })).toEqual([...BEFORE, "Restyle steps", ...AFTER]);
  });

  test("offers the original steps back on a restyled recipe when there is no model", async () => {
    expect(await items({ recipe: { ...recipe, restyledAt: "2026-04-01T00:00:00.000Z" } })).toEqual([...BEFORE, "Restore original steps", ...AFTER]);
  });

  test("Delete asks first", async () => {
    await items();
    await userEvent.setup().click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(within(await screen.findByRole("dialog", { name: "Delete recipe" })).getByText(/cannot be undone/)).toBeInTheDocument();
  });
});

test.each([
  ["Download JSON", "/api/recipes/lemon-tart.json", "lemon-tart.json"],
  ["Download Cooklang", "/api/recipes/lemon-tart.cook", "lemon-tart.cook"],
])("%s saves the recipe's export as a file", async (item, path, fileName) => {
  const saved: { href: string; download: string }[] = [];
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
    saved.push({ href: new URL(this.href).pathname, download: this.download });
  });
  const user = userEvent.setup();
  await renderInRouter(<RecipeActions recipe={recipe} />);
  await user.click(screen.getByRole("button", { name: "Recipe actions" }));
  await user.click(screen.getByRole("menuitem", { name: item }));
  expect(saved).toEqual([{ href: path, download: fileName }]);
});
