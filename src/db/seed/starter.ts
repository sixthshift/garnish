import type { Database } from "bun:sqlite";
import { type Aisle, aisleRepository } from "../models/aisle/repo";
import { definitionRepository, type IngredientDefinition } from "../models/ingredientDefinition/repo";
import { seedBatchRepository } from "../models/seed/repo";
import { DEFINITION_PLURALS, DEFINITION_PLURALS_BATCH, type DefinitionCorrection } from "./definitionPlurals";
import { STARTER_AISLES, STARTER_DEFINITIONS, type StarterAisle, type StarterDefinition } from "./definitions";

/** The batch name `seed_batch` records. A later addition to the list is a new batch with a new name. */
export const STARTER_BATCH = "starter-foods-1";

/** What the batch did: the aisles and definitions it created, and the existing definitions it gave aliases to. */
export type StarterResult = { aisles: Aisle[]; definitions: IngredientDefinition[]; aliasedDefinitions: IngredientDefinition[] };

const fold = (text: string) => text.trim().toLowerCase();

/** Every word the matcher reads a definition by: its name, its plural and its aliases. */
const wordsOf = (definition: { name: string; pluralName?: string | null; aliases?: readonly string[] }): string[] =>
  [definition.name, definition.pluralName ?? "", ...(definition.aliases ?? [])].filter((word) => word.trim() !== "");

/**
 * Give this database the starter aisles and definitions (`definitions.ts`), once. A
 * database that has had the batch is left alone, so a starter definition the
 * household renamed, merged or deleted is never brought back.
 *
 * The household's own rows win throughout. An aisle is matched by name,
 * case-insensitively, and a missing one goes at the end in walking order. A
 * starter definition is skipped when an existing definition already answers to its name
 * — as a name, a plural or an alias — and one that goes in leaves out any
 * plural or alias an existing definition answers to, so a line still reads as the
 * household's definition. An existing definition with the starter definition's own name is the
 * same definition: it gains the aliases nothing else claims and is otherwise
 * unchanged.
 *
 * The caller owns the transaction: `seed()` runs this with the units and the
 * guides in one.
 */
export function seedStarterDefinitions(db: Database, definitionsList: readonly StarterDefinition[] = STARTER_DEFINITIONS): StarterResult {
  const batches = seedBatchRepository(db);
  const none: StarterResult = { aisles: [], definitions: [], aliasedDefinitions: [] };
  if (batches.applied(STARTER_BATCH)) return none;

  const aisleRepo = aisleRepository(db);
  const definitionRepo = definitionRepository(db);

  const aisleByName = new Map(aisleRepo.list().map((row) => [fold(row.name), row]));
  const aisleIds = new Map<StarterAisle, string>();
  const madeAisles: Aisle[] = [];
  for (const name of STARTER_AISLES) {
    let row = aisleByName.get(fold(name));
    if (row === undefined) {
      row = aisleRepo.create({ name });
      madeAisles.push(row);
    }
    aisleIds.set(name, row.id);
  }

  // Which definition each word already reads as. Filled as the batch goes, so two
  // starter definitions can never claim one word either.
  const claimed = new Map<string, IngredientDefinition>();
  const claim = (definition: IngredientDefinition) => {
    for (const word of wordsOf(definition)) if (!claimed.has(fold(word))) claimed.set(fold(word), definition);
  };
  const existing = definitionRepo.list();
  for (const definition of existing) claim(definition);
  const byName = new Map(existing.map((definition) => [fold(definition.name), definition]));

  const madeDefinitions: IngredientDefinition[] = [];
  const aliasedDefinitions: IngredientDefinition[] = [];
  for (const input of definitionsList) {
    const free = (input.aliases ?? []).filter((alias) => !claimed.has(fold(alias)));
    const same = byName.get(fold(input.name));
    if (same !== undefined) {
      const known = new Set(wordsOf(same).map(fold));
      const added = free.filter((alias) => !known.has(fold(alias)));
      if (added.length === 0) continue;
      const updated = definitionRepo.update(same.id, { aliases: [...same.aliases, ...added] });
      if (updated === null) continue;
      aliasedDefinitions.push(updated);
      claim(updated);
      continue;
    }
    if (claimed.has(fold(input.name))) continue;
    const plural = input.plural !== undefined && input.plural !== input.name && claimed.has(fold(input.plural)) ? null : (input.plural ?? null);
    const definition = definitionRepo.create({
      name: input.name,
      pluralName: plural,
      aliases: free,
      aisleId: aisleIds.get(input.aisle) ?? null,
      checkIn: input.onHand ? "never" : null,
    });
    madeDefinitions.push(definition);
    claim(definition);
  }

  batches.record(STARTER_BATCH);
  return { aisles: madeAisles, definitions: madeDefinitions, aliasedDefinitions };
}

