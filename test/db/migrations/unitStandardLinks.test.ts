// 039_unit_standard_links.sql gives an older database's seeded metric units their standard links,
// where the unit still has its seeded name, no link of its own, and its base unit is still there.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { openDatabase } from "../../../src/db/connection/open";
import { MIGRATIONS_DIR, migrate } from "../../../src/db/migrations/migrate";

test("the seeded units get their links; a link the household set, and a unit with no base, are left alone", () => {
  const db = openDatabase(":memory:");
  const before = Object.fromEntries(
    readdirSync(MIGRATIONS_DIR)
      .filter((file) => /^\d{3}_.+\.sql$/.test(file) && file < "039")
      .map((file) => [file, readFileSync(join(MIGRATIONS_DIR, file), "utf8")])
  );
  migrate(db, { sources: before });
  const insert = db.prepare("INSERT INTO unit (id, name, standard_quantity, standard_unit_id) VALUES (?, ?, ?, ?)");
  insert.run("g", "gram", null, null);
  insert.run("kg", "Kilogram", null, null);
  insert.run("ml", "millilitre", null, null);
  insert.run("tsp", "teaspoon", null, null);
  insert.run("cup", "cup", 240, "ml");
  insert.run("lb", "pound", null, null);
  db.run("DELETE FROM unit WHERE id = 'g'");
  insert.run("g2", "grams", null, null);

  migrate(db);

  expect(db.query("SELECT id, standard_quantity AS q, standard_unit_id AS base FROM unit ORDER BY id").all()).toEqual([
    { id: "cup", q: 240, base: "ml" },
    { id: "g2", q: null, base: null },
    { id: "kg", q: null, base: null },
    { id: "lb", q: null, base: null },
    { id: "ml", q: null, base: null },
    { id: "tsp", q: 5, base: "ml" },
  ]);
});

test("a kilogram beside a gram is linked to it", () => {
  const db = openDatabase(":memory:");
  const before = Object.fromEntries(
    readdirSync(MIGRATIONS_DIR)
      .filter((file) => /^\d{3}_.+\.sql$/.test(file) && file < "039")
      .map((file) => [file, readFileSync(join(MIGRATIONS_DIR, file), "utf8")])
  );
  migrate(db, { sources: before });
  db.run("INSERT INTO unit (id, name) VALUES ('g', 'gram'), ('kg', 'kilogram'), ('l', 'litre'), ('ml', 'Millilitre')");
  migrate(db);
  expect(db.query("SELECT id, standard_quantity AS q, standard_unit_id AS base FROM unit WHERE id IN ('kg', 'l') ORDER BY id").all()).toEqual([
    { id: "kg", q: 1000, base: "g" },
    { id: "l", q: 1000, base: "ml" },
  ]);
});
