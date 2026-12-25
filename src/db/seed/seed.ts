import type { Database } from "bun:sqlite";
import { orm } from "../connection/client";
import type { Aisle } from "../models/aisle/repo";
import type { IngredientDefinition } from "../models/ingredientDefinition/repo";
import { seedBatchRepository } from "../models/seed/repo";
import { type Unit, unitRepository } from "../models/unit/repo";
import { seedStarterCheckIns } from "./checkIns";
import { seedStarterPackNames } from "./packNames";
import { seedStarterPacks } from "./packs";
import { seedDefinitionPlurals, seedStarterDefinitions } from "./starter";
import { DEFAULT_UNITS } from "./units";

/** The batch name `seed_batch` records for the default units. */
export const UNITS_BATCH = "default-units-1";

/**
 * Give this database the default units (`units.ts`), once: any not already
 * present by name (compared case-insensitively), each with its standard link
 * when its base unit is here. A database that has had the batch is left
 * alone, so a unit the household removes stays removed. The caller owns the
 * transaction.
 */
export function seedDefaultUnits(db: Database): Unit[] {
  const batches = seedBatchRepository(db);
  if (batches.applied(UNITS_BATCH)) return [];
  const unitRepo = unitRepository(db);
  const byName = new Map(unitRepo.list().map((u) => [u.name.toLowerCase(), u]));
  const made: Unit[] = [];
  for (const { standard, ...input } of DEFAULT_UNITS) {
    if (byName.has(input.name.toLowerCase())) continue;
    const base = standard ? byName.get(standard[1].toLowerCase()) : undefined;
    const unit = unitRepo.create({ ...input, standardQuantity: base ? standard![0] : null, standardUnitId: base?.id ?? null });
    byName.set(unit.name.toLowerCase(), unit);
    made.push(unit);
  }
  batches.record(UNITS_BATCH);
  return made;
}

export type SeedResult = {
  units: Unit[];
  aisles: Aisle[];
  definitions: IngredientDefinition[];
  aliasedDefinitions: IngredientDefinition[];
  /** Starter definitions the plurals batch renamed, gave a plural or new aliases (`definitionPlurals.ts`). */
  correctedDefinitions: IngredientDefinition[];
  /** Starter definitions the packs batch gave the sizes they are sold in (`packs.ts`), by name. */
  packedDefinitions: string[];
  /** Starter definitions the check-ins batch gave a check-in (`checkIns.ts`), by name. */
  checkInDefinitions: string[];
  /** Starter definitions the named sizes batch gave a head, a bunch or a jar (`packNames.ts`), by name. */
  namedPackDefinitions: string[];
};

/**
 * Insert the default units if this database has never had them
 * (`seedDefaultUnits`, once, so a unit the household removes stays removed), the starter aisles and definitions if this database has
 * never had them (`starter.ts`, once per database rather than on every start,
 * so a definition the household deletes stays deleted), then the plurals batch
 * that corrects them, once likewise (`definitionPlurals.ts`). Runs in one
 * transaction. Returns only the rows created or changed on this run, so the
 * CLI and the tests can say what a run actually did.
 *
 * The planner's rules are not seeded: a rule with no row is its default
 * (`043_plan_rule.sql`).
 */
export function seed(db: Database): SeedResult {
  return orm(db).transaction((): SeedResult => {
    const madeUnits = seedDefaultUnits(db);

    const starter = seedStarterDefinitions(db);
    const correctedDefinitions = seedDefinitionPlurals(db);
    const packedDefinitions = seedStarterPacks(db);
    const checkInDefinitions = seedStarterCheckIns(db);
    const namedPackDefinitions = seedStarterPackNames(db);

    return {
      units: madeUnits,
      aisles: starter.aisles,
      definitions: starter.definitions,
      aliasedDefinitions: starter.aliasedDefinitions,
      correctedDefinitions,
      packedDefinitions,
      checkInDefinitions,
      namedPackDefinitions,
    };
  });
}
