// What the list left out: foods assumed to be in the house are named in one
// line under the list, counted nowhere, and a press on a name pulls its line
// back to buy. The DOM window is a phone's, so this is the phone's list.
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ShoppingListView } from "../../../../src/domain/shopping/components/ShoppingListView";
import { type ShoppingItem, shoppingItemSchema } from "../../../../src/domain/shopping/shopping";
import { renderInRouter } from "../../../helpers/dom";

const stamp = "2026-01-01T00:00:00.000Z";
const uuid = (n: number) => `99999999-9999-4999-8999-${String(n).padStart(12, "0")}`;
const cumin = { id: "abababab-abab-4bab-8bab-abababababab", name: "cumin", checkIn: "6m", lastGotAt: "2026-10-01T00:00:00.000Z" };
const salt = { id: "cdcdcdcd-cdcd-4dcd-8dcd-cdcdcdcdcdcd", name: "salt", checkIn: "never" };

const line = (n: number, more: Record<string, unknown>): ShoppingItem =>
  shoppingItemSchema.parse({ id: uuid(n), position: n, createdAt: stamp, updatedAt: stamp, ...more });

const list = [
  line(1, { text: "Lemons" }),
  line(2, { text: "Milk", ticked: true }),
  line(3, { food: cumin, quantity: 2, ticked: true, assumed: true }),
  line(4, { food: salt, ticked: true, assumed: true }),
];

async function mount(items: ShoppingItem[]) {
  const onTick = vi.fn();
  await renderInRouter(<ShoppingListView items={items} onAdd={() => {}} onRemove={() => {}} onClearTicked={() => {}} onTick={onTick} />);
  return onTick;
}

test("assumed foods are named under the list and are no part of the trip's count or the trolley", async () => {
  await mount(list);
  expect(screen.getByTestId("shopping-assumed").textContent).toBe("Assumed in the house: cumin, salt. Tap one to put it on the list.");
  expect(screen.getByTestId("shopping-progress-label").textContent).toBe("1 of 2");
  expect(screen.getByTestId("shopping-trolley-bar").textContent).toContain("1 in the trolley");
  expect(screen.queryByRole("checkbox", { name: /cumin/ })).toBeNull();
});

test("pressing a name pulls its line back to buy", async () => {
  const onTick = await mount(list);
  await userEvent.click(screen.getByRole("button", { name: "Buy cumin after all" }));
  expect(onTick).toHaveBeenCalledWith(uuid(3), false);
});

test("a list of nothing but assumed foods reads as empty, with the line under it", async () => {
  await mount(list.slice(2));
  expect(screen.queryByTestId("shopping-progress-label")).toBeNull();
  expect(screen.getByTestId("shopping-assumed").textContent).toContain("cumin, salt");
});

test("nothing left out draws no line", async () => {
  await mount(list.slice(0, 2));
  expect(screen.queryByTestId("shopping-assumed")).toBeNull();
});
