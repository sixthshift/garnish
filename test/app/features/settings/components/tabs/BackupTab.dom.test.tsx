// Settings › Backup's restore on this device (decisions.md row 244): the
// device that chose the restore empties its own notebook queue, memory and
// storage, silently: there is no "changes were dropped" toast for it.
import { toastStore } from "@sixthshift/design-system/overlay";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { BackupTab } from "../../../../../../src/app/features/settings/components/tabs/BackupTab";
import { NOTEBOOK_GENERATION_KEY, NOTEBOOK_QUEUE_KEY, notebookQueue } from "../../../../../../src/domain/notebook/components/notebookQueue";
import { RESTORE_CHECK } from "../../../../../helpers/backup";
import { renderInRouter } from "../../../../../helpers/dom";

const restoreGeneration = vi.hoisted(() => vi.fn(async () => ({ generation: 1 })));
vi.mock("../../../../../../src/api/rpc/backup", () => ({ restoreGeneration }));
vi.mock("../../../../../../src/app/features/settings/model/backup", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  checkRestore: async () => RESTORE_CHECK,
  restore: async () => ({ createdAt: RESTORE_CHECK.createdAt, counts: RESTORE_CHECK.backup, snapshot: "garnish-20261220.db" }),
}));

test("a restore here empties this device's notebook queue without saying changes were dropped", async () => {
  localStorage.setItem(NOTEBOOK_GENERATION_KEY, "0");
  notebookQueue().push({ kind: "save", id: "a", text: "edited before the restore", at: "2026-12-01T10:00:00.000Z" });
  const user = userEvent.setup();
  await renderInRouter(<BackupTab />);

  fireEvent.change(screen.getByLabelText("Backup file"), { target: { files: [new File(["zip"], "backup.zip", { type: "application/zip" })] } });
  await user.click(await screen.findByRole("checkbox", { name: "I understand this replaces everything" }));
  await user.click(screen.getByTestId("restore-confirm"));

  const titles = () => toastStore.snapshot().map((record) => String(record.options.title));
  await waitFor(() => expect(titles().some((title) => title.startsWith("Restored from the backup of"))).toBe(true));
  expect(notebookQueue().list()).toEqual([]);
  expect(localStorage.getItem(NOTEBOOK_QUEUE_KEY)).toBeNull();
  // It learns the new generation at once, so the next note jotted here is not taken for one from before the restore.
  await waitFor(() => expect(localStorage.getItem(NOTEBOOK_GENERATION_KEY)).toBe("1"));
  expect(titles().some((title) => title.includes("dropped"))).toBe(false);
});
