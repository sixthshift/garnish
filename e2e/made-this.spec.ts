// Logging a cook with "Made this": the date is the design system's picker in
// en-AU, typed day first, and the history shows it with the photo taken.
import { createRecipe, expect, test, unique } from "./fixtures";

test("a cook's date is typed day first, its photo comes from the camera, and both show in the history", async ({ page }) => {
  const name = unique("Cook Log Dal");
  await createRecipe(page, { name, servings: 2, ingredients: ["200 g red lentils"], steps: ["Simmer."] });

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

  // The camera itself is the phone's: what garnish does is ask for it, and take the picture it answers with.
  const camera = page.waitForEvent("filechooser");
  await sheet.getByRole("button", { name: "Take photo" }).click();
  expect(await (await camera).element().getAttribute("capture")).toBe("environment");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  await (await camera).setFiles({ name: "image.png", mimeType: "image/png", buffer: png });
  await expect(sheet.getByRole("button", { name: "Change image" })).toBeVisible();

  await sheet.getByRole("button", { name: "Save" }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole("main")).toContainText("5 Mar 2026");
  await page.locator("summary", { hasText: "History" }).click();
  await expect(page.locator('img[src^="/api/images/"]')).toBeVisible();
});
