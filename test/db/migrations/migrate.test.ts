import type { Database } from "bun:sqlite";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { DB_FILE, databasePath, openDatabase } from "../../../src/db/connection/open";
import { appliedMigrations, listMigrations, listMigrationsFrom, MIGRATIONS_DIR, migrate, parseMigrationFile } from "../../../src/db/migrations/migrate";

const scratch: string[] = [];
afterEach(() => {
  for (const dir of scratch.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function tmp(prefix = "garnish-migrate-"): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  scratch.push(dir);
  return dir;
}

function migrationsDir(files: Record<string, string>): string {
  const dir = tmp();
  for (const [name, sql] of Object.entries(files)) writeFileSync(join(dir, name), sql);
  return dir;
}

const TWO = {
  "001_recipe.sql": "CREATE TABLE recipe (id TEXT PRIMARY KEY, name TEXT NOT NULL);",
  "002_tag.sql":
    "CREATE TABLE tag (id TEXT PRIMARY KEY, name TEXT NOT NULL);\n" +
    "CREATE TABLE recipe_tag (recipe_id TEXT REFERENCES recipe(id) ON DELETE CASCADE, tag_id TEXT REFERENCES tag(id));",
};

function tables(db: Database): string[] {
  return db
    .query<{ name: string }, []>("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
    .all()
    .map((r) => r.name);
}

test("parseMigrationFile accepts NNN_name.sql and rejects everything else", () => {
  expect(parseMigrationFile("001_init.sql")).toEqual({ id: 1, name: "init", file: "001_init.sql" });
  expect(parseMigrationFile("0042_add_aisle_2.sql")).toEqual({ id: 42, name: "add_aisle_2", file: "0042_add_aisle_2.sql" });
  expect(parseMigrationFile("01_short.sql")).toBeNull();
  expect(parseMigrationFile("001-init.sql")).toBeNull();
  expect(parseMigrationFile("001_Init.sql")).toBeNull();
  expect(parseMigrationFile("001_init.txt")).toBeNull();
  expect(parseMigrationFile(".gitkeep")).toBeNull();
  expect(parseMigrationFile("README.md")).toBeNull();
});

test("listMigrations sorts by id and ignores other files", () => {
  const dir = migrationsDir({
    "010_c.sql": "",
    "002_b.sql": "",
    "notes.md": "",
    "001_a.sql": "",
  });
  expect(listMigrations(dir).map((m) => m.file)).toEqual(["001_a.sql", "002_b.sql", "010_c.sql"]);
});

test("listMigrations throws on duplicate ids", () => {
  const dir = migrationsDir({ "001_a.sql": "", "001_b.sql": "" });
  expect(() => listMigrations(dir)).toThrow(/Duplicate migration id 1/);
});

test("migrate applies in order on :memory:, second run is a no-op", async () => {
  const dir = migrationsDir(TWO);
  const db = openDatabase(":memory:");

  const first = migrate(db, { migrationsDir: dir });
  expect(first.map((m) => m.file)).toEqual(["001_recipe.sql", "002_tag.sql"]);
  expect(tables(db)).toEqual(["migration", "recipe", "recipe_tag", "tag"]);
  expect([...appliedMigrations(db)]).toEqual([
    [1, "recipe"],
    [2, "tag"],
  ]);

  const second = migrate(db, { migrationsDir: dir });
  expect(second).toEqual([]);
  expect(tables(db)).toEqual(["migration", "recipe", "recipe_tag", "tag"]);
  expect(db.query<{ n: number }, []>("SELECT count(*) AS n FROM migration").get()?.n).toBe(2);
});

test("migrate applies only migrations newer than those recorded", async () => {
  const dir = migrationsDir({ "001_recipe.sql": TWO["001_recipe.sql"] });
  const db = openDatabase(":memory:");
  migrate(db, { migrationsDir: dir });

  writeFileSync(join(dir, "002_tag.sql"), TWO["002_tag.sql"]);
  const applied = migrate(db, { migrationsDir: dir });
  expect(applied.map((m) => m.id)).toEqual([2]);
  expect(tables(db)).toContain("tag");
});

test("a failing migration rolls back and records nothing", async () => {
  const dir = migrationsDir({
    "001_recipe.sql": TWO["001_recipe.sql"],
    "002_bad.sql": "CREATE TABLE tag (id TEXT PRIMARY KEY);\nTHIS IS NOT SQL;",
  });
  const db = openDatabase(":memory:");

  expect(() => migrate(db, { migrationsDir: dir })).toThrow();
  expect(tables(db)).toEqual(["migration", "recipe"]);
  expect([...appliedMigrations(db).keys()]).toEqual([1]);
});

test("migrate refuses a database recorded ahead of, or differently from, the files", async () => {
  const dir = migrationsDir(TWO);
  const db = openDatabase(":memory:");
  migrate(db, { migrationsDir: dir });

  rmSync(join(dir, "002_tag.sql"));
  expect(() => migrate(db, { migrationsDir: dir })).toThrow(/migrations this version of garnish does not know \(002_tag\)/);

  writeFileSync(join(dir, "002_label.sql"), TWO["002_tag.sql"]);
  expect(() => migrate(db, { migrationsDir: dir })).toThrow(/recorded as "tag"/);
});

test("openDatabase creates the file with WAL and foreign keys on", () => {
  const dir = tmp();
  const path = databasePath(dir);
  expect(path).toBe(join(dir, DB_FILE));
  expect(existsSync(path)).toBe(false);

  const db = openDatabase(path);
  expect(existsSync(path)).toBe(true);
  expect(db.query<{ journal_mode: string }, []>("PRAGMA journal_mode").get()?.journal_mode).toBe("wal");
  expect(db.query<{ foreign_keys: number }, []>("PRAGMA foreign_keys").get()?.foreign_keys).toBe(1);
  db.close();
});

test("foreign keys are enforced on an opened database", async () => {
  const db = openDatabase(":memory:");
  migrate(db, { migrationsDir: migrationsDir(TWO) });
  expect(() => db.run("INSERT INTO recipe_tag (recipe_id, tag_id) VALUES ('nope', 'nope')")).toThrow(/FOREIGN KEY/);
});

test("the default migrations directory resolves and applies cleanly twice", async () => {
  expect(existsSync(MIGRATIONS_DIR)).toBe(true);
  const db = openDatabase(":memory:");
  const first = migrate(db);
  const second = migrate(db);
  expect(second).toEqual([]);
  expect(appliedMigrations(db).size).toBe(first.length);
});

test("listMigrationsFrom works on names alone, ignoring non-migrations", () => {
  const found = listMigrationsFrom(["002_tag.sql", "notes.txt", "001_recipe.sql", "README.md"]);
  expect(found.map((m) => m.file)).toEqual(["001_recipe.sql", "002_tag.sql"]);
  expect(() => listMigrationsFrom(["001_a.sql", "001_b.sql"])).toThrow(/Duplicate migration id 1/);
});

test("migrate accepts bundled sources instead of a directory", async () => {
  const db = openDatabase(":memory:");
  const first = migrate(db, { sources: TWO });
  expect(first.map((m) => m.file)).toEqual(["001_recipe.sql", "002_tag.sql"]);
  expect(tables(db)).toEqual(["migration", "recipe", "recipe_tag", "tag"]);
  expect(migrate(db, { sources: TWO })).toEqual([]);

  const { "002_tag.sql": _dropped, ...onlyOne } = TWO;
  expect(() => migrate(db, { sources: onlyOne })).toThrow(/does not know \(002_tag\)/);
});

describe("the copy taken before migrating", () => {
  const AT = new Date("2026-12-05T01:02:03Z");
  const { "002_tag.sql": _second, ...ONE } = TWO;

  test("an existing database is copied to backups/ before a pending migration, named for the step", () => {
    const backups = join(tmp(), "backups");
    const path = join(tmp(), DB_FILE);
    const db = openDatabase(path);
    migrate(db, { sources: ONE, copyTo: backups, now: AT });
    expect(existsSync(backups)).toBe(false); // a new database has nothing to keep
    db.run("INSERT INTO recipe (id, name) VALUES ('r1', 'Soup')");

    migrate(db, { sources: TWO, copyTo: backups, now: AT });
    const copy = join(backups, "garnish-pre-migrate-001-to-002-20261205-010203.db");
    expect(readdirSync(backups)).toEqual(["garnish-pre-migrate-001-to-002-20261205-010203.db"]);
    const old = openDatabase(copy);
    try {
      expect(tables(old)).toEqual(["migration", "recipe"]);
      expect(old.query<{ name: string }, []>("SELECT name FROM recipe").all()).toEqual([{ name: "Soup" }]);
    } finally {
      old.close();
    }

    migrate(db, { sources: TWO, copyTo: backups, now: AT });
    expect(readdirSync(backups)).toHaveLength(1); // nothing pending, no copy
    db.close();
  });

  test("an older build on a newer database fails naming the copy to put back", () => {
    const backups = join(tmp(), "backups");
    const db = openDatabase(join(tmp(), DB_FILE));
    migrate(db, { sources: ONE, copyTo: backups, now: AT });
    migrate(db, { sources: TWO, copyTo: backups, now: AT });
    expect(() => migrate(db, { sources: ONE, copyTo: backups })).toThrow(
      `replace garnish.db with the copy taken before those migrations: ${join(backups, "garnish-pre-migrate-001-to-002-20261205-010203.db")}`
    );
    db.close();
  });

  test("only the newest five copies are kept", () => {
    const backups = join(tmp(), "backups");
    mkdirSync(backups);
    for (let i = 0; i < 7; i++) writeFileSync(join(backups, `garnish-pre-migrate-000-to-001-2026120${i}-000000.db`), "");
    writeFileSync(join(backups, "notes.txt"), "mine");
    const db = openDatabase(join(tmp(), DB_FILE));
    migrate(db, { sources: ONE });
    migrate(db, { sources: TWO, copyTo: backups, now: AT });
    const names = readdirSync(backups).sort();
    expect(names.filter((name) => name.startsWith("garnish-pre-migrate-"))).toHaveLength(5);
    expect(names).toContain("garnish-pre-migrate-001-to-002-20261205-010203.db");
    expect(names).not.toContain("garnish-pre-migrate-000-to-001-20261200-000000.db");
    expect(names).toContain("notes.txt");
    db.close();
  });

  const BROKEN = { ...TWO, "003_broken.sql": "CREATE TABLE recipe (id TEXT);" };
  const preMigrate = (dir: string) => (existsSync(dir) ? readdirSync(dir).filter((name) => name.startsWith("garnish-pre-migrate-")) : []);

  test("an update that half applies and then fails start after start keeps the copy from before it, and adds none", () => {
    const backups = join(tmp(), "backups");
    const db = openDatabase(join(tmp(), DB_FILE));
    migrate(db, { sources: ONE });
    db.run("INSERT INTO recipe (id, name) VALUES ('r1', 'Soup')");

    // 002 applies and 003 fails; the server then tries the start again and again.
    for (let attempt = 0; attempt < 8; attempt++) {
      const now = new Date(AT.getTime() + attempt * 30_000);
      expect(() => migrate(db, { sources: BROKEN, copyTo: backups, now })).toThrow(/already exists/);
    }
    expect(preMigrate(backups)).toEqual(["garnish-pre-migrate-001-to-003-20261205-010203.db"]);

    // The older build still finds it.
    expect(() => migrate(db, { sources: ONE, copyTo: backups })).toThrow("garnish-pre-migrate-001-to-003-20261205-010203.db");
    db.close();
  });

  test("an update whose first migration fails leaves no copy: the database is as it was, and earlier updates' copies stay", () => {
    const backups = join(tmp(), "backups");
    mkdirSync(backups);
    for (let i = 0; i < 5; i++) writeFileSync(join(backups, `garnish-pre-migrate-000-to-001-2026110${i}-000000.db`), "");
    const before = preMigrate(backups).sort();
    const db = openDatabase(join(tmp(), DB_FILE));
    migrate(db, { sources: TWO });

    for (let attempt = 0; attempt < 8; attempt++) {
      const now = new Date(AT.getTime() + attempt * 30_000);
      expect(() => migrate(db, { sources: BROKEN, copyTo: backups, now })).toThrow(/already exists/);
    }
    expect(preMigrate(backups).sort()).toEqual(before);
    expect(tables(db)).toEqual(["migration", "recipe", "recipe_tag", "tag"]);
    db.close();
  });
});
