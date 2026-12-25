// What a model is asked about what a recipe is, and what becomes of the answer: values on their list, tags the household
// has, and whatever a second reader called wrong taken off. Whether a label fits is the models' to judge. Pure; no model is ever called.
import { describe, expect, test } from "vitest";
import {
  DESCRIBED_LAYERS,
  describeJsonSchema,
  dishAnswerSchema,
  dishOf,
  dishRules,
  labelsOf,
  withoutLabels,
} from "../../../../src/domain/recipes/import/describe";
import { FACET_VALUES, noFacets } from "../../../../src/domain/recipes/recipe";

const KNOWN = ["Quick", "Curry", "Kids", "Make ahead"];

/** An answer with every layer empty, and `value` over it. */
const answer = (value: object) =>
  dishAnswerSchema.parse({ course: [], meal: [], cuisine: [], diet: [], mainIngredient: [], method: [], season: [], tags: [], ...value });

describe("describeJsonSchema", () => {
  test("each layer allows only its own values, and week is never asked", () => {
    const schema = describeJsonSchema();
    expect(schema.required).toEqual([...DESCRIBED_LAYERS, "tags"]);
    expect(schema.required).not.toContain("week");
    for (const layer of DESCRIBED_LAYERS) expect(schema.properties[layer].items.enum).toEqual([...FACET_VALUES[layer]]);
  });
});

describe("the question", () => {
  test("gives each layer's values and the household's tags to choose from", () => {
    const prompt = dishRules(KNOWN).join("\n");
    expect(prompt).toContain("Quick, Curry, Kids, Make ahead");
    expect(prompt).toContain("Values: main, soup,");
  });

  test("a household with no tags is asked for none", () => {
    expect(dishRules([]).join("\n")).toContain("`tags`: always an empty list.");
  });
});

describe("dishOf", () => {
  test("keeps each layer's values in the list's own order", () => {
    const said = dishOf(answer({ course: ["main"], cuisine: ["thai"], diet: ["nut-free", "dairy-free"], mainIngredient: ["chicken"] }), KNOWN);
    expect(said.facets).toEqual({ ...noFacets(), course: ["main"], cuisine: ["thai"], diet: ["dairy-free", "nut-free"], mainIngredient: ["chicken"] });
  });

  test("a value on no list drops alone, and week is never kept", () => {
    const said = dishOf(answer({ course: ["main", "entree"], cuisine: ["western"], week: ["weeknight"] }), KNOWN);
    expect(said.facets).toEqual({ ...noFacets(), course: ["main"] });
  });

  test("a tag is kept under the household's spelling, once, and one the household does not have is dropped", () => {
    expect(dishOf(answer({ tags: ["curry", "QUICK", "Curry", "Thai"] }), KNOWN).tags).toEqual(["Curry", "Quick"]);
  });
});

test("the second reader sees every label, and what it calls wrong is taken off and nothing else", () => {
  const said = dishOf(answer({ course: ["main"], diet: ["vegetarian", "nut-free"], tags: ["Curry", "Quick"] }), KNOWN);
  const labels = labelsOf(said);
  expect(labels).toEqual(["course: main", "diet: vegetarian", "diet: nut-free", "tag: Curry", "tag: Quick"]);
  expect(withoutLabels(said, ["Diet: vegetarian ", "tag: quick", "main"])).toEqual({
    facets: { ...noFacets(), course: ["main"], diet: ["nut-free"] },
    tags: ["Curry"],
  });
  expect(withoutLabels(said, [])).toEqual(said);
});
