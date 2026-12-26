// What the real src/db/migrations/*.sql leaves on :memory:: the tables, what
// each refuses, and what it fills in. What a delete takes with it is tested
// where the delete is, in each repository's own test.
import type { Database } from "bun:sqlite";
import { beforeEach, expect, test } from "vitest";
import { migratedDb } from "../../helpers/db";

let db: Database;
beforeEach(async () => {
  db = migratedDb();
});

function tables(): string[] {
  return db
    .query<{ name: string }, []>("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
    .all()
    .map((r) => r.name);
}

function count(table: string, where = "1 = 1", ...params: string[]): number {
  return db.query<{ n: number }, string[]>(`SELECT count(*) AS n FROM ${table} WHERE ${where}`).get(...params)!.n;
}

const ids = {
  recipe: "11111111-1111-4111-8111-111111111111",
  pasta: "33333333-3333-4333-8333-333333333333",
  g: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  butter: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  spaghetti: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  tag: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  produce: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
};

/** A recipe with one part, and one of each thing a row can point at. */
function seedRecipe() {
  db.run("INSERT INTO aisle (id, name, position) VALUES (?, ?, ?)", [ids.produce, "Dairy", 0]);
  db.run("INSERT INTO unit (id, name, abbreviation, use_abbreviation) VALUES (?, ?, ?, ?)", [ids.g, "gram", "g", 1]);
  db.run("INSERT INTO ingredient_definition (id, name, aisle_id) VALUES (?, ?, ?)", [ids.butter, "butter", ids.produce]);
  db.run("INSERT INTO ingredient_definition (id, name, plural_name) VALUES (?, ?, ?)", [ids.spaghetti, "spaghetti", "spaghetti"]);
  db.run("INSERT INTO tag (id, name, slug) VALUES (?, ?, ?)", [ids.tag, "Weeknight", "weeknight"]);
  db.run("INSERT INTO recipe (id, slug, name) VALUES (?, ?, ?)", [ids.recipe, "butter-pasta", "Butter pasta"]);
  db.run("INSERT INTO part (id, recipe_id, position, name) VALUES (?, ?, ?, ?)", [ids.pasta, ids.recipe, 0, "Pasta"]);
}

test("the migrations create every table in reference/data-model.md", () => {
  expect(tables()).toEqual([
    "ai_connection",
    "ai_setting",
    "aisle",
    "alternative",
    "alternative_item",
    "cook_session",
    "definition_conversion",
    "definition_library",
    "definition_pack",
    "diagnostic_event",
    "ingredient",
    "ingredient_definition",
    "mcp_pairing",
    "meal_plan_entry",
    "migration",
    "notebook_note",
    "oauth_client",
    "oauth_grant",
    "oauth_token",
    "part",
    "plan_auto",
    "plan_rule",
    "plan_suggestion",
    "push_subscription",
    "push_vapid",
    "recipe",
    "recipe_facet",
    "recipe_note",
    "recipe_tag",
    "restore_generation",
    "seed_batch",
    "shopping_item",
    "shopping_item_source",
    "step",
    "step_ingredient",
    "tag",
    "timeline_event",
    "timer_alarm",
    "unit",
  ]);
  expect(db.query<{ ok: string | null }, []>("PRAGMA foreign_key_check").all()).toEqual([]);
});

test("constraints: unique slug, case-insensitive ingredient/unit/tag/aisle names, boolean flags, required parents", () => {
  seedRecipe();

  expect(() => db.run("INSERT INTO recipe (id, slug, name) VALUES ('r2', 'butter-pasta', 'Dup')")).toThrow(/UNIQUE/);
  expect(() => db.run("INSERT INTO ingredient_definition (id, name) VALUES ('f3', 'Butter')")).toThrow(/UNIQUE/);
  expect(() => db.run("INSERT INTO unit (id, name) VALUES ('u2', 'GRAM')")).toThrow(/UNIQUE/);
  expect(() => db.run("INSERT INTO tag (id, name, slug) VALUES ('t2', 'weeknight', 'other')")).toThrow(/UNIQUE/);
  expect(() => db.run("INSERT INTO aisle (id, name) VALUES ('a2', 'dairy')")).toThrow(/UNIQUE/);
  expect(() => db.run(`INSERT INTO part (id, recipe_id, position) VALUES ('c3', '${ids.recipe}', 0)`)).toThrow(/UNIQUE/);

  expect(() => db.run(`INSERT INTO ingredient (id, part_id, position, fixed) VALUES ('i9', '${ids.pasta}', 9, 2)`)).toThrow(/CHECK/);
  expect(() => db.run("INSERT INTO recipe (id, slug, name, rating) VALUES ('r3', 'r3', 'R3', 6)")).toThrow(/CHECK/);

  expect(() => db.run("INSERT INTO part (id, recipe_id, position) VALUES ('c4', 'missing', 0)")).toThrow(/FOREIGN KEY/);
  expect(() => db.run("INSERT INTO ingredient (id, part_id, position) VALUES ('i4', 'missing', 0)")).toThrow(/FOREIGN KEY/);
  expect(() => db.run(`INSERT INTO ingredient (id, part_id, position, definition_id) VALUES ('i5', '${ids.pasta}', 5, 'missing')`)).toThrow(/FOREIGN KEY/);
  expect(() => db.run(`INSERT INTO part (id, recipe_id, position) VALUES ('c5', NULL, 0)`)).toThrow(/NOT NULL/);
});

test("defaults: description, note, original_text, aliases, flags and when it was made", () => {
  db.run("INSERT INTO recipe (id, slug, name) VALUES ('r', 'r', 'R')");
  db.run("INSERT INTO part (id, recipe_id, position) VALUES ('c', 'r', 0)");
  db.run("INSERT INTO ingredient (id, part_id, position) VALUES ('i', 'c', 0)");
  db.run("INSERT INTO ingredient_definition (id, name) VALUES ('f', 'water')");
  db.run("INSERT INTO unit (id, name) VALUES ('u', 'cup')");

  expect(
    db.query<Record<string, unknown>, []>("SELECT description, image, rating, source_url, servings, yield_quantity, yield_text FROM recipe").get()
  ).toEqual({
    description: "",
    image: null,
    rating: null,
    source_url: null,
    servings: 0,
    yield_quantity: 0,
    yield_text: "",
  });
  const made = db.query<{ created_at: string; updated_at: string }, []>("SELECT created_at, updated_at FROM recipe").get()!;
  expect(made.created_at).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  expect(made.updated_at).toBe(made.created_at);
  expect(db.query<{ name: string }, []>("SELECT name FROM part").get()?.name).toBe("");
  expect(db.query<Record<string, unknown>, []>("SELECT quantity, unit_id, definition_id, note, original_text, fixed FROM ingredient").get()).toEqual({
    quantity: null,
    unit_id: null,
    definition_id: null,
    note: "",
    original_text: "",
    fixed: 0,
  });
  expect(
    db.query<Record<string, unknown>, []>("SELECT plural_name, aliases, aisle_id, recipe_id, check_in, last_got_at FROM ingredient_definition").get()
  ).toEqual({
    plural_name: null,
    aliases: "[]",
    aisle_id: null,
    recipe_id: null,
    check_in: null,
    last_got_at: null,
  });
  expect(db.query<Record<string, unknown>, []>("SELECT abbreviation, use_abbreviation, fraction, standard_quantity, standard_unit_id FROM unit").get()).toEqual(
    {
      abbreviation: "",
      use_abbreviation: 0,
      fraction: 1,
      standard_quantity: null,
      standard_unit_id: null,
    }
  );
});

// --- 002_stage2 -------------------------------------------------------------

test("002 adds recipe.favourite defaulting to 0 and constrained to a boolean", () => {
  db.run("INSERT INTO recipe (id, slug, name) VALUES ('r', 'r', 'R')");
  expect(db.query<{ favourite: number }, []>("SELECT favourite FROM recipe").get()?.favourite).toBe(0);

  db.run("UPDATE recipe SET favourite = 1 WHERE id = 'r'");
  expect(db.query<{ favourite: number }, []>("SELECT favourite FROM recipe").get()?.favourite).toBe(1);
  expect(() => db.run("UPDATE recipe SET favourite = 2 WHERE id = 'r'")).toThrow(/CHECK/);
});

test("timeline_event requires a recipe and a YYYY-MM-DD date, and defaults message and created_at", () => {
  seedRecipe();

  db.run("INSERT INTO timeline_event (id, recipe_id, occurred_on) VALUES (?, ?, ?)", ["ev-1", ids.recipe, "2026-09-01"]);
  const row = db.query<Record<string, unknown>, []>("SELECT * FROM timeline_event").get()!;
  expect(row).toMatchObject({ id: "ev-1", recipe_id: ids.recipe, occurred_on: "2026-09-01", message: "", image: null });
  expect(row.created_at).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);

  expect(() => db.run("INSERT INTO timeline_event (id, recipe_id, occurred_on) VALUES ('ev-2', 'missing', '2026-09-01')")).toThrow(/FOREIGN KEY/);
  expect(() => db.run(`INSERT INTO timeline_event (id, recipe_id, occurred_on) VALUES ('ev-3', '${ids.recipe}', '1 Sep 2026')`)).toThrow(/CHECK/);
  expect(() => db.run(`INSERT INTO timeline_event (id, recipe_id) VALUES ('ev-4', '${ids.recipe}')`)).toThrow(/NOT NULL/);
});

