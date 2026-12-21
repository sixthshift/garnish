// The history as a pile of cards (decisions.md rows 273, 274), pressed as a
// person presses Back: a place's root is the bottom of the pile with nothing
// under it, going deeper adds a card, a finished task leaves no card behind
// it, a change of view replaces its card, and an open sheet is a card of its
// own that Back closes.
import type { Page } from "@playwright/test";
import { createRecipe, expect, test, unique } from "./fixtures";

const path = (url: string) => new URL(url).pathname;

/** How many of the app's own cards are under this one: 0 when Back would leave the app. */
const below = (page: Page) => page.evaluate(() => (history.state as { __TSR_index?: number } | null)?.__TSR_index ?? 0);

test("a place in the tab bar is the bottom of the pile: nothing under it, and Back only once deeper", async ({ page, open }) => {
  const name = unique("Back Pie");
  await createRecipe(page, open, { name, servings: 4, ingredients: ["500 g beef chuck"], steps: ["Bake the pie."] });

  await open("/");
  const bar = page.getByRole("navigation", { name: "Main" });
  await bar.getByRole("link", { name: "Recipes" }).click();
  await expect(page).toHaveURL(/\/recipes$/);
  expect(await below(page)).toBe(0);

  // Deeper: a card goes on, and Back takes it off.
  await page.getByRole("link", { name }).first().click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  expect(await below(page)).toBe(1);
  await page.goBack();
  await expect.poll(() => path(page.url())).toBe("/recipes");
  expect(await below(page)).toBe(0);

  // From deep in one place to another: the other place's root, nothing under it.
  await page.getByRole("link", { name }).first().click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await bar.getByRole("link", { name: "Plan" }).click();
  await expect(page).toHaveURL(/\/plan$/);
  expect(await below(page)).toBe(0);
  await bar.getByRole("link", { name: "Shopping" }).click();
  await expect(page).toHaveURL(/\/shopping$/);
  expect(await below(page)).toBe(0);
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
  expect(await below(page)).toBe(0);

  // Closed by its own control, the sheet leaves no card behind.
  await page.getByRole("button", { name: "Plan, add or find" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Plan, add or find" })).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => history.state?.garnishOverlay ?? null)).toBeNull();
  expect(path(page.url())).toBe("/plan");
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

test("a place chosen from the sprig's sheet is the bottom of the pile, as the tab bar's is", async ({ page, open }) => {
  await open("/");
  const bar = page.getByRole("navigation", { name: "Main" });
  await bar.getByRole("link", { name: "Plan" }).click();
  await expect(page).toHaveURL(/\/plan$/);

  await bar.getByRole("button", { name: "Plan, add or find" }).click();
  const sheet = page.getByRole("dialog", { name: "Plan, add or find" });
  await sheet.getByRole("combobox", { name: "Search, plan or add" }).fill("library");
  await sheet.getByRole("option", { name: "Library", exact: true }).click();
  await expect(page).toHaveURL(/\/library$/);
  expect(await below(page)).toBe(0);
});

test("the week arrows change the view, not the place: no card goes on however many weeks were stepped", async ({ page, open }) => {
  await open("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Plan" }).click();
  await expect(page).toHaveURL(/\/plan$/);
  await page.getByRole("link", { name: "Next week", exact: true }).click();
  await expect(page).toHaveURL(/week=/);
  const first = page.url();
  await page.getByRole("link", { name: "Next week", exact: true }).click();
  await expect(page).not.toHaveURL(first);
  expect(await below(page)).toBe(0);
});

test("a filter set in the phone's filters sheet and closed by its own button sticks: a reload and a Back from a recipe keep it", async ({ page, open }) => {
  const name = unique("Sticky Filter Stew");
  await createRecipe(page, open, { name, servings: 2, ingredients: ["1 onion"], steps: ["Soften the onion."] });
  await open("/recipes");
  await page.getByRole("button", { name: "Filters" }).click();
  const sheet = page.getByRole("dialog", { name: "Filters" });
  await sheet.getByRole("radiogroup", { name: "Order" }).getByRole("radio", { name: "Name (A–Z)" }).click();
  await expect(page).toHaveURL(/sort=name/);
  await sheet.getByRole("button", { name: /^Show \d+ recipes?$/ }).click();
  await expect(sheet).toBeHidden();
  // The page's own entry holds the filter now, not only the router.
  await expect.poll(() => page.evaluate(() => location.search)).toContain("sort=name");
  await page.reload();
  await expect(page).toHaveURL(/sort=name/);

  await page.getByRole("link", { name }).first().click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/recipes\?.*sort=name/);
});

test.describe("on a desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false });

  test("the top bar's places are the bottom of the pile too", async ({ page, open }) => {
    await open("/library");
    const bar = page.getByRole("navigation", { name: "Main" });
    await bar.getByRole("link", { name: "Recipes" }).click();
    await expect(page).toHaveURL(/\/recipes$/);
    expect(await below(page)).toBe(0);
    await bar.getByRole("link", { name: "Plan" }).click();
    await expect(page).toHaveURL(/\/plan$/);
    expect(await below(page)).toBe(0);
  });

  test("closing the side panel keeps what changed in the list while it was open", async ({ page, open }) => {
    const stem = unique("Panel Keep");
    for (const name of [`${stem} Apple`, `${stem} Banana`])
      await createRecipe(page, open, { name, servings: 2, ingredients: ["1 onion"], steps: ["Soften the onion."] });
    await open("/recipes?sort=name&dir=asc");
    const wall = page.getByRole("list", { name: "Recipes" });
    await wall.getByRole("link", { name: new RegExp(`${stem} Apple`) }).click();
    const panel = page.getByRole("complementary", { name: "Recipe" });
    await expect(panel.getByRole("heading", { level: 2, name: `${stem} Apple` })).toBeVisible();

    // A search typed with the panel open replaces the card it sits on; Close must not step back over it.
    await page.getByRole("complementary", { name: "Filters" }).getByRole("textbox", { name: "Search recipes" }).fill(stem);
    await expect(page).toHaveURL(/panel=/);
    await expect.poll(() => new URL(page.url()).search).toContain(encodeURIComponent(stem.split(" ")[0]!));
    const searched = new URL(page.url()).searchParams.get("q");
    await panel.getByRole("button", { name: "Close" }).click();
    await expect(panel).toHaveCount(0);
    expect(new URL(page.url()).searchParams.get("q")).toBe(searched);
  });
});
