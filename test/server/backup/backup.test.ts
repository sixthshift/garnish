// Taking and restoring a backup (M40.3, M40.4). The round trip is the check:
// back up database A, restore it into a fresh B that already holds data of its
// own, back up B, and the two backups match but for when they were taken —
// images byte for byte. A restore replaces; it never merges.
import type { Database } from "bun:sqlite";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { BACKUP_JSON, type Backup, MISSING_IMAGES_FILE } from "../../../src/app/features/settings/model/backup";
import { databasePath, openDatabase } from "../../../src/db/connection/open";
import { seedSample } from "../../../src/db/dev/sample";
import { migrate } from "../../../src/db/migrations/migrate";
import { backupRepository } from "../../../src/db/models/backup/repo";
import { plannerRepository } from "../../../src/db/models/planner/repo";
import { recipeRepository } from "../../../src/db/models/recipe/repo";
import { seed } from "../../../src/db/seed/seed";
import { printStep } from "../../../src/domain/recipes/form";
import { readZip, writeZip } from "../../../src/lib/zip";
import { readBackup, restoreBackup } from "../../../src/server/backup/restore";
import { takeBackup } from "../../../src/server/backup/take";
import { action } from "../../domain/recipes/form/fixtures";
import { IDS, sampleBackup } from "../../helpers/backup";
import { PNG_BYTES } from "../../helpers/zip";

