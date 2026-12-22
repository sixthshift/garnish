import type { Database } from "bun:sqlite";
import { orm } from "../connection/client";
import type { Aisle } from "../models/aisle/repo";
import type { Food } from "../models/food/repo";
import { seedBatchRepository } from "../models/seed/repo";
import { type StyleRule, styleRuleRepository } from "../models/style/repo";
import { type Unit, unitRepository } from "../models/unit/repo";
import { seedStarterCheckIns } from "./checkIns";
import { seedStarterPackNames } from "./packNames";
import { seedStarterPacks } from "./packs";
import { seedFoodPlurals, seedStarterFoods } from "./starter";
import { seedStatements } from "./statements";
import { DEFAULT_STYLE_RULES } from "./style";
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
  foods: Food[];
  aliasedFoods: Food[];
  /** Starter foods the plurals batch renamed, gave a plural or new aliases (`foodPlurals.ts`). */
  correctedFoods: Food[];
  /** Starter foods the packs batch gave the sizes they are sold in (`packs.ts`), by name. */
  packedFoods: string[];
  /** Starter foods the check-ins batch gave a check-in (`checkIns.ts`), by name. */
  checkInFoods: string[];
  /** Starter foods the named sizes batch gave a head, a bunch or a jar (`packNames.ts`), by name. */
  namedPackFoods: string[];
  styleRules: StyleRule[];
  rewordedStyleRules: StyleRule[];
  retiredStyleRules: StyleRule[];
};

/**
 * Insert the default units if this database has never had them
 * (`seedDefaultUnits`, once, so a unit the household removes stays removed), the starter aisles and foods if this database has
 * never had them (`starter.ts`, once per database rather than on every start,
 * so a food the household deletes stays deleted), then the plurals batch
 * that corrects them, once likewise (`foodPlurals.ts`), and any statement of the
 * house style that is not already there, through the `seedStatements` helper,
 * which owns the match-by-text and `was` logic and is documented there. Runs in one transaction. Returns only the rows created,
 * reworded or retired on this run, so the CLI and the tests can say what a run
 * actually did.
 *
 * The planner's rules are not seeded: a rule with no row is its default
 * (`043_plan_rule.sql`).
 */
export function seed(db: Database): SeedResult {
  const styleRepo = styleRuleRepository(db);
  return orm(db).transaction((): SeedResult => {
    const madeUnits = seedDefaultUnits(db);

    const starter = seedStarterFoods(db);
    const correctedFoods = seedFoodPlurals(db);
    const packedFoods = seedStarterPacks(db);
    const checkInFoods = seedStarterCheckIns(db);
    const namedPackFoods = seedStarterPackNames(db);
    const style = seedStatements(styleRepo, DEFAULT_STYLE_RULES);

    return {
      units: madeUnits,
      aisles: starter.aisles,
      foods: starter.foods,
      aliasedFoods: starter.aliasedFoods,
      correctedFoods,
      packedFoods,
      checkInFoods,
      namedPackFoods,
      styleRules: style.made,
      rewordedStyleRules: style.reworded,
      retiredStyleRules: style.retired,
    };
  });
}
