import { useEffect, useState } from "react";
import type { IngredientDefinitionRow } from "../../reference";

/** Null closes the picker. An empty string lets the review picker browse all definitions. */
export function useDefinitionSuggestions(query: string | null, search: (query: string) => Promise<IngredientDefinitionRow[]>) {
  const [rows, setRows] = useState<IngredientDefinitionRow[]>([]);
  useEffect(() => {
    if (query === null) {
      setRows([]);
      return;
    }
    let stale = false;
    const timer = setTimeout(() => {
      search(query).then(
        (results) => !stale && setRows(results),
        () => !stale && setRows([])
      );
    }, 200);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [query, search]);
  return rows;
}
