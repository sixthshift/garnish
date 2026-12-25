// A desktop's Settings › Ingredients: a cell edits in place
// and saves through the same updateDefinition the sheet does, Esc puts it back; a
// click on a row opens its details beside the grid; ticked rows get a bar.
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { DefinitionsGrid } from "../../../../../../src/app/features/settings/components/desktop/DefinitionsGrid";
import type { RecipeSummary } from "../../../../../../src/domain/recipes/recipe";
import { noFacets } from "../../../../../../src/domain/recipes/recipe";
import type { Aisle, IngredientDefinitionRow } from "../../../../../../src/domain/recipes/reference";
import { renderInRouter } from "../../../../../helpers/dom";
import { atDesktop } from "../../../../../helpers/layout";

const rpc = vi.hoisted(() => ({
  updateDefinition: vi.fn(async ({ data }: { data: { id: string } }) => data),
  usingDefinition: vi.fn(async (_: { data: { id: string } }): Promise<unknown[]> => []),
  deleteDefinition: vi.fn(),
  mergeDefinition: vi.fn(),
  createDefinition: vi.fn(),
  setDefinitionPacks: vi.fn(),
}));
vi.mock("../../../../../../src/api/rpc/ingredientDefinitions", () => rpc);
vi.mock("../../../../../../src/api/rpc/aisles", () => ({ findOrCreateAisle: vi.fn() }));

atDesktop();

const pantry: Aisle = { id: "aisle-pantry", name: "Pantry", position: 0 };
const dairy: Aisle = { id: "aisle-dairy", name: "Dairy", position: 1 };

function definition(id: string, name: string, extra: Partial<IngredientDefinitionRow> = {}): IngredientDefinitionRow {
  return { id, name, pluralName: null, aliases: [], aisleId: null, recipeId: null, checkIn: null, lastGotAt: null, image: null, conversions: [], ...extra };
}

const definitions = [
  definition("definition-butter", "butter", { aliases: ["unsalted butter"], aisleId: dairy.id }),
  definition("definition-flour", "flour", { aliases: ["plain flour", "all-purpose flour"], aisleId: pantry.id }),
  definition("definition-sugar", "sugar", { aisleId: pantry.id }),
];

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

async function grid() {
  return renderInRouter(
    <DefinitionsGrid definitions={definitions} usage={{ "definition-flour": 1 }} aisles={[pantry, dairy]} units={[]} recipes={[shortbread]} />
  );
}

beforeEach(() => {
  for (const fn of Object.values(rpc)) fn.mockClear();
});

