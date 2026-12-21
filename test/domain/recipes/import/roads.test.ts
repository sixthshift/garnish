// One page by every road into Check: typed as an address, sent by the
// bookmark, and pasted as its source. Whatever road it takes, a page whose
// recipe card grouped its ingredients should arrive the same: its steps placed
// in the parts whose foods they name, and the model not asked to sort what
// the card already settled (docs/understanding/import.md, "When the page
// groups its own ingredients").
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { type ImportedRecipe, Importer, type PageResponse, type Ports, shouldReadWithModel, withPlacedSteps } from "../../../../src/domain/recipes/import";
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
  skipShopping: false,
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

  // P2.1 found this road differs: a pasted page's source is read and sorted on
  // the server in one call, before the screen can place its steps, so the model
  // is asked, and a failed sort comes back with no note for Check. P2.2 makes
  // it the page's road; this then passes and loses its `.fails`.
  test.fails("pasted as its source: the same", async () => {
    const model = recordingModel();
    const found = await new Importer({ fetchPage: servePage, model }).import({ kind: "text", text: PAGE, sourceUrl: ADDRESS });
    expect(model.calls).toEqual([]);
    expect(placed(withPlacedSteps(found, vocabulary))).toEqual(EXPECTED);
  });
});