/**
 * Apply the plurals batch (`definitionPlurals.ts`) once, after the starter batch.
 * Each correction finds its definition by the first batch's name and touches only
 * what is still as that batch left it:
 *
 * - a rename goes ahead unless another definition answers to the new name; the new
 *   name leaves the aliases, and the old name becomes the plural when the
 *   definition has none of its own;
 * - a plural replaces the first batch's plural, never one the household set;
 * - an alias goes in when no definition answers to it yet.
 *
 * A definition that is gone, or renamed by the household, is skipped. Returns the
 * definitions it changed. The caller owns the transaction.
 */
export function seedDefinitionPlurals(
  db: Database,
  corrections: readonly DefinitionCorrection[] = DEFINITION_PLURALS,
  firstBatch: readonly StarterDefinition[] = STARTER_DEFINITIONS
): IngredientDefinition[] {
  const batches = seedBatchRepository(db);
  if (batches.applied(DEFINITION_PLURALS_BATCH)) return [];

  const definitionRepo = definitionRepository(db);
  const definitions = definitionRepo.list();
  const byName = new Map(definitions.map((definition) => [fold(definition.name), definition]));
  const owner = new Map<string, string>();
  for (const definition of definitions) for (const word of wordsOf(definition)) if (!owner.has(fold(word))) owner.set(fold(word), definition.id);
  const claimedByOther = (word: string, id: string) => {
    const by = owner.get(fold(word));
    return by !== undefined && by !== id;
  };
  const firstPlural = new Map(firstBatch.map((definition) => [fold(definition.name), definition.plural ?? null]));

  const changed: IngredientDefinition[] = [];
  for (const correction of corrections) {
    const definition = byName.get(fold(correction.name));
    if (definition === undefined) continue;
    let { name, pluralName, aliases } = definition;

    if (correction.rename !== undefined && !claimedByOther(correction.rename, definition.id)) {
      const singular = correction.rename;
      aliases = aliases.filter((alias) => fold(alias) !== fold(singular));
      if (pluralName === null || pluralName.trim() === "") pluralName = name;
      name = singular;
    }
    if (correction.plural !== undefined && (definition.pluralName ?? null) === (firstPlural.get(fold(correction.name)) ?? null)) {
      if (correction.plural === null || !claimedByOther(correction.plural, definition.id)) pluralName = correction.plural;
    }
    const known = new Set([name, pluralName ?? "", ...aliases].map(fold));
    const added = (correction.aliases ?? []).filter((alias) => !known.has(fold(alias)) && !owner.has(fold(alias)));
    aliases = [...aliases, ...added];

    if (name === definition.name && pluralName === definition.pluralName && aliases.length === definition.aliases.length) continue;
    const updated = definitionRepo.update(definition.id, { name, pluralName, aliases });
    if (updated === null) continue;
    for (const word of wordsOf(updated)) if (!owner.has(fold(word))) owner.set(fold(word), updated.id);
    changed.push(updated);
  }

  batches.record(DEFINITION_PLURALS_BATCH);
  return changed;
}
