// A recipe whose method is a form, in the built app: what to start ahead of
// and the equipment above the steps, a warning as a line of its own, and
// Keeping after them, at a phone's size and a desktop's. It goes in through
// the editor's JSON, the one screen that takes a form as it is.
import type { Page } from "@playwright/test";
import { expect, test, unique } from "./fixtures";

async function createLoaf(page: Page, open: (path: string) => Promise<void>, name: string) {
  await open("/recipes/new?source=manual");
  await page.getByRole("button", { name: "Editor actions" }).click();
  await page.getByRole("menuitem", { name: "Edit as JSON" }).click();
  await page.getByRole("textbox", { name: "Recipe JSON" }).fill(
    JSON.stringify({
      name,
      recipeServings: 4,
      equipment: ["a Dutch oven", "baking paper"],
      keeping: ["Keeps 3 days in a tin."],
      parts: [
        {
          name: "",
          steps: [
            { title: "Prove", actions: [{ say: "Leave the dough on the bench", time: "12 to 18 hours", wait: "hands-off" }] },
            { title: "Shape", text: "Shape it gently." },
            {
              title: "Bake",
              actions: [
                {
                  say: "Bake the loaf",
                  time: "30 minutes",
                  notes: [
                    { kind: "warning", text: "The pot is very hot." },
                    { kind: "tip", text: "Every peek adds 20 minutes." },
                  ],
                },
                { say: "Cool the loaf" },
              ],
            },
          ],
        },
      ],
    })
  );
  await page.getByRole("button", { name: "Apply" }).click();
  await page.getByRole("button", { name: "Create recipe" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
}

async function expectForm(page: Page) {
  await expect(page.getByRole("note")).toHaveText("Start ahead: leave the dough on the bench, 12–18 hours.");
  await expect(page.getByText("You'll need: a Dutch oven, baking paper")).toBeVisible();
  await expect(page.getByText("Shape it gently.")).toBeVisible();
  await expect(page.getByText("Warning: The pot is very hot.")).toBeVisible();
  // The tip is under its own action, once, and its minutes are no timer.
  await expect(page.getByTestId("step-lines").last().getByRole("listitem")).toHaveText([
    "Bake the loaf, 30 minutes.",
    "Warning: The pot is very hot.",
    "Every peek adds 20 minutes.",
    "Cool the loaf.",
  ]);
  await expect(page.getByText("Every peek adds 20 minutes.")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Start a timer for 30 minutes" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Start a timer for 20 minutes" })).toHaveCount(0);
  const keeping = page.getByRole("region", { name: "Keeping" });
  await expect(keeping.getByRole("heading", { name: "Keeping" })).toBeVisible();
  await expect(keeping).toContainText("Keeps 3 days in a tin.");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
}

test("a phone's recipe page draws the form, read and cooked from", async ({ page, open }) => {
  await createLoaf(page, open, unique("Phone Loaf"));
  await page.getByRole("tab", { name: "Method · 3 steps" }).click();
  await expectForm(page);
  await page.getByRole("link", { name: "Start cooking" }).click();
  await expect(page.getByRole("link", { name: "Finish" })).toBeVisible();
  await expectForm(page);
});

test.describe("at a desktop's size", () => {
  test.use({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false });

  test("a desktop's recipe page draws the form, read and cooked from", async ({ page, open }) => {
    await createLoaf(page, open, unique("Desktop Loaf"));
    await expectForm(page);
    await page.getByRole("link", { name: "Start cooking" }).click();
    await expect(page.getByRole("link", { name: "Finish" })).toBeVisible();
    await expectForm(page);
  });
});
