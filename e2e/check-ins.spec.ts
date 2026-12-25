// Check-ins: a definition given a length in Settings › Ingredients is asked about in the
// list's cupboard card when it is due, left off while it is not, and a line to
// buy from the moment the household is out of it.
import type { Browser } from "@playwright/test";
import { createRecipe, expect, test, unique } from "./fixtures";

/** Put a new recipe's ingredients on the list, at a desktop's size in a page of its own: this spec is about the phone's list. */
async function listRecipe(browser: Browser, recipe: { name: string; ingredients: string[] }, inTheHouse = 1) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const desk = await context.newPage();
  await createRecipe(desk, (path) => desk.goto(path, { waitUntil: "networkidle" }).then(() => {}), { ...recipe, servings: 4, steps: ["Cook."] });
  await desk.getByRole("button", { name: "Add to shopping list" }).click();
  const sheet = desk.getByRole("dialog");
  await expect(sheet.getByText("in the house")).toHaveCount(inTheHouse);
  await sheet.getByRole("button", { name: "Add", exact: true }).click();
  await expect(desk.getByRole("status").filter({ hasText: "added" })).toBeVisible();
  await context.close();
}

test("an ingredient inside its check-in is left off the list, named under it, and pulled back with a tap", async ({ page, open, browser }) => {
  // A definition of this spec's own: the specs share one list and one set of definitions.
  const spice = unique("grains of selim").toLowerCase();
  const fresh = unique("kohlrabi").toLowerCase();

  await open("/settings?section=ingredients");
  await page.getByRole("button", { name: "Add ingredient" }).click();
  const added = page.getByRole("dialog", { name: "New ingredient" });
  await added.getByRole("textbox", { name: "Name" }).fill(spice);
  await added.getByRole("button", { name: "Save" }).click();
  await expect(added).toBeHidden();

  await page.getByRole("textbox", { name: "Search ingredients" }).fill(spice);
  await page.getByRole("button", { name: new RegExp(`^${spice}`) }).click();
  const definition = page.getByRole("dialog", { name: spice });
  await definition.getByRole("group", { name: "Check in after" }).getByRole("button", { name: "6 months" }).click();
  await definition.getByRole("button", { name: "I have this now" }).click();
  await expect(definition.getByText(/^Left off the shopping list until/)).toBeVisible();

  await listRecipe(browser, { name: unique("Check-in Stew"), ingredients: [`2 tsp ${spice}`, `1 ${fresh}`] });

  await open("/shopping");
  const list = page.getByTestId("shopping-groups");
  await expect(list.getByRole("checkbox", { name: new RegExp(fresh) })).toBeVisible();
  await expect(list.getByRole("checkbox", { name: new RegExp(spice) })).toHaveCount(0);
  // Left off, and named with the rest at the foot of the cupboard card.
  const cupboard = page.getByRole("region", { name: "Check the cupboard" });
  await cupboard.getByRole("button", { name: /left off, because you have/ }).click();

  // The jar turns out to be empty: it becomes a line to buy, with when it was last got behind its amount.
  await cupboard.getByRole("button", { name: `I'm out of ${spice}` }).click();
  const line = list.getByTestId("shopping-row").filter({ hasText: new RegExp(spice, "i") });
  await expect(line.getByRole("checkbox")).not.toBeChecked();
  await line.getByRole("button", { name: /more about/ }).click();
  await expect(line).toContainText("Last bought today");
});

test("an ingredient whose check-in is due waits in the cupboard card, and having it leaves it off", async ({ page, open, browser }) => {
  const spice = unique("long pepper").toLowerCase();
  await open("/settings?section=ingredients");
  await page.getByRole("button", { name: "Add ingredient" }).click();
  const added = page.getByRole("dialog", { name: "New ingredient" });
  await added.getByRole("textbox", { name: "Name" }).fill(spice);
  await added.getByRole("button", { name: "Save" }).click();
  await expect(added).toBeHidden();
  await page.getByRole("textbox", { name: "Search ingredients" }).fill(spice);
  await page.getByRole("button", { name: new RegExp(`^${spice}`) }).click();
  await page.getByRole("dialog", { name: spice }).getByRole("group", { name: "Check in after" }).getByRole("button", { name: "6 months" }).click();
  await expect(page.getByText("Starts when it is next ticked off the shopping list.")).toBeVisible();

  await listRecipe(browser, { name: unique("Cupboard Stew"), ingredients: [`1 tsp ${spice}`] }, 0);
  await open("/shopping");
  const cupboard = page.getByRole("region", { name: "Check the cupboard" });
  await expect(cupboard.getByRole("button", { name: `I'm out of ${spice}` })).toBeVisible();
  await expect(page.getByTestId("shopping-groups").getByRole("checkbox", { name: new RegExp(spice) })).toHaveCount(0);
  await cupboard.getByRole("button", { name: /^I have/ }).click();
  await expect(cupboard.getByText("All checked")).toBeVisible();

  // Stored: its clock has started.
  await open("/settings?section=ingredients");
  await page.getByRole("textbox", { name: "Search ingredients" }).fill(spice);
  await expect(page.getByRole("button", { name: new RegExp(`^${spice}`) })).toContainText(/check-in 6 months · next \d+ \w+/);
});