// --- 006_conversions --------------------------------------------------------

test("ingredient_conversion keeps one row per ingredient and pair of units, and refuses the degenerate ones", () => {
  seedRecipe();
  const ml = "ffffffff-ffff-4fff-8fff-ffffffffffff";
  db.run("INSERT INTO unit (id, name, abbreviation) VALUES (?, ?, ?)", [ml, "millilitre", "ml"]);

  db.run("INSERT INTO definition_conversion (id, definition_id, unit_id, quantity, to_unit_id, to_quantity) VALUES (?, ?, ?, ?, ?, ?)", [
    "fc-1",
    ids.butter,
    ml,
    1,
    ids.g,
    0.911,
  ]);
  expect(db.query<Record<string, unknown>, []>("SELECT * FROM definition_conversion").get()).toEqual({
    id: "fc-1",
    definition_id: ids.butter,
    unit_id: ml,
    quantity: 1,
    to_unit_id: ids.g,
    to_quantity: 0.911,
  });

  // Same definition, same pair, again.
  expect(() =>
    db.run("INSERT INTO definition_conversion (id, definition_id, unit_id, quantity, to_unit_id, to_quantity) VALUES (?, ?, ?, ?, ?, ?)", [
      "fc-2",
      ids.butter,
      ml,
      100,
      ids.g,
      91.1,
    ])
  ).toThrow(/UNIQUE/);

  // The same pair for another definition is a different row.
  db.run("INSERT INTO definition_conversion (id, definition_id, unit_id, quantity, to_unit_id, to_quantity) VALUES (?, ?, ?, ?, ?, ?)", [
    "fc-3",
    ids.spaghetti,
    ml,
    1,
    ids.g,
    0.6,
  ]);
  expect(count("definition_conversion")).toBe(2);

  expect(() =>
    db.run(
      `INSERT INTO definition_conversion (id, definition_id, unit_id, quantity, to_unit_id, to_quantity) VALUES ('fc-4', '${ids.butter}', '${ids.g}', 1, '${ids.g}', 1)`
    )
  ).toThrow(/CHECK/);
  expect(() =>
    db.run(
      `INSERT INTO definition_conversion (id, definition_id, unit_id, quantity, to_unit_id, to_quantity) VALUES ('fc-5', '${ids.butter}', '${ml}', 0, '${ids.g}', 1)`
    )
  ).toThrow(/CHECK/);
  expect(() =>
    db.run(
      `INSERT INTO definition_conversion (id, definition_id, unit_id, quantity, to_unit_id, to_quantity) VALUES ('fc-6', '${ids.butter}', '${ml}', 1, '${ids.g}', -1)`
    )
  ).toThrow(/CHECK/);
  expect(() =>
    db.run(
      `INSERT INTO definition_conversion (id, definition_id, unit_id, quantity, to_unit_id, to_quantity) VALUES ('fc-7', 'missing', '${ml}', 1, '${ids.g}', 1)`
    )
  ).toThrow(/FOREIGN KEY/);
  expect(() => db.run(`INSERT INTO definition_conversion (id, definition_id, unit_id, quantity) VALUES ('fc-8', '${ids.butter}', '${ml}', 1)`)).toThrow(
    /NOT NULL/
  );
});

