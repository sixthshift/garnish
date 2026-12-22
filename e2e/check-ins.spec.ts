// Check-ins: a food given a length in Settings › Foods and said to be in the
// house is left off the shopping list, named in one line under it, and is a
// line to buy again from the moment the household pulls it back.
import type { Browser } from "@playwright/test";
import { createRecipe, expect, test, unique } from "./fixtures";

/** Put a new recipe's ingredients on the list, at a desktop's size in a page of its own: this spec is about the phone's list. */
async function listRecipe(browser: Browser, recipe: { name: string; ingredients: string[] }) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const desk = await context.newPage();
  await createRecipe(desk, (path) => desk.goto(path, { waitUntil: "networkidle" }).then(() => {}), { ...recipe, servings: 4, steps: ["Cook."] });
  await desk.getByRole("button", { name: "Add to shopping list" }).click();
  const sheet = desk.getByRole("dialog");
  await expect(sheet.getByText("in the house")).toHaveCount(1);
  await sheet.getByRole("button", { name: "Add", exact: true }).click();
  await expect(desk.getByRole("status").filter({ hasText: "added" })).toBeVisible();
  await context.close();
}

test("a food inside its check-in is left off the list, named under it, and pulled back with a tap", async ({ page, open, browser }) => {
  // A food of this spec's own: the specs share one list and one set of foods.
  const spice = unique("grains of selim").toLowerCase();
  const fresh = unique("kohlrabi").toLowerCase();

  await open("/settings?section=foods");
  await page.getByRole("button", { name: "Add food" }).click();
  const added = page.getByRole("dialog", { name: "New food" });
  await added.getByRole("textbox", { name: "Name" }).fill(spice);
  await added.getByRole("button", { name: "Save" }).click();
  await expect(added).toBeHidden();

  await page.getByRole("textbox", { name: "Search foods" }).fill(spice);
  await page.getByRole("button", { name: new RegExp(`^${spice}`) }).click();
  const food = page.getByRole("dialog", { name: spice });
  await food.getByRole("group", { name: "Check in after" }).getByRole("button", { name: "6 months" }).click();
  await food.getByRole("button", { name: "I have this now" }).click();
  await expect(food.getByText(/^Left off the shopping list until/)).toBeVisible();

  await listRecipe(browser, { name: unique("Check-in Stew"), ingredients: [`2 tsp ${spice}`, `1 ${fresh}`] });

  await open("/shopping");
  const list = page.getByTestId("shopping-groups");
  await expect(list.getByRole("checkbox", { name: new RegExp(fresh) })).toBeVisible();
  await expect(list.getByRole("checkbox", { name: new RegExp(spice) })).toHaveCount(0);
  const assumed = page.getByTestId("shopping-assumed");
  await expect(assumed).toContainText("Assumed in the house:");

  // The jar turns out to be empty: a tap on its name makes it a line to buy, with when it was last got.
  await assumed.getByRole("button", { name: `Buy ${spice} after all` }).click();
  const line = list.getByRole("listitem").filter({ hasText: spice });
  await expect(line.getByRole("checkbox")).not.toBeChecked();
  await expect(line).toContainText("last bought today");
  await expect(page.getByRole("button", { name: `Buy ${spice} after all` })).toHaveCount(0);
});
