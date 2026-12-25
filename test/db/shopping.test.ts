// Shopping list repository against :memory: with the real migrations: the
// round trip of a line and its sources, ticking, clearing, reordering, and the
// two deletes that must not take a line with them — the definition it names, and the
// recipe it came from.
import type { Database } from "bun:sqlite";
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, expect, test } from "vitest";
import { openDatabase } from "../../src/db/connection/open";
import { MIGRATIONS_DIR, migrate } from "../../src/db/migrations/migrate";
import { aisleRepository } from "../../src/db/models/aisle/repo";
import { definitionRepository } from "../../src/db/models/ingredientDefinition/repo";
import { recipeRepository } from "../../src/db/models/recipe/repo";
import { type ShoppingRepository, shoppingRepository } from "../../src/db/models/shopping/repo";
import { unitRepository } from "../../src/db/models/unit/repo";
import { type RecipeInput, recipeInputSchema } from "../../src/domain/recipes/recipe";
import {
  type ShoppingItemInput,
  shoppingAdditionInputSchema,
  shoppingItemInputSchema,
  shoppingItemLabel,
  shoppingItemSchema,
} from "../../src/domain/shopping/shopping";
import { migratedDb } from "../helpers/db";

let db: Database;
let repo: ShoppingRepository;

const parse = (input: ShoppingItemInput) => shoppingItemInputSchema.parse(input);

beforeEach(async () => {
  db = migratedDb();
  repo = shoppingRepository(db);
});

function seedFlour() {
  const aisle = aisleRepository(db).create({ name: "Baking" });
  const definition = definitionRepository(db).create({ name: "Plain flour", aisleId: aisle.id });
  const unit = unitRepository(db).create({ name: "gram", abbreviation: "g" });
  return { aisle, definition, unit };
}

function seedRecipe(name = "Lemon tart"): { id: string } {
  const doc: RecipeInput = { name, parts: [{ name: "", ingredients: [], steps: [] }] };
  return recipeRepository(db).create(recipeInputSchema.parse(doc));
}

test("the list starts empty", () => {
  expect(repo.list()).toEqual([]);
  expect(repo.get("11111111-1111-4111-8111-111111111111")).toBeNull();
});

test("an ingredient line round-trips with its nested ingredient, aisle, unit and sources", () => {
  const { aisle, definition, unit } = seedFlour();
  const recipe = seedRecipe();

  const [item] = repo.addMany([
    parse({
      quantity: 250,
      definitionId: definition.id,
      unitId: unit.id,
      sources: [{ recipeId: recipe.id, recipeName: "Lemon tart", partName: "Pastry", servings: 4, quantity: 250 }],
    }),
  ]);

  expect(item!.quantity).toBe(250);
  expect(item!.definition?.id).toBe(definition.id);
  expect(item!.definition?.aisle?.id).toBe(aisle.id);
  expect(item!.unit?.id).toBe(unit.id);
  expect(item!.text).toBe("");
  expect(item!.ticked).toBe(false);
  expect(item!.position).toBe(0);
  expect(item!.sources).toMatchObject([{ recipeId: recipe.id, recipeName: "Lemon tart", partName: "Pastry", servings: 4, quantity: 250 }]);
  expect(shoppingItemSchema.parse(item)).toEqual(item);
  expect(repo.get(item!.id)).toEqual(item);
  expect(repo.list()).toEqual([item]);
});

test("a free-text line round-trips with no ingredient, unit or sources", () => {
  const [item] = repo.addMany([parse({ text: "Batteries" })]);
  expect(item!.text).toBe("Batteries");
  expect(item!.definition).toBeNull();
  expect(item!.unit).toBeNull();
  expect(item!.quantity).toBeNull();
  expect(item!.sources).toEqual([]);
  expect(shoppingItemSchema.parse(item)).toEqual(item);
});

test("addMany appends in order and keeps appending on a second call", () => {
  const first = repo.addMany([parse({ text: "Milk" }), parse({ text: "Bread" })]);
  expect(first.map((i) => [i.text, i.position])).toEqual([
    ["Milk", 0],
    ["Bread", 1],
  ]);

  const second = repo.addMany([parse({ text: "Eggs" })]);
  expect(second[0]!.position).toBe(2);
  expect(repo.list().map((i) => i.text)).toEqual(["Milk", "Bread", "Eggs"]);
});

