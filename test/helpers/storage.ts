// An in-memory web storage for tests: what `window.localStorage` or
// `sessionStorage` is to a store, backed by a Map the test can look into.
import type { RemovableStorage } from "../../src/lib/storage";

export type MemoryStorage = RemovableStorage & { map: Map<string, string>; size: () => number; readonly length: number; key: (index: number) => string | null };

/** A fresh storage, holding `seed`'s keys to start with. */
export function memoryStorage(seed: Record<string, string> = {}): MemoryStorage {
  const map = new Map(Object.entries(seed));
  return {
    map,
    size: () => map.size,
    get length() {
      return map.size;
    },
    key: (index) => [...map.keys()][index] ?? null,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  };
}

/** A storage whose every access throws, as one a browser has blocked or filled does. */
export function throwingStorage(): RemovableStorage {
  const blocked = () => {
    throw new DOMException("blocked", "SecurityError");
  };
  return { getItem: blocked, setItem: blocked, removeItem: blocked };
}
