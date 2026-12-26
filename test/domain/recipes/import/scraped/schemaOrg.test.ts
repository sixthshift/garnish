// schema.org's Recipe, in the shapes sites publish it, read into a scraped recipe.
import { describe, expect, test } from "vitest";
import { ingredientLines } from "../../../../../src/domain/recipes/import/scraped/parts";
import {
  durationToMinutes,
  firstImage,
  parseKeywords,
  partsFromInstructions,
  scrapedFromSchema,
} from "../../../../../src/domain/recipes/import/scraped/schemaOrg";
import { noFacets } from "../../../../../src/domain/recipes/recipe";

describe("firstImage", () => {
  test.each([
    ["a string", "https://x.test/a.jpg"],
    ["a list", ["https://x.test/a.jpg", "https://x.test/b.jpg"]],
    ["an ImageObject", { "@type": "ImageObject", url: "https://x.test/a.jpg" }],
    ["a list of ImageObjects", [{ "@type": "ImageObject", url: "https://x.test/a.jpg" }]],
    ["contentUrl", { "@type": "ImageObject", contentUrl: "https://x.test/a.jpg" }],
  ])("%s", (_name, value) => {
    expect(firstImage(value)).toBe("https://x.test/a.jpg");
  });

  test("nothing usable is null", () => {
    expect(firstImage(undefined)).toBeNull();
    expect(firstImage([])).toBeNull();
    expect(firstImage("   ")).toBeNull();
    expect(firstImage({ "@type": "ImageObject" })).toBeNull();
  });
});

describe("durationToMinutes", () => {
  test.each([
    ["PT20M", 20],
    ["PT1H30M", 90],
    ["PT2H", 120],
    ["P1DT2H", 1560],
    ["PT90S", 2],
    ["pt1h", 60],
    [30, 30],
    ["30", 30],
  ])("%s -> %s", (value, expected) => {
    expect(durationToMinutes(value)).toBe(expected);
  });

  test.each([[undefined], [null], [""], ["about an hour"], ["PT0M"], ["P"], [0], [-5], [{}]])("%s is null", (value) => {
    expect(durationToMinutes(value)).toBeNull();
  });

  test("months and years are ignored rather than guessed at", () => {
    // P1M is one month before a T, not one minute; a recipe has neither.
    expect(durationToMinutes("P1M")).toBeNull();
    expect(durationToMinutes("PT1M")).toBe(1);
  });
});

// How a list is split, spelled and deduplicated is the tag rule's (test/domain/recipes/reference/tagName.test.ts).
test("parseKeywords reads a string, a list, named objects or nothing", () => {
  expect(parseKeywords("quick, vegetarian ,  weeknight")).toEqual(["Quick", "Vegetarian", "Weeknight"]);
  expect(parseKeywords(["quick", "vegetarian, easy", "Quick", ""])).toEqual(["Quick", "Vegetarian", "Easy"]);
  expect(parseKeywords([{ "@type": "Thing", name: "quick" }])).toEqual(["Quick"]);
  expect(parseKeywords(undefined)).toEqual([]);
});

