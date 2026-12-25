// The starter sizes: every definition and unit they name is
// one the earlier batches make, they are applied once, and a definition the
// household has already sized or renamed is left alone.
import type { Database } from "bun:sqlite";
import { beforeEach, expect, test } from "vitest";
import { definitionRepository } from "../../../src/db/models/ingredientDefinition/repo";
import { unitRepository } from "../../../src/db/models/unit/repo";
import { correctedStarterDefinitions } from "../../../src/db/seed/definitionPlurals";
import { STARTER_PACKS, seedStarterPacks } from "../../../src/db/seed/packs";
import { seed } from "../../../src/db/seed/seed";
import { DEFAULT_UNITS } from "../../../src/db/seed/units";
import { migratedDb } from "../../helpers/db";

let db: Database;
beforeEach(async () => {
  db = migratedDb();
});

test("every ingredient is a starter ingredient, once, and every unit a default unit", () => {
  const definitions = new Set(correctedStarterDefinitions().map((definition) => definition.name));
  expect(STARTER_PACKS.filter((pack) => !definitions.has(pack.definition)).map((pack) => pack.definition)).toEqual([]);
  expect(new Set(STARTER_PACKS.map((pack) => pack.definition)).size).toBe(STARTER_PACKS.length);
  const units = new Set(DEFAULT_UNITS.map((unit) => unit.name));
  expect(STARTER_PACKS.flatMap((pack) => pack.sizes.map(([, unit]) => unit)).filter((unit) => unit !== null && !units.has(unit))).toEqual([]);
});

test("a new database gets every starter size, once", () => {
  const first = seed(db);
  expect(first.packedDefinitions).toHaveLength(STARTER_PACKS.length);
  const definitions = definitionRepository(db);
  const butter = definitions.list().find((definition) => definition.name === "butter")!;
  const gram = unitRepository(db)
    .list()
    .find((unit) => unit.name === "gram")!;
  expect(definitions.packsOf(butter.id)).toMatchObject([
    { quantity: 250, unitId: gram.id },
    { quantity: 500, unitId: gram.id },
  ]);
  const egg = definitions.list().find((definition) => definition.name === "egg")!;
  expect(definitions.packsOf(egg.id)).toMatchObject([
    { quantity: 6, unitId: null },
    { quantity: 12, unitId: null },
  ]);

  // A size the household removes stays removed.
  definitions.setPacks(butter.id, []);
  expect(seed(db).packedDefinitions).toEqual([]);
  expect(definitions.packsOf(butter.id)).toEqual([]);
});

test("an ingredient with sizes of its own, or renamed, is left alone; a database without the ingredient is fine", () => {
  const definitions = definitionRepository(db);
  const kg = unitRepository(db).create({ name: "kilogram", abbreviation: "kg" });
  const butter = definitions.create({ name: "butter" });
  definitions.setPacks(butter.id, [{ quantity: 1, unitId: kg.id }]);
  definitions.create({ name: "full cream milk" }); // "milk", renamed
  unitRepository(db).create({ name: "gram", abbreviation: "g" });

  expect(seedStarterPacks(db)).toEqual([]);
  expect(definitions.packsOf(butter.id)).toMatchObject([{ quantity: 1, unitId: kg.id }]);
});
