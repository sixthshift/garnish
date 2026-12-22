// One page by every road into Check: typed as an address, sent by the
// bookmark, and pasted as its source. Whatever road it takes, a page whose
// recipe card grouped its ingredients should arrive the same: its steps placed
// in the parts whose foods they name, and the model not asked to sort what
// the card already settled (docs/understanding/import.md, "When the page
// groups its own ingredients").
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  type ImportedRecipe,
  Importer,
  type PageResponse,
  type Ports,
  readWhole,
  SORT_NOTE,
  shouldReadWithModel,
  withPlacedSteps,
} from "../../../../src/domain/recipes/import";
import type { ModelRequest } from "../../../../src/domain/recipes/import/importer";
import { DEFAULT_UNITS, type FoodRow } from "../../../../src/domain/recipes/reference";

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
  test("by address: the steps are placed and the model is not asked to sort", async () => {
    const model = recordingModel();
    const found = withPlacedSteps(await new Importer({ fetchPage: servePage, model }).import({ kind: "url", url: ADDRESS }), vocabulary);
    expect(placed(found)).toEqual(EXPECTED);
    expect(shouldReadWithModel(found, true)).toBe(false);
  });

  test("by the bookmark: the same", async () => {
    const model = recordingModel();
    const found = withPlacedSteps(await new Importer({ fetchPage: servePage, model }).import({ kind: "page", html: PAGE, url: ADDRESS }), vocabulary);
    expect(placed(found)).toEqual(EXPECTED);
    expect(shouldReadWithModel(found, true)).toBe(false);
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

// A page the model is asked to sort: its headings are plain HTML for the
// model to see, with no recipe card the rules could read them from.
const SORTED_PAGE = `<!doctype html><html><head><title>Fried Rice</title><script type="application/ld+json">${JSON.stringify({
  "@type": "Recipe",
  name: "Fried Rice",
  recipeIngredient: ["2 tbsp soy sauce", "1 tbsp sesame oil", "2 cups cooked rice", "2 eggs", "1 cup peas"],
  recipeInstructions: [
    { "@type": "HowToStep", text: "Whisk the sauce ingredients together." },
    { "@type": "HowToStep", text: "Fry the rice with the eggs and peas." },
  ],
})}</script></head><body><h3>Sauce</h3><ul><li>2 tbsp soy sauce</li><li>1 tbsp sesame oil</li></ul><h3>Fried rice</h3><ul><li>2 cups cooked rice</li><li>2 eggs</li><li>1 cup peas</li></ul><ol><li>Whisk the sauce ingredients together.</li><li>Fry the rice with the eggs and peas.</li></ol></body></html>`;
const serveSorted: Ports["fetchPage"] = async (url): Promise<PageResponse> => ({ status: 200, url: url.href, bytes: new TextEncoder().encode(SORTED_PAGE) });

/** The sort a good model gives: the page's own lines, byte for byte, under its headings. */
const goodSort = {
  name: "Fried Rice",
  parts: [
    { name: "Sauce", ingredients: ["2 tbsp soy sauce", "1 tbsp sesame oil"], steps: ["Whisk the sauce ingredients together."] },
    { name: "Fried rice", ingredients: ["2 cups cooked rice", "2 eggs", "1 cup peas"], steps: ["Fry the rice with the eggs and peas."] },
  ],
};
/** The same sort with one line "improved": the check must refuse it. */
const changedLine = { ...goodSort, parts: [{ ...goodSort.parts[0]!, ingredients: ["2 tablespoons soy sauce", "1 tbsp sesame oil"] }, goodSort.parts[1]!] };

type Behaviour = { name: string; aiAvailable: boolean; answer: () => Promise<string> };
const behaviours: Behaviour[] = [
  { name: "no model", aiAvailable: false, answer: () => Promise.reject(new Error("no model")) },
  { name: "a valid answer", aiAvailable: true, answer: async () => JSON.stringify(goodSort) },
  { name: "a changed ingredient line", aiAvailable: true, answer: async () => JSON.stringify(changedLine) },
  { name: "a failed request", aiAvailable: true, answer: () => Promise.reject(new Error("The model provider answered 500")) },
];

/** One road to the end of the model's part: what Check (or the connector's save) would be handed. */
async function road(kind: "url" | "page" | "text", behaviour: Behaviour) {
  const calls: string[] = [];
  const model: Ports["model"] = async (request) => {
    calls.push(request.schemaName);
    return behaviour.answer();
  };
  const importer = new Importer({ fetchPage: serveSorted, model });
  const fetched =
    kind === "url"
      ? await importer.import({ kind: "url", url: ADDRESS })
      : kind === "page"
        ? await importer.import({ kind: "page", html: SORTED_PAGE, url: ADDRESS })
        : await importer.import({ kind: "text", text: SORTED_PAGE, sourceUrl: ADDRESS });
  const read = await readWhole(fetched, {
    aiAvailable: behaviour.aiAvailable,
    vocabulary,
    sort: (text, anchor) => importer.import({ kind: "text", text, sourceUrl: ADDRESS, anchor: anchor ?? null }),
    describe: async () => null,
  });
  return {
    parts: read.imported.recipe.parts.map((part) => ({ name: part.name, ingredients: part.ingredients, steps: part.steps })),
    from: read.imported.from,
    sortNote: read.sortNote,
    describeNote: read.describeNote,
    calls,
  };
}

describe.each(behaviours)("the same page by every road, with $name", (behaviour) => {
  test("lands the same parts, wording, notes and model calls", async () => {
    const byAddress = await road("url", behaviour);
    expect(await road("page", behaviour)).toEqual(byAddress);
    expect(await road("text", behaviour)).toEqual(byAddress);
    const lines = byAddress.parts.flatMap((part) => part.ingredients);
    // The page's own wording, whatever the model did with it.
    expect(lines).toEqual(["2 tbsp soy sauce", "1 tbsp sesame oil", "2 cups cooked rice", "2 eggs", "1 cup peas"]);
    if (!behaviour.aiAvailable) {
      expect(byAddress).toMatchObject({ from: "schema", sortNote: null, describeNote: null, calls: [] });
    } else if (behaviour.name === "a valid answer") {
      expect(byAddress).toMatchObject({ from: "ai", sortNote: null, calls: ["recipe"] });
      expect(byAddress.parts.map((part) => part.name)).toEqual(["", "Sauce", "Fried rice"]);
    } else {
      expect(byAddress).toMatchObject({ from: "schema", sortNote: SORT_NOTE, calls: ["recipe"] });
      expect(byAddress.parts.map((part) => part.name)).toEqual([""]);
    }
  });
});