describe("a cell edits in place", () => {
  test("a double-click opens the name; Enter saves it through updateDefinition and shows it at once", async () => {
    const user = userEvent.setup();
    await grid();
    await user.dblClick(screen.getByRole("button", { name: "Edit name: flour" }));
    const field = screen.getByRole("textbox", { name: "Edit name: flour" });
    expect(document.activeElement).toBe(field);
    await user.clear(field);
    await user.type(field, "plain flour{Enter}");

    expect(rpc.updateDefinition).toHaveBeenCalledWith({ data: { id: "definition-flour", name: "plain flour" } });
    expect(screen.queryByRole("textbox", { name: /^Edit name/ })).toBeNull();
    await waitFor(() => expect(document.activeElement?.getAttribute("data-cell")).toBe("definition-flour:name"));
  });

  test("Enter on a cell opens it, commas part the aliases, and leaving the field saves", async () => {
    const user = userEvent.setup();
    await grid();
    screen.getByRole("button", { name: "Edit also called: sugar" }).focus();
    await user.keyboard("{Enter}");
    const field = screen.getByRole("textbox", { name: "Edit also called: sugar" });
    await user.type(field, "caster sugar,  white sugar, caster sugar");
    await user.tab();
    expect(rpc.updateDefinition).toHaveBeenCalledWith({ data: { id: "definition-sugar", aliases: ["caster sugar", "white sugar"] } });
  });

  test("Esc puts the cell back and saves nothing", async () => {
    const user = userEvent.setup();
    await grid();
    await user.dblClick(screen.getByRole("button", { name: "Edit name: butter" }));
    await user.type(screen.getByRole("textbox", { name: "Edit name: butter" }), " (salted){Escape}");
    expect(screen.queryByRole("textbox", { name: /^Edit name/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Edit name: butter" }).textContent).toBe("butter");
    expect(rpc.updateDefinition).not.toHaveBeenCalled();
  });

  test("an empty name is refused rather than saved", async () => {
    const user = userEvent.setup();
    await grid();
    await user.dblClick(screen.getByRole("button", { name: "Edit name: sugar" }));
    await user.clear(screen.getByRole("textbox", { name: "Edit name: sugar" }));
    await user.keyboard("{Enter}");
    expect(rpc.updateDefinition).not.toHaveBeenCalled();
  });
});

describe("the details pane", () => {
  test("a click on a row opens its details: aliases as chips, the aisle, and the recipes that use it", async () => {
    rpc.usingDefinition.mockResolvedValueOnce([shortbread]);
    const user = userEvent.setup();
    await grid();
    await user.click(screen.getByRole("button", { name: "Edit aisle: flour" }));

    const pane = await screen.findByRole("region", { name: "flour" });
    expect(rpc.usingDefinition).toHaveBeenCalledWith({ data: { id: "definition-flour" } });
    const aliases = within(pane).getByTestId("definition-aliases");
    expect(aliases.textContent).toContain("plain flour");
    expect(aliases.textContent).toContain("all-purpose flour");
    expect(within(pane).getByRole("combobox", { name: "Aisle" }).textContent).toContain("Pantry");
    expect(await within(pane).findByRole("link", { name: "Shortbread" })).toBeTruthy();
    expect(within(pane).getByRole("heading", { name: "Used in 1 recipe" })).toBeTruthy();

    // A chip's × takes that alias off and saves the rest.
    await user.click(within(aliases).getAllByRole("button")[0]!);
    expect(rpc.updateDefinition).toHaveBeenCalledWith({ data: { id: "definition-flour", aliases: ["all-purpose flour"] } });

    await user.click(within(pane).getByRole("button", { name: "Close the details" }));
    expect(screen.queryByRole("region", { name: "flour" })).toBeNull();
  });

  test("the check-in has a column of its own, which sorts by length with the ingredients that have none last", async () => {
    const user = userEvent.setup();
    const dated = [
      definition("definition-salt", "salt", { checkIn: "never" }),
      definition("definition-egg", "egg"),
      definition("definition-cumin", "cumin", { checkIn: "6m", lastGotAt: "2020-01-01T00:00:00.000Z" }),
      definition("definition-oats", "oats", { checkIn: "1m" }),
    ];
    await renderInRouter(<DefinitionsGrid definitions={dated} usage={{}} aisles={[]} units={[]} recipes={[]} />);
    const cells = () => screen.getAllByTestId("definition-check-in-cell").map((cell) => cell.textContent);
    expect(cells()).toEqual(["6 months · due", "—", "1 month · not started", "Never"]);
    // The name's cell is the name alone.
    expect(screen.getByRole("button", { name: "Edit name: cumin" }).textContent).toBe("cumin");

    await user.click(within(screen.getByRole("columnheader", { name: /Check in after/ })).getByRole("button"));
    expect(cells()).toEqual(["1 month · not started", "6 months · due", "Never", "—"]);
  });

  test("the pane sets the ingredient's check-in, and its row says so", async () => {
    const user = userEvent.setup();
    await grid();
    await user.click(screen.getByRole("button", { name: "Edit aisle: flour" }));
    const pane = await screen.findByRole("region", { name: "flour" });

    // Held unanswered, as a slow network would: the row and the pane show the change before the reload.
    rpc.updateDefinition.mockReturnValueOnce(new Promise(() => {}));
    await user.click(within(within(pane).getByRole("group", { name: "Check in after" })).getByRole("button", { name: "3 months" }));
    expect(rpc.updateDefinition).toHaveBeenLastCalledWith({ data: { id: "definition-flour", checkIn: "3m" } });
    await waitFor(() => expect(screen.getAllByTestId("definition-check-in-cell").map((cell) => cell.textContent)).toContain("3 months · not started"));

    await user.click(within(pane).getByRole("button", { name: "I have this now" }));
    expect(Object.keys(rpc.updateDefinition.mock.lastCall![0].data)).toEqual(["id", "lastGotAt"]);
  });

  test("a name added in the pane joins the aliases", async () => {
    const user = userEvent.setup();
    await grid();
    await user.click(screen.getByRole("button", { name: "Edit aisle: sugar" }));
    const pane = await screen.findByRole("region", { name: "sugar" });
    await user.click(within(pane).getByRole("button", { name: "Add a name" }));
    await user.type(within(pane).getByRole("textbox", { name: "New name" }), "caster sugar{Enter}");
    expect(rpc.updateDefinition).toHaveBeenCalledWith({ data: { id: "definition-sugar", aliases: ["caster sugar"] } });
  });

  test("the second click of a double-click edits the cell, and the pane does not open", async () => {
    const user = userEvent.setup();
    await grid();
    await user.dblClick(screen.getByRole("button", { name: "Edit name: sugar" }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 400)));
    expect(screen.queryByRole("region", { name: "sugar" })).toBeNull();
    expect(screen.getByRole("textbox", { name: "Edit name: sugar" })).toBeTruthy();
  });
});

test("ticked rows get a bar: its Delete asks first, naming how many", async () => {
  const user = userEvent.setup();
  await grid();
  expect(screen.queryByTestId("bulk-bar")).toBeNull();
  await user.click(screen.getByRole("checkbox", { name: "Select butter" }));
  await user.click(screen.getByRole("checkbox", { name: "Select sugar" }));
  const bar = screen.getByRole("region", { name: "Selected ingredients" });
  expect(bar.textContent).toContain("2 selected");
  await user.click(within(bar).getByRole("button", { name: "Delete 2" }));
  const confirm = await screen.findByRole("dialog");
  expect(rpc.usingDefinition).toHaveBeenCalledTimes(2);
  expect(rpc.deleteDefinition).not.toHaveBeenCalled();

  await user.click(within(confirm).getByRole("button", { name: "Cancel" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await user.click(within(bar).getByRole("button", { name: "Clear" }));
  expect(screen.queryByRole("region", { name: "Selected ingredients" })).toBeNull();
});

test("each row starts with the ingredient's picture, and one with none keeps the space", async () => {
  const some = [definition("definition-basil", "basil", { image: "b.webp" }), definition("definition-vegemite", "vegemite")];
  await renderInRouter(<DefinitionsGrid definitions={some} usage={{}} aisles={[]} units={[]} recipes={[]} />);
  expect(screen.getAllByTestId("definition-thumb").map((img) => img.getAttribute("src"))).toEqual(["/api/images/ingredients/b.webp"]);
  expect(screen.getAllByTestId("definition-thumb-none")).toHaveLength(1);
});
