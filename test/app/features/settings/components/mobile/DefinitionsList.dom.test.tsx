// A phone's Settings › Ingredients: the definitions filed by
// letter with an alphabet down the side that jumps to one, a row dragged left
// to delete through the same confirm as its menu, and a tap opening the definition
// in a sheet whose aisle chips save on a tap.
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { DefinitionsList, definitionListItems, letterOf } from "../../../../../../src/app/features/settings/components/mobile/DefinitionsList";
import type { RecipeSummary } from "../../../../../../src/domain/recipes/recipe";
import { noFacets } from "../../../../../../src/domain/recipes/recipe";
import type { Aisle, IngredientDefinitionRow } from "../../../../../../src/domain/recipes/reference";
import { renderInRouter } from "../../../../../helpers/dom";

const rpc = vi.hoisted(() => ({
  updateDefinition: vi.fn(async ({ data }: { data: { id: string } }) => data),
  usingDefinition: vi.fn(async (_: { data: { id: string } }): Promise<unknown[]> => []),
  deleteDefinition: vi.fn(async () => undefined),
  mergeDefinition: vi.fn(),
  createDefinition: vi.fn(),
  setDefinitionPacks: vi.fn(),
}));
vi.mock("../../../../../../src/api/rpc/ingredientDefinitions", () => rpc);
vi.mock("../../../../../../src/api/rpc/aisles", () => ({ findOrCreateAisle: vi.fn() }));

const pantry: Aisle = { id: "aisle-pantry", name: "Pantry", position: 0 };
const produce: Aisle = { id: "aisle-produce", name: "Produce", position: 1 };

function definition(id: string, name: string, extra: Partial<IngredientDefinitionRow> = {}): IngredientDefinitionRow {
  return { id, name, pluralName: null, aliases: [], aisleId: null, recipeId: null, checkIn: null, lastGotAt: null, image: null, conversions: [], ...extra };
}

const shortbread: RecipeSummary = {
  id: "recipe-shortbread",
  slug: "shortbread",
  name: "Shortbread",
  image: null,
  rating: null,
  prepTime: null,
  performTime: null,
  totalTime: null,
  lastMade: null,
  favourite: false,
  facets: noFacets(),
  tags: [],
  ingredientPreview: [],
};

const definitions = [
  definition("definition-apple", "apple", { aisleId: produce.id }),
  definition("definition-basil", "basil", { aliases: ["sweet basil"], aisleId: produce.id }),
  definition("definition-flour", "flour", { aliases: ["plain flour"], aisleId: pantry.id }),
  definition("definition-mango", "mango"),
  definition("definition-zaatar", "Za'atar"),
  definition("definition-00", "00 flour"),
];

/** A long list, as a real library is, so a jump has somewhere to scroll to. */
const many = [
  ...definitions,
  ..."ACDEGHKLNPRSTW"
    .split("")
    .flatMap((letter) => Array.from({ length: 6 }, (_, n) => definition(`definition-${letter}${n}`, `${letter.toLowerCase()}ingredient ${n}`))),
];

async function list(all: IngredientDefinitionRow[] = definitions) {
  return renderInRouter(<DefinitionsList definitions={all} usage={{ "definition-flour": 1 }} aisles={[pantry, produce]} units={[]} recipes={[shortbread]} />);
}

/**
 * The list over definitions that a save changes, as the page's reload would: the
 * update the mock receives is applied to the list it draws.
 */
function Live({ initial }: { initial: IngredientDefinitionRow[] }) {
  const [all, setAll] = useState(initial);
  rpc.updateDefinition.mockImplementation(async ({ data }: { data: { id: string } }) => {
    setAll((list) => list.map((one) => (one.id === data.id ? { ...one, ...data } : one)));
    return data;
  });
  return <DefinitionsList definitions={all} usage={{ "definition-flour": 1 }} aisles={[pantry, produce]} units={[]} recipes={[shortbread]} />;
}

beforeEach(() => {
  for (const fn of Object.values(rpc)) fn.mockClear();
});
afterEach(() => vi.restoreAllMocks());

