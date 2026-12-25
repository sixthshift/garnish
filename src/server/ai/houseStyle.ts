// A saved recipe put in the house style with nobody to look at it first: what an assistant imports, writes or rewords
// over the MCP connector, where the restyle is trusted to need no edits. A second reading by the model is the safety net: a rewrite that loses
// or changes something the recipe says is not written, and the author's version stays. It runs in the background,
// since a restyle can take minutes and an assistant's call should not wait on it.

import recipes from "../../db/models/recipe/repo";
import { formatIngredient } from "../../domain/recipes/ingredient";
import type { Recipe } from "../../domain/recipes/recipe";
import { isSerious } from "../../domain/recipes/style";
import diagnostics from "../core/diagnostics";
import { recipeImageRefs, releaseImages } from "../core/imageRefs";
import type { AiClient } from "./client";
import { authorOriginal, type RestyleResult, refusedCheckReport, runRestyle } from "./restyle";
import { partsWithSteps } from "./restylePrompt";

/** What `styleSaved` did: the recipe as stored in the house style, or why it was left as it was. `changed` is when somebody changed its method meanwhile, so that it is worth running again. */
export type HouseStyled = { styled: true; recipe: Recipe } | { styled: false; reason: string; changed?: true };

/** How many findings a refusal names, so the sentence stays readable. */
const NAMED = 3;

/** Why a recipe cannot be styled before a model is asked; null when it can. */
export function cannotStyle(ai: AiClient, recipe: Pick<Recipe, "parts">): string | null {
  if (!ai.configured()) return "Garnish has no model set up, so it is kept as its author wrote it.";
  if (partsWithSteps(recipe.parts).length === 0) return "It has no steps, so there is nothing to put in it.";
  return null;
}

/**
 * What a restyle reads and writes over: the parts, each line and step in order
 * as it reads, and the equipment and keeping. A save that leaves this as it was
 * (a rating, a photo, tags, the name) leaves a restyle of it good, since the
 * restyle writes nothing else. Pure.
 */
export function methodOf({ parts, equipment, keeping }: Recipe): string {
  return JSON.stringify([
    parts.map((part) => [
      part.name,
      part.ingredients.map((row) => [formatIngredient(row), row.originalText, row.note, row.definition?.name ?? null]),
      part.steps.map(({ title, text, summary, actions }) => [title, text, summary, actions]),
    ]),
    equipment,
    keeping,
  ]);
}

/** Whether some of a recipe's steps are in the form and some in words: it was put in the form, and somebody has reworded or added a step since. Pure. */
function partlyInWords(recipe: Recipe): boolean {
  const steps = recipe.parts.flatMap((part) => part.steps);
  return steps.some((step) => step.actions !== null) && steps.some((step) => step.actions === null && step.text.trim() !== "");
}

/** Why a form is not to be written with nobody to look at it, recorded in Diagnostics when something was found in it; null when it passed. */
export function refusal(recipeName: string, model: string, result: RestyleResult): string | null {
  if (result.check.ok) return null;
  const flagged = refusedCheckReport(recipeName, model, result);
  if (flagged) diagnostics.record(flagged);
  if (result.check.unread !== null) return `The rewrite could not be checked against the original, so it is kept as it was: ${result.check.unread}`;
  const said = result.check.findings
    .filter(isSerious)
    .slice(0, NAMED)
    .map(({ problem }) => problem);
  return `The rewrite lost or changed something the recipe says, so it is kept as it was. ${said.join(" ")}`;
}

