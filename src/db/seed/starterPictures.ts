/**
 * The starter definitions' pictures, handed out once per database: each file in
 * `DEFINITION_PICTURES` copied to `images/ingredients/` under the definition's own id, as an
 * uploaded one would be, so a household's own photo replaces it the same way
 * and a backup carries it. A starter definition the household renamed, deleted or
 * already gave a picture is left alone.
 *
 * Apart from `seed()`, which only knows the database: this needs the data
 * directory too, so the server's start and the seed commands call it after.
 */

import type { Database } from "bun:sqlite";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { imageFileName } from "../../lib/imageFile";
import { imageDir } from "../../server/core/images";
import { orm } from "../connection/client";
import { definitionRepository } from "../models/ingredientDefinition/repo";
import { seedBatchRepository } from "../models/seed/repo";
import { DEFINITION_PICTURES } from "./definitionPictures";

/** The batch name `seed_batch` records. */
export const STARTER_PICTURES_BATCH = "starter-food-pictures-1";

/** Where the pictures are: in the source tree, or beside the built server, which `bun run build` copies them to. */
const PLACES = ["src/db/seed/pictures", ".output/server/ingredient-pictures"];

/** The folder the starter pictures are in, or null when this install has none. */
export function picturesDir(root: string = process.cwd()): string | null {
  return PLACES.map((place) => join(root, place)).find((place) => existsSync(place)) ?? null;
}

/**
 * Give each starter definition still named as in `DEFINITION_PICTURES`, and with no
 * picture, its own copy of one. Returns how many it gave. With no folder to
 * copy from it throws and records nothing, so a later start tries again.
 */
export function giveStarterPictures(db: Database, dataDir: string, from: string | null = picturesDir()): number {
  const batches = seedBatchRepository(db);
  if (batches.applied(STARTER_PICTURES_BATCH)) return 0;
  if (from === null) throw new Error("the starter ingredient pictures are not in this install");

  const definitions = definitionRepository(db);
  const byName = new Map(definitions.list().map((definition) => [definition.name.trim().toLowerCase(), definition]));
  const to = imageDir("definition", dataDir);
  mkdirSync(to, { recursive: true });
  // The files first: a copy that fails leaves the database as it was, and the next start writes over what is there.
  const given: { id: string; image: string }[] = [];
  for (const [name, file] of Object.entries(DEFINITION_PICTURES)) {
    const definition = byName.get(name);
    if (definition === undefined || definition.image !== null) continue;
    const image = imageFileName(definition.id, "webp");
    copyFileSync(join(from, file), join(to, image));
    given.push({ id: definition.id, image });
  }
  orm(db).transaction(() => {
    for (const { id, image } of given) definitions.setImage(id, image);
    batches.record(STARTER_PICTURES_BATCH);
  });
  return given.length;
}
