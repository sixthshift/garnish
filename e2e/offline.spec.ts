// garnish keeps no copy of itself on the device (decisions.md row 263): the
// service worker is there for timer notifications alone, every page and read
// comes from the server, and with no connection a page says so plainly. The
// shopping list's and the notebook's queues, which keep a change made on an
// open page, have their own specs.
import { expect, test } from "./fixtures";

test("the worker registers and keeps nothing", async ({ page, open }) => {
  await open("/recipes");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await open("/plan");
  expect(await page.evaluate(() => caches.keys())).toEqual([]);
});

test.describe("with no connection", () => {
  // The page's reads fail: the browser logs each one, and the router the load that failed.
  test.use({ allowedErrors: [/ERR_INTERNET_DISCONNECTED|TypeError: Failed to fetch/] });

  test("moving to another page says the phone is offline", async ({ page, context, open }) => {
    await open("/recipes");
    await context.setOffline(true);
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Shopping" }).click();
    await expect(page.getByText("You are offline")).toBeVisible();
    await context.setOffline(false);
  });
});
