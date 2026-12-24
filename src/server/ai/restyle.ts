import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import recipes from "../../db/models/recipe/repo";
import type { SourcePart } from "../../db/models/recipe/schema";
import { formatIngredient } from "../../domain/recipes/ingredient";
import { type Recipe, recipeInputSchema } from "../../domain/recipes/recipe";
import { checkHeld, type HeldTo, type RestyledRecipe } from "../../domain/recipes/restyle";
import { type OriginalPart, type RestyleCheck, type RestyledLists, restyledActionSchema, rowsInPlace } from "../../domain/recipes/style";
import diagnostics, { type DiagnosticReport } from "../core/diagnostics";
import { required } from "../core/errors";
import { notFoundMiddleware } from "../core/fn";
import { checkRecipeImages, recipeImageRefs, releaseImages } from "../core/imageRefs";
import { type AiClient, askModel } from "./client";
// This and the diagnostics import above are referenced only inside handlers,
// so Start drops both from the client build: the provider reads the model choices from the database,
// and it and diagnostics bring bun:sqlite, which throws in a browser.
import serverAi from "./provider";
import {
  parseRestyleAnswer,
  partsWithSteps,
  placeLines,
  promptParts,
  RESTYLE_JSON_SCHEMA,
  type RestyleAnswer,
  restylePrompt,
  revisePrompt,
  revisionProblems,
  type StylablePart,
} from "./restylePrompt";

/**
 * The recipe's parts as the check reads them: each ingredient row carrying the
 * line the page renders, so a quantity the rewrite moved out of a step's text
 * is still found in the document it moved into. The line is without its note,
 * which the answer writes afresh and so can lose. Only what the check reads is
 * kept, since the Style page is sent it to check a retyped step against. Pure.
 */
function checkedParts(parts: readonly StylablePart[]): OriginalPart[] {
  return parts.map((part) => ({
    name: part.name,
    ingredients: part.ingredients.map((row) => ({
      food: row.food && { name: row.food.name, pluralName: row.food.pluralName },
      originalText: row.originalText,
      note: row.note,
      line: formatIngredient({ ...row, note: "" }).trim() || row.originalText,
    })),
    steps: part.steps.map(({ title, text, summary }) => ({ title, text, summary })),
  }));
}

/** A recipe the restyle can read: its parts, and the equipment and keeping it has where there are any. */
export type StylableRecipe = { parts: readonly StylablePart[] } & Partial<RestyledLists>;

/**
 * What a rewrite of `recipe` is held to: the author's parts where there are
 * any, else its own, and every equipment and keeping line of either. A restyle
 * writes both lists afresh, and one the household added since the first is in
 * the recipe alone. Pure.
 */
function heldToOf(recipe: StylableRecipe, author: AuthorOriginal | null): HeldTo {
  const listed = [recipe, author?.lists].flatMap((lists) => [...(lists?.equipment ?? []), ...(lists?.keeping ?? [])]);
  const lines = [...new Set(listed.map((line) => line.trim()).filter((line) => line !== ""))];
  return { parts: checkedParts((author ?? recipe).parts), places: author?.places ?? null, lines };
}

/** The author's recipe a restyled one is held to: its parts, where each row stands in them, and its equipment and keeping, null when it kept none. */
type AuthorOriginal = { parts: StylablePart[]; places: number[]; lists: RestyledLists | null };

/**
 * What a rewrite is checked against when the recipe was restyled before: the
 * author's parts, as `source_parts` kept them, holding every row the recipe
 * has now — a kept row by id with the author's note, a row added since at the
 * end of the author's last part with its own — and `places`, each row's place
 * in that layout by its place in the recipe as it stands (what an answer
 * names). So a second restyle is held to the author's words, not to
 * the last rewrite's. Null when there is nothing kept. Pure.
 */
