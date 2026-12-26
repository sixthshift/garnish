// Check, the import's stage in the editor: the lines the
// read could not settle are asked about one by one or all at once, the page's
// new tags are one press away, and nothing reaches the library until Save.
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { RecipeForm } from "../../../../../src/domain/recipes/components/editor/RecipeForm";
import { importDraft } from "../../../../../src/domain/recipes/draft";
import type { ScrapedRecipe } from "../../../../../src/domain/recipes/import";
import { reviewRows } from "../../../../../src/domain/recipes/ingredient";
import type { RecipeInput } from "../../../../../src/domain/recipes/recipe";
import { noFacets } from "../../../../../src/domain/recipes/recipe";
import type { IngredientDefinitionRow, Unit } from "../../../../../src/domain/recipes/reference";
import { renderInRouter } from "../../../../helpers/dom";
import { memoryStorage as memory } from "../../../../helpers/storage";

const rpc = vi.hoisted(() => ({
  createRecipe: vi.fn(async (_: { data: unknown }) => ({ id: "99999999-9999-4999-8999-999999999999", slug: "lemon-tart" })),
  findOrCreateDefinition: vi.fn(),
  findOrCreateUnit: vi.fn(),
}));
vi.mock("../../../../../src/api/rpc/recipes", async (importOriginal) => ({ ...(await importOriginal<object>()), createRecipe: rpc.createRecipe }));
vi.mock("../../../../../src/api/rpc/ingredientDefinitions", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  listDefinitions: vi.fn(async () => []),
  findOrCreateDefinition: rpc.findOrCreateDefinition,
}));
vi.mock("../../../../../src/api/rpc/units", async (importOriginal) => ({ ...(await importOriginal<object>()), findOrCreateUnit: rpc.findOrCreateUnit }));

beforeEach(() => {
  rpc.createRecipe.mockClear();
  rpc.findOrCreateDefinition.mockClear();
  rpc.findOrCreateUnit.mockClear();
});

const gram: Unit = {
  id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
  name: "gram",
  pluralName: "grams",
  abbreviation: "g",
  useAbbreviation: true,
  fraction: false,
  portion: false,
  standardQuantity: null,
  standardUnitId: null,
};
const flour: IngredientDefinitionRow = {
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
};
const SOURCE = "https://recipes.example/lemon-tart";
const scraped: ScrapedRecipe = {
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
  parts: [{ name: "", ingredients: ["200 g flour", "100 g quince paste", "2 tbsp verjuice"], steps: ["Rub in.", "Bake."] }],
};

/** The read as Check opens on it: flour linked, quince paste and verjuice asked about. */
function opened() {
  const rows = reviewRows(
    scraped.parts.flatMap((part) => part.ingredients),
    { units: [gram], definitions: [flour] }
  );
  return importDraft({ scraped, sourceUrl: SOURCE, rows });
}

async function renderCheck(options: { onContinue?: (...args: unknown[]) => void } = {}) {
  const { draft, pending } = opened();
  const check = {
    pending,
    note: null,
    duplicate: { name: "Lemon tart", slug: "lemon-tart", by: "url" as const },
    onBack: vi.fn(),
  };
  const continueWith = options.onContinue ? { label: "Continue", onContinue: options.onContinue, onBack: check.onBack } : undefined;
  await renderInRouter(<RecipeForm initial={draft} units={[gram]} tags={[]} storage={memory()} isImport importCheck={check} continueWith={continueWith} />);
  return check;
}

const status = () => screen.getByTestId("import-status");
const saved = () => rpc.createRecipe.mock.calls[0]![0].data as RecipeInput;

test("says where the recipe came from, what is linked, and what is already here", async () => {
  await renderCheck();
  expect(screen.getByTestId("import-source")).toHaveAttribute("href", SOURCE);
  expect(screen.getByTestId("import-source")).toHaveTextContent("recipes.example");
  expect(status()).toHaveTextContent("1 linked · 2 need an ingredient");
  expect(within(screen.getByTestId("duplicate-note")).getByRole("link", { name: "Lemon tart" })).toBeInTheDocument();
  expect(screen.getAllByText("New ingredient: quince paste").length).toBeGreaterThan(0);
});

