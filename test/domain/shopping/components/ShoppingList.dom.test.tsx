// The shopping list, pressed: a phone's in the shop, then a desktop's. One
// definition is one row, its amount opens who asked, and the slices, the cupboard and
// the trolley all work on the same lines.
import { act, fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ShoppingListView } from "../../../../src/domain/shopping/components/ShoppingListView";
import { renderInRouter } from "../../../helpers/dom";
import { resizeTo } from "../../../helpers/layout";
import { asked, definition, line, listProps } from "../../../helpers/shoppingList";

const produce = { id: "11111111-aaaa-4aaa-8aaa-111111111111", name: "Fruit & veg", position: 0 };
const tart = (day = "2026-12-23") => asked("Lemon tart", day, 2);
const roast = (day = "2026-12-24") => asked("Roast chicken", day, 1, { recipeSlug: "roast-chicken" });

const list = () => ({
  lemons: line({ definition: definition("lemon", { pluralName: "lemons", aisle: produce }), quantity: 3, sources: [tart(), roast()] }),
  chicken: line({ text: "Chicken", sources: [roast()] }),
  batteries: line({ text: "Batteries" }),
  milk: line({ text: "Milk", ticked: true }),
  cumin: line({ definition: definition("cumin", { checkIn: "6m", lastGotAt: "2026-05-20T00:00:00.000Z" }), quantity: 1, sources: [roast()] }),
  soy: line({ definition: definition("soy sauce", { checkIn: "3m" }), quantity: 1 }),
  salt: line({ definition: definition("salt", { checkIn: "never" }), ticked: true, assumed: true }),
});

async function mount(more: Partial<Parameters<typeof ShoppingListView>[0]> = {}, items = list()) {
  const props = { ...listProps(Object.values(items)), ...more };
  await renderInRouter(<ShoppingListView {...props} />);
  return { items, props, user: userEvent.setup() };
}

const cards = () => screen.getAllByRole("region").map((card) => card.getAttribute("aria-label"));
const slice = (name: string) => screen.getByRole("radio", { name });

