// The notebook: the household's scratch pad, the sixth
// place in a phone's tab bar. A note is jotted in the box at the top, tapped
// to edit, swiped left to delete and brought back by the toast's Undo; the
// sprig jots one from anywhere; and a note written with no network is kept on
// the phone and lands when it is back.
import type { Locator, Page } from "@playwright/test";
import { expect, test, unique } from "./fixtures";

/** A finger's swipe across `row`, through the browser's own touch input, as phone-shopping.spec.ts does. */
async function swipe(page: Page, row: Locator, dx: number) {
  await row.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const box = (await row.boundingBox())!;
  const y = Math.round(box.y + box.height / 2);
  const x = Math.round(box.x + box.width / 2 - dx / 2);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", at: number) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: at, y }] });
  await touch("touchStart", x);
  for (let step = 1; step <= 10; step++) await touch("touchMove", Math.round(x + (dx * step) / 10));
  await touch("touchEnd", x + dx);
  await cdp.detach();
}

const notes = (page: Page) => page.getByRole("list", { name: "Notes" }).getByTestId("note");

test("a note is jotted, edited, swiped away and brought back, and keeps its link", async ({ page, open }) => {
  const text = unique("Look up hong shao rou");
  await open("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Notebook" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Notebook" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.getByRole("textbox", { name: "New note" }).fill(`${text}\nhttps://thewoksoflife.com/red-braised-pork-belly/`);
  await page.getByRole("button", { name: "Add note" }).click();
  const note = notes(page).filter({ hasText: text });
  await expect(note).toBeVisible();
  await expect(page.getByRole("textbox", { name: "New note" })).toHaveValue("");
  await expect(note.getByRole("link", { name: "https://thewoksoflife.com/red-braised-pork-belly/" })).toHaveAttribute("target", "_blank");

  // A tap on the note opens it to edit.
  await note.getByRole("button", { name: `Edit note: ${text}` }).click();
  const sheet = page.getByRole("dialog", { name: "Edit note" });
  await sheet.getByRole("textbox", { name: "Note" }).fill(`${text}, Mum's version`);
  await sheet.getByRole("button", { name: "Save note" }).click();
  await expect(sheet).toHaveCount(0);
  const edited = notes(page).filter({ hasText: `${text}, Mum's version` });
  await expect(edited).toBeVisible();

  // It is kept: a reload reads it back from garnish.
  await page.reload({ waitUntil: "networkidle" });
  await expect(edited).toBeVisible();

  await swipe(page, edited, -200);
  await expect(edited).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(edited).toBeVisible();
  await page.reload({ waitUntil: "networkidle" });
  await expect(edited).toBeVisible();

  // The menu deletes too, for a hand that does not swipe.
  // The menu is named for the note's first line, cut at 40 characters.
  await edited.getByRole("button", { name: /^Actions for Look up hong shao rou/ }).click();
  await page.getByRole("menuitem", { name: "Delete note" }).click();
  await expect(edited).toHaveCount(0);
  await page.reload({ waitUntil: "networkidle" });
  await expect(edited).toHaveCount(0);
});

test("“jot …” in the sprig puts a note in the notebook from any page", async ({ page, open }) => {
  const text = unique("try dry-brining the chicken");
  await open("/shopping");
  await page.getByRole("button", { name: "Plan, add or find" }).click();
  await page.getByRole("combobox", { name: "Search, plan or add" }).fill(`jot ${text}`);
  await page.getByRole("option", { name: `Add “${text}” to the notebook` }).click();
  await expect(page.getByText(`Added “${text}” to the notebook`)).toBeVisible();

  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Notebook" }).click();
  await expect(notes(page).filter({ hasText: text })).toBeVisible();
});

test("a note written with no network is kept on the phone and lands when it is back", async ({ page, context, open }) => {
  const text = unique("buy a carbon steel wok");
  await open("/notebook");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload({ waitUntil: "networkidle" });

  await context.setOffline(true);
  await page.getByRole("textbox", { name: "New note" }).fill(text);
  await page.getByRole("button", { name: "Add note" }).click();
  await expect(notes(page).filter({ hasText: text })).toBeVisible();
  await expect(page.getByTestId("notebook-pending")).toHaveText("1 change waiting");

  await context.setOffline(false);
  // As phone-shopping.spec.ts: regaining focus is the queue's other flush.
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.getByTestId("notebook-pending")).toHaveCount(0);
  await page.reload({ waitUntil: "networkidle" });
  await expect(notes(page).filter({ hasText: text })).toBeVisible();
});

test.describe("on a desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false });

  test("the box down the left and the notes in columns across the width", async ({ page, open }) => {
    const text = unique("Ask the butcher for pork belly");
    await open("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Notebook" }).click();
    await page.getByRole("textbox", { name: "New note" }).fill(text);
    // Ctrl and Enter writes it, as the button does.
    await page.getByRole("textbox", { name: "New note" }).press("Control+Enter");
    const note = notes(page).filter({ hasText: text });
    await expect(note).toBeVisible();
    const box = (await page.getByRole("textbox", { name: "New note" }).boundingBox())!;
    // Asked again until it answers: the saved note takes the place of the one drawn while it was sent, and has no box in between.
    await expect.poll(async () => (await note.boundingBox())?.x ?? 0).toBeGreaterThan(box.x + box.width);
  });
});
