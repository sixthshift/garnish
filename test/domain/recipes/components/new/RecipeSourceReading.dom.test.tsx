// One read before Review: with a model, the source stage holds until the whole
// recipe is read, its lines, what it is and its method in the form; Skip ends the
// wait, and a model that could not answer is a quiet line. A page with no recipe data is first read by the model.
import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { STUB_NOTE } from "../../../../../src/domain/recipes/components/new/importSummary";
import { RecipeSource } from "../../../../../src/domain/recipes/components/new/RecipeSource";
import type { ImportedCheck } from "../../../../../src/domain/recipes/components/new/reviewFlows";
import type { ImportReading, ReadingStage } from "../../../../../src/domain/recipes/components/new/useRecipeSource";
import { type ImportedRecipe, INTERPRET_NOTE, type ScrapedRecipe } from "../../../../../src/domain/recipes/import";
import { reviewRows } from "../../../../../src/domain/recipes/ingredient";
import { noFacets } from "../../../../../src/domain/recipes/recipe";
import type { IngredientDefinitionRow } from "../../../../../src/domain/recipes/reference";
import { renderInRouter } from "../../../../helpers/dom";
import { formedStep, restyledAction, styleAnswer } from "../../../../helpers/restyle";

const SOURCE = "https://recipes.example/lemon-tart";

const rulesRecipe: ScrapedRecipe = {
  name: "Lemon tart",
  description: "",
  image: null,
  servings: 8,
  yieldText: "",
  prepMinutes: null,
  cookMinutes: null,
  tags: [],
  facets: noFacets(),
  notes: [],
  parts: [{ name: "", ingredients: ["200 g flour", "100 g sugar"], steps: ["Rub in.", "Bake."] }],
};
const found: ImportedRecipe = { from: "schema", url: SOURCE, recipe: rulesRecipe, pageText: "# Pastry\n200 g flour\n# Filling\n100 g sugar" };
const stub: ImportedRecipe = { ...found, from: "stub", recipe: { ...rulesRecipe, parts: [{ name: "", ingredients: [], steps: [] }] } };

const SUGAR: IngredientDefinitionRow = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "caster sugar",
  pluralName: null,
  aliases: [],
  aisleId: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
};

/** The method in the form, as the reading brings it. */
const FORM = styleAnswer([{ name: "", rows: [0, 1], notes: ["", ""], steps: [formedStep("Bake the tart", restyledAction("Bake the tart"))] }]);

/** What the model makes of the tart: a new definition, one of the household's, what it is, and its method. */
const [flour, sugar] = reviewRows<never, IngredientDefinitionRow>(rulesRecipe.parts[0]!.ingredients, { units: [], definitions: [] });
const TART: ImportReading = {
  rows: [
    { ...flour!, definition: { kind: "create", name: "plain flour" }, definitionText: "" },
    { ...sugar!, definition: { kind: "existing", row: SUGAR }, definitionText: "" },
  ],
  from: [0, 1],
  description: { facets: { ...noFacets(), course: ["dessert"], method: ["oven"] }, tags: ["Baking"] },
  form: FORM,
};

function props(onDraft: (check: ImportedCheck) => void, loadReading: (recipe: ScrapedRecipe) => Promise<ImportReading> = async () => TART) {
  return {
    units: [],
    source: "url" as const,
    initialUrl: SOURCE,
    aiAvailable: true,
    onChoose: () => {},
    onDraft,
    loadDefinitions: async () => [SUGAR],
    load: async () => found,
    loadReading,
  };
}

const checkOf = (onDraft: ReturnType<typeof vi.fn>) => onDraft.mock.calls[0]![0] as ImportedCheck;

/** A model's reading that the test hands over when it likes. */
function slowReading() {
  let answer: (said: ImportReading) => void = () => {};
  const loadReading = vi.fn(() => new Promise<ImportReading>((resolve) => (answer = resolve)));
  return { loadReading, answer: (said: ImportReading) => answer(said) };
}

