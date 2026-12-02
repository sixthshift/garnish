// The library on a phone (decisions.md row 231): reached from the tab bar,
// searched, a family's cut map pressed through to a cut, and the household's
// recipes made with it found through its foods.
import { createRecipe, expect, test, unique } from "./fixtures";

test("the library is a place on the tab bar: search, a cut map to press, and the recipes made with the cut", async ({ page, open }) => {
  const name = unique("Library Ragu");
  await createRecipe(page, open, { name, servings: 4, ingredients: ["600 g chuck steak"], steps: ["Braise the beef."] });

  await open("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Library" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "A cook's education" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.getByRole("textbox", { name: "Search the library" }).fill("gravy");
  await page.getByRole("link", { name: /^Shin/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Shin" })).toBeVisible();
  await expect(page.getByText("Also called gravy beef")).toBeVisible();

  // The cut is marked on its family's map; the map's Chuck opens Chuck.
  // The map comes before the page's other Chuck, the substitute. A cut is the
  // area an engraving's lines enclose, so its box's middle may fall outside
  // it: it is pressed from the keyboard, as a link.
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

test("the contents open a chapter, a chapter its articles in order, and a lesson leads on to the next (row 237)", async ({ page, open }) => {
  await open("/library");
  await page.getByRole("link", { name: /Chapter 5: Meat/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /Meat/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Start with / })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole("link", { name: /^5\.\d+\s*Beef\b/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Beef" })).toBeVisible();
  await page.goBack();
  await page.getByRole("link", { name: "Contents" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "A cook's education" })).toBeVisible();

  // A lesson says where it stands, what to know at a glance, and what comes next.
  await open("/library/braising");
  await expect(page.getByText("Lesson 3.13")).toBeVisible();
  await expect(page.getByRole("heading", { name: "At a glance" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page
    .getByRole("navigation", { name: "Read on" })
    .getByRole("link", { name: /Stewing/ })
    .click();
  await expect(page.getByRole("heading", { level: 1, name: "Stewing" })).toBeVisible();
});
