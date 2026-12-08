// A saved recipe put in the house style with nobody to look at it first: the MCP connector's import, where the
// household's restyle prompt is trusted to need no edits. Its facts check is the safety net: a rewrite that loses
// or changes something the recipe says is not written, and the author's version stays. It runs in the background,
// since a restyle can take minutes and an assistant's call should not wait on it (decisions.md row 255).

import recipes from "../../db/models/recipe/repo";
import styleRules from "../../db/models/style/repo";
import type { Recipe } from "../../domain/recipes/recipe";
import diagnostics from "../core/diagnostics";
import { recipeImageRefs, releaseImages } from "../core/imageRefs";
import type { AiClient } from "./client";
import { authorOriginal, refusedCheckReport, runRestyle } from "./restyle";

/** What `styleSaved` did: the recipe as stored in the house style, or why it was left as it was. */
export type HouseStyled = { styled: true; recipe: Recipe } | { styled: false; reason: string };

/** How many of a check's findings a refusal names, so the sentence stays readable. */
const NAMED = 3;

/** The enabled house-style statements' texts, in the guide's order. */
function enabledRules(): string[] {
  return styleRules
    .list()
    .filter((rule) => rule.enabled)
    .map((rule) => rule.text);
}

/** Why a recipe cannot be styled before a model is asked; null when it can. */
export function cannotStyle(ai: AiClient): string | null {
  if (!ai.configured()) return "garnish has no model set up, so it is kept as its author wrote it.";
  if (enabledRules().length === 0) return "The household has no house style statements turned on.";
  return null;
}

/**
 * Rewrite a saved recipe with the house style's enabled statements and, when
 * the facts check passes and nobody saved the recipe meanwhile, write it as an
 * accepted restyle would be: the author's parts kept to go back to, the steps
 * linked again, the recipe stamped as restyled. A rewrite the check flags is
 * not written. Never throws: the answer says why a recipe was left as it was.
 */
export async function styleSaved(id: string, ai: AiClient): Promise<HouseStyled> {
  const recipe = recipes.getById(id);
  if (!recipe) return { styled: false, reason: "The recipe is no longer here." };
  const refused = cannotStyle(ai);
  if (refused !== null) return { styled: false, reason: refused };

  let result: Awaited<ReturnType<typeof runRestyle>>;
  try {
    result = await runRestyle(recipe, enabledRules(), { ai, author: authorOriginal(recipe, recipes.ref(id).authorParts()) });
  } catch (cause) {
    return { styled: false, reason: `The restyle could not be run: ${cause instanceof Error ? cause.message : String(cause)}` };
  }
  if (!result.check.ok) {
    const flagged = refusedCheckReport(recipe.name, ai.model("restyle"), result);
    if (flagged) diagnostics.record(flagged);
    const { check } = result;
    const lost = [...check.missingFacts, ...check.missingFoods, ...check.missingConditions].slice(0, NAMED);
    const said = lost.length > 0 ? ` (missing: ${lost.map((item) => `"${item}"`).join(", ")})` : "";
    return { styled: false, reason: `The rewrite lost or changed something the recipe says${said}, so it is kept as it was.` };
  }

  // The restyle took minutes: a save made meanwhile wins, and the rewrite of the copy before it is dropped.
  const now = recipes.getById(id);
  if (!now) return { styled: false, reason: "The recipe was deleted while it was being styled." };
  if (now.updatedAt !== recipe.updatedAt) return { styled: false, reason: "The recipe was changed while it was being styled, so the change was kept." };
  const stored = recipes.ref(id).restyle(result.parts);
  if (!stored) return { styled: false, reason: "The recipe was deleted while it was being styled." };
  releaseImages(recipeImageRefs(recipe));
  return { styled: true, recipe: stored };
}

/** The restyles running now, by recipe id. */
const running = new Map<string, Promise<HouseStyled>>();

/** The latest restyle started for each recipe, running or settled, so it can be waited on after the call that started it; the oldest dropped past `KEPT`. */
const latest = new Map<string, Promise<HouseStyled>>();
const KEPT = 50;

/**
 * Start `styleSaved` without waiting for it: "started", or "running" when this
 * recipe's is already under way. A recipe left as it was for any reason but a
 * flagged check (which records its own) is recorded in Settings › Diagnostics,
 * since nobody is waiting to be told.
 */
export function styleInBackground(id: string, ai: AiClient): "started" | "running" {
  if (running.has(id)) return "running";
  const work = styleSaved(id, ai)
    .then((result) => {
      if (!result.styled && !result.reason.startsWith("The rewrite lost"))
        diagnostics.record({
          source: "ai",
          level: "warning",
          name: "restyle",
          message: `An assistant's import was not styled: ${result.reason}`,
          detail: { recipe: id },
        });
      return result;
    })
    .finally(() => running.delete(id));
  running.set(id, work);
  latest.delete(id);
  latest.set(id, work);
  if (latest.size > KEPT) latest.delete(latest.keys().next().value!);
  return "started";
}

/** The latest background restyle of a recipe, running or done; undefined when none was started. For tests, and anything that must wait for it. */
export function styling(id: string): Promise<HouseStyled> | undefined {
  return latest.get(id);
}
