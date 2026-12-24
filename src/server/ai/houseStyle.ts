// A saved recipe put in the house style with nobody to look at it first: what an assistant imports, writes or rewords
// over the MCP connector, where the restyle is trusted to need no edits. Its facts check is the safety net: a rewrite that loses
// or changes something the recipe says is not written, and the author's version stays. It runs in the background,
// since a restyle can take minutes and an assistant's call should not wait on it.

import recipes from "../../db/models/recipe/repo";
import type { Recipe } from "../../domain/recipes/recipe";
import diagnostics from "../core/diagnostics";
import { recipeImageRefs, releaseImages } from "../core/imageRefs";
import type { AiClient } from "./client";
import { authorOriginal, refusedCheckReport, runRestyle } from "./restyle";

/** What `styleSaved` did: the recipe as stored in the house style, or why it was left as it was. */
export type HouseStyled = { styled: true; recipe: Recipe } | { styled: false; reason: string };

/** How many of a check's findings a refusal names, so the sentence stays readable. */
const NAMED = 3;

/** Why a recipe cannot be styled before a model is asked; null when it can. */
export function cannotStyle(ai: AiClient): string | null {
  if (!ai.configured()) return "Garnish has no model set up, so it is kept as its author wrote it.";
  return null;
}

/** Whether some of a recipe's steps are in the form and some in words: it was put in the form, and somebody has reworded or added a step since. Pure. */
function partlyInWords(recipe: Recipe): boolean {
  const steps = recipe.parts.flatMap((part) => part.steps);
  return steps.some((step) => step.actions !== null) && steps.some((step) => step.actions === null && step.text.trim() !== "");
}

/**
 * Fill a saved recipe's form and, when the facts check passes and nobody saved the recipe meanwhile, write it as an
 * accepted restyle would be: the author's parts kept to go back to, the steps
 * linked again, the recipe stamped as restyled. A rewrite the check flags is
 * not written. Never throws: the answer says why a recipe was left as it was.
 *
 * A recipe restyled before is held to its author's words, unless it was
 * `edited` since it was put in the form. Then it is held to itself as it
 * stands: what the edit added is not in the author's words and would be
 * flagged as invented, and what it took out would be flagged as lost. The
 * author's version is still the one kept.
 */
export async function styleSaved(id: string, ai: AiClient, edited = false): Promise<HouseStyled> {
  const recipe = recipes.getById(id);
  if (!recipe) return { styled: false, reason: "The recipe is no longer here." };
  const refused = cannotStyle(ai);
  if (refused !== null) return { styled: false, reason: refused };

  let result: Awaited<ReturnType<typeof runRestyle>>;
  const author = edited || partlyInWords(recipe) ? null : authorOriginal(recipe, recipes.ref(id).authorParts());
  try {
    result = await runRestyle(recipe, { ai, author });
  } catch (cause) {
    return { styled: false, reason: `The restyle could not be run: ${cause instanceof Error ? cause.message : String(cause)}` };
  }

  // The restyle took minutes: a save made meanwhile wins, and the rewrite of the copy before it is dropped.
  const now = recipes.getById(id);
  if (!now) return { styled: false, reason: "The recipe was deleted while it was being styled." };
  if (now.updatedAt !== recipe.updatedAt) return { styled: false, reason: "The recipe was changed while it was being styled, so the change was kept." };

  if (!result.check.ok) {
    const flagged = refusedCheckReport(recipe.name, ai.model("restyle"), result);
    if (flagged) diagnostics.record(flagged);
    const { check } = result;
    const lost = [...check.missingFacts, ...check.missingFoods, ...check.missingConditions].slice(0, NAMED);
    const said = lost.length > 0 ? ` (missing: ${lost.map((item) => `"${item}"`).join(", ")})` : "";
    return { styled: false, reason: `The rewrite lost or changed something the recipe says${said}, so it is kept as it was.` };
  }

  const stored = recipes.ref(id).restyle(result.parts, result);
  if (!stored) return { styled: false, reason: "The recipe was deleted while it was being styled." };
  releaseImages(recipeImageRefs(recipe));
  return { styled: true, recipe: stored };
}

/** One restyle under way: the save it read, whether it is over an edit, and whether to run again because the recipe was saved since. */
type Pass = { reads: string | undefined; edited: boolean; again: boolean };

/** The restyles running now, by recipe id. */
const running = new Map<string, Pass>();

/** The latest restyle started for each recipe, running or settled, so it can be waited on after the call that started it; the oldest dropped past `KEPT`. */
const latest = new Map<string, Promise<HouseStyled>>();
const KEPT = 50;

const savedAt = (id: string) => recipes.getById(id)?.updatedAt;

/** Whether a recipe is being put in the form again after an edit: a save made now drops that, so it has to be asked for again. */
export function refilling(id: string): boolean {
  return running.get(id)?.edited ?? false;
}

/**
 * Start `styleSaved` without waiting for it: "started", or "running" when this
 * recipe's is already under way. One under way over a copy saved over since
 * will be dropped, so asking then runs it once more over the recipe as it
 * stands when it ends. Nothing else runs one again: a restyle that fails is
 * left. A recipe left as it was for any reason but a flagged check (which
 * records its own) is recorded in Settings › Diagnostics, since nobody is
 * waiting to be told.
 */
export function styleInBackground(id: string, ai: AiClient, { edited = false }: { edited?: boolean } = {}): "started" | "running" {
  const under = running.get(id);
  if (under) {
    under.edited ||= edited;
    under.again ||= savedAt(id) !== under.reads;
    return under.again ? "started" : "running";
  }
  const pass: Pass = { reads: undefined, edited, again: false };
  const run = async () => {
    let result: HouseStyled;
    do {
      pass.again = false;
      pass.reads = savedAt(id);
      result = await styleSaved(id, ai, pass.edited);
    } while (pass.again);
    return result;
  };
  running.set(id, pass);
  const work = run()
    .then((result) => {
      if (!result.styled && !result.reason.startsWith("The rewrite lost"))
        diagnostics.record({
          source: "ai",
          level: "warning",
          name: "restyle",
          message: `An assistant's recipe was not put in the house style: ${result.reason}`,
          detail: { recipe: id },
        });
      return result;
    })
    .finally(() => running.delete(id));
  latest.delete(id);
  latest.set(id, work);
  if (latest.size > KEPT) latest.delete(latest.keys().next().value!);
  return "started";
}

/** The latest background restyle of a recipe, running or done; undefined when none was started. For tests, and anything that must wait for it. */
export function styling(id: string): Promise<HouseStyled> | undefined {
  return latest.get(id);
}
