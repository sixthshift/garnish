// Shopping on a phone, in the shop: cards by aisle, meal or day, big rows that
// a tap or a swipe right puts in the trolley, and the trolley as a bar at the
// foot that opens a sheet to take a thing back out or clear it.
import type { Browser, Locator, Page } from "@playwright/test";
import { createRecipe, expect, test, unique } from "./fixtures";

/**
 * Put a new recipe's ingredients on the list. Done at a desktop's size, in a
 * page of its own, since what this spec is about is the phone's list, not how
 * a recipe reaches it.
 */
async function listRecipe(browser: Browser, recipe: { name: string; ingredients: string[] }) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const desk = await context.newPage();
  await createRecipe(desk, (path) => desk.goto(path, { waitUntil: "networkidle" }).then(() => {}), { ...recipe, servings: 4, steps: ["Cook."] });
  await desk.getByRole("button", { name: "Add to shopping list" }).click();
  await desk.getByRole("dialog").getByRole("button", { name: "Add", exact: true }).click();
  await expect(desk.getByRole("status").filter({ hasText: "added" })).toBeVisible();
  await context.close();
}

/**
 * A finger's drag across `row`, `dx` to the right (negative, to the left):
 * real touches through the browser's own input, so the pointer events and
 * their capture are the ones a phone makes.
 */
async function swipe(page: Page, row: Locator, dx: number) {
  // Mid-screen, clear of the sticky aisle name above and the trolley bar and tab bar below: the other specs share this list, so the row may start far down it.
  await row.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const box = (await row.boundingBox())!;
  const y = Math.round(box.y + box.height / 2);
  const x = Math.round(box.x + box.width / 2 - dx / 2);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", at: number) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: at, y }] });
  await touch("touchStart", x);
  for (let step = 1; step <= 10; step++) await touch("touchMove", Math.round(x + (dx * step) / 10));
  await touch("touchEnd", x + dx);
  await cdp.detach();
}

test("a dish's card holds its ingredient, a swipe right puts a line in the trolley, and the trolley gives it back", async ({ page, open, browser }) => {
  const name = unique("Shop Stew");
  // Definitions no other spec lists, so these lines are this spec's own.
  await listRecipe(browser, { name, ingredients: ["2 turnips", "1 celeriac"] });

  await open("/shopping");
  await expect(page.getByRole("heading", { level: 1, name: "Shopping" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // The aisle's name holds at the top of the screen while its lines go under it.
  const heading = page.getByRole("region", { name: "Fruit & veg" }).getByRole("heading", { level: 2 });
  expect(await heading.evaluate((el) => getComputedStyle(el).position)).toBe("sticky");

  await page.getByRole("radio", { name: "Meal", exact: true }).click();
  const card = page.getByRole("region", { name });
  const head = card.getByRole("button", { name: new RegExp(`^${name}`) });
  if ((await head.getAttribute("aria-expanded")) === "false") await head.click();
  await expect(head).toContainText("2 to buy");

  // A swipe right: the turnips go in the trolley.
  await swipe(page, card.getByTestId("shopping-row").filter({ hasText: "Turnips" }), 200);
  await expect(card.getByRole("checkbox", { name: "2 turnips" })).toHaveCount(0);
  await expect(head).toContainText("1 to buy");

  // A tap on the name: the celeriac too, and the dish is all bought.
  await card.getByText("Celeriac", { exact: true }).click();
  await expect(head).toContainText("all bought");

  // Stored, not just drawn: after a cold reload both are in the trolley's sheet.
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: /in the trolley/ }).click();
  const sheet = page.getByRole("dialog", { name: "In the trolley" });
  await expect(sheet.getByRole("checkbox", { name: "2 turnips" })).toBeChecked();
  await expect(sheet.getByRole("checkbox", { name: "1 celeriac" })).toBeChecked();

  // A tap in the sheet takes a line back out, onto the list.
  await sheet.getByText("Turnips", { exact: true }).click();
  await expect(sheet.getByRole("checkbox", { name: "2 turnips" })).toHaveCount(0);
  await sheet.getByRole("button", { name: "Close" }).click();
  await expect(page.getByTestId("shopping-groups").getByRole("checkbox", { name: "2 turnips" })).not.toBeChecked();
});

test("a line comes off the list from behind its amount", async ({ page, open }) => {
  await open("/shopping");
  const line = unique("Shop matches");
  await page.getByRole("textbox", { name: "Add an item" }).fill(line);
  await page.getByRole("textbox", { name: "Add an item" }).press("Enter");
  const row = page.getByTestId("shopping-groups").getByTestId("shopping-row").filter({ hasText: line });
  await row.getByRole("button", { name: `More about ${line}` }).click();
  await row.getByRole("button", { name: "Remove from the list" }).click();
  await expect(row).toHaveCount(0);
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByText(line)).toHaveCount(0);
});

test("Clear the trolley asks first, and empties it", async ({ page, open }) => {
  await open("/shopping");
  const line = unique("Shop candles");
  await page.getByRole("textbox", { name: "Add an item" }).fill(line);
  await page.getByRole("textbox", { name: "Add an item" }).press("Enter");
  await page.getByRole("checkbox", { name: line }).click();

  await page.getByRole("button", { name: /in the trolley/ }).click();
  await page.getByRole("dialog", { name: "In the trolley" }).getByRole("button", { name: "Clear the trolley" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Clear", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "cleared" })).toBeVisible();
  await expect(page.getByRole("button", { name: /in the trolley/ })).toHaveCount(0);
  await expect(page.getByText(line)).toHaveCount(0);
});

test("offline, a swipe into the trolley waits on the phone and lands when the network is back", async ({ page, open, context }) => {
  await open("/shopping");
  const line = unique("Shop foil");
  await page.getByRole("textbox", { name: "Add an item" }).fill(line);
  await page.getByRole("textbox", { name: "Add an item" }).press("Enter");
  const row = page.getByTestId("shopping-groups").getByRole("listitem").filter({ hasText: line });
  await expect(row).toBeVisible();

  await context.setOffline(true);
  await swipe(page, row, 200);
  await expect(row).toHaveCount(0);
  await expect(page.getByTestId("shopping-pending")).toHaveText("1 change waiting");

  await context.setOffline(false);
  // The browser's online event is not something Playwright's offline switch reliably raises, so the
  // phone is brought back to the app instead: regaining focus is the outbox's other flush.
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.getByTestId("shopping-pending")).toHaveCount(0);
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: /in the trolley/ }).click();
  await expect(page.getByRole("dialog", { name: "In the trolley" }).getByRole("checkbox", { name: line })).toBeChecked();
});
