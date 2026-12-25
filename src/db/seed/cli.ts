import { ensureDataDir } from "../../server/core/boot";
import { databasePath, openDatabase } from "../connection/open";
import { migrate } from "../migrations/migrate";
import { seed } from "./seed";
import { giveStarterPictures } from "./starterPictures";

/** CLI arguments after the script name. Pure. There are none, so any argument throws rather than being silently ignored. */
export function parseSeedArgs(argv: readonly string[]): void {
  if (argv.length > 0) throw new Error(`Unknown argument ${argv[0]}. Usage: bun run seed (sample recipes are bun run dev:sample)`);
}

if (import.meta.main) {
  parseSeedArgs(process.argv.slice(2));
  const dir = ensureDataDir();
  const path = databasePath(dir);
  const db = openDatabase(path);
  try {
    await migrate(db);
    const {
      units: added,
      aisles,
      definitions,
      aliasedDefinitions,
      correctedDefinitions,
      packedDefinitions,
      checkInDefinitions,
      namedPackDefinitions,
    } = seed(db);
    console.log(added.length === 0 ? `${path}: units already seeded` : `${path}: seeded ${added.length} units (${added.map((u) => u.name).join(", ")})`);
    if (definitions.length > 0 || aisles.length > 0) console.log(`${path}: seeded ${definitions.length} starter ingredients and ${aisles.length} aisles`);
    if (aliasedDefinitions.length > 0) console.log(`${path}: gave ${aliasedDefinitions.length} existing ingredients the starter aliases`);
    if (correctedDefinitions.length > 0) console.log(`${path}: corrected the plurals of ${correctedDefinitions.length} starter ingredients`);
    if (packedDefinitions.length > 0) console.log(`${path}: gave ${packedDefinitions.length} starter ingredients the sizes they are sold in`);
    if (checkInDefinitions.length > 0) console.log(`${path}: gave ${checkInDefinitions.length} starter ingredients a check-in`);
    if (namedPackDefinitions.length > 0) console.log(`${path}: gave ${namedPackDefinitions.length} starter ingredients the sizes a shop has a word for`);
    const pictures = giveStarterPictures(db, dir);
    if (pictures > 0) console.log(`${path}: gave ${pictures} starter ingredients a picture`);
  } finally {
    db.close();
  }
}
