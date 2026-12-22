// The starter foods' pictures: real foods and real files, copied once, never over the household's own.
import type { Database } from "bun:sqlite";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { foodRepository } from "../../../src/db/models/food/repo";
import { FOOD_PICTURES } from "../../../src/db/seed/foodPictures";
import { correctedStarterFoods } from "../../../src/db/seed/foodPlurals";
import { seed } from "../../../src/db/seed/seed";
import { giveStarterPictures, picturesDir } from "../../../src/db/seed/starterPictures";
import { imageDir } from "../../../src/server/core/images";
import { migratedDb } from "../../helpers/db";

let db: Database;
let dir: string;
beforeEach(() => {
  db = migratedDb();
  seed(db);
  dir = mkdtempSync(join(tmpdir(), "garnish-pictures-"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

test("every pairing is a starter food and a file there is, and no file is left unused", () => {
  const starter = new Set(correctedStarterFoods().map((food) => food.name));
  expect(Object.keys(FOOD_PICTURES).filter((name) => !starter.has(name))).toEqual([]);
  const files = new Set(readdirSync(picturesDir()!).filter((file) => file.endsWith(".webp")));
  const used = new Set(Object.values(FOOD_PICTURES));
  expect([...used].filter((file) => !files.has(file))).toEqual([]);
  expect([...files].filter((file) => !used.has(file))).toEqual([]);
});

test("each food gets its own copy, once: one taken off later stays off", () => {
  const foods = foodRepository(db);
  expect(giveStarterPictures(db, dir)).toBe(Object.keys(FOOD_PICTURES).length);
  const garlic = foods.getByName("garlic")!;
  expect(garlic.image).toBe(`${garlic.id}.webp`);
  expect(existsSync(join(imageDir("food", dir), garlic.image!))).toBe(true);
  expect(foods.getByName("vegemite")!.image).toBeNull();

  foods.update(garlic.id, { image: null });
  expect(giveStarterPictures(db, dir)).toBe(0);
  expect(foods.getByName("garlic")!.image).toBeNull();
});

test("a food with a photo of the household's own keeps it, and a renamed one is left alone", () => {
  const foods = foodRepository(db);
  const garlic = foods.getByName("garlic")!;
  const own = `${crypto.randomUUID()}.jpg`;
  foods.setImage(garlic.id, own);
  const honey = foods.getByName("honey")!;
  foods.update(honey.id, { name: "bush honey" });
  giveStarterPictures(db, dir);
  expect(foods.get(garlic.id)!.image).toBe(own);
  expect(foods.get(honey.id)!.image).toBeNull();
});

test("an install without the pictures says so, and a later start still gives them", () => {
  expect(() => giveStarterPictures(db, dir, null)).toThrow(/not in this install/);
  expect(giveStarterPictures(db, dir)).toBeGreaterThan(0);
});
