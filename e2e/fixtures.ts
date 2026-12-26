// What every spec imports in place of @playwright/test. Its `page` fails the
// test on any uncaught error or console error, so every journey is also a
// check that nothing on its way threw — the failure the unit suite cannot see.
// A test that expects one (a 404 it asked for) names it in `allowedErrors`.
import { type BrowserContext, test as base, expect, type Locator, type Page } from "@playwright/test";
import { BASE_URLS } from "./playwright.config";

type Fixtures = {
  /** Patterns of page errors this test expects; any other fails it. */
  allowedErrors: RegExp[];
  /** Go to `path` and resolve once the page has loaded and settled. */
  open: (path: string) => Promise<void>;
  /** A second screen at a desktop's size, for a phone's spec to set something up on. */
  desk: Page;
};

/** `test.use(DESKTOP)`: the specs run as a phone unless they say so. */
export const DESKTOP = { viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false };

/** Run `use`, then fail on any error a page of `context` logged meanwhile that no pattern allows. */
async function withoutErrors(context: BrowserContext, allowed: RegExp[], use: () => Promise<void>): Promise<void> {
  const errors: string[] = [];
  const record = (page: Page | null, text: string) => {
    if (!allowed.some((pattern) => pattern.test(text))) errors.push(`${page?.url()}: ${text}`);
  };
  context.on("weberror", (error) => record(error.page(), error.error().message));
  context.on("console", (message) => {
    if (message.type() === "error") record(message.page(), message.text());
  });
  await use();
  expect(errors, "the page logged errors").toEqual([]);
}

/** Resolves once the page is the browser's: the shell's spinner has gone, so the page's chunk and its loader data are in. */
const arrived = (page: Page) => expect(page.locator(".route-pending")).toHaveCount(0, { timeout: 15_000 });

/** Go to `path` on `page`. The `open` fixture is this on the test's own page. */
export async function openOn(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await arrived(page);
}

/** Load the page again from nothing, as a phone coming back to it does. */
export async function reload(page: Page): Promise<void> {
  await page.reload();
  await arrived(page);
}

export const test = base.extend<Fixtures>({
  allowedErrors: [[], { option: true }],
  // A worker's own server; a spec of what a model does names the model's instead.
  // biome-ignore lint/correctness/noEmptyPattern: Playwright reads a fixture's needs from this pattern, and it has none.
  baseURL: async ({}, use, testInfo) => {
    await use(BASE_URLS[testInfo.parallelIndex]);
  },
  page: async ({ page, context, allowedErrors }, use) => {
    await withoutErrors(context, allowedErrors, () => use(page));
  },
  open: async ({ page }, use) => {
    await use((path) => openOn(page, path));
  },
  desk: async ({ browser, allowedErrors }, use) => {
    const context = await browser.newContext(DESKTOP);
    const desk = await context.newPage();
    await withoutErrors(context, allowedErrors, () => use(desk));
    await context.close();
  },
});

export { expect };

/** A name no other spec, or an earlier run's leftovers, will have. */
export function unique(name: string): string {
  return `${name} ${crypto.randomUUID().slice(0, 8)}`;
}

/**
 * Type a recipe in by hand and create it, through the editor as a person
 * would: name, servings, bulk ingredients (reviewed and confirmed), bulk
 * steps. Resolves on the new recipe's page.
 */
export async function createRecipe(page: Page, recipe: { name: string; servings: number; ingredients: string[]; steps: string[] }): Promise<void> {
  await openOn(page, "/recipes/new?source=manual");
  await page.getByRole("textbox", { name: "Name" }).fill(recipe.name);
  await page.getByRole("textbox", { name: "Servings" }).fill(String(recipe.servings));
  // The editor is the recipe page's shape: the ingredients and the method in their own columns, or on
  // a phone their own tabs.
  const ingredients = page.getByRole("region", { name: "Ingredients" });
  await ingredients.getByRole("textbox", { name: "New ingredients" }).fill(recipe.ingredients.join("\n"));
  await ingredients.getByRole("button", { name: "Add", exact: true }).click();
  await ingredients.getByRole("button", { name: "Confirm" }).click();
  const methodTab = page.getByRole("tab", { name: /^Method/ });
  if (await methodTab.isVisible()) await methodTab.click();
  const method = page.getByRole("region", { name: "Method" });
  await method.getByRole("textbox", { name: "New steps" }).fill(recipe.steps.join("\n\n"));
  await method.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByRole("button", { name: "Create recipe" }).click();
  await expect(page.getByRole("heading", { level: 1, name: recipe.name })).toBeVisible();
}

/**
 * Create a recipe from its document through the editor's JSON, the one screen
 * that takes a form, a note and what points at it whole. Resolves on its page.
 */
export async function createFromJson(page: Page, recipe: { name: string } & Record<string, unknown>): Promise<void> {
  await openOn(page, "/recipes/new?source=manual");
  await page.getByRole("button", { name: "Editor actions" }).click();
  await page.getByRole("menuitem", { name: "Edit as JSON" }).click();
  await page.getByRole("textbox", { name: "Recipe JSON" }).fill(JSON.stringify(recipe));
  await page.getByRole("button", { name: "Apply" }).click();
  await page.getByRole("button", { name: "Create recipe" }).click();
  await expect(page.getByRole("heading", { level: 1, name: recipe.name })).toBeVisible();
}

/** Save an edited recipe, and resolve once its page is up: the editor has tabs of the same names, so a press too soon lands there. */
export async function saveChanges(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).not.toHaveURL(/\/edit/);
  await arrived(page);
}

/** Put a new recipe's ingredients on the shopping list from `desk`; `inTheHouse` of them are expected to be there already. */
export async function listRecipe(desk: Page, recipe: { name: string; ingredients: string[] }, inTheHouse = 0): Promise<void> {
  await createRecipe(desk, { ...recipe, servings: 4, steps: ["Cook."] });
  await desk.getByRole("button", { name: "Add to shopping list" }).click();
  const sheet = desk.getByRole("dialog");
  await expect(sheet.getByText("in the house")).toHaveCount(inTheHouse);
  await sheet.getByRole("button", { name: "Add", exact: true }).click();
  await expect(desk.getByRole("status").filter({ hasText: "added" })).toBeVisible();
}

/** Nothing on the page is wider than the screen, so it never runs sideways. */
export async function expectFits(page: Page): Promise<void> {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), "wider than the screen by").toBeLessThanOrEqual(0);
}

/**
 * A finger's drag across `row`, `dx` to the right (negative, to the left):
 * real touches through the browser's own input, so the pointer events and
 * their capture are the ones a phone makes.
 */
export async function swipe(page: Page, row: Locator, dx: number): Promise<void> {
  // Mid-screen, clear of what is stuck to the top and the foot.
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
