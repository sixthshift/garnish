// One read before Check: with a model, the source stage
// holds until the sort into parts lands, Skip ends the wait on the page's own
// reading, and a sort that fails hands Check that reading with one quiet line.
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { RecipeSource } from "../../../../../src/domain/recipes/components/new/RecipeSource";
import type { ImportedCheck } from "../../../../../src/domain/recipes/components/new/reviewFlows";
import { DESCRIBE_NOTE, type Description, type ImportedRecipe, type ScrapedRecipe } from "../../../../../src/domain/recipes/import";
import { noFacets } from "../../../../../src/domain/recipes/recipe";
import { renderInRouter } from "../../../../helpers/dom";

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
  parts: [{ name: "", ingredients: ["200 g flour", "100 g sugar"], steps: ["Rub in.", "Bake."] }],
};
const found: ImportedRecipe = { from: "schema", url: SOURCE, recipe: rulesRecipe, pageText: "# Pastry\n200 g flour\n# Filling\n100 g sugar" };
const sorted: ImportedRecipe = {
  from: "ai",
  url: SOURCE,
  pageText: "",
  check: { ok: true, missingLines: [], addedLines: [], missingSteps: [], addedSteps: [] },
  recipe: {
    ...rulesRecipe,
    parts: [
      { name: "Pastry", ingredients: ["200 g flour"], steps: ["Rub in."] },
      { name: "Filling", ingredients: ["100 g sugar"], steps: ["Bake."] },
    ],
  },
};

/** A model whose answer the test hands over when it likes. */
function slowModel() {
  let answer: (result: ImportedRecipe) => void = () => {};
  let fail: (cause: Error) => void = () => {};
  const loadText = vi.fn(
    () =>
      new Promise<ImportedRecipe>((resolve, reject) => {
        answer = resolve;
        fail = reject;
      })
  );
  return { loadText, answer: (result: ImportedRecipe) => answer(result), fail: (cause: Error) => fail(cause) };
}

/** What the model says the tart is: asked beside the sort, from the page's own lines. */
const TART: Description = { facets: { ...noFacets(), course: ["dessert"], method: ["oven"] }, tags: ["Baking"] };

function props(
  loadText: (text: string) => Promise<ImportedRecipe>,
  onDraft: (check: ImportedCheck) => void = () => {},
  loadDescription: (recipe: ScrapedRecipe) => Promise<Description> = async () => TART
) {
  return {
    units: [],
    source: "url" as const,
    initialUrl: SOURCE,
    aiAvailable: true,
    onChoose: () => {},
    onDraft,
    loadFoods: async () => [],
    load: async () => found,
    loadText,
    loadDescription,
    // No food is known here, so every line is one the model would be asked about: it settles none.
    loadSettlement: async () => [],
  };
}

/** The part names of the draft Check was handed. */
const partNames = (onDraft: ReturnType<typeof vi.fn>) => (onDraft.mock.calls[0]![0] as ImportedCheck).draft.parts.map((part) => part.name);
const noteOf = (onDraft: ReturnType<typeof vi.fn>) => (onDraft.mock.calls[0]![0] as ImportedCheck).note;

test("Check is not opened until the sort lands, and then on the sorted recipe", async () => {
  const model = slowModel();
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(model.loadText, onDraft)} />);

  await waitFor(() => expect(model.loadText).toHaveBeenCalledTimes(1));
  expect(screen.getByRole("status")).toHaveTextContent("Sorting it into parts…");
  expect(screen.getByTestId("import-found")).toHaveTextContent("2 ingredients · 2 steps");
  expect(screen.getByRole("button", { name: "Skip sorting into parts" })).toBeInTheDocument();
  expect(onDraft).not.toHaveBeenCalled();

  model.answer(sorted);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(partNames(onDraft)).toEqual(["Pastry", "Filling"]);
  expect(noteOf(onDraft)).toBeNull();
});

test("Skip opens on the page's own reading, and an answer after it changes nothing", async () => {
  const model = slowModel();
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(model.loadText, onDraft)} />);
  await waitFor(() => expect(model.loadText).toHaveBeenCalledTimes(1));

  await userEvent.click(screen.getByRole("button", { name: "Skip sorting into parts" }));
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(partNames(onDraft)).toEqual([""]);
  expect(noteOf(onDraft)).toBeNull();

  model.answer(sorted);
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(onDraft).toHaveBeenCalledTimes(1);
});

test("a sort that fails opens on the page's own reading with one quiet line", async () => {
  const model = slowModel();
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(model.loadText, onDraft)} />);
  await waitFor(() => expect(model.loadText).toHaveBeenCalledTimes(1));

  model.fail(new Error("The model could not be reached."));
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(noteOf(onDraft)).toBe("Couldn't sort this into parts. You can add parts yourself.");
  expect(partNames(onDraft)).toEqual([""]);
  expect(screen.queryByText(/could not be reached/)).not.toBeInTheDocument();
});

test("without a model there is nothing to skip and Check opens at once", async () => {
  const loadText = vi.fn(async () => sorted);
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(loadText, onDraft)} aiAvailable={false} />);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(loadText).not.toHaveBeenCalled();
  expect(screen.queryByRole("button", { name: "Skip sorting into parts" })).not.toBeInTheDocument();
});