describe("partsFromInstructions", () => {
  test("a single string splits on its newlines", () => {
    expect(partsFromInstructions("Mix.\nRest.\nBake.")).toEqual([{ name: "", ingredients: [], steps: ["Mix.", "Rest.", "Bake."] }]);
  });

  test("a single string with no newlines is one step", () => {
    expect(partsFromInstructions("Mix it all and bake.")).toEqual([{ name: "", ingredients: [], steps: ["Mix it all and bake."] }]);
  });

  test("HTML inside a string becomes the line breaks it was drawn with", () => {
    expect(partsFromInstructions("<p>Mix.</p><p>Bake.</p>")).toEqual([{ name: "", ingredients: [], steps: ["Mix.", "Bake."] }]);
  });

  test("a list of strings", () => {
    expect(partsFromInstructions(["Mix.", "Bake."])).toEqual([{ name: "", ingredients: [], steps: ["Mix.", "Bake."] }]);
  });

  test("a list of HowToStep, reading text or falling back to name", () => {
    const value = [
      { "@type": "HowToStep", text: "Mix." },
      { "@type": "HowToStep", name: "Bake." },
    ];
    expect(partsFromInstructions(value)).toEqual([{ name: "", ingredients: [], steps: ["Mix.", "Bake."] }]);
  });

  test("a list of HowToSection becomes one part each, named", () => {
    const value = [
      { "@type": "HowToSection", name: "Pastry", itemListElement: [{ "@type": "HowToStep", text: "Rub in." }] },
      {
        "@type": "HowToSection",
        name: "Filling",
        itemListElement: [
          { "@type": "HowToStep", text: "Whisk." },
          { "@type": "HowToStep", text: "Pour." },
        ],
      },
    ];
    expect(partsFromInstructions(value)).toEqual([
      { name: "Pastry", ingredients: [], steps: ["Rub in."] },
      { name: "Filling", ingredients: [], steps: ["Whisk.", "Pour."] },
    ]);
  });

  test("steps loose beside sections land in the unnamed main body, which prints first", () => {
    const value = [
      { "@type": "HowToStep", text: "Heat the oven." },
      { "@type": "HowToSection", name: "Pastry", itemListElement: [{ "@type": "HowToStep", text: "Rub in." }] },
    ];
    expect(partsFromInstructions(value)).toEqual([
      { name: "", ingredients: [], steps: ["Heat the oven."] },
      { name: "Pastry", ingredients: [], steps: ["Rub in."] },
    ]);
  });

  test("an empty section is dropped rather than left as a blank heading", () => {
    const value = [
      { "@type": "HowToSection", name: "Nothing", itemListElement: [] },
      { "@type": "HowToSection", name: "Pastry", itemListElement: [{ "@type": "HowToStep", text: "Rub in." }] },
    ];
    expect(partsFromInstructions(value)).toEqual([{ name: "Pastry", ingredients: [], steps: ["Rub in."] }]);
  });

  test("a step nesting its own itemListElement is read through", () => {
    const value = [{ "@type": "HowToStep", name: "Ignored", itemListElement: [{ "@type": "HowToDirection", text: "Mix." }] }];
    expect(partsFromInstructions(value)).toEqual([{ name: "", ingredients: [], steps: ["Mix."] }]);
  });

  // M37.1: a section's name is tidied on the way in, so the schema rung and the
  // model's answer name the same part the same way.
  test("a section's name loses its colon and its shouting, and two that match become one", () => {
    const value = [
      { "@type": "HowToSection", name: "SAUCE:", itemListElement: [{ "@type": "HowToStep", text: "Simmer." }] },
      { "@type": "HowToSection", name: "To Serve (Note 4):", itemListElement: [{ "@type": "HowToStep", text: "Toss." }] },
      { "@type": "HowToSection", name: "Sauce", itemListElement: [{ "@type": "HowToStep", text: "Season." }] },
    ];
    expect(partsFromInstructions(value)).toEqual([
      { name: "Sauce", ingredients: [], steps: ["Simmer.", "Season."] },
      { name: "To Serve", ingredients: [], steps: ["Toss."] },
    ]);
  });

  test("there is always at least one part, so the draft validates", () => {
    expect(partsFromInstructions(undefined)).toEqual([{ name: "", ingredients: [], steps: [] }]);
    expect(partsFromInstructions([])).toEqual([{ name: "", ingredients: [], steps: [] }]);
  });
});

