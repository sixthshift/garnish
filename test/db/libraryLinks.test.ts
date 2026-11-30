// The household's links from its foods to the library (decisions.md row 233),
// against the real migrations: set, changed, taken away, and gone with the food.
import type { Database } from "bun:sqlite";
import { beforeEach, expect, test } from "vitest";
import { type FoodRepository, foodRepository } from "../../src/db/models/food/repo";
import { type LibraryRepository, libraryRepository } from "../../src/db/models/library/repo";
import { migratedDb } from "../helpers/db";

let db: Database;
let foods: FoodRepository;
let library: LibraryRepository;
beforeEach(() => {
  db = migratedDb();
  foods = foodRepository(db);
  library = libraryRepository(db);
});

test("a link is set, changed, set to none and taken away", () => {
  const steak = foods.create({ name: "stewing steak" });
  expect(library.setLink(steak.id, "beef-chuck")).toBe(true);
  expect(library.links()).toEqual([{ foodId: steak.id, entry: "beef-chuck" }]);
  library.setLink(steak.id, null);
  expect(library.links()).toEqual([{ foodId: steak.id, entry: null }]);
  library.setLink(steak.id, undefined);
  expect(library.links()).toEqual([]);
});

test("an unknown food is refused, and a deleted or merged-away food's link goes with it", () => {
  expect(library.setLink("no-such-food", "beef-chuck")).toBe(false);
  const steak = foods.create({ name: "stewing steak" });
  const chuck = foods.create({ name: "chuck" });
  const shin = foods.create({ name: "shin" });
  library.setLink(steak.id, "beef-chuck");
  library.setLink(shin.id, "beef-shin");
  foods.merge(steak.id, chuck.id);
  foods.remove(shin.id);
  expect(library.links()).toEqual([]);
});