test("addMany with nothing to add writes nothing", () => {
  expect(repo.addMany([])).toEqual([]);
  expect(repo.list()).toEqual([]);
});

test("a line keeps several sources in the order they were added", () => {
  const [item] = repo.addMany([
    parse({
      text: "Butter",
      sources: [
        { recipeName: "Lemon tart", partName: "Pastry", quantity: 100 },
        { recipeName: "Flatbread", partName: "", quantity: 50 },
      ],
    }),
  ]);
  expect(item!.sources.map((s) => s.recipeName)).toEqual(["Lemon tart", "Flatbread"]);
});

test("tick and untick a line, and miss on an unknown id", () => {
  const [item] = repo.addMany([parse({ text: "Milk" })]);
  expect(repo.tick(item!.id, true)!.ticked).toBe(true);
  expect(repo.tick(item!.id, false)!.ticked).toBe(false);
  expect(repo.tick("11111111-1111-4111-8111-111111111111", true)).toBeNull();
});

test("remove deletes the line and cascades to its sources", () => {
  const [item] = repo.addMany([parse({ text: "Butter", sources: [{ recipeName: "Lemon tart" }] })]);
  expect(repo.remove(item!.id)).toBe(true);
  expect(repo.list()).toEqual([]);
  expect(repo.remove(item!.id)).toBe(false);
  const left = db.query<{ n: number }, []>("SELECT count(*) AS n FROM shopping_item_source").get();
  expect(left?.n).toBe(0);
});

test("clearTicked deletes only the ticked lines and reports how many went", () => {
  const [milk, bread, eggs] = repo.addMany([parse({ text: "Milk" }), parse({ text: "Bread" }), parse({ text: "Eggs" })]);
  repo.tick(milk!.id, true);
  repo.tick(eggs!.id, true);

  expect(repo.clearTicked()).toBe(2);
  expect(repo.list().map((i) => i.id)).toEqual([bread!.id]);
  expect(repo.clearTicked()).toBe(0);
});

test("a source survives its recipe being deleted, keeping the copied names", () => {
  const recipe = seedRecipe("Lemon tart");
  const [item] = repo.addMany([
    parse({
      text: "Butter",
      sources: [{ recipeId: recipe.id, recipeName: "Lemon tart", partName: "Pastry", servings: 4, quantity: 100 }],
    }),
  ]);

  expect(recipeRepository(db).remove(recipe.id)).toBe(true);

  const after = repo.get(item!.id)!;
  expect(after.sources).toHaveLength(1);
  expect(after.sources[0]!.recipeId).toBeNull();
  expect(after.sources[0]!.recipeName).toBe("Lemon tart");
  expect(after.sources[0]!.partName).toBe("Pastry");
  expect(after.sources[0]!.servings).toBe(4);
  expect(shoppingItemSchema.parse(after)).toEqual(after);
});

test("a line survives its ingredient being deleted, reading as it did, as free text", () => {
  const { definition, unit } = seedFlour();
  const [item] = repo.addMany([parse({ quantity: 250, definitionId: definition.id, unitId: unit.id })]);

  expect(definitionRepository(db).remove(definition.id)).toBe(true);

  const after = repo.get(item!.id)!;
  expect(after.definition).toBeNull();
  expect(after.text).toBe("250 gram Plain flour");
  expect(shoppingItemLabel(after)).toBe("250 gram Plain flour");
  expect(after.quantity).toBeNull();
  expect(after.unit).toBeNull();
});

test("a line of an ingredient merged away points at the ingredient it was merged into", () => {
  const { definition, unit } = seedFlour();
  const other = definitionRepository(db).create({ name: "flour" });
  const [item] = repo.addMany([parse({ quantity: 250, definitionId: other.id, unitId: unit.id })]);

  definitionRepository(db).merge(other.id, definition.id);

  const after = repo.get(item!.id)!;
  expect(after.definition?.id).toBe(definition.id);
  expect(after.quantity).toBe(250);
  expect(shoppingItemLabel(after)).toBe("250 gram Plain flour");
});

