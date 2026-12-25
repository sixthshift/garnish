// Shopping on a desktop: what is to buy in cards by aisle, meal or day, with
// the trolley a tick lands in and the cupboard beside them.
import { createRecipe, expect, test, unique } from "./fixtures";

test.use({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false });

test("the list reads by aisle, meal and day, and a tick in one lands in the trolley for all", async ({ page, open }) => {
  const name = unique("Walk Dal");
  // Definitions no other spec lists: the specs share one list, and a line here would merge into theirs.
  await createRecipe(page, open, { name, servings: 4, ingredients: ["100 g walnuts", "1 parsnip"], steps: ["Simmer."] });
  await page.getByRole("button", { name: "Add to shopping list" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "added" })).toBeVisible();

  await open("/shopping");
  await expect(page.getByRole("heading", { level: 1, name: "Shopping" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const parsnip = page.getByRole("region", { name: "Fruit & veg" }).getByRole("checkbox", { name: "1 parsnip" });
  await expect(parsnip).toBeVisible();
  // Behind the amount: the dish that asked for it, a link to its recipe.
  await page.getByRole("button", { name: /more about Parsnip/ }).click();
  await expect(page.getByRole("region", { name: "Fruit & veg" }).getByRole("link", { name })).toBeVisible();

  // The dish's own card has both, all open on a desktop; a tick there is a tick everywhere.
  await page.getByRole("radio", { name: "Meal", exact: true }).click();
  const card = page.getByRole("region", { name });
  await expect(card.getByTestId("shopping-row")).toHaveCount(2);
  await card.getByRole("checkbox", { name: "1 parsnip" }).click();
  await expect(card.getByTestId("shopping-row")).toHaveCount(1);
  const trolley = page.getByRole("complementary", { name: "In the trolley" });
  await expect(trolley.getByRole("checkbox", { name: "1 parsnip" })).toBeChecked();
  await page.getByRole("radio", { name: "Day", exact: true }).click();
  await expect(page.getByRole("region", { name: "Any time" }).getByRole("checkbox", { name: "100 g walnuts" })).toBeVisible();

  // The dish comes off the list, and goes back on.
  await page.getByRole("radio", { name: "Meal", exact: true }).click();
  await card.getByRole("button", { name: "Take this meal off the list" }).click();
  await expect(card).toHaveCount(0);
  await page.getByTestId("shopping-taken-off").getByRole("button", { name }).click();
  await expect(card.getByRole("checkbox", { name: "100 g walnuts" })).toBeVisible();

  // Stored, not just drawn.
  await page.reload({ waitUntil: "networkidle" });
  await expect(trolley.getByRole("checkbox", { name: "1 parsnip" })).toBeChecked();
});