export function authorOriginal(
  recipe: { parts: readonly StylablePart[] },
  kept: readonly SourcePart[] | null,
  lists: RestyledLists | null = null
): AuthorOriginal | null {
  if (kept === null || kept.length === 0) return null;
  const current = recipe.parts.flatMap((part) => part.ingredients);
  const byId = new Map(current.flatMap((row) => (row.id === undefined ? [] : [[row.id, row] as const])));
  const placed = new Set<string>();
  const parts: StylablePart[] = kept.map((entry) => ({
    name: entry.name,
    ingredients: entry.rows.flatMap((rowId, i) => {
      const row = byId.get(rowId);
      if (row === undefined || placed.has(rowId)) return [];
      placed.add(rowId);
      return [{ ...row, note: entry.notes[i] ?? row.note }];
    }),
    steps: entry.steps.map((step) => ({ ...step, actions: step.actions ?? null, ingredientIds: [], image: null })),
  }));
  const added = current.filter((row) => row.id === undefined || !placed.has(row.id));
  parts[parts.length - 1]!.ingredients.push(...added);
  // A saved recipe's rows all have ids, which is what a restyle is run on.
  const at = new Map(parts.flatMap((part) => part.ingredients).map((row, i) => [row.id, i] as const));
  return { parts, places: current.map((row) => at.get(row.id) ?? -1), lists };
}

/** How many times a rewrite the checks still find something in is sent back. */
export const MAX_REVISIONS = 3;

/**
 * How long one call may take, the first or a revision: each writes the whole
 * form. It is three minutes, not the minute every other call has
 * (`AI_TIMEOUT_MS`), because a form is long: the household's longest recipe
 * came back as 10 KB of JSON, some 3,000 tokens, which a slow model writes at
 * 20 to 40 a second. A recipe twice as long still fits at 40.
 */
export const RESTYLE_TIMEOUT_MS = 180_000;

/** How long a restyle may run in all, first call and revisions: a slow first form and one revision of it, or a fast model's four calls. A revision gets what is left. */
export const RESTYLE_BUDGET_MS = 2 * RESTYLE_TIMEOUT_MS;

/** The least time worth starting a revision with: a whole form is written again, which a middling model does in a minute. */
const LEAST_REVISION_MS = 60_000;

/**
 * One time the rewrite was sent back: what it was asked to fix, whether the
 * revision was better and taken, and, when there was no revision to weigh,
 * why — it failed, timed out, or there was no time left to ask.
 */
export type RestyleRevision = { problems: string[]; taken: boolean; failed?: string };

/**
 * What `runRestyle` hands back: the form — the parts, each step its label and
 * actions with the words they print, and the recipe's equipment and keeping —
 * and the check over what it prints. `revisions` is each time the rewrite was sent back, in order; absent when
 * the first rewrite was clean. Nothing is written.
 */
export type RestyleResult = RestyledRecipe & { check: RestyleCheck; revisions?: RestyleRevision[] };

/** A result with what it was checked against, so the Style page can run the same check again over what Save would write. */
export type RestyleAnswered = RestyleResult & { heldTo: HeldTo };

/**
 * How bad a check is, for choosing between a rewrite and its revision: each
 * thing lost or invented outweighs everything that only reads wrong, since
 * those change what the cook does. Pure.
 */
export function checkWeight(check: RestyleCheck): number {
  const changed =
    check.missingFacts.length +
    check.missingFoods.length +
    check.missingConditions.length +
    check.addedConditions.length +
    check.missingLines.length +
    (check.rowMismatch ? 1 : 0);
  return changed * 100 + check.issues.filter((issue) => issue.kind !== "imperial").length;
}

/**
 * One restyle: one prompt, one answer, the pairing verified, the facts and
 * reading checks over it; and while the checks find something, the rewrite
 * sent back with the list, each revision kept only if it is better, up to
 * `MAX_REVISIONS` times. The result is returned whether or not the check passed, because a failed check
 * is something the household is shown, not an error. Every part is sent, so
 * the model reads the whole recipe, ingredients included, whichever part holds
 * them.
 */
