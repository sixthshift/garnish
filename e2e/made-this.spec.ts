// Logging a cook with "Made this": the date is the design system's picker in
// en-AU (decisions.md row 261), typed day first, and the history shows it.
import { createRecipe, expect, test, unique } from "./fixtures";

test("a cook's date is typed day first and shows in the history", async ({ page, open }) => {
  const name = unique("Cook Log Dal");
  await createRecipe(page, open, { name, servings: 2, ingredients: ["200 g red lentils"], steps: ["Simmer."] });

  // On a phone the button closes the method, under its own tab.
  await page.getByRole("tab", { name: "Method · 1 step" }).click();
  await page.getByTestId("made-this").click();
  const sheet = page.getByRole("dialog", { name: "Made this" });
  await expect(sheet).toBeVisible();

  // Day, month, year: 5 March 2026, not 3 May.
  await sheet.getByRole("spinbutton", { name: "Day" }).click();
  await page.keyboard.type("05032026");
  await expect(sheet.getByRole("spinbutton", { name: "Month" })).toHaveAttribute("aria-valuenow", "3");

  await sheet.getByRole("button", { name: "Open calendar" }).click();
  await page.keyboard.press("Escape");

  await sheet.getByRole("button", { name: "Save" }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole("main")).toContainText("5 Mar 2026");
});
