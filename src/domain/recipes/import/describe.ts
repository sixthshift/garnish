// What a recipe is, as the model reads it whole: its facets from the fixed
// lists and the household's own tags that fit. It is one part of the whole reading (src/server/ai/interpretPrompt.ts); what
// it answers is checked against those lists, and anything not on them is dropped.

import { z } from "zod";
import { FACET_VALUES, type FacetLayer, type Facets, facetsSchema, LAYER_NAMES } from "../recipe";
import { tagKey } from "../reference";

/** What the model says the recipe is: facets from the lists, and tags the household already has, under its spelling. */
export type Description = { facets: Facets; tags: string[] };

/**
 * The layers the model is asked about: all but week, which only the household
 * knows (a 40-minute roast can be a Sunday ritual).
 */
export const DESCRIBED_LAYERS = ["course", "meal", "cuisine", "diet", "mainIngredient", "method", "season"] as const satisfies readonly FacetLayer[];
type DescribedLayer = (typeof DESCRIBED_LAYERS)[number];

/**
 * The answer's shape for the request's `response_format`: each layer an array
 * of its own values, so a provider that honours the schema cannot answer a
 * value the app does not know. Each tag comes with the words of the recipe
 * that say it, which `dishOf` looks for in the recipe; the tag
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
        items: { type: "string" },
      },
    },
  } as const;
}

/** What a layer's values alone do not say, in the words the model is given. */
const LAYER_RULES: { readonly [L in DescribedLayer]?: string } = {
  course: "Something made to go into another dish is that (sauce, condiment, spice-mix, stock, dough), not a main.",
  diet: "Only when every ingredient plainly allows it: mind fish sauce, stock, soy sauce and beer.",
  mainIngredient: "What it is built around, not what seasons it.",
  method: "What it is really cooked with.",
  season: "Only for a dish plainly of one.",
};

/**
 * What the dish is asked about, layer by layer, then the household's tags. The
 * rule throughout is the one the household gave: an empty layer is better than
 * a wrong one, because a wrong value has to be noticed to be taken off. Pure.
 */
export function dishRules(knownTags: readonly string[]): string[] {
  return [
    "- dish: what kind of dish it is, judged from the recipe and not from the site's labels. Any list may be empty, and an empty one is better than a wrong one.",
    ...DESCRIBED_LAYERS.map((layer) => `    ${layer}: ${FACET_VALUES[layer].join(", ")}.${LAYER_RULES[layer] === undefined ? "" : ` ${LAYER_RULES[layer]}`}`),
    knownTags.length > 0
      ? `    tags: any of the household's own that fit, copied exactly: ${knownTags.join(", ")}. Who it is for and when it is eaten are the household's to say, unless the author does.`
      : "    tags: always an empty list.",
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
  tags: layerAnswer,
}) satisfies z.ZodType<Record<DescribedLayer | "tags", string[]>>;

/**
 * The model's answer as a `Description`: each layer's values that are on its
 * list, week never, and each tag that the household has, under its spelling. Pure.
 */
export function dishOf(answer: z.output<typeof dishAnswerSchema>, knownTags: readonly string[]): Description {
  const facets = Object.fromEntries(
    DESCRIBED_LAYERS.map((layer) => [layer, answer[layer].filter((value) => (FACET_VALUES[layer] as readonly string[]).includes(value))])
  );
  const byKey = new Map(knownTags.map((name) => [tagKey(name), name]));
  const tags = [...new Set(answer.tags.flatMap((tag) => byKey.get(tagKey(tag)) ?? []))];
  return { facets: facetsSchema.parse(facets), tags };
}

const layerLabel = (layer: DescribedLayer, value: string) => `${LAYER_NAMES[layer].toLowerCase()}: ${value}`;
const tagLabel = (tag: string) => `tag: ${tag}`;

/** Everything a description says of a dish, a label each, as the second reader is shown it: "diet: vegetarian", "tag: Curry". Pure. */
export function labelsOf({ facets, tags }: Description): string[] {
  return [...DESCRIBED_LAYERS.flatMap((layer) => facets[layer].map((value) => layerLabel(layer, value))), ...tags.map(tagLabel)];
}

/** A description without the labels the second reader said are wrong. An empty layer is better than a wrong one, so they are not asked about again. Pure. */
export function withoutLabels({ facets, tags }: Description, wrong: readonly string[]): Description {
  const off = new Set(wrong.map((label) => label.trim().toLowerCase()));
  const stays = (label: string) => !off.has(label.toLowerCase());
  const kept = Object.fromEntries(DESCRIBED_LAYERS.map((layer) => [layer, facets[layer].filter((value) => stays(layerLabel(layer, value)))]));
  return { facets: facetsSchema.parse({ ...facets, ...kept }), tags: tags.filter((tag) => stays(tagLabel(tag))) };
}
