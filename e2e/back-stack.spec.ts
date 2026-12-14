// The history as a pile of cards (decisions.md row 273), pressed as a person
// presses Back: a place resets the pile under it, a finished task leaves no
// card behind it, a change of view replaces its card, and an open sheet is a
// card of its own that Back closes.
import { createRecipe, expect, test, unique } from "./fixtures";

const path = (url: string) => new URL(url).pathname;

test("a place in the tab bar resets the pile: Back from it goes Home, never through the places before", async ({ page, open }) => {
  const name = unique("Back Pie");
  await createRecipe(page, open, { name, servings: 4, ingredients: ["500 g beef chuck"], steps: ["Bake the pie."] });

  await open("/");
  const bar = page.getByRole("navigation", { name: "Main" });
  await bar.getByRole("link", { name: "Recipes" }).click();
  await expect(page).toHaveURL(/\/recipes$/);
  await page.getByRole("link", { name }).first().click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await bar.getByRole("link", { name: "Plan" }).click();
  await expect(page).toHaveURL(/\/plan$/);
  await bar.getByRole("link", { name: "Shopping" }).click();
  await expect(page).toHaveURL(/\/shopping$/);

  await page.goBack();
  await expect.poll(() => path(page.url())).toBe("/");
});

test("Save from the editor: Back goes where the edit began, not into the editor", async ({ page, open }) => {
  const name = unique("Back Tart");
  await createRecipe(page, open, { name, servings: 6, ingredients: ["200 g plain flour"], steps: ["Rub in the butter."] });

  await open("/recipes");
  await page.getByRole("link", { name }).first().click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByRole("textbox", { name: "Name" }).fill(`${name} again`);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("heading", { level: 1, name: `${name} again` })).toBeVisible();

  await page.goBack();
  await expect.poll(() => path(page.url())).toBe("/recipes");
  await expect(page.getByRole("textbox", { name: "Name" })).toHaveCount(0);
});

test("Back closes the sprig's sheet and stays on the page", async ({ page, open }) => {
  await open("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Plan" }).click();
  await expect(page).toHaveURL(/\/plan$/);

  await page.getByRole("button", { name: "Plan, add or find" }).click();
  await expect(page.getByRole("dialog", { name: "Plan, add or find" })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("dialog", { name: "Plan, add or find" })).toHaveCount(0);
  expect(path(page.url())).toBe("/plan");

  // Closed by its own control, the sheet leaves no card: the next Back leaves the page.
  await page.getByRole("button", { name: "Plan, add or find" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Plan, add or find" })).toHaveCount(0);
  await page.goBack();
  await expect.poll(() => path(page.url())).toBe("/");
});

test("in an editor with unsaved changes, Back closes a sheet without asking to discard, and so does its Done", async ({ page, open }) => {
  const name = unique("Back Curry");
  await createRecipe(page, open, { name, servings: 4, ingredients: ["500 g chicken thigh"], steps: ["Simmer it."] });
  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByRole("textbox", { name: "Name" }).fill(`${name} again`);
  const sheet = page.getByRole("dialog", { name: "Ingredient 1 alternatives" });

  await page.getByRole("button", { name: "Ingredient 1 actions" }).click();
  await page.getByRole("menuitem", { name: /^Alternatives/ }).click();
  await expect(sheet).toBeVisible();
  await page.goBack();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole("dialog", { name: "Discard changes" })).toHaveCount(0);
  expect(path(page.url())).toMatch(/\/edit$/);

  await page.getByRole("button", { name: "Ingredient 1 actions" }).click();
  await page.getByRole("menuitem", { name: /^Alternatives/ }).click();
  await sheet.getByRole("button", { name: "Done" }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole("dialog", { name: "Discard changes" })).toHaveCount(0);
  // The page's own Back still asks.
  await page.goBack();
  await expect(page.getByRole("dialog", { name: "Discard changes" })).toBeVisible();
});

test("a place chosen from the sprig's sheet resets the pile as the tab bar does", async ({ page, open }) => {
  await open("/");
  const bar = page.getByRole("navigation", { name: "Main" });
  await bar.getByRole("link", { name: "Plan" }).click();
  await expect(page).toHaveURL(/\/plan$/);

  await bar.getByRole("button", { name: "Plan, add or find" }).click();
  const sheet = page.getByRole("dialog", { name: "Plan, add or find" });
  await sheet.getByRole("combobox", { name: "Search, plan or add" }).fill("library");
  await sheet.getByRole("option", { name: "Library", exact: true }).click();
  await expect(page).toHaveURL(/\/library$/);

  await page.goBack();
  await expect.poll(() => path(page.url())).toBe("/");
});

test("the week arrows change the view, not the place: Back leaves the plan however many weeks were stepped", async ({ page, open }) => {
  await open("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Plan" }).click();
  await expect(page).toHaveURL(/\/plan$/);
  await page.getByRole("link", { name: "Next week", exact: true }).click();
  await expect(page).toHaveURL(/week=/);
  const first = page.url();
  await page.getByRole("link", { name: "Next week", exact: true }).click();
  await expect(page).not.toHaveURL(first);

  await page.goBack();
  await expect.poll(() => path(page.url())).toBe("/");
});

test.describe("on a desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false });

  test("the top bar's places reset the pile too", async ({ page, open }) => {
    await open("/library");
    const bar = page.getByRole("navigation", { name: "Main" });
    await bar.getByRole("link", { name: "Recipes" }).click();
    await expect(page).toHaveURL(/\/recipes$/);
    await bar.getByRole("link", { name: "Plan" }).click();
    await expect(page).toHaveURL(/\/plan$/);

    await page.goBack();
    await expect.poll(() => path(page.url())).toBe("/");
  });
});