test("a recipe card's groups with every step placed need no sort: Check opens at once", async () => {
  const grouped: ImportedRecipe = {
    from: "schema",
    url: SOURCE,
    pageText: "# Pastry\n200 g flour\n# Filling\n100 g sugar",
    partsFromPage: "ingredients",
    recipe: {
      ...rulesRecipe,
      parts: [
        { name: "", ingredients: [], steps: ["Rub the flour in.", "Bake the sugar filling."] },
        { name: "Pastry", ingredients: ["200 g flour"], steps: [] },
        { name: "Filling", ingredients: ["100 g sugar"], steps: [] },
      ],
    },
  };
  const foods = [
    {
      id: "11111111-1111-4111-8111-111111111111",
      name: "flour",
      pluralName: null,
      aliases: [],
      aisleId: null,
      recipeId: null,
      checkIn: null,
      lastGotAt: null,
      image: null,
      conversions: [],
    },
    {
      id: "22222222-2222-4222-8222-222222222222",
      name: "sugar",
      pluralName: null,
      aliases: [],
      aisleId: null,
      recipeId: null,
      checkIn: null,
      lastGotAt: null,
      image: null,
      conversions: [],
    },
  ];
  const model = slowModel();
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(model.loadText, onDraft)} load={async () => grouped} loadFoods={async () => foods} />);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(model.loadText).not.toHaveBeenCalled();
  const parts = (onDraft.mock.calls[0]![0] as ImportedCheck).draft.parts;
  expect(parts.map((part) => [part.name, part.steps.map((s) => s.text)])).toEqual([
    ["Pastry", ["Rub the flour in."]],
    ["Filling", ["Bake the sugar filling."]],
  ]);
});

// What it is, asked of the page's own lines beside the sort, lands on Check already set.
test("the model's reading of what it is comes on, set, with the sorted recipe", async () => {
  const model = slowModel();
  const onDraft = vi.fn();
  const loadDescription = vi.fn(async () => TART);
  await renderInRouter(<RecipeSource {...props(model.loadText, onDraft, loadDescription)} />);
  await waitFor(() => expect(model.loadText).toHaveBeenCalledTimes(1));
  // Asked at once, beside the sort, of the page's own reading.
  expect(loadDescription).toHaveBeenCalledWith(rulesRecipe);
  model.answer(sorted);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  const check = onDraft.mock.calls[0]![0] as ImportedCheck;
  expect(check.draft.facets).toEqual(TART.facets);
  expect(check.draft.tags.map((tag) => tag.name)).toEqual(["Baking"]);
  expect(check.note).toBeNull();
});

test("a model that cannot say what it is opens Check with nothing set, and says so", async () => {
  const model = slowModel();
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(model.loadText, onDraft, () => Promise.reject(new Error("timed out")))} />);
  await waitFor(() => expect(model.loadText).toHaveBeenCalledTimes(1));
  model.answer(sorted);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  const check = onDraft.mock.calls[0]![0] as ImportedCheck;
  expect(check.draft.facets).toEqual(noFacets());
  expect(check.draft.tags).toEqual([]);
  expect(check.note).toBe(DESCRIBE_NOTE);
});

/** A model's reading of what it is that the test hands over when it likes. */
function slowDescription() {
  let answer: (said: Description) => void = () => {};
  const loadDescription = vi.fn(() => new Promise<Description>((resolve) => (answer = resolve)));
  return { loadDescription, answer: (said: Description) => answer(said) };
}

test("Skip ends working out what it is too: Check opens with nothing set, and says so", async () => {
  const model = slowModel();
  const describing = slowDescription();
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(model.loadText, onDraft, describing.loadDescription)} />);
  await waitFor(() => expect(model.loadText).toHaveBeenCalledTimes(1));
  model.answer(sorted);

  const skip = await screen.findByRole("button", { name: "Skip, and set its course and tags yourself" });
  expect(screen.getByRole("status")).toHaveTextContent("Working out what it is…");
  await userEvent.click(skip);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(noteOf(onDraft)).toBe(DESCRIBE_NOTE);
  expect(partNames(onDraft)).toEqual(["Pastry", "Filling"]);

  describing.answer(TART);
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(onDraft).toHaveBeenCalledTimes(1);
});

test("Back while it works out what it is lets the read go: a later answer opens nothing", async () => {
  const model = slowModel();
  const describing = slowDescription();
  const onDraft = vi.fn();
  const onChoose = vi.fn();
  await renderInRouter(<RecipeSource {...props(model.loadText, onDraft, describing.loadDescription)} onChoose={onChoose} />);
  await waitFor(() => expect(model.loadText).toHaveBeenCalledTimes(1));
  model.answer(sorted);
  await screen.findByRole("button", { name: "Skip, and set its course and tags yourself" });

  await userEvent.click(screen.getByRole("button", { name: "Back" }));
  expect(onChoose).toHaveBeenCalledWith(null);
  describing.answer(TART);
  await new Promise((resolve) => setTimeout(resolve, 10));
  expect(onDraft).not.toHaveBeenCalled();
});
