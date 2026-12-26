import { Database } from "bun:sqlite";
import { copyFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterEach, expect, inject, test } from "vitest";
import { openDatabase } from "../../../../src/db/connection/open";
import { backupRepository } from "../../../../src/db/models/backup/repo";
import { unitRepository } from "../../../../src/db/models/unit/repo";
import { backupsDir } from "../../../../src/server/core/boot";

const snapshot = (db: Database, dir: string, now?: Date) => backupRepository(db).snapshot(dir, now);

const scratch: string[] = [];
afterEach(() => {
  for (const dir of scratch.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function tmp(prefix = "garnish-backup-"): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  scratch.push(dir);
  return dir;
}

/** A real on-disk database with the full migration set and one unit row. */
async function sourceDb(): Promise<{ db: Database; path: string }> {
  const path = join(tmp(), "garnish.db");
  copyFileSync(inject("templates").migrated, path);
  const db = openDatabase(path);
  unitRepository(db).create({ name: "gram", pluralName: "grams", abbreviation: "g", useAbbreviation: true, fraction: false });
  return { db, path };
}

const journalMode = (db: Database) => db.query<{ journal_mode: string }, []>("PRAGMA journal_mode").get()!.journal_mode;
const unitNames = (db: Database) =>
  db
    .query<{ name: string }, []>("SELECT name FROM unit ORDER BY name")
    .all()
    .map((r) => r.name);

test("backupsDir sits inside the data dir", () => {
  expect(backupsDir("/srv/garnish")).toBe("/srv/garnish/backups");
});

test("snapshot writes a readable copy into a directory it creates", async () => {
  const { db } = await sourceDb();
  const dir = join(tmp(), "nested", "backups");
  expect(existsSync(dir)).toBe(false);

  const path = snapshot(db, dir, new Date("2026-09-10T03:04:05Z"));

  expect(path).toBe(join(dir, "garnish-pre-restore-20260910-030405.db"));
  expect(existsSync(path)).toBe(true);

  const copy = new Database(path, { readonly: true, strict: true });
  try {
    expect(unitNames(copy)).toEqual(["gram"]);
    expect(copy.query<{ n: number }, []>("SELECT count(*) AS n FROM migration").get()!.n).toBeGreaterThan(0);
  } finally {
    copy.close();
  }
  db.close();
});

test("two snapshots a second apart get distinct names", async () => {
  const { db } = await sourceDb();
  const dir = join(tmp(), "backups");
  const first = snapshot(db, dir, new Date("2026-09-10T03:04:05Z"));
  const second = snapshot(db, dir, new Date("2026-09-10T03:04:06Z"));
  expect(first).not.toBe(second);
  expect(basename(first)).toBe("garnish-pre-restore-20260910-030405.db");
  expect(basename(second)).toBe("garnish-pre-restore-20260910-030406.db");
  expect(existsSync(first)).toBe(true);
  expect(existsSync(second)).toBe(true);
  db.close();
});

test("snapshot leaves the source untouched", async () => {
  const { db, path } = await sourceDb();
  const before = { journal: journalMode(db), units: unitNames(db) };
  expect(before.journal).toBe("wal");

  snapshot(db, join(tmp(), "backups"));

  expect(journalMode(db)).toBe(before.journal);
  expect(unitNames(db)).toEqual(before.units);
  unitRepository(db).create({ name: "litre", pluralName: "litres", abbreviation: "l", useAbbreviation: true, fraction: false });
  expect(unitNames(db)).toEqual(["gram", "litre"]);
  db.close();

  const reopened = openDatabase(path);
  try {
    expect(journalMode(reopened)).toBe("wal");
    expect(unitNames(reopened)).toEqual(["gram", "litre"]);
  } finally {
    reopened.close();
  }
});

test("two snapshots in the same second never overwrite each other: the second is numbered", async () => {
  const { db } = await sourceDb();
  const dir = join(tmp(), "backups");
  const at = new Date("2026-09-10T03:04:05Z");
  const first = snapshot(db, dir, at);
  const second = snapshot(db, dir, at);
  const third = snapshot(db, dir, at);
  expect([first, second, third].map((path) => basename(path))).toEqual([
    "garnish-pre-restore-20260910-030405.db",
    "garnish-pre-restore-20260910-030405-1.db",
    "garnish-pre-restore-20260910-030405-2.db",
  ]);
  for (const path of [first, second, third]) expect(existsSync(path)).toBe(true);
  db.close();
});
