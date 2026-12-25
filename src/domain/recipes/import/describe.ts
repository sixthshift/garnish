// What a recipe is, as the model reads it whole: its facets from the fixed
// lists and the household's own tags that fit. The question is one prompt, the answer is checked
// against those lists, and anything not on them is dropped; the request is the importer's `model` port.

import { z } from "zod";
import { readJsonAnswer } from "../../../lib/ai";
import { FACET_LABELS, FACET_VALUES, type FacetLayer, type Facets, facetsSchema, LAYER_NAMES } from "../recipe";
import { tagKey } from "../reference";
import { ImportError } from "./errors";
import { MAX_AI_TEXT } from "./model";
import type { ScrapedRecipe } from "./scraped/types";

/** What the model says the recipe is: facets from the lists, and tags the household already has, under its spelling. */
export type Description = { facets: Facets; tags: string[] };

/**
 * The layers the model is asked about: all but week, which only the household
 * knows (a 40-minute roast can be a Sunday ritual).
 */
export const DESCRIBED_LAYERS = ["course", "meal", "cuisine", "diet", "mainIngredient", "method", "season"] as const satisfies readonly FacetLayer[];
type DescribedLayer = (typeof DESCRIBED_LAYERS)[number];

/** How long the question is given. It reads a recipe and picks from lists: seconds, with room for a slow provider. */
export const DESCRIBE_TIMEOUT_MS = 90_000;

/**
 * Whether the question fits what one request may carry (`MAX_AI_TEXT`, the
 * cap the read has too): the recipe and the household's tags together. A page
 * up to `MAX_PAGE_BYTES` can hold far more, and is not sent. Pure.
 */
export function describeFits(recipe: ScrapedRecipe, knownTags: readonly string[]): boolean {
  return describedRecipe(recipe).length + knownTags.join(", ").length <= MAX_AI_TEXT;
}

/** The line Review shows when the model could not say what the recipe is. */
export const DESCRIBE_NOTE = "Couldn't work out its course, cuisine and tags. Set them yourself.";

/**
 * The answer's shape for the request's `response_format`: each layer an array
 * of its own values, so a provider that honours the schema cannot answer a
 * value the app does not know. Each tag comes with the words of the recipe
 * that say it, which `parseDescription` looks for in the recipe; the tag
 * itself is a free string, matched against the household's afterwards,
 * because a list of none is not a valid enum.
 */
export function describeJsonSchema() {
  const layers = Object.fromEntries(
    DESCRIBED_LAYERS.map((layer) => [layer, { type: "array", items: { type: "string", enum: [...FACET_VALUES[layer]] } }])
  ) as Record<DescribedLayer, { type: "array"; items: { type: "string"; enum: string[] } }>;
  return {
    type: "object",
    additionalProperties: false,
    required: [...DESCRIBED_LAYERS, "tags"],
    properties: {
      ...layers,
      tags: {
        type: "array",
        items: { type: "object", additionalProperties: false, required: ["tag", "quote"], properties: { tag: { type: "string" }, quote: { type: "string" } } },
      },
    },
  } as const;
}