export async function runRestyle(
  recipe: StylableRecipe,
  options: {
    ai: AiClient;
    model?: string;
    now?: () => number;
    /** The author's recipe to check the rewrite against, when it is not `recipe` itself (`authorOriginal`). */
    author?: AuthorOriginal | null;
  }
): Promise<RestyleAnswered> {
  const { ai, model = ai.model("restyle"), now = Date.now, author = null } = options;
  const started = now();
  const { equipment = [], keeping = [] } = recipe;
  const heldTo = heldToOf(recipe, author);
  const original = heldTo.parts;
  const checked = (form: RestyledRecipe) => ({ ...form, check: checkHeld(heldTo, form), heldTo });
  if (partsWithSteps(recipe.parts).length === 0) {
    // A recipe with no steps at all has nothing to rewrite: the answer is the recipe, and the model is not called.
    const inPlace = rowsInPlace(recipe.parts);
    const parts = recipe.parts.map((part, p) => ({ name: part.name, rows: inPlace[p]!, notes: part.ingredients.map((row) => row.note), steps: [] }));
    return checked({ parts, equipment, keeping });
  }
  const shown = { parts: promptParts(recipe.parts), equipment, keeping };
  const ask = (prompt: string, schemaName: string, timeoutMs = RESTYLE_TIMEOUT_MS) =>
    askModel(ai, { prompt, schema: RESTYLE_JSON_SCHEMA, schemaName, model, timeoutMs });
  const read = (answer: RestyleAnswer) => checked({ ...answer, parts: placeLines(recipe.parts, answer.parts) });

  let answered = parseRestyleAnswer(await ask(restylePrompt(shown), "restyle"));
  let best = read(answered);
  let problems = revisionProblems(best.check, original);
  if (problems.length === 0) return best;

  // The checks found something: the rewrite goes back with the list, again while each revision is better and something
  // is still found, up to MAX_REVISIONS times and inside RESTYLE_BUDGET_MS. A revision that fails, or is no better,
  // ends it with the best so far.
  const revisions: RestyleRevision[] = [];
  while (problems.length > 0 && revisions.length < MAX_REVISIONS) {
    const left = RESTYLE_BUDGET_MS - (now() - started);
    if (left < LEAST_REVISION_MS) {
      revisions.push({ problems, taken: false, failed: "No time left to send it back again." });
      break;
    }
    let next: RestyleAnswer;
    let revised: typeof best;
    try {
      next = parseRestyleAnswer(await ask(revisePrompt({ recipe: shown, answer: answered, problems }), "restyle-revise", Math.min(RESTYLE_TIMEOUT_MS, left)));
      revised = read(next);
    } catch (cause) {
      revisions.push({ problems, taken: false, failed: cause instanceof Error ? cause.message : String(cause) });
      break;
    }
    const better = checkWeight(revised.check) < checkWeight(best.check);
    revisions.push({ problems, taken: better });
    if (!better) break;
    answered = next;
    best = revised;
    problems = revisionProblems(best.check, original);
  }
  return { ...best, revisions };
}

/**
 * A restyle whose facts check failed, as a warning for Settings › Diagnostics:
 * not an error — the household is shown the result and chooses — but the
 * report is what explains "the restyle failed" afterwards. Null when the check
 * passed. Pure.
 */
export function refusedCheckReport(recipeName: string, model: string, result: RestyleResult): DiagnosticReport | null {
  if (result.check.ok) return null;
  return {
    source: "ai",
    level: "warning",
    name: "restyle",
    message: `The facts check flagged the rewrite of "${recipeName}"`,
    detail: { recipe: recipeName, model, check: { ...result.check, parts: result.check.parts.filter((part) => !part.ok) } },
  };
}

// --- Server functions ------------------------------------------------------

export const RestyleStepsInput = z.object({
  /** The recipe's id, not its slug: the sheet already holds the loaded recipe. */
  id: z.string().min(1),
});

/**
 * Fill a recipe's form. Nothing is written: the caller gets the form and the check and decides what to keep. A recipe
 * restyled before is checked against the author's recipe (`source_parts`),
 * not the last rewrite. The answer carries the `updatedAt` of the recipe it was
 * made from, which `applyRestyle` takes back, and its slug, since a rename
 * moves the page.
 */
export const restyleSteps = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(RestyleStepsInput)
  .handler(async ({ data }): Promise<RestyleAnswered & Pick<Recipe, "slug" | "updatedAt">> => {
    const recipe = required(recipes.getById(data.id), "recipe", data.id);
    const author = authorOriginal(recipe, recipes.ref(data.id).authorParts(), recipes.ref(data.id).authorLists());
    const result = await runRestyle(recipe, { ai: serverAi, author });
    // Inside the handler, as every use of serverAi and diagnostics here is, so the client build drops both.
    const flagged = refusedCheckReport(recipe.name, serverAi.model("restyle"), result);
    if (flagged) diagnostics.record(flagged);
    return { ...result, slug: recipe.slug, updatedAt: recipe.updatedAt };
  });

export const RestyleDraftInput = z.object({
  /** The recipe as the import would create it: nothing is stored yet, so there is no id to name. */
  doc: recipeInputSchema,
});

/**
 * The same rewrite over an import that is not saved yet, so the Style stage
 * comes before Save and a recipe lands in the library already in the house
 * style. Nothing is written.
 */
