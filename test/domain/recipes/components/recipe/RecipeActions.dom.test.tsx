// The recipe menu's downloads: the recipe as its JSON document or a Cooklang
// file, saved from the export routes the server already has.
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { RecipeActions } from "../../../../../src/domain/recipes/components/recipe/RecipeActions";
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
