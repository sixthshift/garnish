// The foods of an import's lines, on the import screen: with a model they are put to it before Review opens, its
// answer is what Review opens on, Skip ends the wait with the rules' reading, and a model that cannot say leaves a note.
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import type { SettledImportLine } from "../../../../../src/api/rpc/import";
import { RecipeSource } from "../../../../../src/domain/recipes/components/new/RecipeSource";
import type { ImportedCheck } from "../../../../../src/domain/recipes/components/new/reviewFlows";
import { type AskedLine, type ImportedRecipe, SETTLE_NOTE } from "../../../../../src/domain/recipes/import";
import { noFacets } from "../../../../../src/domain/recipes/recipe";
import type { FoodRow } from "../../../../../src/domain/recipes/reference";
import { renderInRouter } from "../../../../helpers/dom";

const SOURCE = "https://recipes.example/pork-belly";

const food = (id: string, name: string): FoodRow => ({
  id,
  name,
  pluralName: null,
  aliases: [],
  aisleId: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
});
const BELLY = food("11111111-1111-4111-8111-111111111111", "pork belly");
const SOY = food("22222222-2222-4222-8222-222222222222", "soy sauce");

const found: ImportedRecipe = {
  from: "schema",
  url: SOURCE,
  pageText: "",
  recipe: {
    name: "Braised pork belly",
    description: "",
    image: null,
    servings: 4,
    yieldText: "",
    prepMinutes: null,
    cookMinutes: null,
    tags: [],
    facets: noFacets(),
    parts: [{ name: "", ingredients: ["680 lean, skin-on pork belly", "2 soy sauce", "2 rock sugar"], steps: ["Braise."] }],
  },
};

type Settle = (lines: AskedLine[]) => Promise<SettledImportLine[]>;

/** A line as the server answers it, its amount as the rules had it. */
const said = (line: number, quantity: number, food: SettledImportLine["food"]): SettledImportLine => ({
  line,
  food,
  quantity,
  quantityMax: null,
  unit: null,
  note: "",
});

function props(loadSettlement: Settle, onDraft: (check: ImportedCheck) => void, aiAvailable = true) {
  return {
    units: [],
    source: "url" as const,
    initialUrl: SOURCE,
    aiAvailable,
    onChoose: () => {},
    onDraft,
    loadFoods: async () => [BELLY, SOY],
    load: async () => found,
    loadDescription: async () => ({ facets: noFacets(), tags: [] }),
    loadSettlement,
  };
}

const rowsOf = (onDraft: ReturnType<typeof vi.fn>) =>
  (onDraft.mock.calls[0]![0] as ImportedCheck).draft.parts.flatMap((part) => part.ingredients).map((row) => [row.food?.name ?? null, row.note]);
const checkOf = (onDraft: ReturnType<typeof vi.fn>) => onDraft.mock.calls[0]![0] as ImportedCheck;

test("the lines are put to the model, and Review opens on its answer: a food of the household's, and a new one", async () => {
  const loadSettlement = vi.fn<Settle>(async () => [said(0, 680, { kind: "existing", id: BELLY.id }), said(2, 2, { kind: "create", name: "rock sugar" })]);
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(loadSettlement, onDraft)} />);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));

  // Every line, by its place among the rows: one the rules matched may still be the wrong food.
  expect(loadSettlement).toHaveBeenCalledWith([
    { line: 0, text: "680 lean, skin-on pork belly", read: "680 | – | – | skin-on pork belly" },
    { line: 1, text: "2 soy sauce", read: "2 | – | soy sauce | –" },
    { line: 2, text: "2 rock sugar", read: "2 | – | – | –" },
  ]);
  expect(rowsOf(onDraft)).toEqual([
    ["pork belly", "lean, skin-on"],
    ["soy sauce", ""],
    ["rock sugar", ""],
  ]);
  // What a model tied is remembered, for Review to say; the new food is told by its not being one of the household's.
  const { draft, facts } = checkOf(onDraft);
  const [belly, , sugar] = draft.parts[0]!.ingredients;
  expect(facts.matched).toEqual({ [belly!.id!]: BELLY.id, [sugar!.id!]: sugar!.food!.id });
  // Nothing is left for Check to ask about, and nothing to say.
  expect(checkOf(onDraft).pending).toEqual({});
  expect(checkOf(onDraft).note).toBeNull();
});

test("a food the answer names that this page does not know is left out, and the line stays as the rules read it", async () => {
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(async () => [said(0, 680, { kind: "existing", id: "33333333-3333-4333-8333-333333333333" })], onDraft)} />);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(rowsOf(onDraft)[0]).toEqual([null, ""]);
  expect(Object.keys(checkOf(onDraft).pending)).toHaveLength(2);
});

test("a model that cannot say leaves the lines as the rules read them, and Check says so", async () => {
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(() => Promise.reject(new Error("timed out")), onDraft)} />);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(checkOf(onDraft).note).toBe(SETTLE_NOTE);
  expect(Object.keys(checkOf(onDraft).pending)).toHaveLength(2);
});

test("Skip ends the matching: the rules' reading stands and a note says so, and a late answer changes nothing", async () => {
  let answer: (lines: SettledImportLine[]) => void = () => {};
  const loadSettlement = vi.fn<Settle>(() => new Promise((resolve) => (answer = resolve)));
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(loadSettlement, onDraft)} />);

  await userEvent.click(await screen.findByRole("button", { name: "Skip, and set these yourself" }));
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(checkOf(onDraft).note).toBe(SETTLE_NOTE);
  expect(Object.keys(checkOf(onDraft).pending)).toHaveLength(2);

  answer([said(0, 680, { kind: "existing", id: BELLY.id })]);
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(onDraft).toHaveBeenCalledTimes(1);
});

test("with no model nothing is asked", async () => {
  const loadSettlement = vi.fn<Settle>(async () => []);
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(loadSettlement, onDraft, false)} />);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(loadSettlement).not.toHaveBeenCalled();
});
