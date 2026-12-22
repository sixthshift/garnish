// The starter check-ins: real starter foods, once per database, and never over
// what the household chose.
import { expect, test } from "vitest";
import { foodRepository } from "../../../src/db/models/food/repo";
import { STARTER_CHECK_INS, seedStarterCheckIns } from "../../../src/db/seed/checkIns";
import { correctedStarterFoods } from "../../../src/db/seed/foodPlurals";
import { seed } from "../../../src/db/seed/seed";
import { seedFoodPlurals, seedStarterFoods } from "../../../src/db/seed/starter";
import { migratedDb } from "../../helpers/db";

const names = Object.values(STARTER_CHECK_INS).flat();

test("every name is a starter food as a new database ends up with it, listed once, and not a staple", () => {
  const starter = new Map(correctedStarterFoods().map((food) => [food.name, food]));
  expect(names.filter((name) => !starter.has(name))).toEqual([]);
  expect(names.filter((name) => starter.get(name)?.onHand)).toEqual([]);
  expect(new Set(names).size).toBe(names.length);
});

test("a new database gets them once, with no date, so nothing is assumed until it is got", () => {
  const db = migratedDb();
  expect(seed(db).checkInFoods).toHaveLength(names.length);
  const foods = foodRepository(db);
  expect(foods.getByName("ground cumin")).toMatchObject({ checkIn: "6m", lastGotAt: null });
  expect(foods.getByName("soy sauce")).toMatchObject({ checkIn: "3m", lastGotAt: null });
  expect(foods.getByName("salt")).toMatchObject({ checkIn: "never" });
  for (const undecided of ["butter", "garlic", "plain flour", "white rice", "saffron"]) expect(foods.getByName(undecided)).toMatchObject({ checkIn: null });

  // Taken off by the household: a later start does not put it back.
  foods.update(foods.getByName("ground cumin")!.id, { checkIn: null });
  expect(seed(db).checkInFoods).toEqual([]);
  expect(foods.getByName("ground cumin")!.checkIn).toBeNull();
});

test("a database seeded before gets them too, and a length the household set or a food it renamed is left alone", () => {
  const db = migratedDb();
  seedStarterFoods(db);
  seedFoodPlurals(db);
  const foods = foodRepository(db);
  foods.update(foods.getByName("soy sauce")!.id, { checkIn: "2w" });
  const honey = foods.getByName("honey")!;
  foods.update(honey.id, { name: "bush honey" });

  const given = seedStarterCheckIns(db);
  expect(given).toContain("ground cumin");
  expect(foods.getByName("soy sauce")!.checkIn).toBe("2w");
  expect(foods.get(honey.id)!.checkIn).toBeNull();
});
