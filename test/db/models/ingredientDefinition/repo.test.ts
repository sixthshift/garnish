import type { Database } from "bun:sqlite";
import { beforeEach, expect, test } from "vitest";
import { aisleRepository } from "../../../../src/db/models/aisle/repo";
import { type DefinitionRepository, definitionRepository, noteAfterRename } from "../../../../src/db/models/ingredientDefinition/repo";
import { unitRepository } from "../../../../src/db/models/unit/repo";
import { migratedDb } from "../../../helpers/db";
import { makeDefinitionRow } from "../../../helpers/recipe";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

let db: Database;
let repo: DefinitionRepository;
beforeEach(async () => {
  db = migratedDb();
  repo = definitionRepository(db);
});

test("create applies defaults and list returns by name", () => {
  const butter = repo.create({ name: "butter" });
  expect(butter.id).toMatch(UUID);
  expect(butter).toEqual(makeDefinitionRow("butter", { id: butter.id }));

  const dairy = aisleRepository(db).create({ name: "Dairy" });
  const apple = repo.create({ name: " Apple ", pluralName: "apples", aliases: ["granny smith"], aisleId: dairy.id, checkIn: "never", lastGotAt: null });
  expect(apple).toMatchObject({ name: "Apple", pluralName: "apples", aliases: ["granny smith"], aisleId: dairy.id, checkIn: "never", lastGotAt: null });

  expect(repo.list().map((f) => f.name)).toEqual(["Apple", "butter"]);
  expect(repo.get(apple.id)).toEqual(apple);
  expect(repo.get("missing")).toBeNull();
});

test("names collide case-insensitively on create", () => {
  repo.create({ name: "Butter" });
  expect(() => repo.create({ name: "butter" })).toThrow("An ingredient called Butter already exists — merge them instead?");
  expect(() => repo.create({ name: "  BUTTER " })).toThrow(/already exists/);
  expect(() => repo.create({ name: "  " })).toThrow(/required/);
  expect(repo.list()).toHaveLength(1);
});

test("findOrCreate matches a plural or an alias too, and creates with the plural it is given", () => {
  const onion = repo.create({ name: "spring onion", pluralName: "spring onions", aliases: ["scallion"] });
  expect(repo.findOrCreate("spring onions").id).toBe(onion.id);
  expect(repo.findOrCreate("Spring Onions").id).toBe(onion.id);
  expect(repo.findOrCreate("scallion").id).toBe(onion.id);
  expect(repo.findOrCreate("shallot", "spring onions").id).toBe(onion.id);
  const pepper = repo.findOrCreate("green peppercorn", "green peppercorns");
  expect(pepper).toMatchObject({ name: "green peppercorn", pluralName: "green peppercorns" });
  expect(repo.findOrCreate("green peppercorns").id).toBe(pepper.id);
  expect(repo.list()).toHaveLength(2);
});

test("merge keeps the merged-away ingredient's name, plural and aliases as the target's aliases, once each", () => {
  const onion = repo.create({ name: "spring onion", pluralName: "spring onions", aliases: ["shallot"] });
  const scallion = repo.create({ name: "scallion", pluralName: "scallions", aliases: ["Shallot", "green onion"] });
  const merged = repo.merge(scallion.id, onion.id)!;
  expect(merged.aliases).toEqual(["shallot", "scallion", "scallions", "green onion"]);
  // The next import reads the merged-away name as the survivor rather than making it again.
  expect(repo.findOrCreate("scallions").id).toBe(onion.id);
  expect(repo.list()).toHaveLength(1);
});

