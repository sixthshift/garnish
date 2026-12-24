// The export's pure half (M34.1): the image file name becomes the URL that
// serves it, everything else about the document is left alone, and the
// download is named for the day it was taken.
import { expect, test } from "vitest";
import { draftFromJson } from "../../../../src/domain/recipes/draft";
import { printStep } from "../../../../src/domain/recipes/form";
import { noFacets } from "../../../../src/domain/recipes/recipe";
import { exportedRecipe, imageUrl } from "../../../../src/domain/recipes/recipe/export";
import type { Recipe } from "../../../../src/domain/recipes/recipe/recipe";
import { action } from "../form/fixtures";

const recipe: Recipe = {
  id: "11111111-1111-4111-8111-111111111111",
  slug: "lemon-tart",
  name: "Lemon tart",
  description: "",
  image: "11111111-1111-4111-8111-111111111111.jpg",
  rating: null,
  lastMade: null,
  recipeServings: 8,
  recipeYieldQuantity: 0,
  yieldUnit: null,
  recipeYield: "",
  prepTime: null,
  performTime: null,
  sourceUrl: null,
  favourite: false,
  facets: noFacets(),
  equipment: [],
  keeping: [],
  notes: [],
  tags: [],
  parts: [{ id: "22222222-2222-4222-8222-222222222222", name: "", ingredients: [], steps: [] }],
  restyledAt: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

test.each([
  ["a stored file name", "abc.jpg", "/api/images/abc.jpg"],
  ["null", null, null],
  ["an empty name", "", null],
  ["whitespace only", "   ", null],
])("imageUrl of %s", (_label, file, expected) => {
  expect(imageUrl(file)).toBe(expected);
});

test("exportedRecipe rewrites the image and nothing else", () => {
  const out = exportedRecipe(recipe);
  expect(out.image).toBe("/api/images/11111111-1111-4111-8111-111111111111.jpg");
  expect({ ...out, image: recipe.image }).toEqual(recipe);
  expect(recipe.image).toBe("11111111-1111-4111-8111-111111111111.jpg"); // the input is not mutated
});

test("a recipe with no image exports a null image", () => {
  expect(exportedRecipe({ ...recipe, image: null }).image).toBeNull();
});

test("a step in the form is exported as its actions alone, and comes back through the JSON view with them", () => {
  const actions = [action({ say: "Bake the tart", heat: "180°C", notes: [{ kind: "tip", text: "Turn it once" }] })];
  const step = { id: "33333333-3333-4333-8333-333333333333", title: "Bake", ingredientIds: [], image: null };
  const steps = [
    { ...step, actions, ...printStep(actions) },
    { ...step, id: "44444444-4444-4444-8444-444444444444", text: "Serve cold.", summary: "Or warm.", actions: null },
  ];
  const out = exportedRecipe({ ...recipe, equipment: ["a tart tin"], keeping: ["Two days"], parts: [{ ...recipe.parts[0]!, steps }] });
  // No words of this build's printer to disagree with a later one's.
  expect(out.parts[0]!.steps).toMatchObject([
    { title: "Bake", text: "", summary: "", actions },
    { text: "Serve cold.", summary: "Or warm.", actions: null },
  ]);

  const back = draftFromJson(JSON.stringify(out));
  expect(back).toMatchObject({ ok: true, draft: { equipment: ["a tart tin"], keeping: ["Two days"], parts: [{ steps: out.parts[0]!.steps }] } });
});