const scratch: { dir: string; db: Database }[] = [];
afterEach(() => {
  for (const { dir, db } of scratch.splice(0)) {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

/** A data directory with a migrated, seeded database, as the server would make it. */
function dataDir(): { dir: string; db: Database } {
  const dir = mkdtempSync(join(tmpdir(), "garnish-backup-"));
  const db = openDatabase(databasePath(dir));
  migrate(db);
  seed(db);
  scratch.push({ dir, db });
  return { dir, db };
}

/** Write a file under the data directory. */
async function put(dir: string, path: string, bytes: Uint8Array): Promise<void> {
  mkdirSync(join(dir, path, ".."), { recursive: true });
  await Bun.write(join(dir, path), bytes);
}

/** A data directory holding the sample backup's rows and its three images. */
async function sampleHousehold(): Promise<{ dir: string; db: Database }> {
  const home = dataDir();
  const { garnish: _, ...body } = sampleBackup();
  backupRepository(home.db).replace(body);
  for (const [i, path] of [`images/${IDS.recipe}.png`, `images/steps/${IDS.step}.png`, `images/timeline/${IDS.event}.png`].entries())
    await put(home.dir, path, new Uint8Array([...PNG_BYTES, i]));
  return home;
}

/** A backup's JSON and its files, read back out of the zip. */
async function unpack(bytes: Uint8Array): Promise<{ json: Backup; files: Map<string, Uint8Array> }> {
  const entries = await readZip(bytes);
  const files = new Map(entries.map((entry) => [entry.name, entry.bytes]));
  return { json: JSON.parse(new TextDecoder().decode(files.get(BACKUP_JSON)!)) as Backup, files };
}

const withoutTakenAt = (json: Backup) => ({ ...json, garnish: { ...json.garnish, createdAt: "" } });

const FIRST = new Date("2026-10-07T09:15:00Z");
const LATER = new Date("2026-10-07T10:30:00Z");

test("what the repository is given it reads back unchanged", async () => {
  const { db } = await sampleHousehold();
  const { garnish: _, ...body } = sampleBackup();
  expect(backupRepository(db).read()).toEqual(body);
});

// A week planned on its own names the old library's recipes; a restore drops it and keeps the setting.
test("a restore drops a week planned on its own and keeps the setting", async () => {
  const { db } = dataDir();
  const planner = plannerRepository(db);
  planner.auto.set({ enabled: true, weekday: 5, hour: 9, minute: 0, timeZone: "Australia/Sydney" });
  planner.suggestions.put("2026-12-21", [{ date: "2026-12-21", recipeId: "old-laksa" }], []);
  const { garnish: _, ...body } = sampleBackup();
  backupRepository(db).replace(body);
  expect(planner.suggestions.get("2026-12-21")).toBeNull();
  expect(planner.auto.get().enabled).toBe(true);
});

describe("taking a backup", () => {
  test("holds garnish.json, deflated, and every image beside it", async () => {
    const { dir, db } = await sampleHousehold();
    const taken = await takeBackup(backupRepository(db), dir, FIRST);
    const { json, files } = await unpack(taken.bytes);

    expect(json.garnish).toMatchObject({ format: "garnish-backup", version: 1, createdAt: FIRST.toISOString() });
    expect({ ...json, garnish: null }).toEqual({ ...sampleBackup(), garnish: null });
    expect([...files.keys()]).toEqual([BACKUP_JSON, `images/${IDS.recipe}.png`, `images/steps/${IDS.step}.png`, `images/timeline/${IDS.event}.png`]);
    expect(files.get(`images/steps/${IDS.step}.png`)).toEqual(new Uint8Array([...PNG_BYTES, 1]));
    expect(json).not.toHaveProperty("styleRules");
    expect(taken.counts).toMatchObject({ recipes: 1, images: 3 });
    expect(taken.missingImages).toEqual([]);
  });

  test("two backups of one database differ only in when they were taken", async () => {
    const { dir, db } = await sampleHousehold();
    const repo = backupRepository(db);
    const first = await unpack((await takeBackup(repo, dir, FIRST)).bytes);
    const second = await unpack((await takeBackup(repo, dir, LATER)).bytes);
    expect(withoutTakenAt(second.json)).toEqual(withoutTakenAt(first.json));
    expect((await takeBackup(repo, dir, FIRST)).bytes).toEqual((await takeBackup(repo, dir, FIRST)).bytes);
  });

  test("an image the database names but the disk lacks is left out and counted", async () => {
    const { dir, db } = await sampleHousehold();
    rmSync(join(dir, `images/steps/${IDS.step}.png`));
    const taken = await takeBackup(backupRepository(db), dir, FIRST);
    const { json, files } = await unpack(taken.bytes);
    expect(json.recipes[0]!.parts[0]!.steps[0]!.image).toBeNull();
    expect(files.has(`images/steps/${IDS.step}.png`)).toBe(false);
    expect(taken.missingImages).toEqual([`images/steps/${IDS.step}.png`]);
    expect((await readBackup(taken.bytes)).ok).toBe(true);
  });
});

describe("the round trip", () => {
  test("every kind of row and image comes back as it was, and nothing of B survives", async () => {
    const a = await sampleHousehold();
    const backup = await takeBackup(backupRepository(a.db), a.dir, FIRST);

    const b = dataDir();
    seedSample(b.db);
    await put(b.dir, "images/stray.png", PNG_BYTES);
    const restored = await restoreBackup(backupRepository(b.db), b.dir, backup.bytes, LATER);
    expect(restored).toMatchObject({ ok: true, createdAt: FIRST.toISOString(), counts: backup.counts });

    const again = await unpack((await takeBackup(backupRepository(b.db), b.dir, LATER)).bytes);
    const before = await unpack(backup.bytes);
    expect(withoutTakenAt(again.json)).toEqual(withoutTakenAt(before.json));
    const images = (files: Map<string, Uint8Array>) => [...files].filter(([name]) => name !== BACKUP_JSON);
    expect(images(again.files)).toEqual(images(before.files));
    expect(existsSync(join(b.dir, "images/stray.png"))).toBe(false);
    expect(readdirSync(b.dir).filter((name) => name.startsWith("images."))).toEqual([]);
  });

  test("the models chosen in Settings › AI model stay out of it, and a restore keeps this server's, even from a backup that named some", async () => {
    const a = await sampleHousehold();
    a.db.run("INSERT INTO ai_setting (use, model) VALUES ('cook', 'chosen-there')");
    const backup = await takeBackup(backupRepository(a.db), a.dir, FIRST);
    expect((await unpack(backup.bytes)).json).not.toHaveProperty("aiModels");

    const b = dataDir();
    seedSample(b.db);
    b.db.run("INSERT INTO ai_setting (use, model) VALUES ('restyle', 'chosen-here')");
    await restoreBackup(backupRepository(b.db), b.dir, backup.bytes, LATER);
    expect(b.db.query("SELECT use, model FROM ai_setting").all()).toEqual([{ use: "restyle", model: "chosen-here" }]);

    // An older backup carried them: they are read past, not restored.
    const older = { ...sampleBackup(), aiModels: [{ use: "cook", model: "from-the-file" }] };
    const images = [`images/${IDS.recipe}.png`, `images/steps/${IDS.step}.png`, `images/timeline/${IDS.event}.png`];
    const zip = await writeZip([
      { name: BACKUP_JSON, bytes: new TextEncoder().encode(JSON.stringify(older)) },
      ...images.map((name) => ({ name, bytes: PNG_BYTES })),
    ]);
    expect((await restoreBackup(backupRepository(b.db), b.dir, zip, LATER)).ok).toBe(true);
    expect(b.db.query("SELECT use, model FROM ai_setting").all()).toEqual([{ use: "restyle", model: "chosen-here" }]);
  });

  test("the provider's key and endpoint stay out of a backup, and a restore keeps this server's", async () => {
    const a = await sampleHousehold();
    a.db.run("INSERT INTO ai_connection (id, base_url, api_key) VALUES (1, 'https://there.test/v1', 'secret-key-there')");
    const backup = await takeBackup(backupRepository(a.db), a.dir, FIRST);
    const { json, files } = await unpack(backup.bytes);
    expect(JSON.stringify(json)).not.toContain("secret-key-there");
    expect(JSON.stringify(json)).not.toContain("there.test");
    for (const bytes of files.values()) expect(new TextDecoder().decode(bytes)).not.toContain("secret-key-there");

    const b = dataDir();
    seedSample(b.db);
    b.db.run("INSERT INTO ai_connection (id, base_url, api_key) VALUES (1, 'https://here.test/v1', 'secret-key-here')");
    await restoreBackup(backupRepository(b.db), b.dir, backup.bytes, LATER);
    expect(b.db.query("SELECT base_url, api_key FROM ai_connection").all()).toEqual([{ base_url: "https://here.test/v1", api_key: "secret-key-here" }]);
  });

  test("an amount's range travels with it, and a backup from before ranges restores every row as one amount", async () => {
    const images = [`images/${IDS.recipe}.png`, `images/steps/${IDS.step}.png`, `images/timeline/${IDS.event}.png`];
    const zipOf = (json: unknown) =>
      writeZip([{ name: BACKUP_JSON, bytes: new TextEncoder().encode(JSON.stringify(json)) }, ...images.map((name) => ({ name, bytes: PNG_BYTES }))]);
    const storedMax = (db: Database) => db.query("SELECT quantity, quantity_max AS quantityMax FROM ingredient WHERE id = ?").get(IDS.ingredient);

    const ranged = sampleBackup();
    ranged.recipes[0]!.parts[0]!.ingredients[0]!.quantityMax = 250;
    const a = dataDir();
    expect((await restoreBackup(backupRepository(a.db), a.dir, await zipOf(ranged), LATER)).ok).toBe(true);
    expect(storedMax(a.db)).toEqual({ quantity: 200, quantityMax: 250 });
    const again = await unpack((await takeBackup(backupRepository(a.db), a.dir, LATER)).bytes);
    expect(again.json.recipes[0]!.parts[0]!.ingredients[0]!.quantityMax).toBe(250);

    const older = sampleBackup() as unknown as { recipes: { parts: { ingredients: Record<string, unknown>[] }[] }[] };
    delete older.recipes[0]!.parts[0]!.ingredients[0]!.quantityMax;
    const b = dataDir();
    expect((await restoreBackup(backupRepository(b.db), b.dir, await zipOf(older), LATER)).ok).toBe(true);
    expect(storedMax(b.db)).toEqual({ quantity: 200, quantityMax: null });
  });

  test("a step's form, the gear and the keeping travel, whatever the words beside the form say, and a backup from before forms restores none", async () => {
    const images = [`images/${IDS.recipe}.png`, `images/steps/${IDS.step}.png`, `images/timeline/${IDS.event}.png`];
    const zipOf = (json: unknown) =>
      writeZip([{ name: BACKUP_JSON, bytes: new TextEncoder().encode(JSON.stringify(json)) }, ...images.map((name) => ({ name, bytes: PNG_BYTES }))]);
    const rows = (db: Database) => ({
      step: db.query("SELECT text, summary, actions FROM step WHERE id = ?").get(IDS.step),
      recipe: db.query("SELECT equipment, keeping FROM recipe WHERE id = ?").get(IDS.recipe),
    });

    const actions = [
      action({ say: "Whisk in the butter", heat: "low", uses: [{ ingredientId: IDS.ingredient, portion: "" }], notes: [{ kind: "tip", text: "Go slowly" }] }),
    ];
    const formed = sampleBackup();
    // The words an older printer gave: not an edit, so the form is what is restored.
    Object.assign(formed.recipes[0]!.parts[0]!.steps[0]!, { actions, text: "Whisk in the butter (low heat)", summary: "" });
    const a = dataDir();
    expect((await restoreBackup(backupRepository(a.db), a.dir, await zipOf(formed), LATER)).ok).toBe(true);
    const stored = rows(a.db);
    expect(stored.step).toEqual({ text: "", summary: "", actions: JSON.stringify(actions) });
    expect(stored.recipe).toEqual({ equipment: '["a whisk"]', keeping: '["An hour, over warm water"]' });

    // The file reads on its own: this printer's words beside the actions. Restored, the same rows.
    const taken = await takeBackup(backupRepository(a.db), a.dir, LATER);
    expect((await unpack(taken.bytes)).json.recipes[0]!.parts[0]!.steps[0]).toMatchObject({ actions, ...printStep(actions) });
    const b = dataDir();
    expect((await restoreBackup(backupRepository(b.db), b.dir, taken.bytes, LATER)).ok).toBe(true);
    expect(rows(b.db)).toEqual(stored);

    const older = sampleBackup() as unknown as { recipes: (Record<string, unknown> & { parts: { steps: Record<string, unknown>[] }[] })[] };
    delete older.recipes[0]!.equipment;
    delete older.recipes[0]!.keeping;
    delete older.recipes[0]!.parts[0]!.steps[0]!.actions;
    const c = dataDir();
    expect((await restoreBackup(backupRepository(c.db), c.dir, await zipOf(older), LATER)).ok).toBe(true);
    expect(rows(c.db)).toEqual({ step: { text: "Whisk in the butter.", summary: "", actions: null }, recipe: { equipment: "[]", keeping: "[]" } });
  });

  test("an ingredient's check-in and when it was last got travel with it, and a backup from before check-ins restores on hand as never", async () => {
    const images = [`images/${IDS.recipe}.png`, `images/steps/${IDS.step}.png`, `images/timeline/${IDS.event}.png`];
    const zipOf = (json: unknown) =>
      writeZip([{ name: BACKUP_JSON, bytes: new TextEncoder().encode(JSON.stringify(json)) }, ...images.map((name) => ({ name, bytes: PNG_BYTES }))]);
    const stored = (db: Database) => db.query("SELECT check_in AS checkIn, last_got_at AS lastGotAt FROM ingredient_definition WHERE id = ?").get(IDS.butter);

    const checked = sampleBackup();
    checked.definitions[0]!.checkIn = "3m";
    checked.definitions[0]!.lastGotAt = "2026-11-02T08:00:00.000Z";
    const a = dataDir();
    expect((await restoreBackup(backupRepository(a.db), a.dir, await zipOf(checked), LATER)).ok).toBe(true);
    expect(stored(a.db)).toEqual({ checkIn: "3m", lastGotAt: "2026-11-02T08:00:00.000Z" });
    const again = await unpack((await takeBackup(backupRepository(a.db), a.dir, LATER)).bytes);
    expect(again.json.definitions[0]).toMatchObject({ checkIn: "3m", lastGotAt: "2026-11-02T08:00:00.000Z" });
    expect(again.json.definitions[0]).not.toHaveProperty("skipShopping");

    const older = sampleBackup() as unknown as { definitions: Record<string, unknown>[] };
    delete older.definitions[0]!.checkIn;
    delete older.definitions[0]!.lastGotAt;
    older.definitions[0]!.skipShopping = true;
    const b = dataDir();
    expect((await restoreBackup(backupRepository(b.db), b.dir, await zipOf(older), LATER)).ok).toBe(true);
    expect(stored(b.db)).toEqual({ checkIn: "never", lastGotAt: null });
  });

  test("an ingredient's picture travels with it, and a backup from before pictures restores the ingredient with none", async () => {
    const a = await sampleHousehold();
    const image = `${IDS.butter}.webp`;
    a.db.run("UPDATE ingredient_definition SET image = ? WHERE id = ?", [image, IDS.butter]);
    await put(a.dir, `images/ingredients/${image}`, PNG_BYTES);
    const backup = await takeBackup(backupRepository(a.db), a.dir, FIRST);
    const { json, files } = await unpack(backup.bytes);
    expect(json.definitions.find((definition) => definition.id === IDS.butter)?.image).toBe(`images/ingredients/${image}`);
    expect(files.has(`images/ingredients/${image}`)).toBe(true);

    const b = dataDir();
    expect((await restoreBackup(backupRepository(b.db), b.dir, backup.bytes, LATER)).ok).toBe(true);
    const stored = (db: Database) => db.query("SELECT image FROM ingredient_definition WHERE id = ?").get(IDS.butter);
    expect(stored(b.db)).toEqual({ image });
    expect(existsSync(join(b.dir, "images/ingredients", image))).toBe(true);

    for (const definition of json.definitions as unknown as Record<string, unknown>[]) delete definition.image;
    const older = await writeZip([
      { name: BACKUP_JSON, bytes: new TextEncoder().encode(JSON.stringify(json)) },
      ...[...files].filter(([name]) => name.startsWith("images/")).map(([name, bytes]) => ({ name, bytes })),
    ]);
    const c = dataDir();
    expect((await restoreBackup(backupRepository(c.db), c.dir, older, LATER)).ok).toBe(true);
    expect(stored(c.db)).toEqual({ image: null });
  });

  test("a household made through the repositories comes back as it was, lastMade included", async () => {
    const a = dataDir();
    const sample = seedSample(a.db).recipes;
    const cooked = sample.find((recipe) => recipe.lastMade !== null)!;
    const backup = await takeBackup(backupRepository(a.db), a.dir, FIRST);

    const b = dataDir();
    expect((await restoreBackup(backupRepository(b.db), b.dir, backup.bytes, LATER)).ok).toBe(true);

    const again = await unpack((await takeBackup(backupRepository(b.db), b.dir, LATER)).bytes);
    expect(withoutTakenAt(again.json)).toEqual(withoutTakenAt((await unpack(backup.bytes)).json));
    expect(recipeRepository(b.db).get(cooked.slug)).toEqual(recipeRepository(a.db).get(cooked.slug));
  });

  test("the database and the photos as they were are kept beside each other", async () => {
    const a = await sampleHousehold();
    const backup = await takeBackup(backupRepository(a.db), a.dir, FIRST);
    const b = dataDir();
    seedSample(b.db);
    await put(b.dir, "images/stray.png", PNG_BYTES);
    const restored = await restoreBackup(backupRepository(b.db), b.dir, backup.bytes, LATER);
    expect(restored.ok && restored.snapshot).toBe(join(b.dir, "backups", "garnish-pre-restore-20261007-103000.db"));
    expect(await Bun.file(join(b.dir, "backups", "garnish-pre-restore-20261007-103000-images", "stray.png")).bytes()).toEqual(PNG_BYTES);
    const kept = openDatabase(join(b.dir, "backups", "garnish-pre-restore-20261007-103000.db"));
    try {
      expect(recipeRepository(kept).query({ by: "filter", sort: "name", dir: "asc" }).length).toBeGreaterThan(0);
      expect(recipeRepository(kept).get("hollandaise")).toBeNull();
    } finally {
      kept.close();
    }
  });
});

describe("what is refused, leaving everything as it was", () => {
  async function refused(bytes: Uint8Array): Promise<string[]> {
    const b = dataDir();
    seedSample(b.db);
    await put(b.dir, "images/stray.png", PNG_BYTES);
    const before = backupRepository(b.db).read();
    const result = await restoreBackup(backupRepository(b.db), b.dir, bytes, LATER);
    expect(backupRepository(b.db).read()).toEqual(before);
    expect(existsSync(join(b.dir, "images/stray.png"))).toBe(true);
    expect(existsSync(join(b.dir, "backups"))).toBe(false);
    return result.ok ? [] : result.problems;
  }

  const zipOf = (json: unknown, images: string[] = []) =>
    writeZip([{ name: BACKUP_JSON, bytes: new TextEncoder().encode(JSON.stringify(json)) }, ...images.map((name) => ({ name, bytes: PNG_BYTES }))]);
  const allImages = [`images/${IDS.recipe}.png`, `images/steps/${IDS.step}.png`, `images/timeline/${IDS.event}.png`];

  test("a dangling definitionId", async () => {
    const backup = sampleBackup();
    backup.recipes[0]!.parts[0]!.ingredients[0]!.definitionId = "99999999-0000-4000-8000-000000000000";
    expect(await refused(await zipOf(backup, allImages))).toEqual([
      "recipes[0].parts[0].ingredients[0].definitionId: definition 99999999-0000-4000-8000-000000000000 is not in the backup",
    ]);
  });

  test("a range whose upper amount is not above its lower one", async () => {
    const backup = sampleBackup();
    backup.recipes[0]!.parts[0]!.ingredients[0]!.quantityMax = 150;
    expect(await refused(await zipOf(backup, allImages))).toEqual([
      "recipes[0].parts[0].ingredients[0].quantityMax: a range's upper amount is above its lower one",
    ]);
  });

  test("an image named but not in the zip", async () => {
    expect(await refused(await zipOf(sampleBackup(), allImages.slice(1)))).toEqual([`images/${IDS.recipe}.png is named in garnish.json but is not in the zip`]);
  });

  test("a file that is not a backup", async () => {
    expect(await refused(new TextEncoder().encode("{}"))).toEqual(["This is not a garnish backup: a backup is a .zip file"]);
    expect(await refused(await writeZip([{ name: "database.json", bytes: new TextEncoder().encode("{}") }]))).toEqual([
      "This is not a garnish backup: it has no garnish.json",
    ]);
    expect(await refused(await writeZip([{ name: BACKUP_JSON, bytes: new TextEncoder().encode("{") }]))).toEqual(["garnish.json is not valid JSON"]);
  });
});

describe("what a restore leaves behind", () => {
  test("a missing photo is listed in the zip, so the gap is seen", async () => {
    const { dir, db } = await sampleHousehold();
    rmSync(join(dir, `images/steps/${IDS.step}.png`));
    const { files } = await unpack((await takeBackup(backupRepository(db), dir, FIRST)).bytes);
    expect(new TextDecoder().decode(files.get(MISSING_IMAGES_FILE)!)).toBe(`images/steps/${IDS.step}.png\n`);
  });

  test("no list when nothing is missing", async () => {
    const { dir, db } = await sampleHousehold();
    const { files } = await unpack((await takeBackup(backupRepository(db), dir, FIRST)).bytes);
    expect(files.has(MISSING_IMAGES_FILE)).toBe(false);
  });

  test("with no images folder, an empty one is still kept beside the snapshot, so undoing by hand works", async () => {
    const a = await sampleHousehold();
    const backup = await takeBackup(backupRepository(a.db), a.dir, FIRST);
    const b = dataDir();
    expect(existsSync(join(b.dir, "images"))).toBe(false);
    const restored = await restoreBackup(backupRepository(b.db), b.dir, backup.bytes, LATER);
    expect(restored.ok).toBe(true);
    const kept = join(b.dir, "backups", "garnish-pre-restore-20261007-103000-images");
    expect(existsSync(kept)).toBe(true);
    expect(readdirSync(kept)).toEqual([]);
  });

  test("two restores in the same second each keep their own snapshot", async () => {
    const a = await sampleHousehold();
    const backup = await takeBackup(backupRepository(a.db), a.dir, FIRST);
    const b = dataDir();
    const first = await restoreBackup(backupRepository(b.db), b.dir, backup.bytes, LATER);
    const second = await restoreBackup(backupRepository(b.db), b.dir, backup.bytes, LATER);
    expect(first.ok && first.snapshot).toBe(join(b.dir, "backups", "garnish-pre-restore-20261007-103000.db"));
    expect(second.ok && second.snapshot).toBe(join(b.dir, "backups", "garnish-pre-restore-20261007-103000-1.db"));
    expect(existsSync(join(b.dir, "backups", "garnish-pre-restore-20261007-103000-1-images"))).toBe(true);
  });

  test("a failure as the tables are replaced puts the photos back, so they still match the database", async () => {
    const a = await sampleHousehold();
    const backup = await takeBackup(backupRepository(a.db), a.dir, FIRST);
    const b = dataDir();
    await put(b.dir, "images/stray.png", PNG_BYTES);
    const repo = backupRepository(b.db);
    const failing = {
      ...repo,
      replace: () => {
        throw new Error("disk full");
      },
    };
    await expect(restoreBackup(failing, b.dir, backup.bytes, LATER)).rejects.toThrow("disk full");
    expect(existsSync(join(b.dir, "images", "stray.png"))).toBe(true);
    expect(readdirSync(b.dir).filter((name) => name.startsWith("images."))).toEqual([]);
  });

  test("a cooking session in progress ends, and the restore generation counts on", async () => {
    const a = await sampleHousehold();
    const backup = await takeBackup(backupRepository(a.db), a.dir, FIRST);
    const b = dataDir();
    seedSample(b.db);
    const recipe = recipeRepository(b.db).get("lemon-tart")!;
    b.db.run("INSERT INTO cook_session (id, recipe_id) VALUES (?, ?)", ["99999999-1111-4111-8111-111111111111", recipe.id]);
    const repo = backupRepository(b.db);
    expect(repo.generation()).toBe(0);
    await restoreBackup(repo, b.dir, backup.bytes, LATER);
    expect(b.db.query<{ n: number }, []>("SELECT count(*) AS n FROM cook_session").get()!.n).toBe(0);
    expect(repo.generation()).toBe(1);
    await restoreBackup(repo, b.dir, backup.bytes, LATER);
    expect(repo.generation()).toBe(2);
  });

  test("only the newest restore snapshots are kept, and nothing put there by hand is touched", async () => {
    const a = await sampleHousehold();
    const backup = await takeBackup(backupRepository(a.db), a.dir, FIRST);
    const b = dataDir();
    await put(b.dir, "backups/my-own.db", PNG_BYTES);
    await put(b.dir, "backups/garnish-backup-20200101-000000.zip", PNG_BYTES);
    for (let i = 0; i < 12; i++) await restoreBackup(backupRepository(b.db), b.dir, backup.bytes, new Date(LATER.getTime() + i * 1000));
    const names = readdirSync(join(b.dir, "backups"));
    expect(names.filter((name) => name.endsWith(".db") && name.startsWith("garnish-pre-restore-"))).toHaveLength(10);
    expect(names.filter((name) => name.endsWith("-images"))).toHaveLength(10);
    expect(names).not.toContain("garnish-pre-restore-20261007-103000.db");
    expect(names).toContain("my-own.db");
    expect(names).toContain("garnish-backup-20200101-000000.zip");
  });
});