// --- 007_plan ----------------------------------------------------------------

test("meal_plan_entry holds a recipe or a plain line on a calendar day", () => {
  seedRecipe();

  db.run("INSERT INTO meal_plan_entry (id, date, position, recipe_id, servings) VALUES (?, ?, ?, ?, ?)", ["mp-1", "2026-09-14", 0, ids.recipe, 6]);
  db.run("INSERT INTO meal_plan_entry (id, date, position, text) VALUES (?, ?, ?, ?)", ["mp-2", "2026-09-14", 1, "Leftovers"]);

  expect(db.query<Record<string, unknown>, []>("SELECT * FROM meal_plan_entry ORDER BY position").all()).toEqual([
    { id: "mp-1", date: "2026-09-14", position: 0, recipe_id: ids.recipe, text: "", servings: 6, meal: null, choices: "{}", added_to_list_at: null },
    { id: "mp-2", date: "2026-09-14", position: 1, recipe_id: null, text: "Leftovers", servings: null, meal: null, choices: "{}", added_to_list_at: null },
  ]);

  // Two entries may share a day and a position: a move rewrites a day in one
  // transaction, so the intermediate states must be legal.
  db.run("INSERT INTO meal_plan_entry (id, date, position, text) VALUES ('mp-3', '2026-09-14', 1, 'Also')");
  expect(count("meal_plan_entry")).toBe(3);

  expect(() => db.run("INSERT INTO meal_plan_entry (id, date, position, text) VALUES ('mp-4', '14 Sep 2026', 0, 'x')")).toThrow(/CHECK/);

  // 012_planner: the meal is one of three, or nothing at all.
  db.run("INSERT INTO meal_plan_entry (id, date, position, text, meal) VALUES ('mp-5', '2026-09-14', 2, 'Porridge', 'breakfast')");
  expect(() => db.run("INSERT INTO meal_plan_entry (id, date, position, text, meal) VALUES ('mp-6', '2026-09-14', 3, 'Chips', 'side')")).toThrow(/CHECK/);
  expect(() => db.run("INSERT INTO meal_plan_entry (id, position, text) VALUES ('mp-5', 0, 'x')")).toThrow(/NOT NULL/);
  expect(() => db.run("INSERT INTO meal_plan_entry (id, date, text) VALUES ('mp-6', '2026-09-14', 'x')")).toThrow(/NOT NULL/);
  expect(() => db.run("INSERT INTO meal_plan_entry (id, date, position, recipe_id) VALUES ('mp-7', '2026-09-14', 0, 'missing')")).toThrow(/FOREIGN KEY/);
});

