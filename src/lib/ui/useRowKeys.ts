import { useRef } from "react";
import { randomUuid } from "../id";
import { moveItem } from "../lists";

/**
 * React keys for a list whose rows carry no id of their own (a step's
 * actions, a recipe's equipment), so a row keeps its element, and whatever
 * holds focus in it, when the list is reordered. Tell it of a change before
 * handing the new list up; a list changed from elsewhere only grows or loses
 * keys at its end.
 */
export function useRowKeys(count: number) {
  const ref = useRef<string[]>([]);
  while (ref.current.length < count) ref.current.push(randomUuid());
  if (ref.current.length > count) ref.current = ref.current.slice(0, count);
  return {
    keys: ref.current,
    /** Make room at `at`; returns the new row's key. */
    insert: (at: number): string => {
      const key = randomUuid();
      ref.current = [...ref.current.slice(0, at), key, ...ref.current.slice(at)];
      return key;
    },
    remove: (at: number) => {
      ref.current = ref.current.filter((_, i) => i !== at);
    },
    move: (from: number, to: number) => {
      ref.current = moveItem(ref.current, from, to);
    },
    /** The keys in a new order, as `ReorderList` hands its items back. */
    set: (keys: string[]) => {
      ref.current = keys;
    },
  };
}
