// The notes under a recipe, out of the two recipe plugins' own markup, each as a real page has it.
import { expect, test } from "vitest";
import { extractRecipe } from "../../../../../src/domain/recipes/import/extract";
import { recipeNotes } from "../../../../../src/domain/recipes/import/page/recipeNotes";

/** As WP Recipe Maker writes it: the heading outside the notes, each a span with a spacer after it. */
const WPRM = `<div id="recipe-1-notes" class="wprm-recipe-notes-container wprm-block-text-normal"><h3 class="wprm-recipe-header wprm-recipe-notes-header"><i class="fas fa-pencil"></i> Recipe Notes:</h3><div class="wprm-recipe-notes"><span style="display: block;"><strong>1. Garam Masala</strong> is a spice mix.</span><div class="wprm-spacer"></div>
<span style="display: block;"><strong>2. Pure chilli powder</strong> &ndash;&nbsp;not the American kind. See <a href="/x">this</a>.</span><div class="wprm-spacer"></div></div></div>
<h3>Nutrition</h3><p>400 calories</p>`;

/** As Tasty Recipes writes it: the heading inside, the notes in a body of their own. */
const TASTY = `<div class="tasty-recipes-notes" data-x="y">
  <h3>Notes</h3>
  <div class="tasty-recipes-notes-body" data-x="y"><p><strong>Spiciness: </strong>One pepper is mild.</p>
<h4>Freezing</h4><ul><li>Freezes for a month.<li>Thaw overnight.</ul></div>
</div><p>Reviews</p>`;

test("a card's notes are read whole, a line each, without what surrounds them", () => {
  expect(recipeNotes(WPRM)).toEqual([{ title: "", text: "1. Garam Masala is a spice mix.\n2. Pure chilli powder – not the American kind. See this." }]);
  expect(recipeNotes(TASTY)).toEqual([{ title: "", text: "Spiciness: One pepper is mild.\nFreezing\nFreezes for a month.\nThaw overnight." }]);
});

test("a page with no notes, an empty box of them or one never closed has none", () => {
  for (const html of ["", "<p>Notes: none of a card's.</p>", '<div class="wprm-recipe-notes"> </div>', '<div class="wprm-recipe-notes"><p>Cut off']) {
    expect(recipeNotes(html)).toEqual([]);
  }
});

test("a page's recipe carries them beside its data", () => {
  const data = { "@type": "Recipe", name: "Curry", recipeIngredient: ["2 tsp garam masala (Note 1)"], recipeInstructions: ["Fry."] };
  const html = (body: string) => `<html><head><script type="application/ld+json">${JSON.stringify(data)}</script></head><body>${body}</body></html>`;
  expect(extractRecipe(html(WPRM), "https://example.test/")!.recipe.notes[0]!.text).toContain("Garam Masala is a spice mix.");
  expect(extractRecipe(html("<p>Hello.</p>"), "https://example.test/")!.recipe.notes).toEqual([]);
});
