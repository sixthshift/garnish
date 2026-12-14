// 045_plan_rule_signed_points.sql stores a broken rule's cost as the negative
// number it counts as (decisions.md row 268): a saved `penalty` of 500 becomes
// `points` of -500, the rule's other settings kept, and an extra's points and a
// row from before penalties untouched.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { openDatabase } from "../../../src/db/connection/open";
import { MIGRATIONS_DIR, migrate } from "../../../src/db/migrations/migrate";

test("a saved penalty becomes negative points; extras and rows without one are left as they were", () => {
  const db = openDatabase(":memory:");
  const before = Object.fromEntries(
    readdirSync(MIGRATIONS_DIR)
      .filter((file) => /^\d{3}_.+\.sql$/.test(file) && file < "045")
      .map((file) => [file, readFileSync(join(MIGRATIONS_DIR, file), "utf8")])
  );
  migrate(db, { sources: before });
  const insert = db.prepare("INSERT INTO plan_rule (type, position, params, enabled) VALUES (?, ?, ?, 1)");
  insert.run("cap", 3, JSON.stringify({ layer: "cuisine", max: 3, penalty: 400 }));
  insert.run("recent", 1, JSON.stringify({ weeks: 2, favourites: true, penalty: 0 }));
  insert.run("new", 4, JSON.stringify({ max: 1 }));
  insert.run("season", 7, JSON.stringify({ points: 25 }));

  migrate(db);

  const params = Object.fromEntries(
    db
      .query<{ type: string; params: string }, []>("SELECT type, params FROM plan_rule")
      .all()
      .map((row) => [row.type, JSON.parse(row.params)])
  );
  expect(params).toEqual({
    cap: { layer: "cuisine", max: 3, points: -400 },
    recent: { weeks: 2, favourites: true, points: 0 },
    new: { max: 1 },
    season: { points: 25 },
  });
});
