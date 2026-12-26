// What the importer asks the model and how it reads the answer; the request itself is the injected `model` port.

import { readJsonAnswer } from "../../../lib/ai";
import { ImportError } from "./errors";
import { MAX_PAGE_TEXT } from "./page/text";
import { ingredientLines } from "./scraped/parts";
import { normaliseScraped, ScrapedRecipeSchema } from "./scraped/schema";
import type { ScrapedRecipe } from "./scraped/types";

/** The most text worth sending: `readableText`'s own cap (`pageText.ts`), so there is one number for it rather than two that can drift. */
export const MAX_AI_TEXT = MAX_PAGE_TEXT;

/**
 * `ScrapedRecipe` as a JSON Schema for the request's `response_format`,
 * written out rather than generated: structured output wants every property
 * named, every one required, and no extras, and a generated schema carries
 * zod's defaults and optionality into a place that does not want them.
 * `test/domain/recipes/import/model.test.ts` holds it to the zod schema's shape so the two
 * cannot drift.
 */
export const SCRAPED_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["name", "description", "image", "servings", "yieldText", "prepMinutes", "cookMinutes", "tags", "parts", "notes"],
  properties: {
    name: { type: "string" },
    description: { type: "string" },
    image: { type: ["string", "null"] },
    servings: { type: "number" },
    yieldText: { type: "string" },
    prepMinutes: { type: ["number", "null"] },
    cookMinutes: { type: ["number", "null"] },
    tags: { type: "array", items: { type: "string" } },
    parts: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "ingredients", "steps"],
        properties: {
          name: { type: "string" },
          ingredients: { type: "array", items: { type: "string" } },
          steps: { type: "array", items: { type: "string" } },
        },
      },
    },
    notes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "text"],
        properties: { title: { type: "string" }, text: { type: "string" } },
      },
    },
  },
} as const;

/** The rules for prose, or a page with no structured data: the text is all there is, so the model reads the recipe out of it. */
const READ_RULES = [
  "Read the recipe out of the text below and answer with JSON matching the schema. Rules:",
  '- `parts`: a named section of the recipe (a sauce, a topping) is a part with that name, holding the ingredient lines written under that heading and the steps written under it. Anything under no heading at all — ingredients and steps both — goes in the part named "" (empty), which is the main body.',
  "- Copy ingredient lines verbatim into their part's `ingredients`, one entry per line, quantity and unit and all. Do not convert, round or reword them, and do not repeat a line on a second part.",
  '- Where the text has no list of ingredients and names them only as it goes ("cream 60g butter with a cup of sugar, then beat in three egg yolks"), write the list a cookbook would print, one ingredient a line with its whole amount in figures: "60 g butter", "1 cup sugar", "3 egg yolks". Add up an ingredient used in two places. Keep the steps in the author\'s own words, amounts and all.',
  "- `steps` are that part's method, one entry per step, without numbering. A tip or a warning written among the steps stays in the step it is about.",
  "- `notes` are what the author says about making, serving or keeping the dish outside the ingredients and the steps, such as a list headed Notes or Tips: an entry for each, verbatim, with its `title` if it has one, else empty. Leave out only what is not about making or eating the dish.",
  '- `servings` is a number and 0 when the text does not say. `yieldText` is what it makes without the count ("biscuits", "loaf"), empty when the yield was only a number.',
  "- `prepMinutes` and `cookMinutes` are whole minutes or null. `image` is a URL found in the text or null.",
  "- `tags` are short topic words the text itself gives. Do not invent any.",
  "- Never invent an ingredient, a step, a time or a quantity. What is not in the text is empty, 0 or null.",
  "- Answer with the JSON only.",
];

/**
 * What the model is asked of a text with no recipe data. The fields are
 * described in the app's own terms because the schema only gives their types:
 * an empty string is "the text did not say", ingredient lines are copied
 * verbatim for `parseIngredient` to read, and a named section is a part, as
 * the URL import already treats a `HowToSection`. Pure.
 */
export function readPrompt(text: string): string {
  return [...READ_RULES, "", "TEXT:", text].join("\n");
}

/**
 * The recipe out of the message content: JSON, because the request asked for
 * it, with the fence stripped for a model that fences anyway. Throws
 * `ImportError` for anything that is not a recipe. Pure.
 */
export function parseAiAnswer(content: string): ScrapedRecipe {
  const read = readJsonAnswer(content, ScrapedRecipeSchema, "recipe format", "nothing was imported");
  if (!read.ok) throw new ImportError("malformed", read.message);
  const recipe = normaliseScraped(read.value);
  if (recipe.name === "" && ingredientLines(recipe).length === 0) {
    throw new ImportError("malformed", "The model found no recipe in that text.");
  }
  return recipe;
}
