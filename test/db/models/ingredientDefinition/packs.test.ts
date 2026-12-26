// The sizes a definition is sold in, against the real
// migrations: replaced wholesale, smallest first, and gone with their definition or
// their unit.
import type { Database } from "bun:sqlite";
import { beforeEach, expect, test } from "vitest";
import { type DefinitionRepository, definitionRepository } from "../../../../src/db/models/ingredientDefinition/repo";
import { unitRepository } from "../../../../src/db/models/unit/repo";
import { migratedDb } from "../../../helpers/db";

let db: Database;
let definitions: DefinitionRepository;
beforeEach(async () => {
  db = migratedDb();
  definitions = definitionRepository(db);
});

test("sizes round-trip smallest first, are replaced wholesale, and 'each' is a null unit", () => {
  const gram = unitRepository(db).create({ name: "gram", abbreviation: "g" });
  const butter = definitions.create({ name: "butter" });
  const egg = definitions.create({ name: "egg" });

  expect(
    definitions.setPacks(butter.id, [
      { quantity: 500, unitId: gram.id },
      { quantity: 250, unitId: gram.id },
    ])
  ).toMatchObject([
    { definitionId: butter.id, quantity: 250, unitId: gram.id },
    { definitionId: butter.id, quantity: 500, unitId: gram.id },
  ]);
  definitions.setPacks(egg.id, [{ quantity: 12, unitId: null }]);
  expect(definitions.packs().map((pack) => [pack.definitionId, pack.quantity])).toEqual(
    expect.arrayContaining([
      [butter.id, 250],
      [butter.id, 500],
      [egg.id, 12],
    ])
  );

  expect(definitions.setPacks(butter.id, [{ quantity: 250, unitId: gram.id }])).toHaveLength(1);
  expect(definitions.setPacks(butter.id, [])).toEqual([]);
  expect(definitions.setPacks("11111111-1111-4111-8111-111111111111", [])).toBeNull();
});

test("a size goes with its ingredient and with its unit", () => {
  const gram = unitRepository(db).create({ name: "gram", abbreviation: "g" });
  const butter = definitions.create({ name: "butter" });
  const egg = definitions.create({ name: "egg" });
  definitions.setPacks(butter.id, [{ quantity: 250, unitId: gram.id }]);
  definitions.setPacks(egg.id, [{ quantity: 6, unitId: null }]);

  expect(unitRepository(db).remove(gram.id)).toBe(true);
  expect(definitions.packsOf(butter.id)).toEqual([]);
  expect(definitions.remove(egg.id)).toBe(true);
  expect(definitions.packs()).toEqual([]);
});

test("a size must be above zero", () => {
  const butter = definitions.create({ name: "butter" });
  expect(() => definitions.setPacks(butter.id, [{ quantity: 0, unitId: null }])).toThrow();
});
