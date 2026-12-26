// What the importer asks a model and how it reads the answer (M34.5, M36.1):
// the prompt, the JSON Schema held to its zod twin, and the parser. Pure; no model is ever called.
import { describe, expect, test } from "vitest";
import { ImportError } from "../../../../src/domain/recipes/import/errors";
import { parseAiAnswer, readPrompt, SCRAPED_JSON_SCHEMA } from "../../../../src/domain/recipes/import/model";
import { ingredientLines } from "../../../../src/domain/recipes/import/scraped/parts";
import { ScrapedPartSchema, ScrapedRecipeSchema } from "../../../../src/domain/recipes/import/scraped/schema";
import { noFacets } from "../../../../src/domain/recipes/recipe";

/** What a good answer looks like: the recipe as JSON in the message content. */
const FIXTURE = {
  name: "Anzac biscuits",
  description: "A family recipe.",
  image: null,
  servings: 24,
  yieldText: "biscuits",
  prepMinutes: 20,
  cookMinutes: 15,
  tags: ["biscuits"],
  parts: [
    { name: "", ingredients: ["1 cup plain flour", "125 g butter"], steps: ["Mix the dry ingredients.", "Bake for 15 minutes."] },
    { name: "Golden syrup mixture", ingredients: ["2 tbsp golden syrup"], steps: ["Melt the butter and syrup."] },
  ],
};

const answer = JSON.stringify(FIXTURE);

describe("the prompt", () => {
  test("carries the text and the rules that keep the answer honest", () => {
    const prompt = readPrompt("some prose");
    expect(prompt).toContain("some prose");
    expect(prompt).toMatch(/verbatim/);
    expect(prompt).toMatch(/Never invent/);
    // Each part lists its own lines, and what sits under no heading is the
    // unnamed body (M36.2).
    expect(prompt).toMatch(/ingredient lines written under that heading/);
    expect(prompt).toContain('the part named "" (empty)');
  });

  test("the JSON Schema names exactly the fields the zod schema does, and requires all of them", () => {
    const zodKeys = Object.keys(ScrapedRecipeSchema.shape).sort();
    expect(Object.keys(SCRAPED_JSON_SCHEMA.properties).sort()).toEqual(zodKeys);
    expect([...SCRAPED_JSON_SCHEMA.required].sort()).toEqual(zodKeys);
    expect(SCRAPED_JSON_SCHEMA.additionalProperties).toBe(false);

    // And the part's schema names exactly the fields `ScrapedPartSchema` does.
    const partKeys = Object.keys(ScrapedPartSchema.shape).sort();
    expect(Object.keys(SCRAPED_JSON_SCHEMA.properties.parts.items.properties).sort()).toEqual(partKeys);
    expect([...SCRAPED_JSON_SCHEMA.properties.parts.items.required].sort()).toEqual(partKeys);
  });
});

describe("parseAiAnswer", () => {
  test("reads the recipe out of the message content", () => {
    const recipe = parseAiAnswer(answer);
    expect(recipe.name).toBe("Anzac biscuits");
    expect(ingredientLines(recipe)).toEqual(["1 cup plain flour", "125 g butter", "2 tbsp golden syrup"]);
    expect(recipe.parts.map((part) => part.name)).toEqual(["", "Golden syrup mixture"]);
    // Each line stays on the part the answer put it on.
    expect(recipe.parts[1]!.ingredients).toEqual(["2 tbsp golden syrup"]);
  });

  test("reads a fenced answer from a model that fences anyway", () => {
    expect(parseAiAnswer(`\`\`\`json\n${answer}\n\`\`\``).name).toBe("Anzac biscuits");
  });

  test("fills what the answer left out, and always has a main body", () => {
    const recipe = parseAiAnswer(JSON.stringify({ name: "Toast", parts: [{ name: "", ingredients: ["bread"] }] }));
    expect(recipe).toEqual({
      name: "Toast",
      description: "",
      image: null,
      servings: 0,
      yieldText: "",
      prepMinutes: null,
      cookMinutes: null,
      tags: [],
      facets: noFacets(),
      parts: [{ name: "", ingredients: ["bread"], steps: [] }],
      notes: [],
    });
  });

  test("garbage, prose and the wrong shape are all malformed", () => {
    for (const content of [
      "not json at all",
      "",
      "Sorry, I could not find a recipe.",
      JSON.stringify({ name: 42, parts: "flour" }),
      JSON.stringify({ description: "no name" }),
    ]) {
      const caught = (() => {
        try {
          parseAiAnswer(content);
        } catch (cause) {
          return cause;
        }
      })();
      expect(caught, content).toBeInstanceOf(ImportError);
      expect((caught as ImportError).kind, content).toBe("malformed");
    }
  });

  test("an answer with nothing in it is a miss rather than an empty recipe", () => {
    expect(() => parseAiAnswer(JSON.stringify({ name: "", parts: [] }))).toThrow(/no recipe/i);
  });
});