test("a rename drops an alias equal to the new name and the note words the new name now says", () => {
  const mayo = repo.create({ name: "mayonnaise", aliases: ["whole-egg mayonnaise", "mayo"] });
  db.run("INSERT INTO recipe (id, slug, name) VALUES ('r', 'r', 'R')");
  db.run("INSERT INTO part (id, recipe_id, position) VALUES ('c', 'r', 0)");
  const line = db.prepare("INSERT INTO ingredient (id, part_id, position, definition_id, note, original_text) VALUES (?, 'c', ?, ?, ?, ?)");
  line.run("i1", 0, mayo.id, "whole-egg", "whole-egg mayonnaise");
  line.run("i2", 1, mayo.id, "whole-egg, to serve", "whole-egg mayonnaise, to serve");
  line.run("i3", 2, mayo.id, "to serve", "mayonnaise, to serve");

  const renamed = repo.update(mayo.id, { name: "whole-egg mayonnaise" })!;
  expect(renamed.aliases).toEqual(["mayo"]);
  expect(
    db
      .query<{ note: string }, []>("SELECT note FROM ingredient ORDER BY id")
      .all()
      .map((row) => row.note)
  ).toEqual(["", "to serve", "to serve"]);
});

test("noteAfterRename keeps a note whose lead the old name already said, or the new one does not", () => {
  const before = { name: "onion", pluralName: "onions" };
  expect(noteAfterRename("brown, finely diced", before, { name: "brown onion", pluralName: "brown onions" })).toBe("finely diced");
  expect(noteAfterRename("red, finely diced", before, { name: "brown onion", pluralName: null })).toBe("red, finely diced");
  expect(noteAfterRename("finely diced", { name: "red onion", pluralName: null }, { name: "brown onion", pluralName: null })).toBe("finely diced");
  expect(noteAfterRename("", before, { name: "brown onion", pluralName: null })).toBe("");
});

test("findOrCreate returns the case-insensitive match instead of a new row", () => {
  const first = repo.findOrCreate("Butter");
  expect(repo.findOrCreate("butter")).toEqual(first);
  expect(repo.findOrCreate(" BUTTER ")).toEqual(first);
  const salt = repo.findOrCreate("salt");
  expect(salt.id).not.toBe(first.id);
  expect(repo.list()).toHaveLength(2);
});

test("update merges a patch, keeps the id, and enforces uniqueness", () => {
  const butter = repo.create({ name: "butter" });
  repo.create({ name: "salt" });

  const updated = repo.update(butter.id, { pluralName: "butters", aliases: ["unsalted butter"] });
  expect(updated).toEqual({ ...butter, pluralName: "butters", aliases: ["unsalted butter"] });
  expect(repo.update(butter.id, { name: "Butter" })?.name).toBe("Butter");
  expect(() => repo.update(butter.id, { name: "SALT" })).toThrow("An ingredient called salt already exists — merge them instead?");
  expect(repo.update("missing", { name: "x" })).toBeNull();
});

test("remove deletes the ingredient and leaves the lines that used it without one", () => {
  const butter = repo.create({ name: "butter" });
  db.run("INSERT INTO recipe (id, slug, name) VALUES ('r', 'r', 'R')");
  db.run("INSERT INTO part (id, recipe_id, position) VALUES ('c', 'r', 0)");
  db.run("INSERT INTO ingredient (id, part_id, position, quantity, definition_id, original_text) VALUES ('i', 'c', 0, 50, ?, '50 g butter')", [butter.id]);

  expect(repo.remove(butter.id)).toBe(true);
  expect(repo.remove(butter.id)).toBe(false);
  expect(repo.list()).toEqual([]);
  expect(
    db.query<{ definition_id: string | null; original_text: string }, []>("SELECT definition_id, original_text FROM ingredient WHERE id = 'i'").get()
  ).toEqual({
    definition_id: null,
    original_text: "50 g butter",
  });
});

