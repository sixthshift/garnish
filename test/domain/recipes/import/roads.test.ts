// One page by every road into Check: typed as an address, sent by the
// bookmark, and pasted as its source. Whatever road it takes, a page whose
// recipe card grouped its ingredients should arrive the same: its steps placed
// in the parts whose definitions they name, and the same questions asked (docs/understanding/import.md, "When the page
// groups its own ingredients").
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  type ImportedRecipe,
  Importer,
  INTERPRET_NOTE,
  type PageResponse,
  type Ports,
  readWhole,
  type ScrapedRecipe,
  withPlacedSteps,
} from "../../../../src/domain/recipes/import";
import type { ModelRequest } from "../../../../src/domain/recipes/import/importer";
import { reviewRows } from "../../../../src/domain/recipes/ingredient";
import { noFacets } from "../../../../src/domain/recipes/recipe";
import { DEFAULT_UNITS, type IngredientDefinitionRow } from "../../../../src/domain/recipes/reference";

const PAGE = readFileSync(join(import.meta.dirname, "../../../fixtures/importUrl/ingredient-groups-page.html"), "utf8");
const ADDRESS = "https://example.test/fried-rice";

const definition = (name: string, pluralName: string | null = null): IngredientDefinitionRow => ({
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
const vocabulary = {
  units,
  definitions: [definition("soy sauce"), definition("sesame oil"), definition("rice"), definition("egg", "eggs"), definition("pea", "peas")],
};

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

type Row = ReturnType<typeof reviewRows<(typeof units)[number], IngredientDefinitionRow>>[number];
/** The whole reading as a model might give it: a row for each definition named, by the line it is on. */
const reading = (recipe: ScrapedRecipe, definitions: readonly (readonly [number, string])[]) => {
  const ruled = reviewRows<(typeof units)[number], IngredientDefinitionRow>(
    recipe.parts.flatMap((part) => part.ingredients),
    vocabulary
  );
  const rows = definitions.map(([line, name], i): Row => ({ ...ruled[line]!, key: String(i), definition: { kind: "create", name } }));
  return {
    rows,
    changed: rows.map((_, i) => i),
    from: definitions.map(([line]) => line),
    description: { facets: { ...noFacets(), course: ["main" as const] }, tags: [] },
  };
};
type Behaviour = { name: string; aiAvailable: boolean; interpret: (recipe: ScrapedRecipe) => Promise<ReturnType<typeof reading> | null> };
const behaviours: Behaviour[] = [
  { name: "no model", aiAvailable: false, interpret: () => Promise.reject(new Error("no model")) },
  {
    name: "a valid answer",
    aiAvailable: true,
    interpret: async (recipe) =>
      reading(recipe, [
        [0, "soy sauce"],
        [1, "chilli crisp"],
      ]),
  },
  { name: "a failed request", aiAvailable: true, interpret: async () => null },
];

/** One road to the end of the model's part: what Review, Check or the connector's save would be handed. */
async function road(kind: "url" | "page" | "text", behaviour: Behaviour) {
  const asked: ScrapedRecipe[] = [];
  const model = recordingModel();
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
    interpret: (recipe) => {
      asked.push(recipe);
      return behaviour.interpret(recipe);
    },
  });
  return {
    parts: read.imported.recipe.parts,
    definitions: read.rows.map((row) => row.definition.kind),
    settled: read.settled,
    notes: read.notes,
    asked: asked.length,
    calls: model.calls.length,
    said: read.description,
  };
}

