// Settings › Planner end to end (decisions.md rows 264 to 266): the week a tile
// a day, the rules a week should never break, and the points. Nothing is
// changed: the rules are every spec's.
import { expect, test } from "./fixtures";

test("the planner's settings: the week's tiles, the rules and the points", async ({ page, open }) => {
  await open("/settings?section=planner");
  await expect(page.getByRole("heading", { level: 1, name: "Planner" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Edit Monday: / })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Edit Sunday: / })).toBeVisible();
  await expect(page.getByRole("switch", { name: "Not two weeks running" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "A favourite" })).toHaveValue("50");
});
