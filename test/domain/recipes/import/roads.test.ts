// One page by every road into Check: typed as an address, sent by the
// bookmark, and pasted as its source. Whatever road it takes, a page whose
// recipe card grouped its ingredients should arrive the same: its steps placed
// in the parts whose foods they name, and the same questions asked (docs/understanding/import.md, "When the page
// groups its own ingredients").
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  DESCRIBE_NOTE,
  type ImportedRecipe,
  Importer,
  type PageResponse,
  type Ports,
  readWhole,
  SETTLE_NOTE,
  withPlacedSteps,
} from "../../../../src/domain/recipes/import";
import type { ModelRequest } from "../../../../src/domain/recipes/import/importer";
import { DEFAULT_UNITS, type FoodRow } from "../../../../src/domain/recipes/reference";
import { correctedLine } from "../../../helpers/settle";

const PAGE = readFileSync(join(import.meta.dirname, "../../../fixtures/importUrl/ingredient-groups-page.html"), "utf8");
const ADDRESS = "https://example.test/fried-rice";

const food = (name: string, pluralName: string | null = null): FoodRow => ({
  id: crypto.randomUUID(),
  name,
  pluralName,
  aliases: [],
  aisleId: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
});
const units = DEFAULT_UNITS.map((unit) => ({ name: unit.name, pluralName: unit.pluralName ?? null, abbreviation: unit.abbreviation ?? "" }));
const vocabulary = { units, foods: [food("soy sauce"), food("sesame oil"), food("rice"), food("egg", "eggs"), food("pea", "peas")] };

/** A model that records each question and answers nothing usable: a road that reaches it has asked one question too many. */
function recordingModel(): Ports["model"] & { calls: ModelRequest[] } {
  const calls: ModelRequest[] = [];
  const run = (async (request: ModelRequest): Promise<string> => {
    calls.push(request);
    throw new Error("the model was asked");
  }) as Ports["model"] & { calls: ModelRequest[] };
  run.calls = calls;
  return run;
}

const servePage: Ports["fetchPage"] = async (url): Promise<PageResponse> => ({ status: 200, url: url.href, bytes: new TextEncoder().encode(PAGE) });

/** Each part's name and its steps, which is what placing decides. */
const placed = (found: ImportedRecipe) => found.recipe.parts.map((part) => [part.name, part.steps]);

const EXPECTED = [
  ["Sauce", ["Whisk the soy sauce and sesame oil together."]],
  ["Fried rice", ["Fry the rice with the eggs and peas."]],
];

describe("a page whose card grouped its ingredients", () => {
  test("by address: the steps are placed, with no model asked", async () => {
    const model = recordingModel();
    const found = withPlacedSteps(await new Importer({ fetchPage: servePage, model }).import({ kind: "url", url: ADDRESS }), vocabulary);
    expect(placed(found)).toEqual(EXPECTED);
  });

  test("by the bookmark: the same", async () => {
    const model = recordingModel();
    const found = withPlacedSteps(await new Importer({ fetchPage: servePage, model }).import({ kind: "page", html: PAGE, url: ADDRESS }), vocabulary);
    expect(placed(found)).toEqual(EXPECTED);
  });

  // Until P2.2 a pasted page's source was sorted on the server in one call,
  // before its steps could be placed, and a failed sort reached Check with no note.
  test("pasted as its source: the same", async () => {
    const model = recordingModel();
    const found = await new Importer({ fetchPage: servePage, model }).import({ kind: "text", text: PAGE, sourceUrl: ADDRESS });
    expect(model.calls).toEqual([]);
    expect(placed(withPlacedSteps(found, vocabulary))).toEqual(EXPECTED);
  });
});

// A page whose headings only its HTML shows: the reading keeps its lines in one part, since the form decides the parts.
const FLAT_PAGE = `<!doctype html><html><head><title>Fried Rice</title><script type="application/ld+json">${JSON.stringify({
  "@type": "Recipe",
  name: "Fried Rice",
  recipeIngredient: ["2 tbsp soy sauce", "1 tbsp chilli crisp"],
  recipeInstructions: [{ "@type": "HowToStep", text: "Fry the rice with the soy sauce." }],
})}</script></head><body><h3>Sauce</h3><ul><li>2 tbsp soy sauce</li></ul></body></html>`;
const serveFlat: Ports["fetchPage"] = async (url): Promise<PageResponse> => ({ status: 200, url: url.href, bytes: new TextEncoder().encode(FLAT_PAGE) });

