// A recipe whose method is a form, in the built app: what to start ahead of
// and the equipment above the steps, a warning as a line of its own, and
// Keeping after them, at a phone's size and a desktop's; and its steps edited
// as the lines they are. It goes in through the editor's JSON, the one screen
// that takes a form whole.
import type { Page } from "@playwright/test";
import { createFromJson, DESKTOP, expect, expectFits, saveChanges, test, unique } from "./fixtures";

async function createLoaf(page: Page, name: string) {
  await createFromJson(page, {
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
  });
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
  await expectFits(page);
}

/** In the editor, already on the method: the bake's heat and a second warning, then the shaping, which is in words; saved, and read on the page. */
async function editLoaf(page: Page, close: "Done" | "Close") {
  const method = page.getByRole("region", { name: "Method" });
  await method.getByRole("button", { name: "Edit step 3 line 1" }).click();
  await page.getByRole("textbox", { name: "Heat" }).fill("220°C");
  await page.getByRole("button", { name: "Add warning" }).click();
  await page.getByRole("textbox", { name: "Note 3, a warning" }).fill("Steam burns, so open the lid away from you");
  await expect(page.getByText("Bake the loaf at 220°C, 30 minutes.").first()).toBeVisible();
  await page.getByRole("button", { name: close, exact: true }).click();
  await method.getByRole("textbox", { name: "Step 2", exact: true }).fill("Shape it into a round.");
  await method.getByRole("button", { name: "Add equipment" }).click();
  await expect(method.getByRole("textbox", { name: "Equipment item 3" })).toBeFocused();
  await page.keyboard.type("a bread knife");
  await saveChanges(page);
}

async function expectEdited(page: Page) {
  await expect(page.getByTestId("step-lines").last().getByRole("listitem")).toHaveText([
    "Bake the loaf at 220°C, 30 minutes.",
    "Warning: The pot is very hot.",
    "Every peek adds 20 minutes.",
    "Warning: Steam burns, so open the lid away from you.",
    "Cool the loaf.",
  ]);
  await expect(page.getByText("Shape it into a round.")).toBeVisible();
  await expect(page.getByText("You'll need: a Dutch oven, baking paper, a bread knife")).toBeVisible();
}

test("on a phone the form is read, cooked from, and edited a line at a time in a sheet", async ({ page, open }) => {
  await createLoaf(page, unique("Phone Loaf"));
  const recipe = new URL(page.url()).pathname;
  await page.getByRole("tab", { name: "Method · 3 steps" }).click();
  await expectForm(page);
  await page.getByRole("link", { name: "Start cooking" }).click();
  await expect(page.getByRole("link", { name: "Finish" })).toBeVisible();
  await expectForm(page);

  await open(`${recipe}/edit`);
  await page.getByRole("tab", { name: /^Method/ }).click();
  await editLoaf(page, "Done");
  await page.getByRole("tab", { name: "Method · 3 steps" }).click();
  await expectEdited(page);
});

test.describe("at a desktop's size", () => {
  test.use(DESKTOP);

  test("on a desktop the form is read, cooked from, and edited in place in the method's column", async ({ page, open }) => {
    await createLoaf(page, unique("Desktop Loaf"));
    const recipe = new URL(page.url()).pathname;
    await expectForm(page);
    await page.getByRole("link", { name: "Start cooking" }).click();
    await expect(page.getByRole("link", { name: "Finish" })).toBeVisible();
    await expectForm(page);

    await open(`${recipe}/edit`);
    await editLoaf(page, "Close");
    await expectEdited(page);
  });
});