/** What each layer asks, in the words the model is given. */
const LAYER_RULES: { readonly [L in DescribedLayer]: string } = {
  course:
    "what it is in a meal. A dish eaten as the centre of a meal is a main; a soup or a salad that is a meal on its own may be soup or salad as well as main. A sweet soup is a dessert, not a soup. Baking is a baked good eaten as such (bread, a cake, biscuits, a slice), not a dish that only uses a bought bread or is finished in the oven. A building block made to go into or onto another dish is that block (sauce for a dressing or a sauce, condiment for a pickle, jam or chutney, spice-mix for a rub or marinade, stock for a stock or broth base, dough for pastry or a dough), not a main.",
  meal: "the times of day it suits. Most mains are dinner, and lunch as well only when it suits a lunch (a salad, a sandwich, soup). A side or a starter takes the meal it is served with, usually dinner. Breakfast only for a breakfast dish. Empty for a building block, a dessert or a snack.",
  cuisine:
    'where the dish is from, judged from the dish itself. A site\'s own label is a hint, not an answer: many label every recipe "Western" or "American" whatever it is. Empty when it belongs to no one cuisine (a plain roast vegetable, chocolate chip cookies may be american).',
  diet: "who can eat it as written, checking every ingredient. Vegetarian only with no meat, fish or seafood anywhere, including fish sauce, oyster sauce, shrimp paste, anchovies, Worcestershire sauce, gelatine and meat or fish stock. Vegan only as well with no dairy, egg or honey. Pescatarian only for a dish with fish or seafood and no meat. Gluten-free only when no ingredient holds wheat, barley, rye or ordinary oats, including soy sauce, plain flour, stock cubes, beer and bread; when unsure, leave it out. Dairy-free only with no milk, butter, cream, cheese, yoghurt or ghee. Nut-free only with no nut of any kind. A wrong diet is worse than none: say one only when every line is plainly clear of it.",
  mainIngredient:
    "what the dish is built around: its protein, or what a meatless dish is built on. Usually one, two only when both carry it equally. Never something used for seasoning, a stock, a garnish or a sauce ingredient (fish sauce does not make it seafood; chicken stock does not make it chicken).",
  method:
    "the appliance the method itself cooks it in: oven, stovetop, bbq (a barbecue or chargrill), slow-cooker, pressure-cooker, air-fryer, or no-cook when nothing is heated. Every one the steps use for real cooking. Not an alternative the recipe only mentions in a tip or a note, and not an oven used only to keep something warm.",
  season:
    "the seasons it is best in, only when the dish is plainly of one: a hearty braise or soup is autumn and winter, a cold salad or a barbecue summer. Empty for a dish eaten all year, which is most.",
};

/** Each layer's allowed values with their labels, for the prompt. */
function layerList(layer: DescribedLayer): string {
  const labels = FACET_LABELS[layer] as Record<string, string>;
  return FACET_VALUES[layer].map((value) => (labels[value] && labels[value].toLowerCase() !== value ? `${value} (${labels[value]})` : value)).join(", ");
}

/**
 * The recipe as the model reads it: what it is called and said to be, its
 * times and its every line, and the site's own labels unless `labels` is
 * false. A tag's quote is looked for in it without the labels, so a site's
 * keyword never grounds a tag. Pure.
 */
export function describedRecipe(recipe: ScrapedRecipe, { labels = true }: { labels?: boolean } = {}): string {
  const lines = [`Name: ${recipe.name}`];
  if (recipe.description.trim() !== "") lines.push(`Description: ${recipe.description}`);
  if (recipe.prepMinutes !== null || recipe.cookMinutes !== null) lines.push(`Prep: ${recipe.prepMinutes ?? "?"} min, cook: ${recipe.cookMinutes ?? "?"} min`);
  if (labels && recipe.tags.length > 0) lines.push(`The site's own labels: ${recipe.tags.join(", ")}`);
  for (const part of recipe.parts) {
    lines.push("", part.name === "" ? "INGREDIENTS:" : `${part.name.toUpperCase()} INGREDIENTS:`, ...part.ingredients.map((line) => `- ${line}`));
    if (part.steps.length > 0)
      lines.push(part.name === "" ? "METHOD:" : `${part.name.toUpperCase()} METHOD:`, ...part.steps.map((step, i) => `${i + 1}. ${step}`));
  }
  return lines.join("\n");
}

/**
 * What the model is asked: each layer with its values and what it means, the
 * household's tags to choose from, and the recipe. The rule throughout is the
 * one the household gave: an empty layer is better
 * than a wrong one, because Check shows what is said and a wrong value has
 * to be noticed to be taken off. Pure.
 */
export function describePrompt(recipe: ScrapedRecipe, knownTags: readonly string[]): string {
  return [...dishRules(knownTags), "- Answer with the JSON only.", "", "RECIPE:", describedRecipe(recipe)].join("\n");
}

