// 058_ingredient_definition.sql: a food becomes an ingredient definition, and nothing of the household's is lost on the way.
import { Database } from "bun:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { MIGRATIONS_DIR, migrate } from "../../../src/db/migrations/migrate";

const FILE = "058_ingredient_definition.sql";

/** A database as the migration before this one left it. */
function before(): Database {
  const db = new Database(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  const files = readdirSync(MIGRATIONS_DIR).filter((file) => file.endsWith(".sql") && file < FILE);
  migrate(db, { sources: Object.fromEntries(files.map((file) => [file, readFileSync(join(MIGRATIONS_DIR, file), "utf8")])) });
  return db;
}

test("every row keeps its id and what it points at, and no name of the old one is left", () => {
  const db = before();
  db.exec(`
    INSERT INTO unit (id, name) VALUES ('g', 'gram'), ('cup', 'cup');
    INSERT INTO food (id, name, check_in, image) VALUES ('flour', 'plain flour', '3m', 'flour.webp'), ('rice', 'rice', NULL, NULL);
    INSERT INTO food_conversion (id, food_id, unit_id, quantity, to_unit_id, to_quantity) VALUES ('c', 'flour', 'cup', 1, 'g', 125);
    INSERT INTO food_pack (id, food_id, quantity, unit_id, name) VALUES ('p', 'flour', 1000, 'g', 'bag');
    INSERT INTO food_library (food_id, entry) VALUES ('flour', 'wheat-flour');
    INSERT INTO recipe (id, slug, name) VALUES ('r', 'bread', 'Bread');
    INSERT INTO part (id, recipe_id, position, name) VALUES ('main', 'r', 0, '');
    INSERT INTO ingredient (id, part_id, position, food_id, original_text) VALUES ('i', 'main', 0, 'flour', 'flour');
    INSERT INTO shopping_item (id, position, food_id) VALUES ('s', 0, 'flour');
  `);

  migrate(db);

  expect(db.query("SELECT id, name, check_in, image FROM ingredient_definition ORDER BY id").all()).toEqual([
    { id: "flour", name: "plain flour", check_in: "3m", image: "flour.webp" },
    { id: "rice", name: "rice", check_in: null, image: null },
  ]);
  for (const table of ["definition_conversion", "definition_pack", "definition_library", "ingredient", "shopping_item"])
    expect(db.query(`SELECT definition_id FROM ${table}`).all(), table).toEqual([{ definition_id: "flour" }]);
  expect(db.query("SELECT name FROM sqlite_master WHERE name LIKE '%food%' OR sql LIKE '%food%'").all()).toEqual([]);
  expect(db.query("PRAGMA foreign_key_check").all()).toEqual([]);

  // The references still act: what hangs off a definition goes with it, a line that used it stays.
  db.exec("DELETE FROM ingredient_definition WHERE id = 'flour'");
  expect(db.query("SELECT id FROM definition_pack").all()).toEqual([]);
  expect(db.query("SELECT id, definition_id FROM ingredient").all()).toEqual([{ id: "i", definition_id: null }]);
});

test("a cooking session's swaps, taken and offered, say definition; everything else in it is as it was", () => {
  const db = before();
  db.exec("INSERT INTO recipe (id, slug, name) VALUES ('r', 'stew', 'Stew'), ('q', 'soup', 'Soup')");
  const amount = { id: "a", kind: "amount", ingredientId: "i", quantity: 2, summary: "2 not 1" };
  const swap = { id: "b", kind: "swap", ingredientId: "i", food: "carrot", quantity: null, unit: null, summary: "Celery → carrot" };
  const said = { id: "m", role: "cook", text: 'No "food": in here', offers: [], at: "2026-12-01T00:00:00.000Z" };
  const answered = { id: "n", role: "assistant", text: "Use carrot.", offers: [swap, amount], at: "2026-12-01T00:00:01.000Z" };
  const insert = db.prepare("INSERT INTO cook_session (id, recipe_id, adjustments, messages) VALUES (?, ?, ?, ?)");
  insert.run("one", "r", JSON.stringify([amount, swap]), JSON.stringify([said, answered]));
  insert.run("none", "q", "[]", "[]");

  migrate(db);

  const { food, ...rest } = swap;
  const renamed = { ...rest, definition: food };
  const rows = db.query<{ adjustments: string; messages: string }, []>("SELECT adjustments, messages FROM cook_session ORDER BY id DESC").all();
  expect(rows.map((row) => ({ adjustments: JSON.parse(row.adjustments), messages: JSON.parse(row.messages) }))).toEqual([
    { adjustments: [amount, renamed], messages: [said, { ...answered, offers: [renamed, amount] }] },
    { adjustments: [], messages: [] },
  ]);
});
