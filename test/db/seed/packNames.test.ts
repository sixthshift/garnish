// The named sizes: real starter foods with none of their own, once per database, never over the household's.
import { expect, test } from "vitest";
import { foodRepository } from "../../../src/db/models/food/repo";
import { correctedStarterFoods } from "../../../src/db/seed/foodPlurals";
import { STARTER_PACK_NAMES } from "../../../src/db/seed/packNames";
import { STARTER_PACKS } from "../../../src/db/seed/packs";
import { seed } from "../../../src/db/seed/seed";
import { migratedDb } from "../../helpers/db";

const names = Object.keys(STARTER_PACK_NAMES);

test("every name is a starter food as a new database ends up with it, and none has sizes already", () => {
  const starter = new Set(correctedStarterFoods().map((food) => food.name));
  expect(names.filter((name) => !starter.has(name))).toEqual([]);
  expect(names.filter((name) => STARTER_PACKS.some((pack) => pack.food === name))).toEqual([]);
});

test("a new database gets them once, and a food the household cleared stays cleared", () => {
  const db = migratedDb();
  expect(seed(db).namedPackFoods).toHaveLength(names.length);
  const foods = foodRepository(db);
  const garlic = foods.getByName("garlic")!;
  expect(foods.packsOf(garlic.id)).toMatchObject([{ quantity: 10, name: "head" }]);
  foods.setPacks(garlic.id, []);
  expect(seed(db).namedPackFoods).toEqual([]);
  expect(foods.packsOf(garlic.id)).toEqual([]);
});
