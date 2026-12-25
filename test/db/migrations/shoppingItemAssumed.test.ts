// 050_shopping_item_assumed.sql: an on-hand definition's ticked line was on the list to see, not to buy.
import { Database } from "bun:sqlite";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { MIGRATIONS_DIR } from "../../../src/db/migrations/migrate";

test("a never food's ticked line becomes assumed; a line in the trolley and a line to buy do not", () => {
  const db = new Database(":memory:");
  db.exec("CREATE TABLE food (id TEXT PRIMARY KEY, check_in TEXT)");
  db.exec("CREATE TABLE shopping_item (id TEXT PRIMARY KEY, food_id TEXT, ticked INTEGER NOT NULL DEFAULT 0)");
  db.exec("INSERT INTO food VALUES ('salt', 'never'), ('milk', NULL)");
  db.exec("INSERT INTO shopping_item VALUES ('a', 'salt', 1), ('b', 'salt', 0), ('c', 'milk', 1), ('d', NULL, 1)");

  db.exec(readFileSync(join(MIGRATIONS_DIR, "050_shopping_item_assumed.sql"), "utf8"));

  expect(db.query("SELECT id, assumed, got_before AS gotBefore FROM shopping_item ORDER BY id").all()).toEqual([
    { id: "a", assumed: 1, gotBefore: null },
    { id: "b", assumed: 0, gotBefore: null },
    { id: "c", assumed: 0, gotBefore: null },
    { id: "d", assumed: 0, gotBefore: null },
  ]);
});
