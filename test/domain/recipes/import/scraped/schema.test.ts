// The scraped recipe's schema, and making a model's answer fit it.
import { describe, expect, test } from "vitest";
import { ingredientLines, tidyPartName } from "../../../../../src/domain/recipes/import/scraped/parts";
import { hasContent, normaliseScraped, ReadRecipeSchema, ScrapedRecipeSchema } from "../../../../../src/domain/recipes/import/scraped/schema";
import { scrapedFromSchema } from "../../../../../src/domain/recipes/import/scraped/schemaOrg";
import { noFacets } from "../../../../../src/domain/recipes/recipe";

describe("hasContent", () => {
  test("is true with ingredients or steps, false with neither", () => {
    const blank = scrapedFromSchema({ "@type": "Recipe", name: "Toast" });
    expect(hasContent(blank)).toBe(false);
    expect(hasContent({ ...blank, parts: [{ name: "", ingredients: ["2 eggs"], steps: [] }] })).toBe(true);
    expect(hasContent({ ...blank, parts: [{ name: "", ingredients: [], steps: ["Mix."] }] })).toBe(true);
  });
});

describe("ScrapedRecipeSchema and normaliseScraped (M34.5)", () => {
  test("the schema is the type: a full recipe round-trips unchanged", () => {
    const full = {
      name: "Anzac biscuits",
      description: "A family recipe.",
      image: "https://example.test/a.jpg",
      servings: 24,
      yieldText: "biscuits",
      prepMinutes: 20,
      cookMinutes: 15,
      tags: ["biscuits"],
      facets: { ...noFacets(), diet: ["vegetarian"] },
      parts: [{ name: "", ingredients: ["125 g butter"], steps: ["Mix."] }],
      notes: [{ title: "", text: "Freezes well." }],
    };
    expect(normaliseScraped(ReadRecipeSchema.parse(full))).toEqual(full);
  });

  test("only the name is required; what is left out comes back empty", () => {
    expect(ScrapedRecipeSchema.parse({ name: "Toast" })).toEqual({
      name: "Toast",
      description: "",
      image: null,
      servings: 0,
      yieldText: "",
      prepMinutes: null,
      cookMinutes: null,
      tags: [],
      parts: [],
      notes: [],
    });
    expect(ScrapedRecipeSchema.safeParse({ description: "no name" }).success).toBe(false);
    expect(ScrapedRecipeSchema.safeParse({ name: "Toast", parts: [{ name: "", ingredients: "bread" }] }).success).toBe(false);
  });

  test("normalising trims, drops blanks, and always leaves a main body", () => {
    const parsed = ScrapedRecipeSchema.parse({
      name: "  Anzac biscuits  ",
      tags: [" biscuits ", ""],
      parts: [
        { name: " Syrup ", ingredients: ["  125 g butter ", "   "], steps: [" Melt. ", ""] },
        { name: "", ingredients: [], steps: [] },
      ],
    });
    const recipe = normaliseScraped(parsed);
    expect(recipe.name).toBe("Anzac biscuits");
    expect(recipe.tags).toEqual(["biscuits"]);
    expect(recipe.parts).toEqual([
      { name: "", ingredients: [], steps: [] },
      { name: "Syrup", ingredients: ["125 g butter"], steps: ["Melt."] },
    ]);
    expect(ingredientLines(recipe)).toEqual(["125 g butter"]);
    expect(hasContent(recipe)).toBe(true);
  });

  // M37.1: a heading is written for a page, and the punctuation it carries for
  // the page's sake is not part of the name.
  test("tidyPartName drops the colon and the note marker, and softens shouting to sentence case", () => {
    const cases: [string, string][] = [
      ["", ""],
      ["Sauce", "Sauce"],
      ["SAUCE:", "Sauce"],
      ["To Serve (Note 4):", "To Serve"],
      ["To serve (see note 2)", "To serve"],
      ["  Crumble topping  ", "Crumble topping"],
      ["ABBREVIATED RECIPE:", "Abbreviated recipe"],
      ["FULL RECIPE:", "Full recipe"],
      ["For the ragù:", "For the ragù"],
      ["Notes (see notes) sauce", "Notes sauce"],
      ["Mushroom & Leek:", "Mushroom & Leek"],
      ["A", "A"],
      ["1.", "1."],
    ];
    for (const [given, want] of cases) expect(tidyPartName(given)).toBe(want);
  });

  test("two headings that tidy to the same name become one part, in the order they arrived", () => {
    const recipe = normaliseScraped(
      ScrapedRecipeSchema.parse({
        name: "Ragu",
        parts: [
          { name: "SAUCE:", ingredients: ["2 onions"], steps: [] },
          { name: "To Serve (Note 4):", ingredients: ["parmesan"], steps: ["Toss."] },
          { name: "Sauce", ingredients: [], steps: ["Simmer."] },
        ],
      })
    );
    expect(recipe.parts).toEqual([
      { name: "", ingredients: [], steps: [] },
      { name: "Sauce", ingredients: ["2 onions"], steps: ["Simmer."] },
      { name: "To Serve", ingredients: ["parmesan"], steps: ["Toss."] },
    ]);
  });

  test("a part with nothing at all on it is dropped, ingredients or no", () => {
    const recipe = normaliseScraped(
      ScrapedRecipeSchema.parse({
        name: "Toast",
        parts: [
          { name: "", ingredients: [], steps: [] },
          { name: "", ingredients: [], steps: [] },
        ],
      })
    );
    expect(recipe.parts).toEqual([{ name: "", ingredients: [], steps: [] }]);
  });
});
