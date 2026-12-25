import { useEffect, useState } from "react";
import type { Catalogue } from "../../../../../domain/library/library";

/**
 * The library, loaded when a definition's link to it is first shown: its content is
 * the library's own chunk, too large to ship with Settings. Null until it
 * arrives.
 */
export function useLibrary(): Catalogue | null {
  const [library, setLibrary] = useState<Catalogue | null>(null);
  useEffect(() => {
    let live = true;
    void import("../../../../../domain/library/library").then((module) => live && setLibrary(module.library));
    return () => {
      live = false;
    };
  }, []);
  return library;
}