/** What the dish is asked about, layer by layer, then the household's tags. Pure. */
export function dishRules(knownTags: readonly string[]): string[] {
  return [
    "Say what kind of dish the recipe below is, by choosing from fixed lists, and answer with JSON matching the schema. Each field is a list, and any list may be empty. Leave a list empty rather than guess: a wrong answer is worse than none.",
    "",
    ...DESCRIBED_LAYERS.flatMap((layer) => [`- \`${layer}\` (${LAYER_NAMES[layer]}): ${LAYER_RULES[layer]}`, `  Values: ${layerList(layer)}.`]),
    "",
    knownTags.length > 0
      ? `- \`tags\`: the household's own tags that the recipe itself plainly says, each copied exactly from this list: ${knownTags.join(", ")}. With each, \`quote\` is the words of the recipe below that say it, copied exactly (a few words from its name, description, times, a line or a step). A tag needs such words: a tag naming what the dish is (a curry, pasta) when the recipe names it; quick only when the times line shows prep and cook together at 30 minutes or less; make ahead, freezer or lunchbox only when the recipe says it keeps, freezes or can be made ahead. No words in the recipe say who a dish is for or when the household eats it (kids, weeknight, entertaining), so those are not chosen unless the recipe says them outright. Most recipes have one tag or none.`
      : "- `tags`: always an empty list.",
  ];
}

/** The answer as parsed before the lists are applied: strings, so one unknown value drops alone rather than failing the answer. */
const layerAnswer = z.array(z.string()).default([]);
export const dishAnswerSchema = z.object({
  course: layerAnswer,
  meal: layerAnswer,
  cuisine: layerAnswer,
  diet: layerAnswer,
  mainIngredient: layerAnswer,
  method: layerAnswer,
  season: layerAnswer,
  tags: z.array(z.object({ tag: z.string(), quote: z.string() })).default([]),
}) satisfies z.ZodType<Record<DescribedLayer, string[]> & { tags: { tag: string; quote: string }[] }>;

/** The shortest quote that can ground a tag: "a" or "30" would be found in almost any recipe. */
const MIN_QUOTE = 4;

/** Text as a quote is looked for in it: lower case, accents and punctuation set aside, one space between words. Pure. */
function quoteKey(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/**
 * The model's answer as a `Description`: each layer's values that are on its
 * list, week never, and each tag that the household has, under its spelling,
 * whose quote is words `recipe` really holds.
 * Throws `ImportError` when the answer is not the JSON asked for. Pure.
 */
export function parseDescription(content: string, knownTags: readonly string[], recipe: ScrapedRecipe): Description {
  const read = readJsonAnswer(content, dishAnswerSchema, "description", "nothing was chosen");
  if (!read.ok) throw new ImportError("malformed", read.message);
  return dishOf(read.value, knownTags, recipe);
}

/** What stands of the answer: the values on the lists, and the tags the recipe's own words say. Pure. */
export function dishOf(answer: z.output<typeof dishAnswerSchema>, knownTags: readonly string[], recipe: ScrapedRecipe): Description {
  const facets = Object.fromEntries(
    DESCRIBED_LAYERS.map((layer) => [layer, answer[layer].filter((value) => (FACET_VALUES[layer] as readonly string[]).includes(value))])
  );
  const byKey = new Map(knownTags.map((name) => [tagKey(name), name]));
  // A tag stands only on whole words the recipe itself has, not the site's labels: the model's word for it is not enough.
  const said = ` ${quoteKey(describedRecipe(recipe, { labels: false }))} `;
  const grounded = answer.tags.filter(({ quote }) => {
    const key = quoteKey(quote);
    return key.length >= MIN_QUOTE && said.includes(` ${key} `);
  });
  const tags = [...new Set(grounded.flatMap(({ tag }) => byKey.get(tagKey(tag)) ?? []))];
  return { facets: facetsSchema.parse(facets), tags };
}
