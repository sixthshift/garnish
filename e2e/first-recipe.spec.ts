// docs/getting-started/first-recipe.md, followed as written on a phone: the
// page's labels are what this presses, so a renamed label fails here and the
// page is corrected with it. Other specs have made recipes by the time this
// runs, so it takes the page's own branch for a collection with recipes in it,
// **+ New**, rather than the empty collection's **Add your first recipe**.
import { expect, test, unique } from "./fixtures";

test("add and cook your first recipe, as the getting-started page says", async ({ page, open }) => {
  const name = unique("Garlic butter mushrooms");

  // Give the recipe a name.
  await open("/recipes");
  await page.getByRole("link", { name: "New recipe" }).click();
  await page.getByRole("button", { name: /Start from scratch/ }).click();
  await page.getByRole("textbox", { name: "Name" }).fill(name);
  await page.getByRole("textbox", { name: "Servings" }).fill("2");

  // Check what Garnish made of the ingredients.
  const ingredients = page.getByRole("region", { name: "Ingredients" });
  await ingredients.getByRole("textbox", { name: "New ingredients" }).fill("250 g mushrooms\n20 g butter\n1 clove garlic");
  await ingredients.getByRole("button", { name: "Add", exact: true }).click();
  await expect(ingredients).toContainText("button mushroom");
  await expect(ingredients.getByRole("button", { name: "Leave as text" }).first()).toBeVisible();
  await ingredients.getByRole("button", { name: "Confirm" }).click();

  // Add the method: on a phone, under its own tab.
  await page.getByRole("tab", { name: /^Method/ }).click();
  const method = page.getByRole("region", { name: "Method" });
  await method
    .getByRole("textbox", { name: "New steps" })
    .fill(
      [
        "Slice the mushrooms and finely chop the garlic.",
        "Melt the butter in a wide frying pan over medium-high heat. Add the mushrooms and cook for 5 minutes, stirring occasionally, until golden.",
        "Lower the heat. Stir in the garlic and cook for 1 minute until fragrant. Serve straight away.",
      ].join("\n\n")
    );
  await method.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByRole("button", { name: "Create recipe" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

  // Reloaded while connected, it is all still there.
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByRole("button", { name: "Serves 2" })).toBeVisible();
  const list = page.getByRole("list", { name: "Ingredients" });
  await expect(list.getByRole("listitem")).toHaveCount(3);
  await page.getByRole("tab", { name: "Method · 3 steps" }).click();
  await expect(page.getByRole("list", { name: "Steps" }).getByRole("listitem")).toHaveCount(3);
  await page.getByRole("tab", { name: "Ingredients" }).click();

  // What if two more people turn up? + twice: everything doubles.
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "More servings" }).click();
  await expect(page.getByRole("button", { name: "Serves 4" })).toBeVisible();
  await expect(list).toContainText("500 g");
  await expect(list).toContainText("40 g");
  await expect(list).toContainText("2 cloves");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByRole("button", { name: "Serves 2" })).toBeVisible();

  // Cook from the recipe: the first step is Now, and step two's 5 minutes starts a countdown with a Pause.
  await page.getByTestId("cook-bar").getByRole("link", { name: "Start cooking" }).click();
  await expect(page.locator('[data-now="true"]')).toContainText("Slice the mushrooms");
  await page.getByRole("button", { name: "Start a timer for 5 minutes" }).click();
  await expect(page.getByRole("button", { name: /Pause/ }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Start a timer for 1 minute" })).toBeVisible();
});
