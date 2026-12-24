// 056_style_rule_dropped.sql drops the house style's statements, and what the
// household wrote is still in the copy taken before it ran.
import { Database } from "bun:sqlite";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, test } from "vitest";
import { listMigrations, MIGRATIONS_DIR, migrate } from "../../../src/db/migrations/migrate";

const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

const sources = (upTo: number) =>
  Object.fromEntries(
    listMigrations()
      .filter((m) => m.id <= upTo)
      .map((m) => [m.file, readFileSync(join(MIGRATIONS_DIR, m.file), "utf8")])
  );

test("the statements are dropped, and are in the copy of the database taken first", () => {
  const backups = mkdtempSync(join(tmpdir(), "garnish-style-rule-"));
  dirs.push(backups);
  const db = new Database(":memory:");
  migrate(db, { sources: sources(55), copyTo: backups });
  db.run("INSERT INTO style_rule (id, position, text) VALUES ('mine', 0, 'Say please.')");
  expect(readdirSync(backups)).toEqual([]);

  expect(migrate(db, { sources: sources(56), copyTo: backups }).map((m) => m.id)).toEqual([56]);
  expect(db.query("SELECT name FROM sqlite_master WHERE name = 'style_rule'").all()).toEqual([]);

  const [copy] = readdirSync(backups);
  expect(copy).toMatch(/^garnish-pre-migrate-055-to-056-/);
  const before = new Database(join(backups, copy!), { readonly: true });
  expect(before.query("SELECT text FROM style_rule").all()).toEqual([{ text: "Say please." }]);
  before.close();
  db.close();
});
