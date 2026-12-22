// Settings › Foods on a phone is a virtual list filed
// by letter: a screenful of the seeded foods is drawn, the alphabet
// down the side jumps through every one of them, and a food opens in a sheet.
import { expect, test, unique } from "./fixtures";

test("Settings › Foods jumps through every food by its letter while drawing only a screenful", async ({ page, open }) => {
  await open("/settings?section=foods");
  const rows = page.locator('[data-kind="food"]');
  await expect(rows.first()).toBeVisible();
  const total = Number((await page.locator("[data-table-count]").innerText()).match(/\d+/)?.[0]);
  expect(total).toBeGreaterThan(500);
  expect(await rows.count()).toBeLessThan(60);

  // The last letter's header comes up under the search, and still only a screenful is drawn.
  const strip = page.getByRole("navigation", { name: "Jump to a letter" });
  await strip.getByRole("button", { name: "Jump to W" }).click();
  await expect(page.locator('[data-letter="W"]')).toBeInViewport();
  await expect(page.locator('[data-letter="A"]')).toHaveCount(0);
  expect(await rows.count()).toBeLessThan(60);
  await strip.getByRole("button", { name: "Jump to A" }).click();
  await expect(page.locator('[data-letter="A"]')).toBeInViewport();
});

test("Settings › Foods: add a food, find it by an alias, tap its row to set its check-in, and filter to the foods that have one", async ({ page, open }) => {
  const name = unique("Yuzu kosho").toLowerCase();
  // A word only the alias has, so the search below can match nothing but the alias.
  const token = `kp${name.split(" ").at(-1)?.split("").reverse().join("")}`;
  const alias = `citrus chilli ${token}`;
  await open("/settings?section=foods");

  await page.getByRole("button", { name: "Add food" }).click();
  const sheet = page.getByRole("dialog", { name: "New food" });
  await sheet.getByRole("textbox", { name: "Name" }).fill(name);
  await sheet.getByRole("textbox", { name: "Aliases" }).fill(alias);
  await sheet.getByRole("button", { name: "Save" }).click();
  await expect(sheet).toBeHidden();

  await page.getByRole("textbox", { name: "Search foods" }).fill(token);
  const row = page.getByRole("button", { name: new RegExp(`^${name}`) });
  await expect(row).toContainText(alias);

  // A tap on the row opens the food's sheet, where its check-in is set: how long the list assumes it is in the house.
  await row.click();
  const food = page.getByRole("dialog", { name });
  const checkIn = food.getByRole("group", { name: "Check in after" });
  await checkIn.getByRole("button", { name: "6 months" }).click();
  await expect(checkIn.getByRole("button", { name: "6 months" })).toHaveAttribute("aria-pressed", "true");
  await expect(food.getByText("Starts when it is next ticked off the shopping list.")).toBeVisible();
  await food.getByRole("button", { name: "I have this now" }).click();
  await expect(food.getByText(/^Left off the shopping list until \d+ \w+\.$/)).toBeVisible();
  // The full editor is a press away, and has no check-in of its own.
  await food.getByRole("button", { name: "Edit all fields" }).click();
  const editor = page.getByRole("dialog", { name: `Edit ${name}` });
  await expect(editor.getByRole("textbox", { name: "Name" })).toHaveValue(name);
  await expect(editor.getByText("Check in after")).toHaveCount(0);
  await editor.getByRole("button", { name: "Cancel" }).click();
  await expect(editor).toBeHidden();
  await expect(row).toContainText(/check in after 6 months · next \d+ \w+/);

  // The filter keeps the foods with a check-in. Searched for by name, since the list draws a screenful at a time.
  await page.getByRole("button", { name: "Check-ins" }).click();
  await expect(page.getByRole("button", { name: new RegExp(`^${name}`) })).toBeVisible();
  await page.getByRole("textbox", { name: "Search foods" }).fill("almond meal");
  await expect(page.getByRole("button", { name: /^almond meal/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Check-ins" }).click();
  await expect(page.getByRole("button", { name: /^almond meal/ })).toBeVisible();
});

test("Settings › Foods: a food no name finds is linked to its library entry by hand, and the link opens the entry", async ({ page, open }) => {
  const name = unique("Stewing steak").toLowerCase();
  await open("/settings?section=foods");
  await page.getByRole("button", { name: "Add food" }).click();
  const sheet = page.getByRole("dialog", { name: "New food" });
  await sheet.getByRole("textbox", { name: "Name" }).fill(name);
  await sheet.getByRole("button", { name: "Save" }).click();
  await expect(sheet).toBeHidden();

  await page.getByRole("textbox", { name: "Search foods" }).fill(name);
  await page.getByRole("button", { name: new RegExp(`^${name}`) }).click();
  const food = page.getByRole("dialog", { name });
  await food.getByRole("button", { name: "Edit all fields" }).click();
  const editor = page.getByRole("dialog", { name: `Edit ${name}` });
  await expect(editor.getByText("None of its names is in the library.")).toBeVisible();
  await editor.getByRole("combobox", { name: "In the library" }).fill("chuck");
  await page.getByRole("option", { name: "Chuck · Beef" }).click();
  await expect(editor.getByText("Linked by hand.")).toBeVisible();
  await editor.getByRole("button", { name: "Save" }).click();
  await expect(editor).toBeHidden();

  await page.getByRole("button", { name: new RegExp(`^${name}`) }).click();
  await expect(food.getByText("(linked by hand)")).toBeVisible();
  await food.getByRole("link", { name: "Chuck" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Chuck" })).toBeVisible();
});

// A sheet giving way to a dialog in one go (the rename that clashes, offered as a merge) leaves no stray card behind.
test("Settings › Foods: a rename onto another food's name offers the merge, and cancelling it leaves Back working", async ({ page, open }) => {
  const first = unique("Quince paste a").toLowerCase();
  const second = unique("Quince paste b").toLowerCase();
  await open("/settings?section=foods");
  for (const name of [first, second]) {
    await page.getByRole("button", { name: "Add food" }).click();
    const sheet = page.getByRole("dialog", { name: "New food" });
    await sheet.getByRole("textbox", { name: "Name" }).fill(name);
    await sheet.getByRole("button", { name: "Save" }).click();
    await expect(sheet).toBeHidden();
  }
  const depth = () => page.evaluate(() => history.length);
  const before = await depth();

  await page.getByRole("textbox", { name: "Search foods" }).fill(second);
  await page.getByRole("button", { name: new RegExp(`^${second}`) }).click();
  await page.getByRole("dialog", { name: second }).getByRole("button", { name: "Edit all fields" }).click();
  const editor = page.getByRole("dialog", { name: `Edit ${second}` });
  await editor.getByRole("textbox", { name: "Name" }).fill(first);
  await editor.getByRole("button", { name: "Save" }).click();
  const merge = page.getByRole("dialog", { name: `Merge ${second}` });
  await expect(merge).toBeVisible();
  await merge.getByRole("button", { name: "Cancel" }).click();
  await expect(merge).toBeHidden();

  // Every card the sheets and the dialog took is gone: the page's own entry is on top, and Back leaves it.
  await expect.poll(() => page.evaluate(() => (history.state as { garnishOverlay?: string } | null)?.garnishOverlay ?? null)).toBeNull();
  expect(await depth()).toBeLessThanOrEqual(before + 3);
  const url = page.url();
  await page.goBack();
  await expect.poll(() => page.url()).not.toBe(url);
});

test("Settings › Foods: a starter food has a picture, which loads, and can be taken off", async ({ page, open }) => {
  await open("/settings?section=foods");
  await page.getByRole("textbox", { name: "Search foods" }).fill("galangal");
  await page.getByRole("button", { name: /^galangal/ }).click();
  const sheet = page.getByRole("dialog", { name: "galangal" });
  const picture = sheet.getByRole("img", { name: "galangal" });
  await expect(picture).toBeVisible();
  await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(384);
  await sheet.getByRole("button", { name: "Remove picture" }).click();
  await expect(picture).toHaveCount(0);
  await expect(sheet.getByRole("button", { name: "Add a picture" })).toBeVisible();
});
