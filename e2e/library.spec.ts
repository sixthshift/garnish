// The library on a phone (decisions.md row 231): reached from the tab bar,
// searched, a family's cut map pressed through to a cut, and the household's
// recipes made with it found through its foods.
import { createRecipe, expect, test, unique } from "./fixtures";

test("the library is a place on the tab bar: search, a cut map to press, and the recipes made with the cut", async ({ page, open }) => {
  const name = unique("Library Ragu");
  await createRecipe(page, open, { name, servings: 4, ingredients: ["600 g chuck steak"], steps: ["Braise the beef."] });

  await open("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Library" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Library" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.getByRole("textbox", { name: "Search the library" }).fill("gravy");
  await page.getByRole("link", { name: /^Shin/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Shin" })).toBeVisible();
  await expect(page.getByText("Also called gravy beef")).toBeVisible();

  // The cut is marked on its family's map; the map's Chuck opens Chuck.
  // The map comes before the page's other Chuck, the substitute. A cut is a
  // polygon clipped to the body, so its box's middle may fall outside what is
  // drawn: it is pressed from the keyboard, as a link.
  await page.getByRole("link", { name: "Chuck", exact: true }).first().focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "Chuck" })).toBeVisible();
  const yours = page.getByRole("region", { name: "Your recipes" });
  await expect(yours.getByRole("link", { name })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.getByRole("navigation", { name: "Where this is" }).getByRole("link", { name: "Beef" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Beef" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Brisket", exact: true }).first()).toBeVisible();
});

test("the contents open a chapter, and a chapter its written articles", async ({ page, open }) => {
  await open("/library");
  await page
    .getByRole("list", { name: "Chapters" })
    .getByRole("link", { name: /Chapter 5: Meat/ })
    .click();
  await expect(page.getByRole("heading", { level: 1, name: /Meat/ })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Articles written" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole("link", { name: "Beef", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Beef" })).toBeVisible();
  await page.goBack();
  await page.getByRole("link", { name: "Contents" }).click();
  await expect(page.getByRole("list", { name: "Chapters" })).toBeVisible();
});