describe("scrapedFromSchema", () => {
  const node = {
    "@type": "Recipe",
    name: "Anzac biscuits",
    description: "<p>Chewy and golden.</p>",
    image: ["https://x.test/a.jpg"],
    recipeYield: "24 biscuits",
    prepTime: "PT20M",
    cookTime: "PT15M",
    keywords: "biscuits, baking",
    recipeIngredient: ["1 cup plain flour", "125 g butter", "  "],
    recipeInstructions: [
      { "@type": "HowToStep", text: "Heat the oven to 180C." },
      { "@type": "HowToStep", text: "Mix and bake." },
    ],
  };

  test("a full node maps across", () => {
    expect(scrapedFromSchema(node)).toEqual({
      name: "Anzac biscuits",
      description: "Chewy and golden.",
      image: "https://x.test/a.jpg",
      servings: 24,
      yieldText: "biscuits",
      prepMinutes: 20,
      cookMinutes: 15,
      tags: ["Biscuits", "Baking"],
      facets: noFacets(),
      parts: [{ name: "", ingredients: ["1 cup plain flour", "125 g butter"], steps: ["Heat the oven to 180C.", "Mix and bake."] }],
      notes: [],
    });
  });

  test("every recipeIngredient line goes on the unnamed part, whatever sections the page has (M36.2)", () => {
    const sectioned = scrapedFromSchema({
      "@type": "Recipe",
      name: "Lemon tart",
      recipeIngredient: ["200 g plain flour", "4 lemons"],
      recipeInstructions: [
        { "@type": "HowToSection", name: "Pastry", itemListElement: [{ "@type": "HowToStep", text: "Rub in." }] },
        { "@type": "HowToSection", name: "Filling", itemListElement: [{ "@type": "HowToStep", text: "Whisk." }] },
      ],
    });
    // schema.org cannot say which section a line sits under, so the page's own
    // sections keep their steps and an unnamed body is added to hold the lines.
    expect(sectioned.parts).toEqual([
      { name: "", ingredients: ["200 g plain flour", "4 lemons"], steps: [] },
      { name: "Pastry", ingredients: [], steps: ["Rub in."] },
      { name: "Filling", ingredients: [], steps: ["Whisk."] },
    ]);
  });

  // A page's labels are the model's hint, never its facets or its tags.
  test("category, cuisine, keywords and diet are the site's labels, and say nothing of the layers", () => {
    const read = scrapedFromSchema({
      "@type": "Recipe",
      name: "Pad see ew",
      recipeCategory: "Main Course",
      recipeCuisine: "Thai",
      suitableForDiet: "https://schema.org/VegetarianDiet",
      keywords: "easy, weeknight, wok",
    });
    expect(read.tags).toEqual(parseKeywords(["Main Course", "Thai", "easy, weeknight, wok", "VegetarianDiet"]));
    expect(read.facets).toEqual(noFacets());
  });

  test("a diet given as a node is read by its address's last segment", () => {
    const read = scrapedFromSchema({
      "@type": "Recipe",
      name: "x",
      suitableForDiet: [{ "@id": "https://schema.org/VeganDiet" }, "https://schema.org/LowLactoseDiet"],
    });
    expect(read.tags).toEqual(["VeganDiet", "LowLactoseDiet"]);
  });

  test("a node with nothing but a name comes back empty rather than missing", () => {
    expect(scrapedFromSchema({ "@type": "Recipe", name: "Toast" })).toEqual({
      name: "Toast",
      description: "",
      image: null,
      servings: 0,
      yieldText: "",
      prepMinutes: null,
      cookMinutes: null,
      tags: [],
      facets: noFacets(),
      parts: [{ name: "", ingredients: [], steps: [] }],
      notes: [],
    });
  });

  test("an empty node does not throw", () => {
    expect(() => scrapedFromSchema({})).not.toThrow();
    expect(scrapedFromSchema({}).name).toBe("");
  });

  test("fields of the wrong type are treated as absent", () => {
    const odd = scrapedFromSchema({ "@type": "Recipe", name: "x", prepTime: {}, recipeIngredient: "not a list", keywords: 7 });
    expect(odd.prepMinutes).toBeNull();
    // A lone string is still one ingredient, which is the charitable reading.
    expect(ingredientLines(odd)).toEqual(["not a list"]);
    expect(odd.tags).toEqual(["7"]);
  });

  test("a page with only totalTime keeps it as the cook time rather than losing it", () => {
    // Found against BBC Good Food, which emits totalTime and neither of the others.
    const total = scrapedFromSchema({ "@type": "Recipe", name: "x", totalTime: "PT35M" });
    expect(total.cookMinutes).toBe(35);
    expect(total.prepMinutes).toBeNull();
    // A page that states a cook time is taken at its word, total or no total.
    const both = scrapedFromSchema({ "@type": "Recipe", name: "x", cookTime: "PT20M", totalTime: "PT35M" });
    expect(both.cookMinutes).toBe(20);
  });

  test("older pages using `ingredients` and `performTime` still read", () => {
    const legacy = scrapedFromSchema({ "@type": "Recipe", ingredients: ["2 eggs"], performTime: "PT5M" });
    expect(ingredientLines(legacy)).toEqual(["2 eggs"]);
    expect(legacy.cookMinutes).toBe(5);
  });
});

// The site's labels, shown to the model as a hint, lead with the
// category and the cuisine and are read beside the keywords, not only when keywords are missing.
test("tags take the category and cuisine first, then the keywords, each once", () => {
  const recipe = scrapedFromSchema({
    "@type": "Recipe",
    name: "Thai Red Curry",
    recipeCategory: ["Dinner"],
    recipeCuisine: "Thai",
    keywords: "thai red curry, dinner, easy",
  });
  expect(recipe.tags).toEqual(["Dinner", "Thai", "Thai red curry", "Easy"]);
});