test("merge repoints ingredient rows to the target and deletes the source", () => {
  const butter = repo.create({ name: "butter" });
  const unsalted = repo.create({ name: "unsalted butter" });
  db.run("INSERT INTO recipe (id, slug, name) VALUES ('r', 'r', 'R')");
  db.run("INSERT INTO part (id, recipe_id, position) VALUES ('c', 'r', 0)");
  db.run("INSERT INTO ingredient (id, part_id, position, quantity, definition_id, original_text) VALUES ('i1', 'c', 0, 50, ?, '50 g unsalted butter')", [
    unsalted.id,
  ]);
  db.run("INSERT INTO ingredient (id, part_id, position, quantity, definition_id, original_text) VALUES ('i2', 'c', 1, 10, ?, '10 g butter')", [butter.id]);

  const merged = repo.merge(unsalted.id, butter.id);
  expect(merged).toEqual({ ...butter, aliases: ["unsalted butter"] });
  expect(repo.get(unsalted.id)).toBeNull();
  expect(repo.list().map((f) => f.name)).toEqual(["butter"]);

  const definitionIds = db.query<{ id: string; definition_id: string | null }, []>("SELECT id, definition_id FROM ingredient ORDER BY id").all();
  expect(definitionIds).toEqual([
    { id: "i1", definition_id: butter.id },
    { id: "i2", definition_id: butter.id },
  ]);
});

test("merge is transactional and unknown ids return null without changing anything", () => {
  const butter = repo.create({ name: "butter" });
  expect(repo.merge("missing", butter.id)).toBeNull();
  expect(repo.merge(butter.id, "missing")).toBeNull();
  expect(repo.list()).toEqual([butter]);
});

test("merging an ingredient into itself is a no-op that returns it unchanged", () => {
  const butter = repo.create({ name: "butter" });
  expect(repo.merge(butter.id, butter.id)).toEqual(butter);
  expect(repo.list()).toEqual([butter]);
});

test("list with q filters by case-insensitive substring and escapes wildcards", () => {
  repo.create({ name: "Butter" });
  repo.create({ name: "peanut butter" });
  repo.create({ name: "salt" });
  repo.create({ name: "100% cocoa" });
  expect(repo.list("BUTT").map((f) => f.name)).toEqual(["Butter", "peanut butter"]);
  expect(repo.list("%").map((f) => f.name)).toEqual(["100% cocoa"]);
  expect(repo.list("  ").map((f) => f.name)).toHaveLength(4);
  expect(repo.list("nothing")).toEqual([]);
});

test("summaries returns every ingredient's id and name by name, and nothing else", () => {
  const salt = repo.create({ name: "salt", aliases: ["sea salt"] });
  const butter = repo.create({ name: "butter", pluralName: "butters" });
  expect(repo.summaries()).toEqual([
    { id: butter.id, name: "butter" },
    { id: salt.id, name: "salt" },
  ]);
});

// --- Conversions (M32.1) --------------------------------

/** A cup, a gram and a millilitre to convert between. */
function seedUnits() {
  return {
    cup: unitRepository(db).create({ name: "cup" }),
    gram: unitRepository(db).create({ name: "gram" }),
    ml: unitRepository(db).create({ name: "millilitre" }),
  };
}

test("an ingredient round-trips its conversions through create, get and list", () => {
  const { cup, gram } = seedUnits();
  const flour = repo.create({ name: "plain flour", conversions: [{ unitId: cup.id, quantity: 1, toUnitId: gram.id, toQuantity: 125 }] });

  expect(flour.conversions).toEqual([{ id: expect.stringMatching(UUID), unitId: cup.id, quantity: 1, toUnitId: gram.id, toQuantity: 125 }]);
  expect(repo.get(flour.id)).toEqual(flour);
  expect(repo.getByName("PLAIN FLOUR")).toEqual(flour);
  expect(repo.list()).toEqual([flour]);

  // A definition without any reads back as an empty list, not undefined.
  const salt = repo.create({ name: "salt" });
  expect(salt.conversions).toEqual([]);
  // By name: "plain flour" then "salt", and each keeps its own rows.
  expect(repo.list().map((f) => [f.name, f.conversions.length])).toEqual([
    ["plain flour", 1],
    ["salt", 0],
  ]);
});

