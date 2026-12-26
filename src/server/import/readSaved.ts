// An assistant's import read whole after its call has been answered: the same question, sums and fresh review as the
// import screen's (src/server/ai/interpret.ts), written over the page's own words that were saved first. Nobody looks at it
// before it is written, so a method the review still objects to is not, and the author's stays.

import recipes from "../../db/models/recipe/repo";
import tags from "../../db/models/tag/repo";
import { type ImportedRecipe, readWhole } from "../../domain/recipes/import";
import { type FacetLayer, type Facets, type Recipe, recipeInputSchema } from "../../domain/recipes/recipe";
import { type AiClient, AiError } from "../ai/client";
import { type HouseStyled, methodOf, refusal } from "../ai/houseStyle";
import { interpret } from "../ai/interpret";
import diagnostics from "../core/diagnostics";
import { currentVocabulary, documentOfRead } from "./save";

/** The recipe's layers with the model's in each one that is empty, but for those the assistant `given` itself. Pure. */
function withLayers(now: Facets, said: Facets | undefined, given: readonly FacetLayer[]): Facets {
  if (said === undefined) return now;
  const layers = (Object.keys(now) as FacetLayer[]).map((layer) => [layer, given.includes(layer) || now[layer].length > 0 ? now[layer] : said[layer]]);
  return Object.fromEntries(layers) as Facets;
}

/** Whether anybody has touched what the reading would write over: a line, a step, a step's photo, or the form itself. Pure. */
const touched = (before: Recipe, now: Recipe) =>
  methodOf(before) !== methodOf(now) || before.restyledAt !== now.restyledAt || now.parts.some((part) => part.steps.some((step) => step.image !== null));

/**
 * Read `found`, the page the recipe `id` was saved from, and write what the
 * model makes of it: the lines with their definitions, the parts, what the dish is,
 * and the method in the form with the author's kept behind it, their notes shared out in it. A line or a step
 * changed meanwhile wins over the reading, which then leaves only the labels.
 *
 * Null when the model could not answer: the lines are then as a save with no
 * model leaves them, and the method is still to be put in the form. Never throws.
 */
export async function readSaved(id: string, found: ImportedRecipe, { ai, given }: { ai: AiClient; given: readonly FacetLayer[] }): Promise<HouseStyled | null> {
  const before = recipes.getById(id);
  if (!before) return { styled: false, reason: "The recipe is no longer here." };
  const known = tags.list();
  const vocabulary = currentVocabulary();
  const read = await readWhole(found, {
    aiAvailable: true,
    vocabulary,
    read: async () => null,
    interpret: (recipe) =>
      interpret(recipe, { ...vocabulary, tags: known.map((tag) => tag.name) }, { ai }).catch((cause: unknown) => {
        const why = cause instanceof AiError || cause instanceof Error ? cause.message : String(cause);
        diagnostics.record({
          source: "ai",
          level: "warning",
          name: "import",
          message: `An assistant's import was not read whole: ${why}`,
          detail: { recipe: id },
        });
        return null;
      }),
  });

  const now = recipes.getById(id);
  if (!now) return { styled: false, reason: "The recipe was deleted while it was being read." };
  const changed = touched(before, now);
  try {
    const { recipe, url } = read.imported;
    const parts = changed
      ? now.parts
      : documentOfRead({ scraped: { ...recipe, tags: [] }, sourceUrl: url, rows: read.rows, ownTags: false }, currentVocabulary()).doc.parts;
    const said = known.filter((tag) => read.description?.tags.includes(tag.name) && !now.tags.some((own) => own.id === tag.id));
    recipes
      .ref(id)
      .replace(recipeInputSchema.parse({ ...now, parts, tags: [...now.tags, ...said], facets: withLayers(now.facets, read.description?.facets, given) }));
    if (changed) return { styled: false, reason: "The recipe was changed while it was being read, so the change was kept.", changed: true };
    if (read.interpreted === null) return null;

    const { form } = read.interpreted;
    if (form.parts.every((part) => part.steps.length === 0)) return { styled: false, reason: "It has no steps, so there is nothing to put in it." };
    const doubt = refusal(now.name, ai.model("import"), form);
    if (doubt !== null) return { styled: false, reason: doubt };
    // A note written meanwhile is kept, and the author's with it, rather than what the reading left of them.
    const noted = JSON.stringify(before.notes) !== JSON.stringify(now.notes);
    const stored = recipes.ref(id).restyle(form.parts, noted ? { ...form, notes: undefined } : form);
    return stored ? { styled: true, recipe: stored } : { styled: false, reason: "The recipe was deleted while it was being read." };
  } catch (cause) {
    return { styled: false, reason: `What the model read could not be saved: ${cause instanceof Error ? cause.message : String(cause)}` };
  }
}
