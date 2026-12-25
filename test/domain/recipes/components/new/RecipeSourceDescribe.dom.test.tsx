// One read before Review: with a model, the source stage holds until the dish
// is worked out, Skip ends the wait, and what could not be answered is a quiet
// line. A page with no recipe data is first read by the model.
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { STUB_NOTE } from "../../../../../src/domain/recipes/components/new/importSummary";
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
const stub: ImportedRecipe = { ...found, from: "stub", recipe: { ...rulesRecipe, parts: [{ name: "", ingredients: [], steps: [] }] } };

/** What the model says the tart is, from the page's own lines. */
const TART: Description = { facets: { ...noFacets(), course: ["dessert"], method: ["oven"] }, tags: ["Baking"] };

function props(onDraft: (check: ImportedCheck) => void, loadDescription: (recipe: ScrapedRecipe) => Promise<Description> = async () => TART) {
  return {
    units: [],
    source: "url" as const,
    initialUrl: SOURCE,
    aiAvailable: true,
    onChoose: () => {},
    onDraft,
    loadFoods: async () => [],
    load: async () => found,
    loadDescription,
    // No food is known here, so every line is one the model would be asked about: it settles none.
    loadSettlement: async () => [],
  };
}

const checkOf = (onDraft: ReturnType<typeof vi.fn>) => onDraft.mock.calls[0]![0] as ImportedCheck;

/** A model's reading of what it is that the test hands over when it likes. */
function slowDescription() {
  let answer: (said: Description) => void = () => {};
  const loadDescription = vi.fn(() => new Promise<Description>((resolve) => (answer = resolve)));
  return { loadDescription, answer: (said: Description) => answer(said) };
}

test("nothing opens until the dish is worked out, and then with its layers and tags set, in the page's own parts", async () => {
  const describing = slowDescription();
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(onDraft, describing.loadDescription)} />);
  await waitFor(() => expect(describing.loadDescription).toHaveBeenCalledWith(rulesRecipe));
  expect(screen.getByRole("status")).toHaveTextContent("Working out the dish and its foods…");
  expect(screen.getByTestId("import-found")).toHaveTextContent("2 ingredients · 2 steps");
  expect(onDraft).not.toHaveBeenCalled();

  describing.answer(TART);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  const { draft, note } = checkOf(onDraft);
  expect(draft.facets).toEqual(TART.facets);
  expect(draft.tags.map((tag) => tag.name)).toEqual(["Baking"]);
  expect(draft.parts.map((part) => part.name)).toEqual([""]);
  expect(note).toBeNull();
});

test("a model that cannot say what it is leaves nothing set, and a note says so", async () => {
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(onDraft, () => Promise.reject(new Error("timed out")))} />);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(checkOf(onDraft).draft.facets).toEqual(noFacets());
  expect(checkOf(onDraft).draft.tags).toEqual([]);
  expect(checkOf(onDraft).note).toBe(DESCRIBE_NOTE);
});

test("Skip ends the wait with nothing set and a note, and an answer after it changes nothing", async () => {
  const describing = slowDescription();
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(onDraft, describing.loadDescription)} />);
  await userEvent.click(await screen.findByRole("button", { name: "Skip, and set these yourself" }));
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(checkOf(onDraft).note).toBe(DESCRIBE_NOTE);

  describing.answer(TART);
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(onDraft).toHaveBeenCalledTimes(1);
});

test("Back while it works lets the read go: a later answer opens nothing", async () => {
  const describing = slowDescription();
  const onDraft = vi.fn();
  const onChoose = vi.fn();
  await renderInRouter(<RecipeSource {...props(onDraft, describing.loadDescription)} onChoose={onChoose} />);
  await screen.findByRole("button", { name: "Skip, and set these yourself" });
  await userEvent.click(screen.getByRole("button", { name: "Back" }));
  expect(onChoose).toHaveBeenCalledWith(null);
  describing.answer(TART);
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
  const loadDescription = vi.fn(async () => TART);
  const onDraft = vi.fn();
  await renderInRouter(<RecipeSource {...props(onDraft, loadDescription)} aiAvailable={false} />);
  await waitFor(() => expect(onDraft).toHaveBeenCalledTimes(1));
  expect(loadDescription).not.toHaveBeenCalled();
});
