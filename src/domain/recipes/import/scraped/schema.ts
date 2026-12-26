import { z } from "zod";
import { facetsSchema, noFacets } from "../../recipe";
import { tidyParts } from "./parts";
import type { ScrapedPart, ScrapedRecipe } from "./types";

/** Did the page actually give us a recipe, or only a name? What decides whether the OpenGraph rung is needed. Pure. */
export function hasContent(scraped: ScrapedRecipe): boolean {
  return scraped.parts.some((part) => part.ingredients.length > 0 || part.steps.length > 0);
}

// --- The same shape, as a schema -------------------------------------------

/**
 * `ScrapedRecipe` as zod. The URL import builds this type by hand from
 * a page and needs no validation; a model's answer is untrusted input like
 * any other, so the AI rung parses it through this and reports what does not
 * fit rather than saving it. Kept beside the type so the two cannot drift;
 * `SCRAPED_JSON_SCHEMA` (`model.ts`) is its twin for the request, held to it by
 * a test.
 *
 * Everything but the name has a default: an answer that leaves a field out is
 * telling us the page did not say, which is exactly what the empty value
 * means everywhere else in this file.
 */
export const ScrapedPartSchema = z.object({
  name: z.string().default(""),
  ingredients: z.array(z.string()).default([]),
  steps: z.array(z.string()).default([]),
});

const ScrapedNoteSchema = z.object({ title: z.string().default(""), text: z.string().default("") });

export const ScrapedRecipeSchema = z.object({
  name: z.string(),
  description: z.string().default(""),
  image: z.string().nullable().default(null),
  servings: z.number().default(0),
  yieldText: z.string().default(""),
  prepMinutes: z.number().nullable().default(null),
  cookMinutes: z.number().nullable().default(null),
  tags: z.array(z.string()).default([]),
  parts: z.array(ScrapedPartSchema).default([]),
  notes: z.array(ScrapedNoteSchema).default([]),
});

/**
 * A read as a browser hands it back to be described: the model's shape plus
 * any facets it carried. The read is never asked for facets (its JSON Schema
 * has no place for them; `describe.ts` asks).
 */
export const ReadRecipeSchema = ScrapedRecipeSchema.extend({ facets: facetsSchema.optional() });

/**
 * A parsed answer as a `ScrapedRecipe`: blank lines dropped, part names tidied
 * out of their headings' punctuation, and at
 * least one part, because the main body is what every reader downstream
 * expects to find. Pure.
 */
export function normaliseScraped(parsed: z.output<typeof ReadRecipeSchema>): ScrapedRecipe {
  const parts: ScrapedPart[] = tidyParts(
    parsed.parts
      .map((part) => ({
        name: part.name.trim(),
        ingredients: part.ingredients.map((line) => line.trim()).filter((line) => line !== ""),
        steps: part.steps.map((step) => step.trim()).filter((step) => step !== ""),
      }))
      .filter((part) => part.name !== "" || part.ingredients.length > 0 || part.steps.length > 0)
  );
  if (!parts.some((part) => part.name === "")) parts.unshift({ name: "", ingredients: [], steps: [] });
  const tags = parsed.tags.map((tag) => tag.trim()).filter((tag) => tag !== "");
  return {
    ...parsed,
    name: parsed.name.trim(),
    tags,
    // A page's words are not read for the layers: the
    // model is asked what the recipe is separately, so only facets an anchor
    // carried stay.
    facets: parsed.facets ?? noFacets(),
    parts,
    notes: parsed.notes.map((note) => ({ title: note.title.trim(), text: note.text.trim() })).filter((note) => note.title !== "" || note.text !== ""),
  };
}
