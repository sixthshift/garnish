// Home on a phone: tonight filling the screen, the week
// as a strip, the shopping card, and Settings behind a gear. The browser's clock
// stands at a Wednesday in a week no other spec plans, so tonight starts empty
// and there are days to come whatever day it runs.
import { createRecipe, expect, expectFits, test, unique } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2030-01-09T09:00:00"));
});

test("Home is tonight, the week as a strip, the list a tap away, and Settings behind the gear", async ({ page, open }) => {
  await open("/");
  await expect(page.getByRole("heading", { level: 1, name: /^(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day$/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "Tonight" })).toBeVisible();

  const week = page.getByRole("region", { name: "This week" });
  await expect(week.getByRole("listitem")).toHaveCount(7);
  await expect(week.locator('[aria-current="date"]')).toHaveCount(1);
  // The strip opens at today, whatever day of the week it is.
  await expect(week.locator('[aria-current="date"]')).toBeInViewport();

  // The strip scrolls inside itself; the page never runs sideways.
  await expectFits(page);

  await expect(page.getByRole("link", { name: /^(Start|Open the list)$/ })).toHaveAttribute("href", "/shopping");

  await page.getByRole("main").getByRole("link", { name: "Settings" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();
});

test("tonight is planned or swapped from Home, through the plan's own add sheet", async ({ page, open }) => {
  const name = unique("Swap Soup");
  await createRecipe(page, { name, servings: 2, ingredients: ["1 leek"], steps: ["Sweat the leek."] });

  await open("/");
  const tonight = page.getByRole("region", { name: "Tonight" });
  await tonight.getByRole("button", { name: "Plan tonight" }).click();

  const sheet = page.getByRole("dialog");
  // Marked as the dinner, so it is the one Home calls tonight's whatever else today holds; a swap keeps the meal.
  await sheet.getByRole("button", { name: "Dinner" }).click();
  await sheet.getByRole("combobox").fill(name.split(" ").slice(-1)[0] ?? name);
  await sheet.getByRole("option", { name: new RegExp(name) }).click();
  // The sheet stays open for the next add; Done closes it.
  await sheet.getByRole("button", { name: "Done" }).click();
  await expect(sheet).toBeHidden();

  await expect(tonight.getByText(name)).toBeVisible();
  await expect(tonight.getByRole("link", { name: "Cook" })).toHaveAttribute("href", /cooking=true/);

  // Swap puts something else in its place.
  await tonight.getByRole("button", { name: "Swap" }).click();
  const note = unique("Takeaway");
  await page.getByRole("dialog").getByRole("combobox").fill(note);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: `Add “${note}” as a note` })
    .click();
  await expect(tonight.getByText(note)).toBeVisible();
  await expect(tonight.getByText(name)).toBeHidden();
});

test("an empty day to come is planned from its + in the strip", async ({ page, open }) => {
  await open("/");
  const week = page.getByRole("region", { name: "This week" });
  const empty = week.getByRole("button", { name: /^Plan / });
  const day = (await empty.first().getAttribute("aria-label"))?.replace(/^Plan /, "") ?? "";
  await empty.first().click();
  const sheet = page.getByRole("dialog", { name: day });
  const note = unique("Picnic");
  await sheet.getByRole("combobox").fill(note);
  await sheet.getByRole("button", { name: `Add “${note}” as a note` }).click();
  // The plan's sheet stays open for the next add; Done closes it.
  await sheet.getByRole("button", { name: "Done" }).click();
  await expect(sheet).toBeHidden();
  await expect(week.getByText(note)).toBeVisible();
});
