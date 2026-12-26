// A recipe found from the list, edited and saved: the search, the editor and
// the store, end to end. Typing one in, scaling it and cooking it is
// first-recipe.spec.ts.
import { createRecipe, expect, reload, test, unique } from "./fixtures";

test("a recipe is found by search, and keeps an edit", async ({ page, open }) => {
  const name = unique("Weeknight Dal");
  await createRecipe(page, {
    name,
    servings: 4,
    ingredients: ["200 g red lentils", "1 onion"],
    steps: ["Rinse the lentils.", "Simmer until soft."],
  });

  // Found from the list by search.
  await open("/recipes");
  await page.getByRole("textbox", { name: "Search recipes" }).fill(name);
  await page.getByRole("link", { name }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

  // An edit is saved and is what the recipe page shows afterwards, reloaded cold.
  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByRole("textbox", { name: "Description" }).fill("Red lentils, on a weeknight.");
  await page.getByRole("button", { name: /^Save/ }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await reload(page);
  await expect(page.getByRole("main")).toContainText("Red lentils, on a weeknight.");
});
