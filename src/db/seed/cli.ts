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
      foods,
      aliasedFoods,
      correctedFoods,
      packedFoods,
      checkInFoods,
      namedPackFoods,
      styleRules: rules,
      rewordedStyleRules: reworded,
      retiredStyleRules: retired,
    } = seed(db);
    console.log(added.length === 0 ? `${path}: units already seeded` : `${path}: seeded ${added.length} units (${added.map((u) => u.name).join(", ")})`);
    if (foods.length > 0 || aisles.length > 0) console.log(`${path}: seeded ${foods.length} starter foods and ${aisles.length} aisles`);
    if (aliasedFoods.length > 0) console.log(`${path}: gave ${aliasedFoods.length} existing foods the starter aliases`);
    if (correctedFoods.length > 0) console.log(`${path}: corrected the plurals of ${correctedFoods.length} starter foods`);
    if (packedFoods.length > 0) console.log(`${path}: gave ${packedFoods.length} starter foods the sizes they are sold in`);
    if (checkInFoods.length > 0) console.log(`${path}: gave ${checkInFoods.length} starter foods a check-in`);
    if (namedPackFoods.length > 0) console.log(`${path}: gave ${namedPackFoods.length} starter foods the sizes a shop has a word for`);
    const pictures = giveStarterPictures(db, dir);
    if (pictures > 0) console.log(`${path}: gave ${pictures} starter foods a picture`);
    console.log(rules.length === 0 ? `${path}: house style already seeded` : `${path}: seeded ${rules.length} house style statements`);
    if (reworded.length > 0) console.log(`${path}: reworded ${reworded.length} house style statements in place`);
    if (retired.length > 0) console.log(`${path}: removed ${retired.length} house style statements now said by another`);
  } finally {
    db.close();
  }
}
