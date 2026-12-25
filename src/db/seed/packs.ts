/**
 * The third starter batch: the sizes common definitions are sold in, so the shopping list rounds "150 g butter" up to a 250 g block
 * from the first week. Australian supermarket sizes, kept to the ones that
 * hold across the big chains; a definition sold by weight off the counter (cheese,
 * meat) or by the sheet (pastry) has none, since no one size is right.
 *
 * Applied once per database, after the first two batches: a starter definition
 * still named as here and with no sizes of its own gets these. A definition the
 * household renamed, deleted or already gave sizes to is left alone, and
 * so is a size whose unit the household has deleted.
 */

import type { Database } from "bun:sqlite";
import type { DefinitionPackInput } from "../../domain/recipes/reference";
import { definitionRepository } from "../models/ingredientDefinition/repo";
import { seedBatchRepository } from "../models/seed/repo";
import { unitRepository } from "../models/unit/repo";

/** The batch name `seed_batch` records. */
export const STARTER_PACKS_BATCH = "starter-packs-1";

/** One size: an amount and a starter unit's name, or null for "each". */
export type StarterSize = readonly [quantity: number, unit: "gram" | "kilogram" | "millilitre" | "litre" | "can" | null];

export type StarterPack = { definition: string; sizes: readonly StarterSize[] };

const g = (quantity: number): StarterSize => [quantity, "gram"];
const kg = (quantity: number): StarterSize => [quantity, "kilogram"];
const ml = (quantity: number): StarterSize => [quantity, "millilitre"];
const l = (quantity: number): StarterSize => [quantity, "litre"];
const each = (quantity: number): StarterSize => [quantity, null];
/** A tin, counted either way a recipe writes it: "1 can" or "400 g". */
const tin = (grams: number): StarterSize[] => [[1, "can"], g(grams)];

export const STARTER_PACKS: readonly StarterPack[] = [
  // Dairy & eggs
  { definition: "butter", sizes: [g(250), g(500)] },
  { definition: "unsalted butter", sizes: [g(250)] },
  { definition: "thickened cream", sizes: [ml(300), ml(600)] },
  { definition: "pure cream", sizes: [ml(300)] },
  { definition: "double cream", sizes: [ml(300)] },
  { definition: "sour cream", sizes: [g(300)] },
  { definition: "milk", sizes: [l(1), l(2)] },
  { definition: "greek yoghurt", sizes: [g(500), kg(1)] },
  { definition: "natural yoghurt", sizes: [g(500), kg(1)] },
  { definition: "cream cheese", sizes: [g(250)] },
  { definition: "mascarpone", sizes: [g(250)] },
  { definition: "egg", sizes: [each(6), each(12)] },
  // Tins and jars
  { definition: "canned tomatoes", sizes: tin(400) },
  { definition: "canned cherry tomatoes", sizes: tin(400) },
  { definition: "chickpeas", sizes: tin(400) },
  { definition: "cannellini beans", sizes: tin(400) },
  { definition: "black beans", sizes: tin(400) },
  { definition: "kidney beans", sizes: tin(400) },
  { definition: "coconut milk", sizes: [[1, "can"], ml(270), ml(400)] },
  { definition: "coconut cream", sizes: [[1, "can"], ml(270), ml(400)] },
  { definition: "evaporated milk", sizes: [ml(375)] },
  { definition: "sweetened condensed milk", sizes: [g(395)] },
  { definition: "tuna", sizes: [g(95), g(185)] },
  { definition: "tomato paste", sizes: [g(140)] },
  { definition: "passata", sizes: [g(700)] },
  // Stock
  { definition: "chicken stock", sizes: [ml(500), l(1)] },
  { definition: "beef stock", sizes: [ml(500), l(1)] },
  { definition: "vegetable stock", sizes: [ml(500), l(1)] },
  // Baking
  { definition: "plain flour", sizes: [kg(1)] },
  { definition: "self-raising flour", sizes: [kg(1)] },
  { definition: "caster sugar", sizes: [kg(1)] },
  { definition: "brown sugar", sizes: [kg(1)] },
  { definition: "icing sugar", sizes: [g(500)] },
  { definition: "instant dried yeast", sizes: [g(7)] },
  // Rice and pasta
  { definition: "arborio rice", sizes: [g(500), kg(1)] },
  { definition: "basmati rice", sizes: [kg(1)] },
  { definition: "jasmine rice", sizes: [kg(1)] },
  { definition: "spaghetti", sizes: [g(500)] },
  // Fruit & veg
  { definition: "baby spinach", sizes: [g(120), g(280)] },
];

/**
 * Give each starter definition still named as in `STARTER_PACKS`, and with no
 * sizes yet, its sizes; once per database. Returns the definitions given sizes on
 * this run.
 */
export function seedStarterPacks(db: Database, packs: readonly StarterPack[] = STARTER_PACKS): string[] {
  const batches = seedBatchRepository(db);
  if (batches.applied(STARTER_PACKS_BATCH)) return [];

  const definitions = definitionRepository(db);
  const fold = (name: string) => name.trim().toLowerCase();
  const definitionByName = new Map(definitions.list().map((definition) => [fold(definition.name), definition]));
  const unitByName = new Map(
    unitRepository(db)
      .list()
      .map((unit) => [fold(unit.name), unit])
  );
  const sized = new Set(definitions.packs().map((pack) => pack.definitionId));

  const given: string[] = [];
  for (const { definition: name, sizes } of packs) {
    const definition = definitionByName.get(fold(name));
    if (definition === undefined || sized.has(definition.id)) continue;
    const inputs = sizes.flatMap(([quantity, unitName]): DefinitionPackInput[] => {
      if (unitName === null) return [{ quantity, unitId: null }];
      const unit = unitByName.get(unitName);
      return unit === undefined ? [] : [{ quantity, unitId: unit.id }];
    });
    if (inputs.length === 0) continue;
    definitions.setPacks(definition.id, inputs);
    given.push(definition.name);
  }
  batches.record(STARTER_PACKS_BATCH);
  return given;
}
