import { Database } from "bun:sqlite";
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { BACKUP_JSON, type Backup, type BackupCounts, checkBackup, countsOf, imagePathsOf, unusedStatements } from "../../app/features/settings/model/backup";
import type { BackupRepository } from "../../db/models/backup/repo";
import { isZip, readZip } from "../../lib/zip";
import { pruneBackups } from "../core/backups";
import { backupsDir } from "../core/boot";

/** A backup read and checked, with its image files by path and how many house style statements it carries that nothing reads; or every reason it cannot be restored. */
export type ReadBackup = { ok: true; backup: Backup; images: Map<string, Uint8Array>; unusedStatements: number } | { ok: false; problems: string[] };

/** What a restore answers: what it put back and where the database it replaced was kept. */
export type Restored = { ok: true; counts: BackupCounts; createdAt: string; snapshot: string } | { ok: false; problems: string[] };

/**
 * Unzip and check a backup, writing nothing: the zip, `garnish.json` against
 * the format (`checkBackup`), and every image it names present in the zip.
 */
export async function readBackup(bytes: Uint8Array): Promise<ReadBackup> {
  if (!isZip(bytes)) return { ok: false, problems: ["This is not a garnish backup: a backup is a .zip file"] };
  let entries: Awaited<ReturnType<typeof readZip>>;
  try {
    entries = await readZip(bytes);
  } catch (error) {
    return { ok: false, problems: [error instanceof Error ? error.message : String(error)] };
  }
  const files = new Map(entries.map((entry) => [entry.name, entry.bytes]));
  const json = files.get(BACKUP_JSON);
  if (!json) return { ok: false, problems: [`This is not a garnish backup: it has no ${BACKUP_JSON}`] };

  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(json));
  } catch {
    return { ok: false, problems: [`${BACKUP_JSON} is not valid JSON`] };
  }
  const checked = checkBackup(parsed);
  if (!checked.ok) return checked;

  const images = new Map<string, Uint8Array>();
  const problems: string[] = [];
  for (const path of imagePathsOf(checked.backup)) {
    const image = files.get(path);
    if (image) images.set(path, image);
    else problems.push(`${path} is named in ${BACKUP_JSON} but is not in the zip`);
  }
  return problems.length > 0 ? { ok: false, problems } : { ok: true, backup: checked.backup, images, unusedStatements: unusedStatements(parsed) };
}

/** Where a backup's images are staged before they replace `images/`. */
const STAGING = "images.restoring";

/** Where the images a restore replaced are kept: beside the snapshot, under its name. Pure. */
export function snapshotImagesDir(snapshotPath: string): string {
  return snapshotPath.replace(/\.db$/, "-images");
}

/**
 * Replace the household's data with a backup. In
 * order: read and check the whole file, writing nothing on a failure; take a
 * snapshot of the database as it stands; write the backup's images to a
 * staging folder of this restore's own; move `images/` beside the snapshot
 * (an empty folder there when there was none, so undoing by hand always has
 * one to put back); replace every household table in one transaction, which
 * also ends any cooking session and bumps the restore generation, so every
 * device drops the changes it has waiting; then move
 * the staged images in. A failure before the commit moves the old images back,
 * so the database and its photos never disagree. Never merges: afterwards the
 * app is exactly as the backup was taken. Old snapshots beyond the newest few
 * are pruned. `root` is the data directory.
 */
export async function restoreBackup(repo: BackupRepository, root: string, bytes: Uint8Array, now: Date = new Date()): Promise<Restored> {
  const read = await readBackup(bytes);
  if (!read.ok) return read;
  const { garnish, ...body } = read.backup;

  const dir = backupsDir(root);
  const snapshotPath = repo.snapshot(dir, now);
  const kept = snapshotImagesDir(snapshotPath);

  // Named for the snapshot, so two restores at once never share one.
  const staging = join(root, `${STAGING}-${basename(kept)}`);
  rmSync(staging, { recursive: true, force: true });
  try {
    for (const [path, image] of read.images) {
      // The paths are `images/…`; staged, the `images/` becomes the staging folder.
      const target = join(staging, path.slice("images/".length));
      mkdirSync(dirname(target), { recursive: true });
      await Bun.write(target, image);
    }
    mkdirSync(staging, { recursive: true });
  } catch (error) {
    rmSync(staging, { recursive: true, force: true });
    throw error;
  }

  // The images being replaced go beside the snapshot, so undoing a restore by
  // hand puts back the photos with the database.
  const images = join(root, "images");
  const hadImages = existsSync(images);
  if (hadImages) renameSync(images, kept);
  else mkdirSync(kept, { recursive: true });
  try {
    repo.replace(body);
  } catch (error) {
    if (hadImages) renameSync(kept, images);
    rmSync(staging, { recursive: true, force: true });
    throw error;
  }
  renameSync(staging, images);

  // An earlier restore stopped part-way may have left its staging folder behind: nothing needs it now.
  sweepRestores(root, repo.generation(), generationOfSnapshot);
  pruneBackups(dir, "pre-restore");
  return { ok: true, counts: countsOf(read.backup), createdAt: garnish.createdAt, snapshot: snapshotPath };
}

