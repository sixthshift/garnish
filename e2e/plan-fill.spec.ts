// Plan the week by the household's rules (decisions.md rows 192 and 264), end
// to end: the rules fill a far-off empty week, a night is taken off and
// brought back, and the week is written to the plan. The
// library is shared with every other spec, so what lands on which night is the
// unit tests' to say; this one follows the journey.
import { createRecipe, expect, test, unique } from "./fixtures";

/** A Monday years ahead, different each run, so an earlier run's week is never in the way. */
function farMonday(): string {
  const monday = new Date(Date.UTC(2031, 0, 6));
  monday.setUTCDate(monday.getUTCDate() + 7 * Math.floor(Math.random() * 2000));
  return monday.toISOString().slice(0, 10);
}

test("the rules plan a week; a night off and back; the week is added to the plan", async ({ page, open }) => {
  const name = unique("Fill Ragu");
  await createRecipe(page, open, { name, servings: 4, ingredients: ["500 g beef mince"], steps: ["Simmer."] });
  const monday = farMonday();

  await open(`/plan/fill?week=${monday}`);
  await expect(page.getByRole("heading", { level: 2, name: "The week" })).toBeVisible();
  await expect(page.getByText("Planned by")).toBeVisible();
  await expect(page.getByRole("button", { name: "Swap Sun" })).toBeVisible();

  const off = page.getByRole("button", { name: "Mon night off" });
  await off.click();
  await expect(page.getByRole("button", { name: "Swap Mon" })).toBeDisabled();
  await off.click();
  await expect(page.getByRole("button", { name: "Swap Mon" })).toBeEnabled();

  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Your week" })).toBeVisible();
  // On by default; off here, since the list is every spec's and a week of the shared library's recipes would merge into their lines.
  const toList = page.getByRole("checkbox", { name: "Add the week to the shopping list" });
  await expect(toList).toBeChecked();
  await toList.click();
  await page.getByRole("button", { name: "Add 7 to the plan" }).click();

  await expect(page).toHaveURL(new RegExp(`/plan\\?week=${monday}`));
  await expect(page.getByRole("list", { name: /^Week of/ }).getByRole("link")).toHaveCount(7);
});

test("a night's reasons open how the rules judged it: each rule's name and points", async ({ page, open }) => {
  // Two of its own, so there is always another to compare, whatever ran before.
  for (const dish of ["Compare Dal", "Compare Soup"]) {
    await createRecipe(page, open, { name: unique(dish), servings: 4, ingredients: ["1 brown onion"], steps: ["Cook."] });
  }
  await open(`/plan/fill?week=${farMonday()}`);
  // Anywhere on the row: here the day's name, pressed where it is drawn.
  const tue = await page.getByText("Tue", { exact: true }).boundingBox();
  if (!tue) throw new Error("Tuesday is not drawn");
  await page.mouse.click(tue.x + tue.width / 2, tue.y + tue.height / 2);
  // A phone's sheet or a desktop's panel: the same breakdown either way.
  await expect(page.getByRole("heading", { level: 2, name: /^Tue · / })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "Total" })).toBeVisible();
  await expect(page.getByText("Bring back what is due")).toBeVisible();
  // How the others stack up: in their own modal, the one there now marked among them.
  await page.getByRole("button", { name: /^Compare all/ }).click();
  const others = page.getByRole("table", { name: /Every recipe for this night/ });
  await expect(others.getByText("On the plan")).toBeVisible();
});
