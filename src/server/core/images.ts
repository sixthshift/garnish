import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmdirSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { IMAGE_FOLDERS, type ImageKind } from "../../app/features/settings/model/backup";
import { type ImageExtension, imageContentType, imageFileName } from "../../lib/imageFile";
import { dataDir } from "./boot";

/**
 * Where `kind`'s images sit under the data directory, laid out as a backup
 * lays them out: `images/`, `images/steps/`, `images/timeline/`, `images/ingredients/`. Imports no
 * database, so the plain-bun scripts (the dev seed) can use it too.
 */
export function imageDir(kind: ImageKind, root: string = dataDir()): string {
  return join(root, IMAGE_FOLDERS[kind]).replace(/[/\\]$/, "");
}

/**
 * Move the ingredients' pictures out of `images/foods/`, where they were until
 * 058_ingredient_definition.sql renamed what they are of. The database keeps
 * file names only, so moving the files is all there is to do. A picture already
 * in the new folder is the newer one and stays; the old copy is left where it
 * is. Returns how many moved: none, once the old folder is gone.
 */
export function moveIngredientPictures(root: string = dataDir()): number {
  const from = join(root, "images", "foods");
  if (!existsSync(from)) return 0;
  const to = imageDir("definition", root);
  mkdirSync(to, { recursive: true });
  let moved = 0;
  for (const file of readdirSync(from)) {
    if (existsSync(join(to, file))) continue;
    renameSync(join(from, file), join(to, file));
    moved += 1;
  }
  if (readdirSync(from).length === 0) rmdirSync(from);
  return moved;
}

/**
 * Write `bytes` as `id`'s image in `dir`, and delete any earlier file for that
 * id under another extension — unless `inUse` says a row still names it (a
 * copy that shares the file, or the owner itself until it is pointed at the
 * new one). Returns the stored file name.
 */
export async function storeImage(
  dir: string,
  id: string,
  ext: ImageExtension,
  bytes: Uint8Array,
  inUse: (file: string) => boolean = () => false
): Promise<string> {
  mkdirSync(dir, { recursive: true });
  const name = imageFileName(id, ext);
  await Bun.write(join(dir, name), bytes);
  for (const existing of readdirSync(dir)) {
    if (existing !== name && existing.toLowerCase().startsWith(`${id.toLowerCase()}.`) && !inUse(existing)) unlinkSync(join(dir, existing));
  }
  return name;
}

/**
 * Whether `file` is a name this server writes (`<uuid>.<ext>`, no separator,
 * no `..`) and that file is in `dir`. What every stored reference must be. Pure
 * apart from the one stat.
 */
export function isStoredImage(dir: string, file: string): boolean {
  return imageContentType(file) !== null && existsSync(join(dir, file));
}

/**
 * Copy the stored image `file` in `dir` to a file of `id`'s, keeping its
 * extension: a duplicate's own photo, which replacing the original's cannot
 * delete. Null when `file` is not a stored image (nothing to copy).
 */
export function copyImage(dir: string, file: string | null, id: string): string | null {
  if (file === null || !isStoredImage(dir, file)) return null;
  const ext = file.slice(file.lastIndexOf(".") + 1).toLowerCase() as ImageExtension;
  const name = imageFileName(id.toLowerCase(), ext);
  copyFileSync(join(dir, file), join(dir, name));
  return name;
}

/**
 * Delete the stored image `file` from `dir`. Only a name this server writes is
 * ever joined to the directory, so nothing outside it can be reached; a file
 * already gone is fine.
 */
export function deleteImage(dir: string, file: string): void {
  if (imageContentType(file) === null) return;
  try {
    unlinkSync(join(dir, file));
  } catch {
    // already gone
  }
}
