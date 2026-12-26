// A page in, a result out: the schema.org rung first (JSON-LD, then microdata), then the OpenGraph stub, else null.

import { noFacets } from "../recipe";
import { type JsonLdNode, recipeNodeFromHtml } from "./page/jsonLd";
import { recipeNodeFromMicrodata } from "./page/microdata";
import { openGraphStub } from "./page/openGraph";
import { ingredientGroups, withIngredientGroups } from "./page/recipeCard";
import { recipeNotes } from "./page/recipeNotes";
import { readableText } from "./page/text";
import type { ImportedRecipe } from "./result";
import { hasContent } from "./scraped/schema";
import { scrapedFromSchema } from "./scraped/schemaOrg";
import type { ScrapedRecipe } from "./scraped/types";

/** An OpenGraph stub as a `ScrapedRecipe`: what it knows, and empty lists for what it does not. Pure. */
export function scrapedFromStub(stub: { name: string; description: string; image: string | null }): ScrapedRecipe {
  return {
    name: stub.name,
    description: stub.description,
    image: stub.image,
    servings: 0,
    yieldText: "",
    prepMinutes: null,
    cookMinutes: null,
    tags: [],
    facets: noFacets(),
    parts: [{ name: "", ingredients: [], steps: [] }],
    notes: [],
  };
}

/**
 * The recipe in a page's HTML: the schema.org Recipe if it has a usable one,
 * read from its JSON-LD or, failing that, its microdata; else an OpenGraph
 * stub, else null. Microdata is the same vocabulary as JSON-LD in attributes
 * instead of a script, so a recipe found either way is `from: "schema"` and
 * is read the same. Pure — the fetch is the caller's, and it
 * does not matter whether the caller fetched the page or was handed it as a
 * paste: view-source-and-paste gets exactly what a successful fetch
 * would have got — the same rungs, the same `pageText` for the model to read,
 * the same result shape. Null when the page carries neither structured data
 * nor OpenGraph tags; the callers differ on what to do about that.
 *
 * A Recipe node with no ingredients and no steps counts as a miss, not a hit:
 * some sites emit a Recipe shell for SEO with nothing in it, and falling
 * through to the stub gets a better result than importing an empty recipe
 * that looks like a successful one.
 */
export function extractRecipe(html: string, url: string): ImportedRecipe | null {
  const pageText = readableText(html);
  const readers: ((html: string) => JsonLdNode | null)[] = [recipeNodeFromHtml, recipeNodeFromMicrodata];
  for (const read of readers) {
    const node = read(html);
    if (node === null) continue;
    const recipe = { ...scrapedFromSchema(node), notes: recipeNotes(html) };
    // A Recipe node with nothing in it is an SEO shell, not a recipe.
    if (!hasContent(recipe)) continue;
    // A recipe card's ingredient groups, which the JSON-LD has nowhere to say.
    const grouped = withIngredientGroups(recipe, ingredientGroups(html) ?? []);
    if (grouped === null) return { from: "schema", url, recipe, pageText };
    return { from: "schema", url, recipe: grouped.recipe, pageText, ...(!grouped.complete && { stepsToPlace: true as const }) };
  }
  const stub = openGraphStub(html);
  return stub === null ? null : { from: "stub", url, recipe: scrapedFromStub(stub), pageText };
}
