// The starter definitions' pictures: real definitions and real files, copied once, never over the household's own.
import type { Database } from "bun:sqlite";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { definitionRepository } from "../../../src/db/models/ingredientDefinition/repo";
import { DEFINITION_PICTURES } from "../../../src/db/seed/definitionPictures";
import { correctedStarterDefinitions } from "../../../src/db/seed/definitionPlurals";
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

test("every pairing is a starter ingredient and a file there is, and no file is left unused", () => {
  const starter = new Set(correctedStarterDefinitions().map((definition) => definition.name));
  expect(Object.keys(DEFINITION_PICTURES).filter((name) => !starter.has(name))).toEqual([]);
  const files = new Set(readdirSync(picturesDir()!).filter((file) => file.endsWith(".webp")));
  const used = new Set(Object.values(DEFINITION_PICTURES));
  expect([...used].filter((file) => !files.has(file))).toEqual([]);
  expect([...files].filter((file) => !used.has(file))).toEqual([]);
});

test("each ingredient gets its own copy, once: one taken off later stays off", () => {
  const definitions = definitionRepository(db);
  expect(giveStarterPictures(db, dir)).toBe(Object.keys(DEFINITION_PICTURES).length);
  const garlic = definitions.getByName("garlic")!;
  expect(garlic.image).toBe(`${garlic.id}.webp`);
  expect(existsSync(join(imageDir("definition", dir), garlic.image!))).toBe(true);
  expect(definitions.getByName("vegemite")!.image).toBeNull();

  definitions.update(garlic.id, { image: null });
  expect(giveStarterPictures(db, dir)).toBe(0);
  expect(definitions.getByName("garlic")!.image).toBeNull();
});

test("an ingredient with a photo of the household's own keeps it, and a renamed one is left alone", () => {
  const definitions = definitionRepository(db);
  const garlic = definitions.getByName("garlic")!;
  const own = `${crypto.randomUUID()}.jpg`;
  definitions.setImage(garlic.id, own);
  const honey = definitions.getByName("honey")!;
  definitions.update(honey.id, { name: "bush honey" });
  giveStarterPictures(db, dir);
  expect(definitions.get(garlic.id)!.image).toBe(own);
  expect(definitions.get(honey.id)!.image).toBeNull();
});

test("an install without the pictures says so, and a later start still gives them", () => {
  expect(() => giveStarterPictures(db, dir, null)).toThrow(/not in this install/);
  expect(giveStarterPictures(db, dir)).toBeGreaterThan(0);
});