const ANSWERS: Record<string, unknown> = {
  description: { course: ["main"], meal: [], cuisine: [], diet: [], mainIngredient: [], method: [], season: [], tags: [] },
  foods: { lines: [correctedLine(2, "1 tbsp chilli crisp", { amount: 1, unit: "tablespoon", newFood: "chilli crisp" })] },
};
type Behaviour = { name: string; aiAvailable: boolean; answer: (asked: string) => Promise<string> };
const behaviours: Behaviour[] = [
  { name: "no model", aiAvailable: false, answer: () => Promise.reject(new Error("no model")) },
  { name: "a valid answer", aiAvailable: true, answer: async (asked) => JSON.stringify(ANSWERS[asked]) },
  { name: "a failed request", aiAvailable: true, answer: () => Promise.reject(new Error("The model provider answered 500")) },
];

/** One road to the end of the model's part: what Review, Check or the connector's save would be handed. */
async function road(kind: "url" | "page" | "text", behaviour: Behaviour) {
  const calls: string[] = [];
  const model: Ports["model"] = async (request) => {
    calls.push(request.schemaName);
    return behaviour.answer(request.schemaName);
  };
  const importer = new Importer({ fetchPage: serveFlat, model });
  const fetched =
    kind === "url"
      ? await importer.import({ kind: "url", url: ADDRESS })
      : kind === "page"
        ? await importer.import({ kind: "page", html: FLAT_PAGE, url: ADDRESS })
        : await importer.import({ kind: "text", text: FLAT_PAGE, sourceUrl: ADDRESS });
  const read = await readWhole(fetched, {
    aiAvailable: behaviour.aiAvailable,
    vocabulary,
    read: (text) => importer.import({ kind: "text", text }).catch(() => null),
    describe: (recipe) => importer.describe(recipe, []).catch(() => null),
    settle: (lines) => importer.settle(lines, vocabulary).catch(() => null),
  });
  return {
    parts: read.imported.recipe.parts,
    foods: read.rows.map((row) => row.food.kind),
    settled: read.settled,
    notes: read.notes,
    calls,
    said: read.description,
  };
}

describe.each(behaviours)("the same page by every road, with $name", (behaviour) => {
  test("lands the same lines, foods, notes and model calls", async () => {
    const byAddress = await road("url", behaviour);
    expect(await road("page", behaviour)).toEqual(byAddress);
    expect(await road("text", behaviour)).toEqual(byAddress);
    expect(byAddress.parts).toEqual([{ name: "", ingredients: ["2 tbsp soy sauce", "1 tbsp chilli crisp"], steps: ["Fry the rice with the soy sauce."] }]);
    if (!behaviour.aiAvailable) {
      expect(byAddress).toMatchObject({ foods: ["existing", "none"], settled: [], notes: [], calls: [], said: null });
      return;
    }
    // Both questions, and nothing about parts.
    expect(byAddress.calls).toEqual(["description", "foods"]);
    if (behaviour.name === "a valid answer") {
      expect(byAddress).toMatchObject({ foods: ["existing", "create"], settled: [1], notes: [], said: { facets: { course: ["main"] } } });
    } else {
      expect(byAddress).toMatchObject({ foods: ["existing", "none"], settled: [], notes: [DESCRIBE_NOTE, SETTLE_NOTE], said: null });
    }
  });
});

test("a wait ended early keeps the question already answered, and an answer after it changes nothing", async () => {
  let late: () => void = () => {};
  const found = await new Importer({ fetchPage: serveFlat, model: recordingModel() }).import({ kind: "url", url: ADDRESS });
  const read = await readWhole(found, {
    aiAvailable: true,
    vocabulary,
    read: async () => null,
    describe: () =>
      new Promise((resolve) => {
        late = () => resolve({ facets: found.recipe.facets, tags: ["Late"] });
      }),
    settle: async () => [{ line: 1, food: { kind: "create", name: "chilli crisp" }, quantity: 2, quantityMax: null, unit: null, note: "" }],
    wait: async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
      return null;
    },
  });
  late();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(read).toMatchObject({ settled: [1], description: null, notes: [DESCRIBE_NOTE] });
});