export const restyleDraft = createServerFn({ method: "POST" })
  .validator(RestyleDraftInput)
  .handler(async ({ data }): Promise<RestyleAnswered> => {
    const result = await runRestyle(data.doc, { ai: serverAi });
    const flagged = refusedCheckReport(data.doc.name, serverAi.model("restyle"), result);
    if (flagged) diagnostics.record(flagged);
    return result;
  });

export const ApplyRestyleInput = z.object({
  /** The recipe's id, as `restyleSteps` takes it. */
  id: z.string().min(1),
  /**
   * The `updatedAt` `restyleSteps` answered with. The parts name the recipe's
   * rows by place, so over a recipe saved since they could put a note on
   * another ingredient: the save is refused with "This recipe changed
   * elsewhere — reload".
   */
  expectedUpdatedAt: z.string(),
  /**
   * The parts as the household accepted them, in the order they are to have:
   * the answer of `restyleSteps`, possibly with steps retyped on the Style
   * page, or the author's own layout. They replace the recipe's parts.
   */
  parts: z
    .array(
      z.object({
        name: z.string().default(""),
        /**
         * The rows this part holds, each by its place in the recipe's rows read
         * part by part from 0. Together the parts must hold every row once, or
         * the save is refused.
         */
        rows: z.array(z.number().int().min(0)).default([]),
        /** One note per entry of `rows`. */
        notes: z.array(z.string()).default([]),
        /** Each step's words, or the actions that print them with '' for the words; words sent beside actions that print others were retyped, and win (`storedWords`). */
        steps: z
          .array(
            z.object({
              title: z.string().default(""),
              text: z.string().default(""),
              summary: z.string().default(""),
              actions: z.array(restyledActionSchema).nullable().default(null),
            })
          )
          .default([]),
      })
    )
    .default([]),
  /** The recipe's equipment and keeping, which replace what it had. */
  equipment: z.array(z.string()).default([]),
  keeping: z.array(z.string()).default([]),
});

/**
 * Write an accepted restyle. The first restyle keeps the recipe's parts as the
 * author left them in `source_parts` before replacing them, so the author's
 * layout and words are kept whatever happens afterwards; a new step is linked
 * to the ingredients its actions use, and the recipe is stamped as
 * restyled. Refused when the recipe was saved since the restyle read it.
 */
export const applyRestyle = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(ApplyRestyleInput)
  .handler(async ({ data }): Promise<Recipe> => {
    const before = recipes.getById(data.id);
    const stored = required(recipes.ref(data.id).restyle(data.parts, data, data.expectedUpdatedAt), "recipe", data.id);
    releaseImages(recipeImageRefs(before));
    return stored;
  });

export const CreateRestyledRecipeInput = z.object({
  /** The recipe as the author wrote it: what is created, and so what Restore brings back. */
  doc: recipeInputSchema,
  /** The parts as the household accepted them, their rows numbered through `doc.parts`, as `applyRestyle` takes them. */
  parts: ApplyRestyleInput.shape.parts,
  equipment: ApplyRestyleInput.shape.equipment,
  keeping: ApplyRestyleInput.shape.keeping,
});

/**
 * Save an import in the house style: the author's recipe is created, then the
 * accepted parts are applied over it, so the original is kept exactly as a
 * restyle of a saved recipe keeps it. A restyle that is refused takes the new
 * recipe with it, so a failed save leaves nothing half-written behind.
 */
export const createRestyledRecipe = createServerFn({ method: "POST" })
  .validator(CreateRestyledRecipeInput)
  .handler(async ({ data }): Promise<Recipe> => {
    checkRecipeImages(data.doc, null);
    const created = recipes.create(data.doc);
    try {
      return required(recipes.ref(created.id).restyle(data.parts, data), "recipe", created.id);
    } catch (cause) {
      recipes.remove(created.id);
      throw cause;
    }
  });

export const RestoreStepsInput = z.object({ id: z.string().min(1) });

/**
 * Undo a restyle: the recipe gets the author's parts back, their rows, notes
 * and steps, the kept copy is dropped, and the stamp is cleared. A recipe that
 * was never restyled comes back unchanged. No model is asked: it is a copy of
 * what was kept, so it works with no AI set up.
 */
export const restoreSteps = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(RestoreStepsInput)
  .handler(async ({ data }): Promise<Recipe> => {
    const before = recipes.getById(data.id);
    const stored = required(recipes.ref(data.id).restore(), "recipe", data.id);
    releaseImages(recipeImageRefs(before));
    return stored;
  });