/**
 * Fill a saved recipe's form and, when it reads as the author's recipe does and nobody changed the recipe's method meanwhile, write it as an
 * accepted restyle would be: the author's parts kept to go back to, the steps
 * linked again, the recipe stamped as restyled. A rewrite with something serious found in it is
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
  const refused = cannotStyle(ai, recipe);
  if (refused !== null) return { styled: false, reason: refused };

  let result: Awaited<ReturnType<typeof runRestyle>>;
  const author = edited || partlyInWords(recipe) ? null : authorOriginal(recipe, recipes.ref(id).authorParts(), recipes.ref(id).authorLists());
  try {
    result = await runRestyle(recipe, { ai, author });
  } catch (cause) {
    return { styled: false, reason: `The restyle could not be run: ${cause instanceof Error ? cause.message : String(cause)}` };
  }

  // The restyle took minutes: a change made to the method meanwhile wins, and the rewrite of the copy before it is dropped.
  const now = recipes.getById(id);
  if (!now) return { styled: false, reason: "The recipe was deleted while it was being styled." };
  // Somebody at the Style page settled it: they saved a form of their own, or put the author's version back.
  if (now.restyledAt !== recipe.restyledAt)
    return { styled: false, reason: "The recipe was restyled or restored by hand while it was being styled, so that was kept." };
  if (methodOf(now) !== methodOf(recipe))
    return { styled: false, reason: "The recipe was changed while it was being styled, so the change was kept.", changed: true };

  const doubt = refusal(recipe.name, ai.model("restyle"), result);
  if (doubt !== null) return { styled: false, reason: doubt };

  const stored = recipes.ref(id).restyle(result.parts, result);
  if (!stored) return { styled: false, reason: "The recipe was deleted while it was being styled." };
  releaseImages(recipeImageRefs(now));
  return { styled: true, recipe: stored };
}

/** One restyle under way: the method it read, whether it is over an edit, whether to run again because it was asked for over a changed one, and whether an import is still being read whole. */
type Pass = { reads: string | undefined; edited: boolean; again: boolean; reading: boolean };

/** The restyles running now, by recipe id. */
const running = new Map<string, Pass>();

/** The latest restyle started for each recipe, running or settled, so it can be waited on after the call that started it; the oldest dropped past `KEPT`. */
const latest = new Map<string, Promise<HouseStyled>>();
const KEPT = 50;

const methodNow = (id: string) => {
  const recipe = recipes.getById(id);
  return recipe ? methodOf(recipe) : undefined;
};

/** Whether a recipe is being read whole or put in the form now, and whether that is over an edit. */
export function underWay(id: string): "reading" | "styling" | "refilling" | null {
  const pass = running.get(id);
  if (!pass) return null;
  return pass.edited ? "refilling" : pass.reading ? "reading" : "styling";
}

/**
 * Start `styleSaved` without waiting for it: "started", or "running" when this
 * recipe's is already under way. One that ends to find the method changed under
 * it, whoever changed it, is dropped and runs once more over the recipe as it
 * then stands, held to that and not to the author's words: once for each time
 * it finds a change, so it stops when the changes do. Nothing else runs one
 * again: a restyle that fails is left. `read` goes first, an import's reading
 * of the whole recipe (`readSaved`), and the form is filled by itself only when
 * that could not answer (null) or found the recipe changed under it. A recipe left as it was for any reason but a flagged check (which
 * records its own) is recorded in Settings › Diagnostics, since nobody is
 * waiting to be told.
 */
export function styleInBackground(
  id: string,
  ai: AiClient,
  { edited = false, read }: { edited?: boolean; read?: () => Promise<HouseStyled | null> } = {}
): "started" | "running" {
  const under = running.get(id);
  if (under) {
    under.edited ||= edited;
    under.again ||= methodNow(id) !== under.reads;
    return under.again ? "started" : "running";
  }
  const pass: Pass = { reads: methodNow(id), edited, again: false, reading: read !== undefined };
  const run = async () => {
    if (read) {
      const first = await read();
      pass.reading = false;
      if (first && (first.styled || !first.changed)) return first;
      pass.edited ||= first !== null;
    }
    let result: HouseStyled;
    do {
      pass.again = false;
      pass.reads = methodNow(id);
      result = await styleSaved(id, ai, pass.edited);
      if (!result.styled && result.changed) Object.assign(pass, { again: true, edited: true });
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
