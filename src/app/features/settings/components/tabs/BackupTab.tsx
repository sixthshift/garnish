import { Button } from "@sixthshift/design-system/button";
import { Message } from "@sixthshift/design-system/message";
import { toast } from "@sixthshift/design-system/overlay";
import { useRouter } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { notebookQueue } from "../../../../../domain/notebook/components/notebookQueue";
import { formatDateStamp } from "../../../../../lib/dates";
import { saveFile } from "../../../../../lib/download";
import { writeOutbox } from "../../../../../lib/outbox";
import { toastError } from "../../../../../lib/toast";
import { BACKUP_URL, checkRestore, downloadBackup, MISSING_IMAGES_FILE, type RestoreCheck, RestoreRefused, restore } from "../../model/backup";
import { LibraryImport } from "../LibraryImport";
import { RestoreSheet } from "../RestoreSheet";
import { SettingRow, SettingsColumn, SettingsPanel } from "../SettingsPanel";

/**
 * Forget this device's queued shopping and notebook writes: after a restore
 * they name lines and notes that may no longer exist. Silently, since this
 * device chose the restore. The notebook's queue lives in memory as well, so
 * it is cleared through the queue, then told the new generation, so a note
 * jotted next is not taken for one from before the restore.
 */
function clearOutbox(): void {
  try {
    if (typeof window !== "undefined") writeOutbox(window.localStorage, []);
  } catch {
    // No storage, nothing queued.
  }
  const notebook = notebookQueue();
  notebook.clear();
  void notebook.catchUp();
}

/** What the page says when a backup left photos out: their files were gone from the server. Pure. */
export function missingImagesToast(count: number): { intent: "warning"; title: string; children: string } {
  const photos = count === 1 ? "1 photo was" : `${count} photos were`;
  return {
    intent: "warning",
    title: `Backed up, but ${photos} missing`,
    children: `The database names ${count === 1 ? "a photo whose file is" : "photos whose files are"} not on the server, so the backup leaves ${count === 1 ? "it" : "them"} out. ${MISSING_IMAGES_FILE} in the zip lists which.`,
  };
}

/**
 * The Backup tab (decisions.md row 131): back up — the whole household down
 * to this device as one zip, nothing kept on the server — and restore from
 * one. The verb is "back up", the file "a backup". A restore replaces everything, so the file is read and
 * checked on the server first, and only a file that passes opens the confirm.
 * Export, one recipe at a time, is the recipe page's. Below it, a whole
 * Mealie or Tandoor export brought in (`LibraryImport`, decisions.md row 201).
 */
export function BackupTab() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [check, setCheck] = useState<RestoreCheck | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setFile(null);
    setCheck(null);
    if (input.current) input.current.value = "";
  };

  const choose = async (chosen: File | null) => {
    setProblems([]);
    setCheck(null);
    setFile(chosen);
    if (!chosen) return;
    setBusy(true);
    try {
      setCheck(await checkRestore(chosen));
    } catch (error) {
      setProblems(error instanceof RestoreRefused ? error.problems : [error instanceof Error ? error.message : String(error)]);
      reset();
    } finally {
      setBusy(false);
    }
  };

  const download = async () => {
    try {
      const backup = await downloadBackup();
      saveFile(backup.blob, backup.fileName);
      if (backup.missingImages > 0) toast(missingImagesToast(backup.missingImages));
    } catch (error) {
      toastError("Couldn't make the backup", error);
    }
  };

  const run = async () => {
    if (!file || !check) return;
    setBusy(true);
    try {
      const done = await restore(file);
      clearOutbox();
      reset();
      toast({
        intent: "success",
        title: `Restored from the backup of ${formatDateStamp(done.createdAt)}`,
        children: `The database as it was is kept as ${done.snapshot}.`,
      });
      await router.invalidate();
    } catch (error) {
      if (error instanceof RestoreRefused) {
        setProblems(error.problems);
        reset();
      } else toastError("Couldn't restore the backup", error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SettingsColumn>
      <SettingsPanel title="Backup" foot="Export is per recipe: Download JSON and Download Cooklang are on the recipe page's menu.">
        <SettingRow
          label="Back up"
          description="Every recipe and its photos, the cook history, the meal plan, the shopping list and both guides, as one .zip saved to this device."
        >
          <Button asChild variant="outline" intent="neutral" size="sm">
            <a
              href={BACKUP_URL}
              download
              data-testid="backup-download"
              onClick={(event) => {
                // Fetched rather than followed, so the page can say when photos were missing; the link still works without a script.
                event.preventDefault();
                void download();
              }}
            >
              Download backup
            </a>
          </Button>
        </SettingRow>
      </SettingsPanel>
      <LibraryImport />
      {/* Last on the page and on its own, away from the everyday Download (the design system's settings pattern, Danger zone; decisions.md row 260). Neutral, not red: red is the confirm's (design-language rule 5). */}
      <SettingsPanel title="Danger zone">
        <SettingRow
          label="Restore"
          description="Replace everything here with a backup. You'll see what it holds before anything changes, and what it replaces is kept on the server as a snapshot."
        >
          <Button
            type="button"
            variant="outline"
            intent="neutral"
            size="sm"
            loading={busy && check === null}
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            Choose backup…
          </Button>
          <input
            ref={input}
            type="file"
            accept=".zip,application/zip"
            aria-label="Backup file"
            className="sr-only"
            tabIndex={-1}
            data-testid="restore-file"
            onChange={(event) => void choose(event.target.files?.[0] ?? null)}
          />
        </SettingRow>
      </SettingsPanel>
      {problems.length > 0 && (
        <Message intent="danger" title="That backup can't be restored. Nothing was changed.">
          <ul className="flex flex-col gap-1" data-testid="restore-problems">
            {problems.slice(0, 20).map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
            {problems.length > 20 && <li>…and {problems.length - 20} more</li>}
          </ul>
        </Message>
      )}
      {check && <RestoreSheet open check={check} busy={busy} onRestore={() => void run()} onCancel={reset} />}
    </SettingsColumn>
  );
}
