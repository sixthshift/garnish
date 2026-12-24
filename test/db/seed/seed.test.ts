import type { Database } from "bun:sqlite";
import { beforeEach, expect, test } from "vitest";
import { plannerRepository } from "../../../src/db/models/planner/repo";
import { unitRepository } from "../../../src/db/models/unit/repo";
import { seed } from "../../../src/db/seed/seed";
import { DEFAULT_UNITS } from "../../../src/db/seed/units";
import { DEFAULT_PLAN_RULES } from "../../../src/domain/plan/planner";
import { migratedDb } from "../../helpers/db";

let db: Database;
beforeEach(async () => {
  db = migratedDb();
});

const count = () => db.query<{ n: number }, []>("SELECT count(*) AS n FROM unit").get()!.n;

test("seeds the default units once", () => {
  const first = seed(db);
  expect(first.units).toHaveLength(DEFAULT_UNITS.length);
  expect(count()).toBe(DEFAULT_UNITS.length);
  expect(
    unitRepository(db)
      .list()
      .map((u) => u.name)
  ).toEqual(
    expect.arrayContaining(["g", "kg", "ml", "l", "tsp", "tbsp", "cup", "oz", "lb", "pinch", "piece", "slice", "clove", "can", "bunch"].map(abbrevToName))
  );
});

test("seeding twice leaves the count unchanged", () => {
  seed(db);
  const before = count();
  const second = seed(db);
  expect(second.units).toEqual([]);
  expect(count()).toBe(before);
});

// The planner's rules are not seeded: a type with no row is its default.
test("the planner's rules are not seeded, and read as their defaults", () => {
  seed(db);
  expect(db.query<{ n: number }, []>("SELECT count(*) AS n FROM plan_rule").get()!.n).toBe(0);
  expect(plannerRepository(db).planRules.list()).toEqual(DEFAULT_PLAN_RULES);
});

test("a unit the household removes stays removed: the default units are seeded once", () => {
  seed(db);
  const units = unitRepository(db);
  const pinch = units.getByName("pinch")!;
  expect(units.remove(pinch.id)).toBe(true);
  expect(seed(db).units).toEqual([]);
  expect(units.getByName("pinch")).toBeNull();
});

test("the seeded metric units carry their standard links, so they convert", () => {
  seed(db);
  const units = unitRepository(db);
  const id = (name: string) => units.getByName(name)!.id;
  expect(units.getByName("kilogram")).toMatchObject({ standardQuantity: 1000, standardUnitId: id("gram") });
  expect(units.getByName("litre")).toMatchObject({ standardQuantity: 1000, standardUnitId: id("millilitre") });
  expect(units.getByName("teaspoon")).toMatchObject({ standardQuantity: 5, standardUnitId: id("millilitre") });
  expect(units.getByName("tablespoon")).toMatchObject({ standardQuantity: 20, standardUnitId: id("millilitre") });
  expect(units.getByName("cup")).toMatchObject({ standardQuantity: 250, standardUnitId: id("millilitre") });
  expect(units.getByName("gram")).toMatchObject({ standardQuantity: null, standardUnitId: null });
  expect(units.getByName("clove")).toMatchObject({ standardUnitId: null });
});

test("matches existing rows case-insensitively and keeps them", () => {
  const mine = unitRepository(db).create({ name: "Cup", pluralName: "cups", abbreviation: "c" });
  seed(db);
  expect(count()).toBe(DEFAULT_UNITS.length);
  expect(unitRepository(db).get(mine.id)).toEqual(mine);
});

test("metric and imperial spot checks", () => {
  seed(db);
  const all = unitRepository(db).list();
  const byName = (name: string) => all.find((u) => u.name === name);

  expect(byName("millilitre")).toMatchObject({
    pluralName: "millilitres",
    abbreviation: "ml",
    useAbbreviation: true,
    fraction: false,
  });
  expect(byName("pound")).toMatchObject({ pluralName: "pounds", abbreviation: "lb", useAbbreviation: true, fraction: false });
  expect(byName("cup")).toMatchObject({ pluralName: "cups", fraction: true });
  expect(byName("clove")).toMatchObject({ pluralName: "cloves", fraction: true });
});

test("default names and abbreviations are unique", () => {
  const names = DEFAULT_UNITS.map((u) => u.name.toLowerCase());
  expect(new Set(names).size).toBe(names.length);
  const abbrs = DEFAULT_UNITS.map((u) => u.abbreviation);
  expect(new Set(abbrs).size).toBe(abbrs.length);
});

function abbrevToName(abbr: string): string {
  return DEFAULT_UNITS.find((u) => u.abbreviation === abbr || u.name === abbr)!.name;
}
