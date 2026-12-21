// garnish keeps no copy of itself on the device (decisions.md row 263): the
// service worker is there for timer notifications alone, every page and read
// comes from the server, and with no connection the app's bar says so (a
// phone's tab bar grows a strip, a desktop's top bar a pill), and a page that
// cannot load says it needs one. The
// shopping list's and the notebook's queues, which keep a change made on an
// open page, have their own specs.
import { createRecipe, expect, test } from "./fixtures";

test("the worker registers and keeps nothing", async ({ page, open }) => {
  await open("/recipes");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await open("/plan");
  expect(await page.evaluate(() => caches.keys())).toEqual([]);
});

test.describe("with no connection", () => {
  // The page's reads fail: the browser logs each one, and the router the load that failed.
  test.use({ allowedErrors: [/ERR_INTERNET_DISCONNECTED|TypeError: Failed to fetch/] });

  test("a phone's tab bar says offline while it is, then back online for a moment", async ({ page, context, open }) => {
    await open("/recipes");
    const bar = page.getByRole("navigation", { name: "Main" });
    const strip = bar.getByRole("status");
    await expect(strip).toHaveCount(0);
    await context.setOffline(true);
    await expect(strip).toContainText("Offline");
    await expect(strip).toContainText("Ticks and notes are kept");
    // The page stays.
    await expect(page.getByRole("heading", { level: 1, name: "Recipes" })).toBeVisible();
    await context.setOffline(false);
    await expect(strip).toHaveText("Back online");
    await expect(strip).toHaveCount(0, { timeout: 5_000 });
  });

  test("a page seen since the app opened shows what it had; one never seen says it needs a connection", async ({ page, context, open }) => {
    await createRecipe(page, open, { name: "Offline lemon tart", servings: 8, ingredients: ["3 lemons"], steps: ["Zest the lemons."] });
    const nav = page.getByRole("navigation", { name: "Main" });
    // Seen online, moving through the app as a person would.
    await nav.getByRole("link", { name: "Recipes" }).click();
    await page
      .getByRole("link", { name: /Offline lemon tart/ })
      .first()
      .click();
    await expect(page.getByRole("heading", { level: 1, name: "Offline lemon tart" })).toBeVisible();
    await nav.getByRole("link", { name: "Shopping" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Shopping" })).toBeVisible();

    await context.setOffline(true);
    await nav.getByRole("link", { name: "Recipes" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Recipes" })).toBeVisible();
    // The recipe again from the list, as a thumb would (a place resets Back's pile, decisions.md row 273).
    await page
      .getByRole("link", { name: /Offline lemon tart/ })
      .first()
      .click();
    await expect(page.getByRole("heading", { level: 1, name: "Offline lemon tart" })).toBeVisible();
    await expect(page.getByText("3 lemons")).toBeVisible();
    // Never loaded since the app opened.
    await nav.getByRole("link", { name: "Plan" }).click();
    await expect(page.getByText("This page needs a connection")).toBeVisible();
    await context.setOffline(false);
  });

  test("back online, a page that showed what it had reads afresh", async ({ page, context, open, browser }) => {
    const nav = page.getByRole("navigation", { name: "Main" });
    await open("/shopping");
    await nav.getByRole("link", { name: "Home" }).click();
    await context.setOffline(true);
    await nav.getByRole("link", { name: "Shopping" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Shopping" })).toBeVisible();

    // Meanwhile someone at home adds a line.
    const line = `Offline refresh ${crypto.randomUUID().slice(0, 8)}`;
    const home = await browser.newPage({ baseURL: new URL(page.url()).origin });
    await home.goto("/shopping", { waitUntil: "networkidle" });
    await home.getByRole("textbox", { name: "Add an item" }).fill(line);
    await home.getByRole("textbox", { name: "Add an item" }).press("Enter");
    await expect(home.getByText(line)).toBeVisible();
    await home.close();

    await expect(page.getByText(line)).toHaveCount(0);
    await context.setOffline(false);
    await expect(page.getByText(line)).toBeVisible();
  });

  test("a page whose own file is not downloaded yet says it needs a connection, rather than reloading onto the browser's error", async ({
    page,
    context,
    open,
  }) => {
    // The notebook's read gives way offline so notes can be jotted, so its page's file is the first thing to fail.
    await open("/");
    let reloads = 0;
    page.on("request", (request) => {
      if (request.resourceType() === "document") reloads += 1;
    });
    await context.setOffline(true);
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Notebook" }).click();
    await expect(page.getByText("This page needs a connection")).toBeVisible();
    expect(reloads).toBe(0);

    // Back online, the page's file downloads after all: the failure was the connection's, not kept.
    await context.setOffline(false);
    await expect(page.getByRole("heading", { level: 1, name: "Notebook" })).toBeVisible();
  });

  test("a page that needs a connection loads by itself when the connection is back, and Go back returns to the page before", async ({
    page,
    context,
    open,
  }) => {
    await open("/");
    await context.setOffline(true);
    const nav = page.getByRole("navigation", { name: "Main" });
    // Settings is a step deeper than Home, so there is a page before it to go back to.
    await page.getByRole("link", { name: "Settings" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "This page needs a connection" })).toBeVisible();
    await page.getByRole("button", { name: "Go back" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "This page needs a connection" })).toHaveCount(0);
    await expect(page).toHaveURL(/\/$/);

    // A place's root has nothing under it (decisions.md row 274), so it offers no Go back.
    await nav.getByRole("link", { name: "Plan" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "This page needs a connection" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Go back" })).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1, name: "This page needs a connection" })).toBeVisible();
    await context.setOffline(false);
    await expect(page.getByRole("heading", { level: 1, name: "Plan" })).toBeVisible();
  });

  test("moving to another page says it needs a connection", async ({ page, context, open }) => {
    await open("/recipes");
    await context.setOffline(true);
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Shopping" }).click();
    await expect(page.getByText("This page needs a connection")).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("status")).toContainText("Offline");
    await context.setOffline(false);
  });

  test.describe("on a desktop", () => {
    test.use({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false });

    test("the top bar says offline beside Settings", async ({ page, context, open }) => {
      await open("/recipes");
      const pill = page.getByRole("banner").getByRole("status");
      await expect(pill).toHaveCount(0);
      await context.setOffline(true);
      await expect(pill).toHaveText("Offline");
      await context.setOffline(false);
      await expect(pill).toHaveText("Back online");
    });
  });
});