test("a line of a unit merged away keeps its amount in the unit it was merged into", () => {
  const { definition, unit } = seedFlour();
  const grams = unitRepository(db).create({ name: "grams" });
  const [item] = repo.addMany([parse({ quantity: 250, definitionId: definition.id, unitId: grams.id })]);

  unitRepository(db).merge(grams.id, unit.id);

  expect(repo.get(item!.id)!.unit?.id).toBe(unit.id);
});

test("a source keeps the unit its amount is in and the plan day that asked for it, through a merge too", () => {
  const { definition, unit } = seedFlour();
  const cup = unitRepository(db).create({ name: "cup" });
  const [item] = repo.addMany([
    parse({
      quantity: 250,
      definitionId: definition.id,
      unitId: unit.id,
      sources: [{ recipeName: "Lemon tart", quantity: 250, unitId: unit.id, planDate: "2026-10-26" }],
    }),
  ]);
  const merged = repo.mergeInto(item!.id, 375, [
    { recipeName: "Scones", quantity: 1, unitId: cup.id, planDate: null, recipeId: null, partName: "", servings: null },
  ]);

  expect(merged!.sources).toMatchObject([
    { recipeName: "Lemon tart", quantity: 250, unit: { id: unit.id }, planDate: "2026-10-26" },
    { recipeName: "Scones", quantity: 1, unit: { id: cup.id }, planDate: null },
  ]);
  expect(shoppingItemSchema.parse(merged)).toEqual(merged);

  // The unit goes; the source stays, its amount now read in the line's own.
  expect(unitRepository(db).remove(cup.id)).toBe(true);
  expect(repo.get(item!.id)!.sources[1]).toMatchObject({ quantity: 1, unit: null });
});

test("005 applies to an existing database migrated only as far as 004", async () => {
  const dir = mkdtempSync(join(tmpdir(), "garnish-migrations-"));
  mkdirSync(dir, { recursive: true });
  const files = readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  const earlier = files.filter((f) => f < "005_");
  for (const file of earlier) copyFileSync(join(MIGRATIONS_DIR, file), join(dir, file));

  const existing = openDatabase(":memory:");
  migrate(existing, { migrationsDir: dir });
  const before = existing.query<{ name: string }, []>("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'shopping%'").all();
  expect(before).toEqual([]);

  for (const file of files.filter((f) => f.startsWith("005_"))) {
    copyFileSync(join(MIGRATIONS_DIR, file), join(dir, file));
  }
  const applied = migrate(existing, { migrationsDir: dir });
  expect(applied.map((m) => m.id)).toEqual([5]);

  const after = existing
    .query<{ name: string }, []>("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'shopping%'")
    .all()
    .map((r) => r.name)
    .sort();
  expect(after).toEqual(["shopping_item", "shopping_item_source"]);
  existing.close();
});

// --- Check-ins ---------------------------------------------------------------

const BOUGHT = new Date("2026-10-01T03:00:00.000Z");

function seedCumin(checkIn: "6m" | "never" | null = "6m") {
  const definition = definitionRepository(db).create({ name: "cumin", checkIn });
  const unit = unitRepository(db).create({ name: "teaspoon", abbreviation: "tsp" });
  const lastGot = () => definitionRepository(db).get(definition.id)!.lastGotAt;
  const cuminFor = (recipeName: string) => ({
    quantity: 2,
    unit,
    definition: definitionRepository(db).get(definition.id) as never,
    originalText: "",
    fixed: false,
    source: { recipeId: null, recipeName, partName: "", servings: 4 },
  });
  return { definition, unit, lastGot, cuminFor };
}

