// The named sizes: real starter definitions with none of their own, once per database, never over the household's.
import { expect, test } from "vitest";
import { definitionRepository } from "../../../src/db/models/ingredientDefinition/repo";
import { correctedStarterDefinitions } from "../../../src/db/seed/definitionPlurals";
import { STARTER_PACK_NAMES } from "../../../src/db/seed/packNames";
import { STARTER_PACKS } from "../../../src/db/seed/packs";
import { seed } from "../../../src/db/seed/seed";
import { migratedDb } from "../../helpers/db";

const names = Object.keys(STARTER_PACK_NAMES);

test("every name is a starter ingredient as a new database ends up with it, and none has sizes already", () => {
  const starter = new Set(correctedStarterDefinitions().map((definition) => definition.name));
  expect(names.filter((name) => !starter.has(name))).toEqual([]);
  expect(names.filter((name) => STARTER_PACKS.some((pack) => pack.definition === name))).toEqual([]);
});

test("a new database gets them once, and an ingredient the household cleared stays cleared", () => {
  const db = migratedDb();
  expect(seed(db).namedPackDefinitions).toHaveLength(names.length);
  const definitions = definitionRepository(db);
  const garlic = definitions.getByName("garlic")!;
  expect(definitions.packsOf(garlic.id)).toMatchObject([{ quantity: 10, name: "head" }]);
  definitions.setPacks(garlic.id, []);
  expect(seed(db).namedPackDefinitions).toEqual([]);
  expect(definitions.packsOf(garlic.id)).toEqual([]);
});
