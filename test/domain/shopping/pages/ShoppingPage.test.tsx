// The shopping list page: the route end to end against a temp DATA_DIR, and its
// offline path, the queue applied to the drawn list. What the list draws and
// does when pressed is ShoppingList.dom.test.tsx's.
import { renderToString } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { findOrCreateAisle } from "../../../../src/api/rpc/aisles";
import { createDefinition } from "../../../../src/api/rpc/ingredientDefinitions";
import { addShoppingItems, listShoppingItems } from "../../../../src/api/rpc/shopping";
import { ShoppingListView } from "../../../../src/domain/shopping/components/ShoppingListView";
import { sendOutboxEntry } from "../../../../src/domain/shopping/components/shoppingListActions";
import { applyOutbox, createOutbox, readOutbox } from "../../../../src/lib/outbox";
import { elementHtml, renderRoute } from "../../../helpers/routes";
import { callServerFn, useTempDataDir } from "../../../helpers/server";
import { definition, line, listProps } from "../../../helpers/shoppingList";
import { memoryStorage } from "../../../helpers/storage";

const local = vi.hoisted(() => async (importOriginal: () => Promise<Record<string, unknown>>) => {
  const { runLocally } = await import("../../../helpers/server");
  return runLocally(await importOriginal());
});
vi.mock("../../../../src/api/rpc/shopping", local);
vi.mock("../../../../src/api/rpc/ingredientDefinitions", local);
vi.mock("../../../../src/api/rpc/aisles", local);
vi.mock("../../../../src/api/rpc/units", local);

const stamp = "2026-09-13T00:00:00.000Z";

/** What the element with `testid` reads, its tags and React's text separators gone. */
const textOf = (html: string, testid: string) => elementHtml(html, testid).replace(/<!-- -->|<[^>]+>/g, "");

describe("/shopping", () => {
  useTempDataDir();

  test("an empty database renders the empty state inside the shell", async () => {
    const html = await renderRoute("/shopping");
    expect(html).toContain("Nothing on the list.");
    // The nav item sits between Plan and Recipes, in both navs.
    expect(html.match(/>Shopping<\/a>/g)).toHaveLength(2);
    expect(html.indexOf(">Plan</a>")).toBeLessThan(html.indexOf(">Shopping</a>"));
    expect(html.indexOf(">Shopping</a>")).toBeLessThan(html.indexOf(">Recipes</a>"));
  });

  test("the loader reads the stored list and the page groups it", async () => {
    const aisle = await callServerFn(findOrCreateAisle, { name: "Dairy" });
    const created = await callServerFn(createDefinition, { name: "butter", aisleId: aisle.id });
    await callServerFn(addShoppingItems, {
      items: [
        { quantity: 250, definitionId: created.id, sources: [{ recipeName: "Lemon tart", partName: "Pastry", servings: 4, quantity: 250 }] },
        { text: "Batteries" },
      ],
    });
    const html = await renderRoute("/shopping");
    expect(html).toContain("Dairy");
    expect(html).toContain('aria-label="250 butter"');
    expect(html).toContain("Batteries");
    expect(html).toContain("Other");
    expect(textOf(html, "shopping-left")).toBe("2 to buy");
  });
});

// --- M31.5, ticking with no server -------------------------------------------
// The page's offline path is: push onto the outbox, render the list with the
// queue applied. These drive the same two functions the route component does.

describe("an offline tick", () => {
  test("shows ticked, queues the write, and says how many are waiting", () => {
    const lemon = line({ quantity: 3, definition: definition("lemon") });
    const storage = memoryStorage();
    const outbox = createOutbox(storage);

    // Before the tap: nothing queued, nothing ticked, no badge.
    const before = renderToString(<ShoppingListView {...listProps(applyOutbox([lemon], outbox.list()))} offline />);
    expect(textOf(before, "shopping-left")).toBe("1 to buy");
    expect(before).not.toContain('data-testid="shopping-pending"');

    outbox.push(lemon.id, "tick");

    const after = renderToString(<ShoppingListView {...listProps(applyOutbox([lemon], outbox.list()))} pending={outbox.list().length} offline />);
    // In the trolley: out of the aisles, and counted at the foot.
    expect(after).not.toContain('data-testid="shopping-row"');
    expect(textOf(after, "shopping-trolley-bar")).toBe("In the trolley1 of 1");
    expect(after).toContain("1 change waiting");
    // And it survives the phone closing the tab in the car park.
    expect(readOutbox(storage).map((entry) => [entry.itemId, entry.kind])).toEqual([[lemon.id, "tick"]]);
  });

  test("offline, the add box stays open: a typed line queues (the trolley's Clear is refused, in ShoppingList.dom.test.tsx)", () => {
    const html = renderToString(<ShoppingListView {...listProps([line({ quantity: 3, definition: definition("lemon"), ticked: true })])} offline />);
    expect(elementHtml(html, "shopping-add")).not.toMatch(/\sdisabled(=""|\s|>)/);
  });

  test("a line typed offline shows on the list at once, unassigned, and counts as waiting", () => {
    const lemon = line({ quantity: 3, definition: definition("lemon") });
    const storage = memoryStorage();
    const outbox = createOutbox(storage);
    outbox.add("local-id", "Batteries");
    const html = renderToString(<ShoppingListView {...listProps(applyOutbox([lemon], outbox.list()))} pending={outbox.list().length} offline />);
    expect(html).toContain("Batteries");
    expect(html).toContain("1 change waiting");
    expect(textOf(html, "shopping-left")).toBe("2 to buy");
    expect(readOutbox(storage)).toMatchObject([{ itemId: "local-id", kind: "add", text: "Batteries", ticked: false }]);
  });
});

describe("sendOutboxEntry", () => {
  useTempDataDir();

  test("a queued tick, untick and remove each reach the server", async () => {
    await callServerFn(addShoppingItems, { items: [{ text: "Batteries" }, { text: "Milk" }] });
    const [batteries, milk] = await listShoppingItems();

    await sendOutboxEntry({ id: "e1", itemId: batteries!.id, kind: "tick", at: stamp });
    expect((await listShoppingItems()).find((row) => row.id === batteries!.id)?.ticked).toBe(true);

    await sendOutboxEntry({ id: "e2", itemId: batteries!.id, kind: "untick", at: stamp });
    expect((await listShoppingItems()).find((row) => row.id === batteries!.id)?.ticked).toBe(false);

    await sendOutboxEntry({ id: "e3", itemId: milk!.id, kind: "remove", at: stamp });
    expect((await listShoppingItems()).map((row) => row.id)).toEqual([batteries!.id]);
  });

  test("a queued line lands as a hand-typed row under the server's own id, ticked as it was queued", async () => {
    await sendOutboxEntry({ id: "e4", itemId: "local-id", kind: "add", text: "Candles", ticked: true, at: stamp });
    const candles = (await listShoppingItems()).find((row) => row.text === "Candles");
    expect(candles).toMatchObject({ ticked: true, definition: null, sources: [] });
    expect(candles?.id).not.toBe("local-id");
  });
});
