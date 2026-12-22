// 049_food_check_in.sql: on hand becomes the `never` check-in, and the flag goes.
import { Database } from "bun:sqlite";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { MIGRATIONS_DIR } from "../../../src/db/migrations/migrate";

test("an on-hand food is never checked in on, every other food has no check-in, and the flag is gone", () => {
  const db = new Database(":memory:");
  db.exec("CREATE TABLE food (id TEXT PRIMARY KEY, name TEXT NOT NULL, skip_shopping INTEGER NOT NULL DEFAULT 0 CHECK (skip_shopping IN (0, 1)))");
  db.exec("INSERT INTO food (id, name, skip_shopping) VALUES ('a', 'salt', 1), ('b', 'cumin', 0)");

  db.exec(readFileSync(join(MIGRATIONS_DIR, "049_food_check_in.sql"), "utf8"));

  expect(db.query("SELECT * FROM food ORDER BY id").all()).toEqual([
    { id: "a", name: "salt", check_in: "never", last_got_at: null },
    { id: "b", name: "cumin", check_in: null, last_got_at: null },
  ]);
  expect(() => db.exec("UPDATE food SET check_in = '5m' WHERE id = 'b'")).toThrow();
});
