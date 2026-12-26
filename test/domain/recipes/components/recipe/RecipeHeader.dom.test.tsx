// The header's folded rating, pressed: an unrated recipe shows "Rate", and
// pressing it opens the five stars with focus on the first, so the next
// press rates. The node suite asserts the folded markup.
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { RecipeHeader } from "../../../../../src/domain/recipes/components/recipe/RecipeHeader";
import { renderInRouter } from "../../../../helpers/dom";
import { makeRecipe } from "../../../../helpers/recipe";

const unrated = makeRecipe({
  slug: "chickpea-curry",
  name: "Chickpea curry",
  recipeServings: 4,
  parts: [{ id: "22222222-2222-4222-8222-222222222222", name: "", ingredients: [], steps: [] }],
});

test("Rate opens the stars, focuses the first, and a star rates", async () => {
  const onRate = vi.fn();
  await renderInRouter(<RecipeHeader recipe={unrated} onRate={onRate} />);
  expect(screen.queryByRole("button", { name: "Rate 1 out of 5" })).toBeNull();

  await userEvent.click(screen.getByRole("button", { name: "Rate" }));
  expect(screen.queryByRole("button", { name: "Rate" })).toBeNull();
  expect(screen.getByRole("button", { name: "Rate 1 out of 5" })).toHaveFocus();

  await userEvent.click(screen.getByRole("button", { name: "Rate 4 out of 5" }));
  expect(onRate).toHaveBeenCalledWith(4);
});
