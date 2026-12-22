/**
 * The fifth starter batch: sizes a shop has a word for, so the shopping list
 * says "3 heads" of garlic where the recipes ask for 24 cloves. Rough on
 * purpose: a head is about ten cloves and a bunch of thyme about 25 sprigs,
 * near enough to know how many to pick up.
 *
 * Applied once per database, after the first four batches: a starter food
 * still named as here and with no sizes of its own gets these. A food the
 * household renamed, deleted or already gave sizes to is left alone.
 */

import type { Database } from "bun:sqlite";
import type { FoodPackInput } from "../../domain/recipes/reference";
import { foodRepository } from "../models/food/repo";
import { seedBatchRepository } from "../models/seed/repo";
import { unitRepository } from "../models/unit/repo";

/** The batch name `seed_batch` records. */
export const STARTER_PACK_NAMES_BATCH = "starter-packs-2";

/** One size: how much, of which starter unit (null counts the food itself), and what it is called. */
export type NamedSize = readonly [quantity: number, unit: "clove" | "bunch" | "cup" | "tablespoon" | "millilitre" | "gram" | null, name: string];

/** A bunch, whichever way a recipe asks: by the bunch, chopped by the cup or spoon, or by the sprig. */
const herb = (sprigs?: number): NamedSize[] => [
  [1, "bunch", "bunch"],
  [1, "cup", "bunch"],
  ...(sprigs === undefined ? [] : [[sprigs, null, "bunch"] as const]),
];

export const STARTER_PACK_NAMES: Readonly<Record<string, readonly NamedSize[]>> = {
  garlic: [[10, "clove", "head"]],
  "flat-leaf parsley": herb(20),
  "curly parsley": herb(20),
  coriander: herb(20),
  mint: herb(20),
  basil: herb(),
  "thai basil": herb(),
  dill: herb(20),
  chives: herb(),
  thyme: herb(25),
  rosemary: herb(10),
  oregano: herb(20),
  sage: herb(),
  tarragon: herb(15),
  celery: [
    [1, "bunch", "bunch"],
    [10, null, "bunch"],
  ],
  ginger: [[3, "tablespoon", "piece"]],
  "bean sprouts": [[2.5, "cup", "bag"]],
  "makrut lime leaf": [[10, null, "packet"]],
  "anchovy fillet": [[10, null, "jar"]],
  "thai green curry paste": [[10, "tablespoon", "jar"]],
  "thai red curry paste": [[10, "tablespoon", "jar"]],
  "palm sugar": [[10, "tablespoon", "packet"]],
  "crispy fried shallots": [[10, "tablespoon", "packet"]],
  kimchi: [[2, "cup", "jar"]],
  buttermilk: [[600, "millilitre", "carton"]],
  "white wine": [[750, "millilitre", "bottle"]],
  "red wine": [[750, "millilitre", "bottle"]],
};

/** Give each starter food still named as here, and with no sizes yet, its named sizes; once per database. Returns the foods given them. */
export function seedStarterPackNames(db: Database): string[] {
  const batches = seedBatchRepository(db);
  if (batches.applied(STARTER_PACK_NAMES_BATCH)) return [];

  const foods = foodRepository(db);
  const byName = new Map(foods.list().map((food) => [food.name.trim().toLowerCase(), food]));
  const units = new Map(
    unitRepository(db)
      .list()
      .map((unit) => [unit.name.trim().toLowerCase(), unit])
  );
  const sized = new Set(foods.packs().map((pack) => pack.foodId));

  const given: string[] = [];
  for (const [name, sizes] of Object.entries(STARTER_PACK_NAMES)) {
    const food = byName.get(name);
    if (food === undefined || sized.has(food.id)) continue;
    const inputs = sizes.flatMap(([quantity, unitName, called]): FoodPackInput[] => {
      if (unitName === null) return [{ quantity, unitId: null, name: called }];
      const unit = units.get(unitName);
      return unit === undefined ? [] : [{ quantity, unitId: unit.id, name: called }];
    });
    if (inputs.length === 0) continue;
    foods.setPacks(food.id, inputs);
    given.push(food.name);
  }
  batches.record(STARTER_PACK_NAMES_BATCH);
  return given;
}
