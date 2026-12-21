// A backup downloaded and restored: what was there when it was taken comes
// back, and what was added after it is gone (a restore replaces, it never
// merges — CLAUDE.md, decisions.md row 131). This replaces the whole database,
// which is why the config runs one worker.
import { join } from "node:path";
import { createRecipe, expect, test, unique } from "./fixtures";

test("a restored backup replaces everything with what it held", async ({ page, open }, testInfo) => {
  const kept = unique("Backed Up Soup");
  const lost = unique("After The Backup Salad");
  await createRecipe(page, open, { name: kept, servings: 2, ingredients: ["1 l stock"], steps: ["Heat."] });

  await open("/settings");
  await page.getByRole("link", { name: /^Backup/ }).click();
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download backup" }).click()]);
  expect(download.suggestedFilename()).toMatch(/^garnish-backup-\d{8}-\d{6}\.zip$/);
  const zip = join(testInfo.outputDir, download.suggestedFilename());
  await download.saveAs(zip);

  await createRecipe(page, open, { name: lost, servings: 2, ingredients: ["1 cos lettuce"], steps: ["Toss."] });

  await open("/settings");
  await page.getByRole("link", { name: /^Backup/ }).click();
  await page.getByLabel("Backup file").setInputFiles(zip);
  const sheet = page.getByRole("dialog", { name: "Restore from a backup" });
  const restore = sheet.getByRole("button", { name: "Restore" });
  await expect(restore).toBeDisabled();
  await sheet.getByRole("checkbox", { name: "I understand this replaces everything" }).check();
  await restore.click();
  await expect(sheet).toBeHidden();

  await open("/recipes");
  await expect(page.getByRole("link", { name: kept })).toBeVisible();
  await expect(page.getByRole("link", { name: lost })).toHaveCount(0);
});

test("a notebook edit waiting on a phone across a restore is dropped, not sent over the restored note", async ({ page, context, request, open }) => {
  const text = unique("Ask about snapper");
  const notes = page.getByRole("list", { name: "Notes" }).getByTestId("note");
  await open("/notebook");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("textbox", { name: "New note" }).fill(text);
  await page.getByRole("button", { name: "Add note" }).click();
  await expect(notes.filter({ hasText: text })).toBeVisible();
  await expect(page.getByTestId("notebook-pending")).toHaveCount(0);

  // The backup holds the note as first written.
  const backup = await page.request.get("/api/backup.zip");
  expect(backup.ok()).toBe(true);
  const zip = await backup.body();

  // Away from home, the phone edits it; the edit waits on the phone. The sheet opens first, so the tap preloads nothing offline.
  await notes
    .filter({ hasText: text })
    .getByRole("button", { name: `Edit note: ${text}` })
    .click();
  const sheet = page.getByRole("dialog", { name: "Edit note" });
  await context.setOffline(true);
  await sheet.getByRole("textbox", { name: "Note" }).fill(`${text}, edited offline`);
  // A tap, as a phone's: a click's pointer crosses the tab bar on its way and preloads pages that cannot load offline.
  await sheet.getByRole("button", { name: "Save note" }).tap();
  await expect(page.getByTestId("notebook-pending")).toHaveText("1 change waiting");

  // Meanwhile another device restores the backup: `request` is its own client, not the offline phone.
  const restored = await request.post("/api/restore", {
    multipart: { file: { name: "backup.zip", mimeType: "application/zip", buffer: zip } },
  });
  expect(restored.ok()).toBe(true);

  // Back home: the waiting edit is dropped, with a toast, and the restored note stands.
  await context.setOffline(false);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.getByText("The notebook was restored from a backup, so the changes waiting on this device were dropped")).toBeVisible();
  await expect(page.getByTestId("notebook-pending")).toHaveCount(0);
  await page.reload({ waitUntil: "networkidle" });
  await expect(notes.filter({ hasText: text })).toBeVisible();
  await expect(notes.filter({ hasText: `${text}, edited offline` })).toHaveCount(0);
});
