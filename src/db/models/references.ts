import type { IngredientDefinition, Unit } from "../../domain/recipes/reference";
import type { AisleRepository } from "./aisle/repo";
import type { DefinitionRepository } from "./ingredientDefinition/repo";
import type { UnitRepository } from "./unit/repo";

/** How a document reads a stored unit or definition id: the unit, or the definition with its aisle; null for none or a missing row. */
export type ReferenceReader = { unit: (id: string | null) => Unit | null; definition: (id: string | null) => IngredientDefinition | null };

/**
 * A reader over the reference repositories that looks each id up once: make
 * one per document assembled, so a recipe or a list naming the same definition
 * twenty times reads it once.
 */
export function referenceReader(repos: { units: UnitRepository; definitions: DefinitionRepository; aisles: AisleRepository }): ReferenceReader {
  const units = new Map<string, Unit | null>();
  const definitions = new Map<string, IngredientDefinition | null>();
  return {
    unit(id) {
      if (!id) return null;
      if (!units.has(id)) units.set(id, repos.units.get(id));
      return units.get(id) ?? null;
    },
    definition(id) {
      if (!id) return null;
      if (!definitions.has(id)) {
        const row = repos.definitions.get(id);
        if (!row) definitions.set(id, null);
        else {
          const { aisleId, ...rest } = row;
          definitions.set(id, { ...rest, aisle: aisleId ? repos.aisles.get(aisleId) : null });
        }
      }
      return definitions.get(id) ?? null;
    },
  };
}