// --- 011_restyle, 037_source_parts ------------------------------------------

test("a recipe keeps the whole of itself as JSON beside the restyle stamp, and no part keeps a copy", () => {
  seedRecipe();
  const keptParts = () => db.query<{ source_parts: string | null }, [string]>("SELECT source_parts FROM recipe WHERE id = ?").get(ids.recipe)!.source_parts;

  // NULL until a restyle: the parts a recipe came with are the ones it has.
  expect(keptParts()).toBeNull();
  expect(db.query<{ restyled_at: string | null }, [string]>("SELECT restyled_at FROM recipe WHERE id = ?").get(ids.recipe)!.restyled_at).toBeNull();
  expect(
    db
      .query<{ name: string }, []>("SELECT name FROM pragma_table_info('part')")
      .all()
      .map((column) => column.name)
  ).not.toContain("source_part");

  const original = JSON.stringify([{ name: "", rows: ["i1"], notes: ["to taste"], steps: [{ title: "", text: "Boil the pasta.", summary: "" }] }]);
  db.run("UPDATE recipe SET source_parts = ?, restyled_at = ? WHERE id = ?", [original, "2026-09-14T02:30:00.000Z", ids.recipe]);
  expect(keptParts()).toBe(original);

  // Both go back to NULL: a restore is not a different state from never restyled.
  db.run("UPDATE recipe SET source_parts = NULL, restyled_at = NULL WHERE id = ?", [ids.recipe]);
  expect(count("recipe", "source_parts IS NOT NULL OR restyled_at IS NOT NULL")).toBe(0);
});
