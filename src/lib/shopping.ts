// One "Add to shopping list" tap, end to end: the additions sent by ids to the server, which merges them into the list in one transaction.

import { addMergedShoppingItems } from "../api/rpc/shopping";
import { additionInput, type ShoppingAddition, type ShoppingAdditionInput, type ShoppingMergePlan } from "../domain/shopping/shopping";

/**
 * How many lines of the list the tap touched: the ones it created plus the ones
 * it topped up. Not the number of rows sent — two lots of flour are one line.
 * Pure.
 */
export function addedCount(plan: ShoppingMergePlan): number {
  return plan.merges.length + plan.additions.length;
}

/** "1 item added" / "3 items added". Pure. */
export function addedMessage(count: number): string {
  return `${count} item${count === 1 ? "" : "s"} added`;
}

/**
 * What adding a planned week says: the lines it added, and the meals it left
 * out because they were already put on the list (`addWeekToShopping` adds a
 * meal once; Add again adds it once more). Pure.
 */
export function weekAddedMessage({ added, skipped }: { added: number; skipped: number }): { intent: "success" | "info"; title: string } {
  const meals = `${skipped} ${skipped === 1 ? "meal was" : "meals were"} already on the list`;
  if (added > 0) return { intent: "success", title: skipped > 0 ? `${addedMessage(added)}; ${meals}` : addedMessage(added) };
  if (skipped > 0) return { intent: "info", title: `Nothing added: this week's ${skipped === 1 ? "meal was" : "meals were"} added before` };
  return { intent: "info", title: "Nothing planned this week needs buying" };
}

/** The call the flow makes, injected so tests can watch it: the additions by ids, merged on the server; answers how many lines it touched. */
export type ShoppingWriter = {
  addMerged: (additions: ShoppingAdditionInput[]) => Promise<{ added: number }>;
};

/** The app's writer: the real server function. */
export const serverShoppingWriter: ShoppingWriter = {
  addMerged: (additions) => addMergedShoppingItems({ data: { additions } }),
};

/**
 * Add `additions` to the one household list, merging into what is already
 * there. The merge is the server's, in one request and one transaction, so a
 * line ticked or added on another device meanwhile is merged with rather than
 * overwritten. Resolves with the number of lines touched, for the toast. An
 * empty batch writes nothing.
 */
export async function addToShoppingList(additions: readonly ShoppingAddition[], writer: ShoppingWriter = serverShoppingWriter): Promise<number> {
  if (additions.length === 0) return 0;
  const { added } = await writer.addMerged(additions.map(additionInput));
  return added;
}