test("ingredients are filed A to Z under their letter, with # last for a name that starts with anything else", () => {
  expect(letterOf("Éclair")).toBe("E");
  expect(letterOf("00 flour")).toBe("#");
  expect(definitionListItems(definitions).map((item) => (item.kind === "letter" ? item.letter : item.definition.name))).toEqual([
    "A",
    "apple",
    "B",
    "basil",
    "F",
    "flour",
    "M",
    "mango",
    "Z",
    "Za'atar",
    "#",
    "00 flour",
  ]);
});

describe("the alphabet down the side", () => {
  test("a letter with ingredients jumps to its header; one without is greyed and does nothing", async () => {
    const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    // The page's height, which a DOM without layout does not have: a jump is held within it.
    vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(20000);
    await list(many);
    const strip = screen.getByRole("navigation", { name: "Jump to a letter" });
    expect(within(strip).getByRole("button", { name: "Jump to Q" }).hasAttribute("disabled")).toBe(true);
    expect(within(strip).getByRole("button", { name: "Jump to #" })).toBeTruthy();

    fireEvent.click(within(strip).getByRole("button", { name: "Jump to M" }));
    await waitFor(() => expect(scroll).toHaveBeenCalled());
    const firstJump = scroll.mock.calls.at(-1)?.[0] as ScrollToOptions;
    fireEvent.click(within(strip).getByRole("button", { name: "Jump to Z" }));
    await waitFor(() => expect((scroll.mock.calls.at(-1)?.[0] as ScrollToOptions).top).toBeGreaterThan(firstJump.top ?? 0));
  });

  test("the search narrows the list and the alphabet with it, by any name an ingredient goes by", async () => {
    const user = userEvent.setup();
    await list();
    await user.type(screen.getByRole("textbox", { name: "Search ingredients" }), "sweet");
    expect(screen.getByRole("button", { name: /^basil/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^apple/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Jump to A" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("button", { name: "Jump to B" }).hasAttribute("disabled")).toBe(false);
  });
});

test("a row dragged left past the line asks to delete the ingredient, as its menu's Delete does", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  try {
    await list();
    const row = screen.getByRole("button", { name: /^mango/ }).closest("[data-swipe-row]") as HTMLElement;
    fireEvent.pointerDown(row, { pointerId: 3, pointerType: "touch", clientX: 300, clientY: 100 });
    fireEvent.pointerMove(row, { pointerId: 3, pointerType: "touch", clientX: 250, clientY: 101 });
    fireEvent.pointerMove(row, { pointerId: 3, pointerType: "touch", clientX: 150, clientY: 102 });
    fireEvent.pointerUp(row, { pointerId: 3, pointerType: "touch", clientX: 150, clientY: 102 });
    await vi.advanceTimersByTimeAsync(250);
    const confirm = await screen.findByRole("dialog");
    expect(confirm.textContent).toContain("mango");
    expect(rpc.usingDefinition).toHaveBeenCalledWith({ data: { id: "definition-mango" } });
    await userEvent.setup({ advanceTimers: vi.advanceTimersByTime }).click(within(confirm).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(rpc.deleteDefinition).toHaveBeenCalledWith({ data: { id: "definition-mango" } }));
  } finally {
    vi.useRealTimers();
  }
});

test("a tap opens the ingredient's sheet: its names, its aisle as chips that save on a tap, and what uses it", async () => {
  rpc.usingDefinition.mockResolvedValueOnce([shortbread]);
  const user = userEvent.setup();
  await renderInRouter(<Live initial={definitions} />);
  await user.click(screen.getByRole("button", { name: /^flour/ }));
  const sheet = await screen.findByRole("dialog", { name: "flour" });
  expect(within(sheet).getByText("plain flour")).toBeTruthy();
  expect(await within(sheet).findByRole("link", { name: "Shortbread" })).toBeTruthy();
  expect(within(sheet).getByRole("heading", { name: "Used in 1 recipe" })).toBeTruthy();

  const aisle = within(sheet).getByRole("group", { name: "Aisle" });
  expect(within(aisle).getByRole("button", { name: "Pantry" }).getAttribute("aria-pressed")).toBe("true");
  // Held unanswered, as a slow network would: the chip shows the new aisle at once, before the reload.
  rpc.updateDefinition.mockReturnValueOnce(new Promise(() => {}));
  await user.click(within(aisle).getByRole("button", { name: "Produce" }));
  expect(rpc.updateDefinition).toHaveBeenCalledWith({ data: { id: "definition-flour", aisleId: produce.id } });
  await waitFor(() => expect(within(aisle).getByRole("button", { name: "Produce" }).getAttribute("aria-pressed")).toBe("true"));

  // A name comes off with its ×, and another goes on.
  await user.click(within(sheet).getByRole("button", { name: "Remove plain flour" }));
  expect(rpc.updateDefinition).toHaveBeenLastCalledWith({ data: { id: "definition-flour", aliases: [] } });
  await waitFor(() => expect(within(sheet).queryByText("plain flour")).toBeNull());
  await user.click(within(sheet).getByRole("button", { name: "+ Add a name" }));
  await user.type(within(sheet).getByRole("textbox", { name: "New name" }), "wheat flour{Enter}");
  expect(rpc.updateDefinition).toHaveBeenLastCalledWith({ data: { id: "definition-flour", aliases: ["wheat flour"] } });
  // The row under the sheet says so too.
  await waitFor(() => expect(screen.getByRole("button", { name: /^flour/, hidden: true }).textContent).toContain("wheat flour"));
});

test("the sheet sets how long the list assumes an ingredient is in the house, and says it is in the house now", async () => {
  const user = userEvent.setup();
  await renderInRouter(<Live initial={definitions} />);
  await user.click(screen.getByRole("button", { name: /^flour/ }));
  const sheet = await screen.findByRole("dialog", { name: "flour" });
  const checkIn = within(sheet).getByRole("group", { name: "Check in after" });
  expect(within(checkIn).getByRole("button", { name: "No check-in" }).getAttribute("aria-pressed")).toBe("true");
  expect(within(sheet).queryByRole("button", { name: "I have this now" })).toBeNull();

  await user.click(within(checkIn).getByRole("button", { name: "6 months" }));
  expect(rpc.updateDefinition).toHaveBeenLastCalledWith({ data: { id: "definition-flour", checkIn: "6m" } });
  await waitFor(() => expect(within(sheet).getByTestId("definition-check-in-status").textContent).toBe("Starts when it is next ticked off the shopping list."));
  await waitFor(() => expect(screen.getByRole("button", { name: /^flour/, hidden: true }).textContent).toContain("check-in 6 months"));

  await user.click(within(sheet).getByRole("button", { name: "I have this now" }));
  const sent = rpc.updateDefinition.mock.lastCall![0].data as { id: string; lastGotAt?: string };
  expect(sent.id).toBe("definition-flour");
  expect(Math.abs(Date.now() - new Date(sent.lastGotAt!).getTime())).toBeLessThan(60_000);
  await waitFor(() => expect(within(sheet).getByTestId("definition-check-in-status").textContent).toMatch(/^Left off the shopping list until \d+ \w+/));

  // Never is the old on hand; the filter keeps the definitions with any check-in.
  await user.click(within(checkIn).getByRole("button", { name: "Never" }));
  expect(rpc.updateDefinition).toHaveBeenLastCalledWith({ data: { id: "definition-flour", checkIn: "never" } });
  await waitFor(() => expect(screen.getByRole("button", { name: /^flour/, hidden: true }).textContent).toContain("always in the house"));
});

test("each row starts with the ingredient's picture, and one with none keeps the space", async () => {
  const some = [definition("definition-basil", "basil", { image: "b.webp" }), definition("definition-vegemite", "vegemite")];
  await renderInRouter(<DefinitionsList definitions={some} usage={{}} aisles={[]} units={[]} recipes={[]} />);
  expect(screen.getAllByTestId("definition-thumb").map((img) => img.getAttribute("src"))).toEqual(["/api/images/ingredients/b.webp"]);
  expect(screen.getAllByTestId("definition-thumb-none")).toHaveLength(1);
});