describe.each([
  ["a phone", 390],
  ["a desktop", 1440],
])("%s", (_name, width) => {
  beforeEach(() => resizeTo(width));
  afterEach(() => resizeTo(390));

  test("one line an ingredient: its name, its amount, and behind that who asked, with a way off the list", async () => {
    const { items, props, user } = await mount();
    expect(screen.getByTestId("shopping-left").textContent).toBe("3 to buy");
    const row = within(screen.getByRole("region", { name: "Fruit & veg" })).getByTestId("shopping-row");
    expect(row.textContent).toBe("Lemons3");

    await user.click(within(row).getByRole("button", { name: "3, more about Lemons" }));
    expect(within(row).getByTestId("shopping-detail").textContent).toContain("Lemon tart Wed 23 Dec2");
    expect(within(row).getByRole("link", { name: "Roast chicken" }).getAttribute("href")).toContain("roast-chicken");
    await user.click(within(row).getByRole("button", { name: "Remove from the list" }));
    expect(props.onRemove).toHaveBeenCalledWith([items.lemons.id]);
  });

  test("a row has its ingredient's picture, small, and one with none keeps the space", async () => {
    const image = "11111111-aaaa-4aaa-8aaa-111111111111.webp";
    const of = (name: string, extra = {}) => definition(name, { image, aisle: produce, ...extra });
    await mount({}, {
      a: line({ definition: of("galangal"), quantity: 1 }),
      b: line({ text: "Batteries" }),
      c: line({ definition: of("cumin", { checkIn: "6m" }) }),
      d: line({ definition: of("milk"), ticked: true }),
    } as unknown as ReturnType<typeof list>);
    const row = (name: string) => within(screen.getByText(name).closest("li")!);
    expect(row("Galangal").getByTestId("definition-thumb").getAttribute("src")).toBe(`/api/images/ingredients/${image}`);
    expect(row("Batteries").getByTestId("definition-thumb-none")).toBeTruthy();
    expect(within(screen.getByTestId("shopping-cupboard")).getByTestId("definition-thumb")).toBeTruthy();
    if (width >= 1024) expect(within(screen.getByTestId("shopping-trolley")).getByTestId("definition-thumb")).toBeTruthy();
  });

  test("behind an ingredient's amount is what it looks like, and an ingredient with no picture has none", async () => {
    const items = { ...list(), galangal: line({ definition: definition("galangal", { image: "11111111-aaaa-4aaa-8aaa-111111111111.webp" }), quantity: 1 }) };
    const { user } = await mount({}, items);
    await user.click(screen.getByRole("button", { name: /more about Lemons/ }));
    expect(screen.queryByTestId("shopping-picture")).toBeNull();
    await user.click(screen.getByRole("button", { name: /more about Galangal/ }));
    expect(screen.getByRole("img", { name: "galangal" }).getAttribute("src")).toBe("/api/images/ingredients/11111111-aaaa-4aaa-8aaa-111111111111.webp");
  });

  test("the box and the name each put it in the trolley", async () => {
    const { items, props, user } = await mount();
    await user.click(screen.getByRole("checkbox", { name: "3 lemons" }));
    expect(props.onTick).toHaveBeenLastCalledWith([items.lemons.id], true);
    await user.click(screen.getByText("Batteries"));
    expect(props.onTick).toHaveBeenLastCalledWith([items.batteries.id], true);
  });

  test("two lines of one ingredient are ticked together", async () => {
    const parsley = definition("parsley");
    const items = { ...list(), a: line({ definition: parsley, quantity: 2 }), b: line({ definition: parsley }) };
    const { props, user } = await mount({}, items);
    await user.click(screen.getByRole("checkbox", { name: "2 parsley + parsley" }));
    expect(props.onTick).toHaveBeenCalledWith([items.a.id, items.b.id], true);
  });

  test("Meal and Day gather the same things into other cards", async () => {
    const { user } = await mount();
    expect(slice("Aisle").getAttribute("aria-checked")).toBe("true");
    await user.click(slice("Meal"));
    expect(cards().filter((name) => name !== "Check the cupboard")).toEqual(["Lemon tart", "Roast chicken", "Not for a meal"]);
    expect(within(screen.getByRole("region", { name: "Lemon tart" })).getByTestId("shopping-row").textContent).toBe("Lemons2");
    await user.click(slice("Day"));
    expect(cards().filter((name) => name !== "Check the cupboard")).toEqual(["Tomorrow", "Thursday 24 December", "Any time"]);
  });

  test("a meal can come off the list, from its own card", async () => {
    const { props, user } = await mount();
    await user.click(slice("Meal"));
    await user.click(within(screen.getByRole("region", { name: "Lemon tart" })).getByRole("button", { name: "Take this meal off the list" }));
    expect(props.onTakeOffMeals).toHaveBeenCalledWith(["name:Lemon tart@2026-12-23"]);
  });

  test("meals that have passed are offered off together, and only when there are some", async () => {
    const past = line({ text: "Fish", sources: [asked("Pie", "2026-12-20")] });
    const { props, user } = await mount({}, { ...list(), past } as ReturnType<typeof list>);
    expect(screen.getByTestId("shopping-past").textContent).toContain("1 of these 3 meals has passed");
    await user.click(screen.getByRole("button", { name: "Take it off" }));
    expect(props.onTakeOffMeals).toHaveBeenCalledWith(["name:Pie@2026-12-20"]);
  });

  test("a meal taken off is named, and a press puts it back", async () => {
    const { props, user } = await mount({ takenOff: [{ key: "k", name: "Pie", date: "2026-12-20", additions: [] }] });
    expect(screen.queryByTestId("shopping-taken-off")).toBeNull();
    await user.click(slice("Meal"));
    await user.click(screen.getByRole("button", { name: "Sun 20 Dec, Pie" }));
    expect(props.onPutBack).toHaveBeenCalledWith("k");
  });

  test("the cupboard: out of one makes it a line to buy, one button has the rest, and what was left off opens", async () => {
    const { items, props, user } = await mount();
    const cupboard = within(screen.getByTestId("shopping-cupboard"));
    expect(cupboard.getByText("2 you probably have")).toBeTruthy();
    expect(cupboard.getByText("last bought 7 months ago")).toBeTruthy();
    await user.click(cupboard.getByRole("button", { name: "I have all of these" }));
    expect(props.onHave).toHaveBeenCalledWith([items.cumin.id, items.soy.id]);
    await user.click(cupboard.getByRole("button", { name: "I'm out of soy sauce" }));
    expect(props.onTick).toHaveBeenCalledWith([items.soy.id], false);
    expect(cupboard.getByRole("button", { name: "I have the rest" })).toBeTruthy();

    expect(cupboard.queryByText("Salt")).toBeNull();
    await user.click(cupboard.getByRole("button", { name: "1 left off, because you have it" }));
    await user.click(cupboard.getByRole("button", { name: "I'm out of salt" }));
    expect(props.onTick).toHaveBeenLastCalledWith([items.salt.id], false);
  });

  test("offline, what the queue cannot name waits: the cupboard's button and taking a meal off", async () => {
    const { user } = await mount({ offline: true });
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "I have all of these" }).disabled).toBe(true);
    await user.click(slice("Meal"));
    expect(screen.getAllByRole<HTMLButtonElement>("button", { name: "Take this meal off the list" }).every((button) => button.disabled)).toBe(true);
    expect(screen.getAllByRole<HTMLButtonElement>("checkbox")[0]!.disabled).toBe(false);
  });

  test("a list of nothing but what was left off is empty, and still names it", async () => {
    const { salt } = list();
    await mount({}, { salt } as ReturnType<typeof list>);
    expect(screen.getByTestId("shopping-empty")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Check the cupboard" }).textContent).toContain("All checked");
  });
});