test("Add and Keep as text, and only Save makes anything", async () => {
  const user = userEvent.setup();
  await renderCheck();

  await user.click(screen.getByRole("button", { name: "Add new ingredient: quince paste" }));
  expect(status()).toHaveTextContent("2 linked · 1 needs an ingredient");
  await user.click(screen.getByRole("button", { name: "Keep ingredient 3 as text" }));
  expect(status()).toHaveTextContent("2 linked");
  expect(screen.queryByRole("button", { name: "Add all as new ingredients" })).not.toBeInTheDocument();

  // Nothing has been added to the library: a placeholder is only a name until Save.
  expect(rpc.findOrCreateDefinition).not.toHaveBeenCalled();
  expect(rpc.findOrCreateUnit).not.toHaveBeenCalled();
  expect(rpc.createRecipe).not.toHaveBeenCalled();

  await user.click(screen.getAllByRole("button", { name: "Save recipe" })[0]!);
  await waitFor(() => expect(rpc.createRecipe).toHaveBeenCalledTimes(1));
  const [flourRow, quince, verjuice] = saved().parts[0]!.ingredients!;
  expect(flourRow!.definition?.id).toBe(flour.id);
  expect(quince).toMatchObject({ quantity: 100, originalText: "100 g quince paste" });
  expect(quince!.unit?.id).toBe(gram.id);
  expect(quince!.definition?.name).toBe("quince paste");
  expect(verjuice).toMatchObject({ definition: null, originalText: "2 tbsp verjuice" });
  expect(saved().sourceUrl).toBe(SOURCE);
});

test("Add all as new ingredients settles every line at once", async () => {
  const user = userEvent.setup();
  await renderCheck();
  await user.click(screen.getByRole("button", { name: "Add all as new ingredients" }));
  expect(status()).toHaveTextContent("3 linked");
  expect(screen.queryByText("New ingredient: verjuice")).not.toBeInTheDocument();
});

test("Pick fills the line and opens it, so another ingredient can be chosen", async () => {
  const user = userEvent.setup();
  await renderCheck();
  await user.click(screen.getByRole("button", { name: "Pick an ingredient for ingredient 2" }));
  const sheet = await screen.findByRole("dialog", { name: "Ingredient 2" });
  expect(within(sheet).getByRole("combobox", { name: "Ingredient 2 name" })).toHaveValue("quince paste");
});

test("with a model, Continue hands on the draft and the lines still asked about", async () => {
  const user = userEvent.setup();
  const onContinue = vi.fn();
  const { pending } = await renderCheck({ onContinue }).then((check) => ({ pending: check.pending }));
  await user.click(screen.getByRole("button", { name: "Add new ingredient: quince paste" }));
  await user.click(screen.getAllByRole("button", { name: "Continue" })[0]!);
  await waitFor(() => expect(onContinue).toHaveBeenCalledTimes(1));
  const [draft, , stillAsking] = onContinue.mock.calls[0]!;
  expect((draft as { parts: { ingredients: { definition: { name: string } | null }[] }[] }).parts[0]!.ingredients[1]!.definition?.name).toBe("quince paste");
  expect(Object.keys(stillAsking as object)).toHaveLength(1);
  expect(Object.keys(pending)).toHaveLength(2);
  expect(rpc.createRecipe).not.toHaveBeenCalled();
});

test("the page's own picture, fetched on arrival, is not an unsaved change", async () => {
  const { draft, pending } = opened();
  const check = { pending, note: null, duplicate: null, onBack: () => {} };
  await renderInRouter(
    <RecipeForm
      initial={draft}
      units={[gram]}
      tags={[]}
      storage={memory()}
      isImport
      importCheck={check}
      initialPicture={{ url: SOURCE, download: Promise.resolve(new File(["jpeg"], "tart.jpg", { type: "image/jpeg" })) }}
    />
  );
  await screen.findByTestId("import-check");
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(screen.queryByText("Unsaved changes")).not.toBeInTheDocument();
  await userEvent.setup().type(screen.getByRole("textbox", { name: /^Name/ }), "!");
  expect((await screen.findAllByText("Unsaved changes")).length).toBeGreaterThan(0);
});

test.each(["replace", "remove"])("a late download cannot undo a photo choice on Check: %s", async (action) => {
  const user = userEvent.setup();
  const { draft, pending } = opened();
  const check = { pending, note: null, duplicate: null, onBack: vi.fn() };
  const onContinue = vi.fn();
  const remote = Promise.withResolvers<File>();
  const picked = new File(["mine"], "picked.jpg", { type: "image/jpeg" });
  await renderInRouter(
    <RecipeForm
      initial={draft}
      units={[gram]}
      tags={[]}
      storage={memory()}
      isImport
      importCheck={check}
      initialPicture={{ url: SOURCE, download: remote.promise }}
      continueWith={{ label: "Continue", onContinue, onBack: check.onBack }}
    />
  );
  if (action === "remove") await user.click(screen.getByRole("button", { name: "Remove image" }));
  else await user.upload(document.querySelector<HTMLInputElement>('input[type="file"]')!, picked);
  remote.resolve(new File(["remote"], "original.jpg", { type: "image/jpeg" }));
  await user.click(screen.getAllByRole("button", { name: "Continue" })[0]!);
  await waitFor(() => expect(onContinue).toHaveBeenCalledOnce());
  expect(onContinue.mock.calls[0]![1]).toBe(action === "remove" ? null : picked);
});