test("ticking a line stamps when its ingredient was last got, and the next add leaves the ingredient out until its check-in", () => {
  const { definition, lastGot, cuminFor } = seedCumin();
  repo.addMerged([cuminFor("Dal")], BOUGHT);
  const [line] = repo.list();
  expect(line).toMatchObject({ ticked: false, assumed: false });

  repo.tick(line!.id, true, BOUGHT);
  expect(lastGot()).toBe(BOUGHT.toISOString());
  expect(repo.clearTicked()).toBe(1);

  // Five months on: still assumed. It is kept, ticked, with its amount and its dish, and is not a line to buy.
  repo.addMerged([cuminFor("Chilli")], new Date("2027-03-01T00:00:00.000Z"));
  expect(repo.list()).toMatchObject([{ definition: { id: definition.id }, quantity: 2, ticked: true, assumed: true, sources: [{ recipeName: "Chilli" }] }]);
  // An assumed line was never in the trolley, so clearing it counts nothing.
  expect(repo.clearTicked()).toBe(0);
  expect(lastGot()).toBe(BOUGHT.toISOString());

  // Six months on: the check-in has come round, and it is a line to buy again.
  repo.addMerged([cuminFor("Tagine")], new Date("2027-04-01T03:00:00.000Z"));
  expect(repo.list()).toMatchObject([{ ticked: false, assumed: false }]);
});

test("pulling an assumed line back makes it a line to buy and leaves the ingredient's date alone", () => {
  const { lastGot, cuminFor } = seedCumin();
  const first = repo.addMerged([cuminFor("Dal")], BOUGHT);
  expect(first).toBe(1);
  repo.tick(repo.list()[0]!.id, true, BOUGHT);
  repo.clearTicked();
  repo.addMerged([cuminFor("Chilli")], new Date("2026-11-01T00:00:00.000Z"));
  const assumed = repo.list()[0]!;
  expect(assumed.assumed).toBe(true);

  expect(repo.tick(assumed.id, false, new Date("2026-11-01T00:05:00.000Z"))).toMatchObject({ ticked: false, assumed: false });
  expect(lastGot()).toBe(BOUGHT.toISOString());

  // Bought after all: the clock restarts from this tick.
  const again = new Date("2026-11-02T00:00:00.000Z");
  expect(repo.tick(assumed.id, true, again)).toMatchObject({ ticked: true, assumed: false });
  expect(lastGot()).toBe(again.toISOString());
});

test("an untick puts the ingredient's date back as it was, so a tick that was a slip hides nothing", () => {
  const { lastGot, cuminFor } = seedCumin();
  repo.addMerged([cuminFor("Dal")], BOUGHT);
  const line = repo.list()[0]!;

  repo.tick(line.id, true, BOUGHT);
  repo.tick(line.id, false, BOUGHT);
  expect(lastGot()).toBeNull();

  // And back to an earlier date, not to nothing, when the definition had one.
  repo.tick(line.id, true, BOUGHT);
  repo.clearTicked();
  const due = new Date("2027-05-01T00:00:00.000Z");
  repo.addMerged([cuminFor("Chilli")], due);
  const next = repo.list()[0]!;
  repo.tick(next.id, true, due);
  expect(lastGot()).toBe(due.toISOString());
  repo.tick(next.id, false, due);
  expect(lastGot()).toBe(BOUGHT.toISOString());
});

test("two lines of one ingredient are one ingredient got once: the date goes back only when the last tick is undone", () => {
  const { definition, unit, lastGot } = seedCumin(null);
  const [counted, weighed] = repo.addMany([
    parse({ definitionId: definition.id, quantity: 3 }),
    parse({ definitionId: definition.id, quantity: 500, unitId: unit.id }),
  ]);

  repo.tick(counted!.id, true, BOUGHT);
  const later = new Date("2026-10-01T03:10:00.000Z");
  repo.tick(weighed!.id, true, later);
  expect(lastGot()).toBe(later.toISOString());

  repo.tick(counted!.id, false, later);
  expect(lastGot()).toBe(later.toISOString());
  repo.tick(weighed!.id, false, later);
  expect(lastGot()).toBeNull();
});

