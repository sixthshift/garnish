import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import recipes from "../../db/models/recipe/repo";
import type { SourcePart } from "../../db/models/recipe/schema";
import { formatIngredient } from "../../domain/recipes/ingredient";
import { type Recipe, recipeInputSchema } from "../../domain/recipes/recipe";
import {
  type FormFinding,
  inHouseUnits,
  isSerious,
  noteLine,
  type OriginalPart,
  type RestyleCheck,
  type RestyledLists,
  type RestyledRecipe,
  restyledActionSchema,
  rowsInPlace,
  structuralFindings,
  unfoundNumbers,
} from "../../domain/recipes/style";
import { callerGone } from "../core/caller";
import diagnostics, { type DiagnosticReport } from "../core/diagnostics";
import { required } from "../core/errors";
import { notFoundMiddleware } from "../core/fn";
import { checkRecipeImages, recipeImageRefs, releaseImages } from "../core/imageRefs";
import { type AiClient, AiError, askModel, whileWanted } from "./client";
import {
  FORM_CHECK_JSON_SCHEMA,
  FORM_CHECK_TIMEOUT_MS,
  formCheckPrompt,
  givenBehind,
  parseFormCheck,
  type ReadableRecipe,
  unplacedMeasures,
  withGivenFigures,
} from "./formCheck";
// This and the diagnostics import above are referenced only inside handlers,
// so Start drops both from the client build: the provider reads the model choices from the database,
// and it and diagnostics bring bun:sqlite, which throws in a browser.
import serverAi from "./provider";
import {
  inMetric,
  parseRestyleAnswer,
  partsWithSteps,
  placeLines,
  printedLines,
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
 * line the page renders, so a quantity the form moved out of a step's text
 * is still found where it moved to. The line is without its note, which the
 * answer writes afresh and so can lose. Pure.
 */
function checkedParts(parts: readonly StylablePart[]): OriginalPart[] {
  return parts.map((part) => ({
    name: part.name,
    ingredients: part.ingredients.map((row) => ({
      definition: row.definition && { name: row.definition.name, pluralName: row.definition.pluralName },
      originalText: row.originalText,
      note: row.note,
      line: formatIngredient({ ...row, note: "" }).trim() || row.originalText,
    })),
    steps: part.steps.map(({ title, text, summary }) => ({ title, text, summary })),
  }));
}

/** A recipe the restyle can read: its parts, and the equipment and keeping it has where there are any. */
export type StylableRecipe = { parts: readonly StylablePart[] } & Partial<RestyledLists>;

/** What a form is held to: the author's recipe as the check reads it, and the equipment and keeping lines it already has. */
export type HeldTo = { parts: OriginalPart[]; lines: string[] };

/**
 * What a form of `recipe` is held to: the author's parts where there are
 * any, else its own, and every equipment and keeping line of either. A restyle
 * writes both lists afresh, and one the household added since the first is in
 * the recipe alone. Pure.
 */
function heldToOf(recipe: StylableRecipe, author: AuthorOriginal | null): HeldTo {
  const listed = [recipe, author?.lists].flatMap((lists) => [...(lists?.equipment ?? []), ...(lists?.keeping ?? [])]);
  return { parts: checkedParts((author ?? recipe).parts), lines: [...new Set(listed.map((line) => line.trim()).filter((line) => line !== ""))] };
}

/** The author's recipe a restyled one is held to: its parts, and its equipment and keeping, null when it kept none. */
type AuthorOriginal = { parts: StylablePart[]; lists: RestyledLists | null };

/**
 * What a rewrite is checked against when the recipe was restyled before: the
 * author's parts, as `source_parts` kept them, holding every row the recipe
 * has now — a kept row by id with the author's note, a row added since at the
 * end of the author's last part with its own. So a second restyle is held to the author's words, not to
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
  return { parts, lists };
}

/** How many times a rewrite the checks still find something in is sent back. */
export const MAX_REVISIONS = 3;

/**
 * How long one call may take, the first or a correction: each writes the whole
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

/**
 * How bad a verdict is, for choosing between a form and its correction: each
 * thing lost, changed or added outweighs everything that only reads badly,
 * since those change what the cook does. One nobody read is the worst. Pure.
 */
export function checkWeight({ findings, unread }: RestyleCheck): number {
  if (unread !== null) return Number.POSITIVE_INFINITY;
  const serious = findings.filter(isSerious).length;
  return serious * 100 + (findings.length - serious);
}

/** An ingredient line with its note after it. */
const noted = (line: string, note: string) => (note.trim() === "" ? line : `${line}, ${note}`);

/** What a form is read against: the author's version as the reader is shown it, and as code looks its numbers up in. */
export type ReadAgainst = {
  author: ReadableRecipe;
  heldTo: HeldTo;
  /** The recipe's ingredient lines as the form has them, by row. */
  lines: readonly string[];
  /** The same lines as the reader is shown them, where that is not the same. */
  shown?: readonly string[];
  /** What each line can be made with instead, as the reader is shown it after the line's note. */
  swaps?: readonly string[];
  /** What the recipe is said to be, a label each, where that was read with it. */
  labels?: readonly string[];
};

/** An ingredient row's line as a restyle saves it, in metric, without its note. Pure. */
export const lineInMetric = (row: StylablePart["ingredients"][number]) =>
  formatIngredient({ ...inHouseUnits(row), definition: row.definition, originalText: row.originalText, note: "" }).trim() || row.originalText;

/**
 * The verdict on a form: a second question to the model, which did not see the
 * form being written, over the author's recipe and the form as it prints. Each
 * converted measure is shown with the author's figure behind it, so that the
 * reader compares like with like and still sees what will be cooked from. Code
 * adds what is wrong with the form's shape, and hands the reader the numbers it
 * could not find. A reader that cannot answer leaves the form unread, which is
 * not a pass: the numbers are then shown as they are, for a person to look at.
 */
export async function checkForm(
  { author, heldTo, lines, shown = lines, swaps = [], labels = [] }: ReadAgainst,
  form: RestyledRecipe,
  /** The same form with the author's figure behind each converted one. */
  annotated: RestyledRecipe,
  ask: (prompt: string) => Promise<string>
): Promise<RestyleCheck & { wrongLabels?: string[] }> {
  const shape = [...structuralFindings(heldTo.parts, form.parts), ...unplacedMeasures(form)];
  const unfound = unfoundNumbers(
    heldTo.parts,
    form,
    [...heldTo.lines, ...(author.notes ?? [])],
    lines.map((line, row) => line + (swaps[row] ?? ""))
  );
  const printed = {
    parts: annotated.parts.map((part) => ({
      name: part.name,
      ingredients: part.rows.map((row, i) => noted(shown[row] ?? "", part.notes[i] ?? "") + (swaps[row] ?? "")),
      // As the page draws them, each note under its own line: gathered at the step's end, as `summary` has them, a tip reads as too late.
      steps: part.steps.map((step) =>
        step.actions?.length
          ? { title: step.title, text: printedLines(step.actions).join("\n"), summary: "" }
          : { title: step.title, text: step.text, summary: step.summary }
      ),
    })),
    lists: [...annotated.equipment, ...annotated.keeping],
    notes: annotated.notes?.map(noteLine),
  };
  try {
    const said = parseFormCheck(await ask(formCheckPrompt(author, withGivenFigures(printed), unfound, labels)));
    const findings = [...shape, ...said.findings];
    return { ok: !findings.some(isSerious), findings, unread: null, ...(labels.length > 0 && { wrongLabels: said.wrongLabels }) };
  } catch (cause) {
    if (!(cause instanceof AiError)) throw cause;
    const missing = unfound.map(
      (number): FormFinding => ({ kind: "lost", quote: number, problem: `“${number}” was not found.`, fix: "Put it back.", step: 0, line: 0 })
    );
    return { ok: false, findings: [...shape, ...missing], unread: cause.message };
  }
}

/** The author's version of a recipe whose lines are already read, as the reader is shown it. Pure. */
function readableAuthor(heldTo: HeldTo): ReadableRecipe {
  return {
    parts: heldTo.parts.map((part) => ({
      name: part.name,
      ingredients: part.ingredients.map((row) => noted(row.line ?? "", row.note ?? "")),
      steps: part.steps.map(({ title = "", text, summary = "" }) => ({ title, text, summary })),
    })),
    lists: heldTo.lines,
  };
}

/**
 * What a reading of a correction found that `before` says as well: words the
 * reader quotes from the form, and passed over the first time. A correction is
 * not the worse for them. What it quotes from the author cannot be looked for
 * so, and counts against the correction alone. Pure.
 */
export function overlooked(before: RestyledRecipe, findings: readonly FormFinding[]): FormFinding[] {
  const plain = (text: string) =>
    text
      .replace(/ \(author's [^)]*\)/g, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  const said = [
    ...before.parts.flatMap((part) => [...part.notes, ...part.steps.flatMap(({ title, text, summary }) => [title, text, summary])]),
    ...before.equipment,
    ...before.keeping,
    ...(before.notes ?? []).map(noteLine),
  ].map((text) => ` ${plain(text)} `);
  return findings.filter(({ kind, quote }) => {
    const words = plain(quote);
    return (kind === "added" || kind === "reading") && words !== "" && said.some((text) => text.includes(` ${words} `));
  });
}

/**
 * `first`, corrected while the reader finds something lost, changed or added:
 * sent back with the list and read again, each correction kept only if it is
 * better, what was `overlooked` in the one before held against both, up to `MAX_REVISIONS` times and while there is time. What only reads
 * badly is corrected with the rest but is not worth a minute's wait by itself.
 */
export async function corrected<R extends { check: RestyleCheck; form: RestyledRecipe }>(
  first: R,
  { revise, left }: { revise: (from: R, problems: string[], timeoutMs: number) => Promise<R>; left: () => number }
): Promise<{ best: R; revisions: RestyleRevision[] }> {
  let best = first;
  const revisions: RestyleRevision[] = [];
  while (best.check.findings.some(isSerious) && best.check.unread === null && revisions.length < MAX_REVISIONS) {
    const problems = revisionProblems(best.check.findings);
    if (left() < LEAST_REVISION_MS) {
      revisions.push({ problems, taken: false, failed: "No time left to send it back again." });
      break;
    }
    let revised: R;
    try {
      revised = await revise(best, problems, Math.min(RESTYLE_TIMEOUT_MS, left()));
    } catch (cause) {
      revisions.push({ problems, taken: false, failed: cause instanceof Error ? cause.message : String(cause) });
      break;
    }
    const before = { ...best.check, findings: [...best.check.findings, ...overlooked(best.form, revised.check.findings)] };
    const better = checkWeight(revised.check) < checkWeight(before);
    revisions.push({ problems, taken: better, ...(revised.check.unread !== null && { failed: revised.check.unread }) });
    if (!better) break;
    best = revised;
  }
  return { best, revisions };
}

/**
 * One restyle: the form filled, then read against the author's recipe
 * (`checkForm`) and `corrected`. The
 * result is returned whether or not it passed, because a finding is something
 * the household is shown, not an error. Every part is sent, so the model reads
 * the whole recipe, ingredients included, whichever part holds them.
 */
export async function runRestyle(
  recipe: StylableRecipe,
  options: {
    ai: AiClient;
    model?: string;
    now?: () => number;
    /** The author's recipe to read the form against, when it is not `recipe` itself (`authorOriginal`). */
    author?: AuthorOriginal | null;
  }
): Promise<RestyleResult> {
  const { ai, model = ai.model("restyle"), now = Date.now, author = null } = options;
  const started = now();
  const { equipment = [], keeping = [] } = recipe;
  const heldTo = heldToOf(recipe, author);
  if (partsWithSteps(recipe.parts).length === 0) {
    // A recipe with no steps at all has nothing to rewrite: the answer is the recipe, and the model is not called.
    const inPlace = rowsInPlace(recipe.parts);
    const parts = recipe.parts.map((part, p) => ({ name: part.name, rows: inPlace[p]!, notes: part.ingredients.map((row) => row.note), steps: [] }));
    return { parts, equipment: [...equipment], keeping: [...keeping], check: { ok: true, findings: [], unread: null } };
  }
  // Its notes are shown only when a step points at one: the new steps then point at the same.
  const own = recipe.notes ?? [];
  const pointed = recipe.parts.some((part) => part.steps.some((step) => step.actions?.some((action) => action.noteIds?.length)));
  const shown = { parts: promptParts(recipe.parts, own), equipment, keeping, ...(pointed && { notes: own }) };
  const fill = (prompt: string, schemaName: string, timeoutMs = RESTYLE_TIMEOUT_MS) =>
    askModel(ai, { prompt, schema: RESTYLE_JSON_SCHEMA, schemaName, model, timeoutMs });
  // Once an import has put some of the author's notes in the steps, the reader needs them, and what is left of them, to know
  // where a tip came from. Any other recipe's notes are left alone, so they are no part of the question.
  const sorted = author?.lists?.notes;
  const notes = sorted && { notes: own };
  const against: ReadAgainst = {
    author: { ...readableAuthor(heldTo), notes: sorted?.map(noteLine) },
    heldTo,
    lines: recipe.parts.flatMap((part) => part.ingredients.map(lineInMetric)),
  };
  const ask = (prompt: string) => askModel(ai, { prompt, schema: FORM_CHECK_JSON_SCHEMA, schemaName: "form-check", model, timeoutMs: FORM_CHECK_TIMEOUT_MS });
  const read = async (answer: RestyleAnswer) => {
    // `answer` keeps the author's measures, so a correction is asked for over what the model wrote.
    const form = placed(recipe.parts, inMetric(answer), own);
    return {
      answer,
      form,
      check: await checkForm(against, { ...form, ...notes }, { ...placed(recipe.parts, inMetric(answer, givenBehind), own), ...notes }, ask),
    };
  };

  const { best, revisions } = await corrected(await read(parseRestyleAnswer(await fill(restylePrompt(shown), "restyle"))), {
    revise: async ({ answer }, problems, timeoutMs) =>
      read(parseRestyleAnswer(await fill(revisePrompt({ recipe: shown, answer, problems }), "restyle-revise", timeoutMs))),
    left: () => RESTYLE_BUDGET_MS - (now() - started),
  });
  return { ...best.form, check: best.check, ...(revisions.length > 0 && { revisions }) };
}

/** The words of an answer as the recipe's rows and printed steps. `notes` are what its actions point at: those it leaves, or the recipe's own. */
export const placed = (parts: readonly StylablePart[], words: RestyleAnswer, notes: RestyledLists["notes"] = words.notes): RestyledRecipe => ({
  ...words,
  parts: placeLines(parts, words.parts, notes),
});

/**
 * A form the reader found something serious in, as a warning for Settings ›
 * Diagnostics: not an error, since the household is shown it and chooses, but
 * what explains "the restyle failed" afterwards. Null when it passed, and when
 * the reader could not answer, which the failed question has recorded. Pure.
 */
export function refusedCheckReport(recipeName: string, model: string, result: RestyleResult): DiagnosticReport | null {
  if (result.check.ok || result.check.unread !== null) return null;
  return {
    source: "ai",
    level: "warning",
    name: "restyle",
    message: `The rewrite of "${recipeName}" does not say what its author said`,
    detail: { recipe: recipeName, model, findings: result.check.findings },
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
  .handler(async ({ data }): Promise<RestyleResult & Pick<Recipe, "slug" | "updatedAt">> => {
    const recipe = required(recipes.getById(data.id), "recipe", data.id);
    const author = authorOriginal(recipe, recipes.ref(data.id).authorParts(), recipes.ref(data.id).authorLists());
    const result = await runRestyle(recipe, { ai: whileWanted(serverAi, callerGone()), author });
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
 * The same rewrite over an import that is not saved yet, so its review
 * comes before Save and a recipe lands in the library already in the house
 * style. Nothing is written.
 */
export const restyleDraft = createServerFn({ method: "POST" })
  .validator(RestyleDraftInput)
  .handler(async ({ data }): Promise<RestyleResult> => {
    const result = await runRestyle(data.doc, { ai: whileWanted(serverAi, callerGone()) });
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
  /** What an import left of the author's notes, in their place; without it the recipe's notes stay. */
  notes: z
    .array(
      z.object({
        /** What the actions that point at it name. */
        id: z.uuid().optional(),
        title: z.string().default(""),
        text: z.string().default(""),
        /** The rows that point at it, by their place as `parts` has them. */
        rows: z.array(z.number().int().min(0)).optional(),
      })
    )
    .optional(),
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
  notes: ApplyRestyleInput.shape.notes,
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
