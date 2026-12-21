// What the importer asks a model about what a recipe is, and how it checks the answer (decisions.md
// row 275): the lists the schema allows, the prompt, and the parser that keeps only what is on a list,
// a tag the household has, and a tag the recipe's own words say. Pure; no model is ever called.
import { describe, expect, test } from "vitest";
import type { ScrapedRecipe } from "../../../../src/domain/recipes/import";
import {
  DESCRIBED_LAYERS,
  describedRecipe,
  describeFits,
  describeJsonSchema,
  describePrompt,
  parseDescription,
} from "../../../../src/domain/recipes/import/describe";
import { ImportError } from "../../../../src/domain/recipes/import/errors";
import { MAX_AI_TEXT } from "../../../../src/domain/recipes/import/model";
import { FACET_VALUES, noFacets } from "../../../../src/domain/recipes/recipe";

const CURRY: ScrapedRecipe = {
  name: "Thai Red Curry with Chicken",
  description: "A quick weeknight curry.",
  image: null,
  servings: 4,
  yieldText: "",
  prepMinutes: 10,
  cookMinutes: 15,
  tags: ["Mains", "Thai", "Western"],
  facets: noFacets(),
  parts: [{ name: "", ingredients: ["500 g chicken thigh", "2 tbsp fish sauce", "400 ml coconut milk"], steps: ["Fry the paste.", "Simmer the chicken."] }],
};

const KNOWN = ["Quick", "Curry", "Kids", "Make ahead"];

/** An answer with every layer empty, and `value` over it. */
const answer = (value: object) =>
  JSON.stringify({ course: [], meal: [], cuisine: [], diet: [], mainIngredient: [], method: [], season: [], tags: [], ...value });

describe("describeJsonSchema", () => {
  test("each layer allows only its own values, and week is never asked", () => {
    const schema = describeJsonSchema();
    expect(schema.required).toEqual([...DESCRIBED_LAYERS, "tags"]);
    expect(schema.required).not.toContain("week");
    for (const layer of DESCRIBED_LAYERS) expect(schema.properties[layer].items.enum).toEqual([...FACET_VALUES[layer]]);
  });

  test("each tag comes with its quote", () => {
    expect(describeJsonSchema().properties.tags.items.required).toEqual(["tag", "quote"]);
  });
});

describe("describeFits", () => {
  test("a recipe and the household's tags within what one request carries fit; a page's worth of text does not", () => {
    expect(describeFits(CURRY, KNOWN)).toBe(true);
    expect(describeFits({ ...CURRY, description: "x".repeat(MAX_AI_TEXT) }, KNOWN)).toBe(false);
  });
});

describe("describePrompt", () => {
  test("carries the recipe whole, the site's labels as a hint, and the household's tags to choose from", () => {
    const prompt = describePrompt(CURRY, KNOWN);
    expect(prompt).toContain("Name: Thai Red Curry with Chicken");
    expect(prompt).toContain("- 2 tbsp fish sauce");
    expect(prompt).toContain("2. Simmer the chicken.");
    expect(prompt).toContain("Prep: 10 min, cook: 15 min");
    expect(prompt).toContain("The site's own labels: Mains, Thai, Western");
    expect(prompt).toContain("Quick, Curry, Kids, Make ahead");
    expect(prompt).toContain("Values: main, soup,");
  });

  test("a household with no tags is asked for none", () => {
    expect(describePrompt(CURRY, [])).toContain("`tags`: always an empty list.");
  });

  test("a named part's lines and steps go under its name", () => {
    const text = describedRecipe({ ...CURRY, parts: [...CURRY.parts, { name: "Rice", ingredients: ["1 cup jasmine rice"], steps: ["Steam it."] }] });
    expect(text).toContain("RICE INGREDIENTS:\n- 1 cup jasmine rice\nRICE METHOD:\n1. Steam it.");
  });
});

describe("parseDescription", () => {
  test("keeps each layer's values in the list's own order", () => {
    const said = parseDescription(answer({ course: ["main"], cuisine: ["thai"], diet: ["nut-free", "dairy-free"], mainIngredient: ["chicken"] }), KNOWN, CURRY);
    expect(said.facets).toEqual({ ...noFacets(), course: ["main"], cuisine: ["thai"], diet: ["dairy-free", "nut-free"], mainIngredient: ["chicken"] });
  });

  test("a value on no list drops alone, and week is never kept", () => {
    const said = parseDescription(answer({ course: ["main", "entree"], cuisine: ["western"], week: ["weeknight"] }), KNOWN, CURRY);
    expect(said.facets).toEqual({ ...noFacets(), course: ["main"] });
  });

  test("a tag is kept under the household's spelling when its quote is in the recipe", () => {
    const said = parseDescription(
      answer({
        tags: [
          { tag: "curry", quote: "Thai red CURRY" },
          { tag: "QUICK", quote: "cook: 15 min" },
        ],
      }),
      KNOWN,
      CURRY
    );
    expect(said.tags).toEqual(["Curry", "Quick"]);
  });

  test("a tag whose quote the recipe does not hold is dropped: the model's say-so is not enough", () => {
    const said = parseDescription(
      answer({
        tags: [
          { tag: "Kids", quote: "the kids love it" },
          { tag: "Make ahead", quote: "" },
        ],
      }),
      KNOWN,
      CURRY
    );
    expect(said.tags).toEqual([]);
  });

  test("a quote from the site's labels grounds nothing: the page's words never make a tag", () => {
    expect(parseDescription(answer({ tags: [{ tag: "Curry", quote: "Western" }] }), KNOWN, { ...CURRY, tags: ["Western", "Curry night"] }).tags).toEqual([]);
    expect(parseDescription(answer({ tags: [{ tag: "Kids", quote: "Curry night" }] }), KNOWN, { ...CURRY, tags: ["Curry night"] }).tags).toEqual([]);
  });

  test("a quote is matched as whole words, and a scrap too short to say anything grounds nothing", () => {
    const beans = { ...CURRY, parts: [{ name: "", ingredients: ["400 g kidney beans"], steps: [] }] };
    expect(parseDescription(answer({ tags: [{ tag: "Kids", quote: "kid" }] }), KNOWN, beans).tags).toEqual([]);
    expect(parseDescription(answer({ tags: [{ tag: "Quick", quote: "10" }] }), KNOWN, CURRY).tags).toEqual([]);
  });

  test("a tag the household does not have is dropped, however well quoted", () => {
    expect(parseDescription(answer({ tags: [{ tag: "Thai", quote: "Thai" }] }), KNOWN, CURRY).tags).toEqual([]);
  });

  test("a tag said twice is kept once", () => {
    const tags = [
      { tag: "Curry", quote: "curry" },
      { tag: "curry", quote: "Thai red curry" },
    ];
    expect(parseDescription(answer({ tags }), KNOWN, CURRY).tags).toEqual(["Curry"]);
  });

  test("an answer that is not the JSON asked for is a malformed ImportError", () => {
    expect(() => parseDescription("It is a Thai curry.", KNOWN, CURRY)).toThrow(ImportError);
    expect(() => parseDescription(JSON.stringify({ course: "main" }), KNOWN, CURRY)).toThrow(ImportError);
  });

  test("a fenced answer is read", () => {
    expect(parseDescription(["```json", answer({ course: ["main"] }), "```"].join("\n"), KNOWN, CURRY).facets.course).toEqual(["main"]);
  });
});
