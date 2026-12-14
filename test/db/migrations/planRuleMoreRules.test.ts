// 046_plan_rule_more_rules.sql widens plan_rule's types for the two new rules
// (decisions.md row 269): the rows there were stay as they were, and a
// `disliked` or `leftovers` row can be written.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { openDatabase } from "../../../src/db/connection/open";
import { MIGRATIONS_DIR, migrate } from "../../../src/db/migrations/migrate";

test("the rows there were are kept, and the new types can be stored", () => {
  const db = openDatabase(":memory:");
  const before = Object.fromEntries(
    readdirSync(MIGRATIONS_DIR)
      .filter((file) => /^\d{3}_.+\.sql$/.test(file) && file < "046")
      .map((file) => [file, readFileSync(join(MIGRATIONS_DIR, file), "utf8")])
  );
  migrate(db, { sources: before });
  db.prepare("INSERT INTO plan_rule (type, position, params, enabled) VALUES (?, ?, ?, ?)").run("cap", 3, '{"layer":"cuisine","max":1,"points":-200}', 0);
  expect(() => db.prepare("INSERT INTO plan_rule (type, position, params) VALUES ('leftovers', 11, '{}')").run()).toThrow();

  migrate(db);

  expect(db.query("SELECT type, position, params, enabled FROM plan_rule").all()).toEqual([
    { type: "cap", position: 3, params: '{"layer":"cuisine","max":1,"points":-200}', enabled: 0 },
  ]);
  const insert = db.prepare("INSERT INTO plan_rule (type, position, params) VALUES (?, ?, ?)");
  insert.run("leftovers", 11, '{"servings":6,"points":100}');
  insert.run("disliked", 10, '{"points":-100}');
  expect(() => insert.run("nonsense", 12, "{}")).toThrow();
});
