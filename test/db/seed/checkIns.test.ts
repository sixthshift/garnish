// The starter check-ins: real starter definitions, once per database, and never over
// what the household chose.
import { expect, test } from "vitest";
import { definitionRepository } from "../../../src/db/models/ingredientDefinition/repo";
import { STARTER_CHECK_INS, seedStarterCheckIns } from "../../../src/db/seed/checkIns";
import { correctedStarterDefinitions } from "../../../src/db/seed/definitionPlurals";
import { seed } from "../../../src/db/seed/seed";
import { seedDefinitionPlurals, seedStarterDefinitions } from "../../../src/db/seed/starter";
import { migratedDb } from "../../helpers/db";

const names = Object.values(STARTER_CHECK_INS).flat();

test("every name is a starter ingredient as a new database ends up with it, listed once, and not a staple", () => {
  const starter = new Map(correctedStarterDefinitions().map((definition) => [definition.name, definition]));
  expect(names.filter((name) => !starter.has(name))).toEqual([]);
  expect(names.filter((name) => starter.get(name)?.onHand)).toEqual([]);
  expect(new Set(names).size).toBe(names.length);
});

test("a new database gets them once, with no date, so nothing is assumed until it is got", () => {
  const db = migratedDb();
  expect(seed(db).checkInDefinitions).toHaveLength(names.length);
  const definitions = definitionRepository(db);
  expect(definitions.getByName("ground cumin")).toMatchObject({ checkIn: "6m", lastGotAt: null });
  expect(definitions.getByName("soy sauce")).toMatchObject({ checkIn: "3m", lastGotAt: null });
  expect(definitions.getByName("salt")).toMatchObject({ checkIn: "never" });
  for (const undecided of ["butter", "garlic", "plain flour", "white rice", "saffron"])
    expect(definitions.getByName(undecided)).toMatchObject({ checkIn: null });

  // Taken off by the household: a later start does not put it back.
  definitions.update(definitions.getByName("ground cumin")!.id, { checkIn: null });
  expect(seed(db).checkInDefinitions).toEqual([]);
  expect(definitions.getByName("ground cumin")!.checkIn).toBeNull();
});

test("a database seeded before gets them too, and a length the household set or an ingredient it renamed is left alone", () => {
  const db = migratedDb();
  seedStarterDefinitions(db);
  seedDefinitionPlurals(db);
  const definitions = definitionRepository(db);
  definitions.update(definitions.getByName("soy sauce")!.id, { checkIn: "2w" });
  const honey = definitions.getByName("honey")!;
  definitions.update(honey.id, { name: "bush honey" });

  const given = seedStarterCheckIns(db);
  expect(given).toContain("ground cumin");
  expect(definitions.getByName("soy sauce")!.checkIn).toBe("2w");
  expect(definitions.get(honey.id)!.checkIn).toBeNull();
});
