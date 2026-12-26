// The notes under a recipe and what points at them, in the built app: a line is pointed at a note in the editor, both then
// carry its number, and the number opens the note where the cook is, cooking too.
import type { Page } from "@playwright/test";
import { expect, test, unique } from "./fixtures";

async function createFritters(page: Page, open: (path: string) => Promise<void>, name: string) {
  const [corn, serve] = [crypto.randomUUID(), crypto.randomUUID()];
  await open("/recipes/new?source=manual");
  await page.getByRole("button", { name: "Editor actions" }).click();
  await page.getByRole("menuitem", { name: "Edit as JSON" }).click();
  await page.getByRole("textbox", { name: "Recipe JSON" }).fill(
    JSON.stringify({
      name,
      recipeServings: 4,
      notes: [
        { id: serve, title: "Serving", text: "Good with a salad." },
        { id: corn, title: "Choosing the corn", text: "Not creamed corn, which makes the batter too wet." },
      ],
      parts: [
        {
          name: "",
          ingredients: [{ originalText: "1 can of corn", noteIds: [corn] }, { originalText: "a pinch of salt" }],
          steps: [
            {
              title: "Fry",
              actions: [
                { say: "Drain the corn", noteIds: [corn] },
                { say: "Fry spoonfuls of the batter", time: "3 minutes" },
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

test("on a phone a number opens its note in a sheet, read and cooked from, and a line can be pointed at another", async ({ page, open }) => {
  await createFritters(page, open, unique("Fritters"));
  const note = page.getByRole("dialog", { name: "Choosing the corn" });
  await page.getByTestId("ingredients-column").getByRole("button", { name: "Note 1: Choosing the corn" }).click();
  await expect(note.getByText("Not creamed corn")).toBeVisible();
  await page.goBack();
  await expect(note).toBeHidden();
  // The note nothing points at has no number.
  await expect(page.getByTestId("recipe-notes").getByTestId("note-number")).toHaveText(["Note 1"]);

  await page.getByTestId("start-cooking").click();
  const step = page.getByTestId("step-card");
  await step.getByRole("button", { name: "Note 1: Choosing the corn" }).click();
  await expect(note).toBeVisible();
  await note.getByRole("button", { name: "Close" }).click();
  await expect(step).not.toHaveAttribute("data-ticked", "true");
});

test("in the editor a step's line is pointed at a note, and the numbers follow the notes' order", async ({ page, open }) => {
  await createFritters(page, open, unique("Fritters"));
  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByRole("tab", { name: /^Method/ }).click();
  await page.getByRole("button", { name: "Edit step 1 line 2" }).click();
  const sheet = page.getByRole("dialog", { name: "Step 1, line 2" });
  await sheet.getByRole("checkbox", { name: "Serving" }).click();
  await sheet.getByRole("button", { name: "Done" }).click();
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByRole("tab", { name: /^Method/ }).click();
  await expect(page.getByTestId("step-card").getByRole("button", { name: /^Note / })).toHaveText(["1Serving", "2Choosing the corn"]);
});

test.describe("at a desktop's size", () => {
  test.use({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false });

  test("a number opens its note beside it", async ({ page, open }) => {
    await createFritters(page, open, unique("Fritters"));
    await page.getByTestId("ingredients-column").getByRole("button", { name: "Note 1: Choosing the corn" }).click();
    await expect(page.getByRole("dialog", { name: "Choosing the corn" }).getByText("Not creamed corn")).toBeVisible();
  });
});
