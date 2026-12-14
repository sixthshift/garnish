// Settings › Planner end to end (decisions.md rows 264 to 266): the week a tile
// a day, the rules a week should never break, the points, and next week as
// the rules plan it now, opened from the top of the page. Nothing is changed:
// the rules are every spec's.
import { createRecipe, expect, test, unique } from "./fixtures";

test("the planner's settings: the week's tiles, the rules, the points, and a preview of next week", async ({ page, open }) => {
  await createRecipe(page, open, { name: unique("Preview Dal"), servings: 4, ingredients: ["1 brown onion"], steps: ["Cook."] });
  await open("/settings?section=planner");
  await expect(page.getByRole("heading", { level: 1, name: "Planner" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Edit Monday: / })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Edit Sunday: / })).toBeVisible();
  await expect(page.getByRole("switch", { name: "Not two weeks running" })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "A favourite" })).toBeVisible();

  await page.getByRole("button", { name: "Preview next week" }).click();
  const preview = page.getByRole("dialog", { name: "Preview of next week" });
  await expect(preview.getByRole("link", { name: "Plan this week" })).toBeVisible();
  await expect(preview.getByText("Total")).toBeVisible();
});