/** How many restores a `pre-restore` snapshot had had when it was taken; null when it cannot be read. */
export function generationOfSnapshot(path: string): number | null {
  if (!existsSync(path)) return null;
  let db: Database | null = null;
  try {
    db = new Database(path, { readonly: true });
    const row = db.query("SELECT generation FROM restore_generation WHERE id = 1").get() as { generation: number } | null;
    return row?.generation ?? 0;
  } catch {
    return null;
  } finally {
    db?.close();
  }
}

/** What a start found of restores stopped part-way, and what it did. */
export type RestoreSweep = {
  /** The photos put back as `images/`: the backup's (the restore had committed) or the household's own from before it (it had not). */
  putBack: { from: "backup" | "before"; folder: string } | null;
  /** Staging folders nothing needs any more, deleted. */
  removed: string[];
  /** A committed restore's photos left staged because `images/` was made again since: moved by hand (guides/backup.md). */
  stranded: string[];
};

/**
 * Put right what a restore stopped part-way left (`restoreBackup`'s order:
 * stage the backup's photos, move `images/` beside the snapshot, commit, move
 * the staged photos in). Which photos match the database is told by the
 * restore number (`generation`): the database a restore replaced, kept as its
 * snapshot, had one fewer when it committed, and the same when it did not; of
 * several snapshots one fewer, only the newest can have committed. With `images/` missing, the committed restore's staged photos go
 * in, else the photos the newest uncommitted restore moved aside come back.
 * A staging folder whose restore did not make this database is deleted; one
 * that did, beside an `images/` made again since, is left for the household.
 * Run on every start and after every restore.
 */
export function sweepRestores(root: string, generation: number, generationOf: (snapshotPath: string) => number | null): RestoreSweep {
  const dir = backupsDir(root);
  const images = join(root, "images");
  const sweep: RestoreSweep = { putBack: null, removed: [], stranded: [] };
  const names = (folder: string) => (existsSync(folder) ? readdirSync(folder) : []);
  // A staging folder is `images.restoring-<snapshot>-images`; its snapshot is `<snapshot>.db` in backups/.
  const snapshotOf = (keptName: string) => join(dir, `${keptName.slice(0, -"-images".length)}.db`);
  const stagings = names(root)
    .filter((name) => name.startsWith(`${STAGING}-`))
    .sort()
    .reverse();
  // The restore that made this database: of the snapshots taken one restore earlier, the newest, since any
  // restore begun after it committed would have snapshotted the database it made.
  const maker = names(dir)
    .filter((name) => /^garnish-pre-restore-.*\.db$/.test(name) && generationOf(join(dir, name)) === generation - 1)
    .sort()
    .reverse()[0];
  const made = (keptName: string) => maker !== undefined && snapshotOf(keptName) === join(dir, maker);

  if (!existsSync(images)) {
    const committed = stagings.find((name) => made(name.slice(STAGING.length + 1)));
    if (committed !== undefined) {
      renameSync(join(root, committed), images);
      sweep.putBack = { from: "backup", folder: committed };
    } else {
      const kept = names(dir)
        .filter((name) => /^garnish-pre-restore-.*-images$/.test(name) && generationOf(snapshotOf(name)) === generation)
        .sort()
        .reverse()[0];
      if (kept !== undefined) {
        renameSync(join(dir, kept), images);
        sweep.putBack = { from: "before", folder: join("backups", kept) };
      }
    }
  }

  for (const name of names(root).filter((entry) => entry.startsWith(`${STAGING}-`))) {
    if (made(name.slice(STAGING.length + 1))) {
      sweep.stranded.push(name);
      continue;
    }
    rmSync(join(root, name), { recursive: true, force: true });
    sweep.removed.push(name);
  }
  return sweep;
}