test("a tick sent twice stamps once, and a hand-typed line stamps nothing", () => {
  const { lastGot, cuminFor } = seedCumin();
  repo.addMerged([cuminFor("Dal")], BOUGHT);
  const line = repo.list()[0]!;
  repo.tick(line.id, true, BOUGHT);
  repo.tick(line.id, true, new Date("2026-10-03T00:00:00.000Z"));
  expect(lastGot()).toBe(BOUGHT.toISOString());
  repo.tick(line.id, false, BOUGHT);
  expect(lastGot()).toBeNull();

  const [typed] = repo.addMany([parse({ text: "Batteries" })]);
  expect(repo.tick(typed!.id, true, BOUGHT)).toMatchObject({ ticked: true, assumed: false });
});

test("a never ingredient is always left out, as on hand was", () => {
  const { cuminFor } = seedCumin("never");
  repo.addMerged([cuminFor("Dal")], BOUGHT);
  expect(repo.list()).toMatchObject([{ ticked: true, assumed: true }]);
});

test("I have these: the ingredient's check-in starts again and the line is left out; an untick undoes both and makes it one to buy", () => {
  const { lastGot, cuminFor } = seedCumin();
  repo.addMerged([cuminFor("Dal")], BOUGHT);
  const cumin = repo.list()[0]!;
  expect(cumin).toMatchObject({ ticked: false, wanted: false });
  const [typed] = repo.addMany([parse({ text: "Batteries" })]);

  expect(repo.have([cumin.id, typed!.id, "11111111-1111-4111-8111-111111111111"], BOUGHT)).toBe(1);
  expect(repo.get(cumin.id)).toMatchObject({ ticked: true, assumed: true });
  expect(repo.get(typed!.id)).toMatchObject({ ticked: false });
  expect(lastGot()).toBe(BOUGHT.toISOString());

  expect(repo.tick(cumin.id, false)).toMatchObject({ ticked: false, assumed: false, wanted: true });
  expect(lastGot()).toBeNull();
});

test("an ingredient the household is out of stays wanted while more recipes ask for it", () => {
  const { cuminFor } = seedCumin();
  repo.addMerged([cuminFor("Dal")], BOUGHT);
  repo.tick(repo.list()[0]!.id, false);
  repo.addMerged([cuminFor("Chilli")], BOUGHT);
  expect(repo.list()).toMatchObject([{ quantity: 4, wanted: true }]);
});

// --- Meals off the list ------------------------------------------------------

const on = (planDate: string, quantity: number | null, recipeName = "Dal") => ({ recipeName, planDate, quantity });

test("a meal taken off gives up its share, a line only it asked for goes, and what came off puts it back", () => {
  const { definition, unit } = seedFlour();
  repo.addMany([
    parse({ definitionId: definition.id, unitId: unit.id, quantity: 500, sources: [on("2026-12-20", 300), on("2026-12-24", 200)] }),
    parse({ text: "a rind, if you have one", sources: [on("2026-12-20", null)] }),
    parse({ text: "Batteries" }),
  ]);
  const before = repo.list().map((item) => [item.text, item.quantity]);

  const removed = repo.takeOffMeals(["name:Dal@2026-12-20"]);
  expect(repo.list().map((item) => [item.definition?.name ?? item.text, item.quantity, item.sources.map((source) => source.planDate)])).toEqual([
    ["Plain flour", 200, ["2026-12-24"]],
    ["Batteries", null, []],
  ]);
  expect(removed).toHaveLength(2);

  repo.addMergedInputs(removed.map((addition) => shoppingAdditionInputSchema.parse(addition)));
  expect(
    repo
      .list()
      .map((item) => [item.text, item.quantity])
      .sort()
  ).toEqual(before.sort());
  expect(repo.takeOffMeals(["name:Nothing@2026-12-20"])).toEqual([]);
});

test("what is in the trolley is bought: a meal taken off leaves it there and only stops naming it", () => {
  const { definition, unit } = seedFlour();
  const [flour] = repo.addMany([parse({ definitionId: definition.id, unitId: unit.id, quantity: 300, sources: [on("2026-12-20", 300)] })]);
  repo.tick(flour!.id, true);
  expect(repo.takeOffMeals(["name:Dal@2026-12-20"])).toEqual([]);
  expect(repo.get(flour!.id)).toMatchObject({ quantity: 300, ticked: true, sources: [] });
});
