import { join } from "node:path";
import {
  BACKUP_FORMAT,
  BACKUP_JSON,
  BACKUP_VERSION,
  type Backup,
  type BackupCounts,
  countsOf,
  type ImageKind,
  imageFileOf,
  MISSING_IMAGES_FILE,
} from "../../app/features/settings/model/backup";
import type { BackupBody, BackupRepository } from "../../db/models/backup/repo";
import { VERSION } from "../../lib/version";
import { writeZip, type ZipInput } from "../../lib/zip";

/** A backup as bytes, with what it holds and the images the database named but the disk did not have. */
export type TakenBackup = { bytes: Uint8Array; createdAt: Date; counts: BackupCounts; missingImages: string[] };

/**
 * Every image the body names, read from under `root` (the data directory: a
 * backup's image paths are its layout). A path whose file is gone is set to
 * null in the body, so the backup never names a file it does not carry. A
 * path that is not a stored file of its kind's folder (`images/…/<uuid>.<ext>`)
 * is never opened — a row naming `../../garnish.db` cannot put the database,
 * or anything else outside `images/`, into the zip — and counts as missing.
 */
async function collectImages(body: BackupBody, root: string): Promise<{ files: ZipInput[]; missing: string[] }> {
  const files: ZipInput[] = [];
  const missing: string[] = [];
  const read = async (path: string | null, kind: ImageKind): Promise<string | null> => {
    if (path === null) return null;
    if (imageFileOf(kind, path) === null) {
      missing.push(path);
      return null;
    }
    const file = Bun.file(join(root, path));
    if (!(await file.exists())) {
      missing.push(path);
      return null;
    }
    files.push({ name: path, bytes: new Uint8Array(await file.arrayBuffer()) });
    return path;
  };
  for (const recipe of body.recipes) {
    recipe.image = await read(recipe.image, "recipe");
    for (const part of recipe.parts) for (const step of part.steps) step.image = await read(step.image, "step");
  }
  for (const event of body.timeline) event.image = await read(event.image, "timeline");
  for (const definition of body.definitions) definition.image = await read(definition.image, "definition");
  return { files, missing };
}

/**
 * The whole household as a backup zip: `garnish.json`
 * deflated, the images beside it stored, every entry stamped `now`. `root` is
 * the data directory the images live under.
 */
export async function takeBackup(repo: BackupRepository, root: string, now: Date = new Date()): Promise<TakenBackup> {
  const body = repo.read();
  const { files, missing } = await collectImages(body, root);
  const backup: Backup = {
    garnish: { format: BACKUP_FORMAT, version: BACKUP_VERSION, createdAt: now.toISOString(), appVersion: VERSION },
    ...body,
  };
  const encoder = new TextEncoder();
  const json = encoder.encode(`${JSON.stringify(backup, null, 2)}\n`);
  // A photo the database named but the disk did not have is left out, not
  // fatal; the list says which, so the gap is seen rather than found later.
  const list: ZipInput[] = missing.length > 0 ? [{ name: MISSING_IMAGES_FILE, bytes: encoder.encode(`${missing.join("\n")}\n`), compress: true }] : [];
  const bytes = await writeZip([{ name: BACKUP_JSON, bytes: json, compress: true }, ...list, ...files], now);
  return { bytes, createdAt: now, counts: countsOf(backup), missingImages: missing };
}
