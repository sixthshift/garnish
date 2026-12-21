import { useEffect, useState } from "react";
import type { FoodRow } from "../../reference";

/** Null closes the picker. An empty string lets the review picker browse all foods. */
export function useFoodSuggestions(query: string | null, search: (query: string) => Promise<FoodRow[]>) {
  const [rows, setRows] = useState<FoodRow[]>([]);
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