describe("a phone's own", () => {
  test("the next dinner is open and the rest fold; each opens without closing another", async () => {
    const { user } = await mount();
    await user.click(slice("Meal"));
    const roastHead = screen.getByRole("button", { name: /^Roast chicken/ });
    expect(screen.getByRole("button", { name: /^Lemon tart/ }).getAttribute("aria-expanded")).toBe("true");
    expect(roastHead.getAttribute("aria-expanded")).toBe("false");
    await user.click(roastHead);
    expect(roastHead.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("button", { name: /^Lemon tart/ }).getAttribute("aria-expanded")).toBe("true");
    await user.click(roastHead);
    expect(roastHead.getAttribute("aria-expanded")).toBe("false");
  });

  test("a swipe right puts a line in the trolley, and is not also a tap", async () => {
    const { items, props } = await mount();
    vi.useFakeTimers();
    try {
      const row = screen.getByText("Batteries");
      const at = (clientX: number) => ({ clientX, clientY: 20, pointerId: 1, pointerType: "touch" });
      fireEvent.pointerDown(row, at(20));
      fireEvent.pointerMove(row, at(60));
      fireEvent.pointerMove(row, at(160));
      fireEvent.pointerUp(row, at(160));
      fireEvent.click(row);
      act(() => vi.advanceTimersByTime(400));
      expect(props.onTick).toHaveBeenCalledExactlyOnceWith([items.batteries.id], true);
    } finally {
      vi.useRealTimers();
    }
  });

  test("the bar says how far along, and opens the trolley, where a press takes a thing back out", async () => {
    const { items, props, user } = await mount();
    const bar = screen.getByRole("button", { name: "1 in the trolley" });
    expect(bar.textContent).toBe("In the trolley1 of 4");
    await user.click(bar);
    const sheet = within(screen.getByRole("dialog", { name: "In the trolley" }));
    await user.click(sheet.getByRole("checkbox", { name: "Milk" }));
    expect(props.onTick).toHaveBeenCalledWith([items.milk.id], false);
  });

  test("offline, the trolley still opens, but clearing it is refused", async () => {
    const { user } = await mount({ offline: true });
    await user.click(screen.getByRole("button", { name: "1 in the trolley" }));
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Clear the trolley" }).disabled).toBe(true);
  });
});

describe("a desktop's own", () => {
  beforeEach(() => resizeTo(1440));
  afterEach(() => resizeTo(390));

  test("the trolley stands beside the cards, takes a thing back out, and asks before it is cleared", async () => {
    const { items, props, user } = await mount();
    const trolley = within(screen.getByRole("complementary", { name: "In the trolley" }));
    expect(trolley.getByTestId("shopping-progress-label").textContent).toBe("1 of 4");
    await user.click(trolley.getByRole("checkbox", { name: "Milk" }));
    expect(props.onTick).toHaveBeenCalledWith([items.milk.id], false);
    await user.click(trolley.getByRole("button", { name: "Clear the trolley" }));
    expect(props.onClearTicked).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(props.onClearTicked).toHaveBeenCalledOnce();
  });

  test("every dinner is open, with nothing to fold", async () => {
    const { user } = await mount();
    await user.click(slice("Meal"));
    expect(screen.queryByRole("button", { name: /^Roast chicken/ })).toBeNull();
    expect(within(screen.getByRole("region", { name: "Roast chicken" })).getAllByTestId("shopping-row")).toHaveLength(2);
    expect(screen.getByRole("region", { name: "Roast chicken" }).textContent).toContain("Check the cupboard for cumin.");
  });
});