describe.each(behaviours)("the same page by every road, with $name", (behaviour) => {
  test("lands the same lines, ingredients, notes and model calls", async () => {
    const byAddress = await road("url", behaviour);
    expect(await road("page", behaviour)).toEqual(byAddress);
    expect(await road("text", behaviour)).toEqual(byAddress);
    expect(byAddress.parts).toEqual([{ name: "", ingredients: ["2 tbsp soy sauce", "1 tbsp chilli crisp"], steps: ["Fry the rice with the soy sauce."] }]);
    // One question over the whole recipe, and nothing else.
    expect(byAddress).toMatchObject({ asked: behaviour.aiAvailable ? 1 : 0, calls: 0 });
    if (behaviour.name === "a valid answer")
      expect(byAddress).toMatchObject({ definitions: ["create", "create"], settled: [0, 1], notes: [], said: { facets: { course: ["main"] } } });
    else expect(byAddress).toMatchObject({ definitions: ["existing", "none"], settled: [], notes: behaviour.aiAvailable ? [INTERPRET_NOTE] : [], said: null });
  });
});

test("a wait ended early leaves the page as the rules read it, and an answer after it changes nothing", async () => {
  let late: () => void = () => {};
  const found = await new Importer({ fetchPage: serveFlat, model: recordingModel() }).import({ kind: "url", url: ADDRESS });
  const read = await readWhole(found, {
    aiAvailable: true,
    vocabulary,
    read: async () => null,
    interpret: (recipe) =>
      new Promise<ReturnType<typeof reading>>((resolve) => {
        late = () => resolve(reading(recipe, [[0, "late"]]));
      }),
    wait: async () => null,
  });
  late();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(read).toMatchObject({ settled: [], description: null, interpreted: null, notes: [INTERPRET_NOTE] });
  expect(read.rows).toHaveLength(2);
});

describe("an American page", () => {
  const AMERICAN = `<!doctype html><html><head><script type="application/ld+json">${JSON.stringify({
    "@type": "Recipe",
    name: "Cookies",
    recipeIngredient: ["8 oz butter", "1 egg + 1 egg yolk", "1 cup sugar"],
    recipeInstructions: [{ "@type": "HowToStep", text: "Bake at 350°F." }],
  })}</script></head></html>`;
  const page = () =>
    new Importer({ fetchPage: async (url) => ({ status: 200, url: url.href, bytes: new TextEncoder().encode(AMERICAN) }), model: recordingModel() }).import({
      kind: "url",
      url: ADDRESS,
    });
  test("with a model, it is asked over the page's own words, and a line it says is two is two rows of its part", async () => {
    const asked: string[] = [];
    const read = await readWhole(await page(), {
      read: async () => null,
      aiAvailable: true,
      vocabulary,
      interpret: async (recipe) => {
        asked.push(...recipe.parts[0]!.ingredients, ...recipe.parts[0]!.steps);
        return reading(recipe, [
          [0, "butter"],
          [1, "egg"],
          [1, "egg yolk"],
          [2, "sugar"],
        ]);
      },
    });
    const lines = ["8 oz butter", "1 egg + 1 egg yolk", "1 cup sugar"];
    expect(asked).toEqual(expect.arrayContaining([...lines, "Bake at 350°F."]));
    expect(asked.join()).not.toMatch(/\d (?:g|°C)\b/);
    expect(read.imported.recipe.parts[0]).toMatchObject({ ingredients: [lines[0], lines[1], lines[1], lines[2]], steps: ["Bake at 350°F."] });
    expect(read.rows.map(({ originalText, definition }) => [originalText, definition.kind === "create" ? definition.name : null]).slice(1, 3)).toEqual([
      [lines[1], "egg"],
      [lines[1], "egg yolk"],
    ]);
    expect(read.settled).toEqual([0, 1, 2, 3]);
    expect(new Set(read.rows.map(({ key }) => key)).size).toBe(4);
  });

  test("with none, the rules put it in the household's terms", async () => {
    const read = await readWhole(await page(), { read: async () => null, aiAvailable: false, vocabulary });
    expect(read.imported.recipe.parts[0]).toMatchObject({ ingredients: ["230 g butter", "1 egg", "1 egg yolk", "1 cup sugar"], steps: ["Bake at 177°C."] });
    expect(read.rows).toHaveLength(4);
  });
});