test("update replaces the conversions wholesale and leaves them alone when the patch omits them", () => {
  const { cup, gram, ml } = seedUnits();
  const flour = repo.create({ name: "flour", conversions: [{ unitId: cup.id, quantity: 1, toUnitId: gram.id, toQuantity: 125 }] });

  const renamed = repo.update(flour.id, { name: "plain flour" })!;
  expect(renamed.name).toBe("plain flour");
  expect(renamed.conversions).toEqual(flour.conversions);

  const replaced = repo.update(flour.id, {
    conversions: [
      { unitId: cup.id, quantity: 1, toUnitId: gram.id, toQuantity: 120 },
      { unitId: cup.id, quantity: 1, toUnitId: ml.id, toQuantity: 250 },
    ],
  })!;
  expect(replaced.conversions.map((c) => [c.toUnitId, c.toQuantity])).toEqual([
    [gram.id, 120],
    [ml.id, 250],
  ]);
  // Replaced, so the old row's id is gone.
  expect(replaced.conversions.map((c) => c.id)).not.toContain(flour.conversions[0]!.id);

  expect(repo.update(flour.id, { conversions: [] })!.conversions).toEqual([]);
});

test("setConversions writes this ingredient's rows only, and is null for an unknown ingredient", () => {
  const { cup, gram } = seedUnits();
  const flour = repo.create({ name: "flour" });
  const sugar = repo.create({ name: "sugar", conversions: [{ unitId: cup.id, quantity: 1, toUnitId: gram.id, toQuantity: 220 }] });

  const written = repo.setConversions(flour.id, [{ unitId: cup.id, quantity: 1, toUnitId: gram.id, toQuantity: 125 }])!;
  expect(written.conversions[0]).toMatchObject({ toQuantity: 125 });
  expect(repo.get(sugar.id)!.conversions).toEqual(sugar.conversions);
  expect(repo.setConversions("missing", [])).toBeNull();
});

test("the table refuses a repeated pair of units, and a deleted ingredient or unit takes its conversions", () => {
  const { cup, gram, ml } = seedUnits();
  const flour = repo.create({ name: "flour", conversions: [{ unitId: cup.id, quantity: 1, toUnitId: gram.id, toQuantity: 125 }] });

  expect(() =>
    repo.setConversions(flour.id, [
      { unitId: cup.id, quantity: 1, toUnitId: gram.id, toQuantity: 125 },
      { unitId: cup.id, quantity: 2, toUnitId: gram.id, toQuantity: 250 },
    ])
  ).toThrow(/UNIQUE/);

  unitRepository(db).remove(gram.id);
  expect(repo.get(flour.id)!.conversions).toEqual([]);

  // Either unit, and the ingredient itself: no row is left behind.
  const rows = () => db.query<{ n: number }, []>("SELECT count(*) AS n FROM definition_conversion").get()!.n;
  const toMl = [{ unitId: cup.id, quantity: 1, toUnitId: ml.id, toQuantity: 250 }];
  repo.setConversions(flour.id, toMl);
  repo.create({ name: "sugar", conversions: toMl });
  expect(rows()).toBe(2);
  repo.remove(flour.id);
  expect(rows()).toBe(1);
  unitRepository(db).remove(cup.id);
  expect(rows()).toBe(0);
});

test("usage counts each recipe once per ingredient, and leaves out ingredients no recipe uses", () => {
  const butter = repo.create({ name: "butter" });
  const flour = repo.create({ name: "flour" });
  repo.create({ name: "saffron" });
  db.run("INSERT INTO recipe (id, slug, name) VALUES ('r1', 'r1', 'Shortbread'), ('r2', 'r2', 'Roux')");
  db.run("INSERT INTO part (id, recipe_id, position) VALUES ('p1', 'r1', 0), ('p1b', 'r1', 1), ('p2', 'r2', 0)");
  const row = db.prepare("INSERT INTO ingredient (id, part_id, position, definition_id, original_text) VALUES (?, ?, ?, ?, '')");
  row.run("i1", "p1", 0, butter.id);
  row.run("i2", "p1b", 0, butter.id); // the same recipe's second part: still one recipe
  row.run("i3", "p1", 1, flour.id);
  row.run("i4", "p2", 0, butter.id);
  row.run("i5", "p2", 1, null);

  const usage = Object.fromEntries(repo.usage().map((u) => [u.definitionId, u.recipes]));
  expect(usage).toEqual({ [butter.id]: 2, [flour.id]: 1 });
});
