import { useEffect, useState } from "react";
import { usingDefinition } from "../../../../../api/rpc/ingredientDefinitions";
import type { RecipeSummary } from "../../../../../domain/recipes/recipe";

/**
 * The recipes that use the definition, asked for whenever it changes: the same
 * query the delete confirm uses, so a definition's details and the warning agree.
 * Null while asking; a failure reads as none.
 */
export function useDefinitionUsage(definitionId: string): RecipeSummary[] | null {
  const [using, setUsing] = useState<RecipeSummary[] | null>(null);
  useEffect(() => {
    let live = true;
    setUsing(null);
    usingDefinition({ data: { id: definitionId } }).then(
      (list) => live && setUsing(list),
      () => live && setUsing([])
    );
    return () => {
      live = false;
    };
  }, [definitionId]);
  return using;
}
