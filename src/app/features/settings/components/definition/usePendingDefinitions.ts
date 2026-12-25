import { useMemo, useState } from "react";
import { updateDefinition } from "../../../../../api/rpc/ingredientDefinitions";
import type { IngredientDefinitionRow } from "../../../../../domain/recipes/reference";
import { useMutate } from "../../../../../lib/mutate";
import { toastError } from "../../../../../lib/toast";

/** A quick edit to one of a definition's own fields: the grid's cells, the phone's sheet. */
export type DefinitionPatch = Partial<Pick<IngredientDefinitionRow, "name" | "aliases" | "aisleId" | "checkIn" | "lastGotAt">>;

/**
 * The definitions with every edit saved but not yet brought back by the reload laid
 * over them, so a change shows at once, and `save`, which writes one. When a
 * save lands it takes back only what it set, and only where no later edit has
 * changed it since: two quick edits to one definition each keep their own.
 */
export function usePendingDefinitions(definitions: readonly IngredientDefinitionRow[]) {
  const mutate = useMutate();
  const [pending, setPending] = useState<Record<string, DefinitionPatch>>({});
  const shown = useMemo(
    () => definitions.map((definition) => (pending[definition.id] ? { ...definition, ...pending[definition.id] } : definition)),
    [definitions, pending]
  );

  /** Write `patch`; `onSaved` runs once it is saved, a failure is a toast. */
  const save = async (definition: IngredientDefinitionRow, patch: DefinitionPatch, onSaved?: () => void) => {
    setPending((all) => ({ ...all, [definition.id]: { ...all[definition.id], ...patch } }));
    try {
      await mutate(() => updateDefinition({ data: { id: definition.id, ...patch } }));
      onSaved?.();
    } catch (error) {
      toastError(`Could not save ${definition.name}`, error);
    } finally {
      setPending((all) => {
        const { [definition.id]: mine, ...rest } = all;
        const left: DefinitionPatch = { ...mine };
        for (const key of Object.keys(patch) as (keyof DefinitionPatch)[]) if (left[key] === patch[key]) delete left[key];
        return Object.keys(left).length === 0 ? rest : { ...rest, [definition.id]: left };
      });
    }
  };

  return { shown, save };
}
