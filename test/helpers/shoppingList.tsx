// The shopping list drawn from plain lines, with a write kept where a test does not ask for it.
import { vi } from "vitest";
import type { ShoppingListViewProps } from "../../src/domain/shopping/components/ShoppingListView";
import { type ShoppingItem, shoppingItemSchema } from "../../src/domain/shopping/shopping";

/** Tuesday 22 December 2026, when every test's list is read. */
export const NOW = new Date("2026-12-22T02:00:00.000Z");

const uuid = (prefix: string, n: number) => `${prefix}-9999-4999-8999-${String(n).padStart(12, "0")}`;
let made = 0;

/** A definition by name; the same name is the same definition. */
export function definition(name: string, extra: Record<string, unknown> = {}) {
  const id = `f00d0000-0000-4000-8000-${[...name]
    .reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 1e9, 7)
    .toString()
    .padStart(12, "0")}`;
  return { id, name, ...extra };
}

/** A dish that asked for a line: its name, plan day and share. */
export function asked(recipeName: string, planDate: string | null, quantity: number | null = null, extra: Record<string, unknown> = {}) {
  made += 1;
  return { id: uuid("5a5a5a5a", made), recipeName, planDate, quantity, ...extra };
}

export function line(extra: Record<string, unknown>): ShoppingItem {
  made += 1;
  return shoppingItemSchema.parse({
    id: uuid("99999999", made),
    position: made,
    createdAt: "2026-12-14T00:00:00.000Z",
    updatedAt: "2026-12-14T00:00:00.000Z",
    ...extra,
  });
}

/** Every write as a spy, over a list read at `NOW`. */
export function listProps(items: readonly ShoppingItem[]) {
  return {
    items,
    now: NOW,
    onAdd: vi.fn(),
    onTick: vi.fn(),
    onRemove: vi.fn(),
    onHave: vi.fn(),
    onTakeOffMeals: vi.fn(),
    onPutBack: vi.fn(),
    onClearTicked: vi.fn(),
  } satisfies ShoppingListViewProps;
}