test("nothing opens until the recipe is read whole, and then with its ingredients, its layers and tags, and its method in the form", async () => {
  const reading = slowReading();
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(onDraft, reading.loadReading)} />);
  await waitFor(() => expect(reading.loadReading).toHaveBeenCalledWith(rulesRecipe, expect.any(Function)));
  expect(screen.getByRole("status")).toHaveTextContent("Reading the recipe…");
  expect(screen.getByTestId("import-found")).toHaveTextContent("2 ingredients · 2 steps");
  expect(onDraft).not.toHaveBeenCalled();

  reading.answer(TART);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  const { draft, note, form, skipped, knownDefinitions, pending } = checkOf(onDraft);
  expect(draft.facets).toEqual(TART.description.facets);
  expect(draft.tags.map((tag) => tag.name)).toEqual(["Baking"]);
  expect(draft.parts.map((part) => part.name)).toEqual([""]);
  const rows = draft.parts[0]!.ingredients;
  expect(rows.map((row) => row.definition?.name)).toEqual(["plain flour", "caster sugar"]);
  // What the household had is remembered, for Review to say what is new, and nothing is left for Check to ask.
  expect([...knownDefinitions]).toEqual([SUGAR.id]);
  expect(pending).toEqual({});
  expect({ note, form, skipped }).toEqual({ note: null, form: FORM, skipped: false });
});

test("the wait says where the reading has got to, as it is told", async () => {
  let tell: (stage: ReadingStage) => void = () => {};
  const loadReading = (_: ScrapedRecipe, onStage: (stage: ReadingStage) => void) => {
    tell = onStage;
    return new Promise<ImportReading>(() => {});
  };
  await renderInRouter(<RecipeSource {...props(vi.fn())} loadReading={loadReading} />);
  await screen.findByText("Reading the recipe…");
  for (const [stage, said] of [
    ["check", "Checking it against the original…"],
    ["fix", "Fixing what it found…"],
    ["recheck", "Checking it once more…"],
  ] as const) {
    act(() => tell(stage));
    expect(screen.getByRole("status")).toHaveTextContent(said);
  }
});

test("a model that cannot answer leaves the rules' reading and nothing set, and a note says so", async () => {
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(onDraft, () => Promise.reject(new Error("timed out")))} />);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(checkOf(onDraft).draft.facets).toEqual(noFacets());
  expect(checkOf(onDraft).draft.tags).toEqual([]);
  expect(checkOf(onDraft).note).toBe(INTERPRET_NOTE);
  // Review may still ask for the form alone, a smaller question.
  expect(checkOf(onDraft)).toMatchObject({ form: null, skipped: false });
});

test("Skip ends the wait with nothing set and a note, and an answer after it changes nothing", async () => {
  const reading = slowReading();
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(onDraft, reading.loadReading)} />);
  await userEvent.click(await screen.findByRole("button", { name: "Skip, and keep the author’s words" }));
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(checkOf(onDraft)).toMatchObject({ note: INTERPRET_NOTE, form: null, skipped: true });

  reading.answer(TART);
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(onDraft).toHaveBeenCalledTimes(1);
});

test("Back while it works lets the read go: a later answer opens nothing", async () => {
  const reading = slowReading();
  const onDraft = vi.fn();
  const onChoose = vi.fn();
  await renderInRouter(<RecipeSource {...props(onDraft, reading.loadReading)} onChoose={onChoose} />);
  await screen.findByRole("button", { name: "Skip, and keep the author’s words" });
  await userEvent.click(screen.getByRole("button", { name: "Back" }));
  expect(onChoose).toHaveBeenCalledWith(null);
  reading.answer(TART);
  await new Promise((resolve) => setTimeout(resolve, 10));
  expect(onDraft).not.toHaveBeenCalled();
});

test("a page with no recipe data is read by the model from its text, keeping its address", async () => {
  const loadText = vi.fn(async (): Promise<ImportedRecipe> => ({ from: "ai", url: "", recipe: rulesRecipe, pageText: "" }));
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(onDraft)} load={async () => stub} loadText={loadText} />);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(loadText).toHaveBeenCalledWith(stub.pageText);
  expect(checkOf(onDraft)).toMatchObject({ note: null, sourceText: stub.pageText, draft: { sourceUrl: SOURCE, name: "Lemon tart" } });
});

test("one the model cannot read stays a title and a picture, and says so", async () => {
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(onDraft)} load={async () => stub} loadText={() => Promise.reject(new Error("timed out"))} />);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(checkOf(onDraft).note).toBe(STUB_NOTE);
});

test("without a model nothing is asked and Check opens at once", async () => {
  const loadReading = vi.fn(async () => TART);
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(onDraft, loadReading)} aiAvailable={false} />);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(loadReading).not.toHaveBeenCalled();
});
