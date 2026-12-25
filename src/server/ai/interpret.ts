// An import read by a model: one question over the author's whole recipe, garnish's sums, and a fresh reading of the
// whole result against the author's own words. A recipe already saved has only its method put in the form (restyle.ts),
// with the same reader and the same corrections.

import type { Description, ScrapedRecipe } from "../../domain/recipes/import";
import type { DefinitionCandidate, ReviewRow, UnitCandidate } from "../../domain/recipes/ingredient";
import type { RestyleCheck } from "../../domain/recipes/style";
import { type AiClient, AiError, askModel } from "./client";
import { FORM_CHECK_JSON_SCHEMA, FORM_CHECK_TIMEOUT_MS, givenBehind } from "./formCheck";
import {
  amendPrompt,
  type Household,
  type InterpretAnswer,
  interpretFits,
  interpretJsonSchema,
  interpretPrompt,
  parseInterpretAnswer,
  rowsOf,
} from "./interpretPrompt";
import { checkForm, corrected, lineInMetric, placed, RESTYLE_BUDGET_MS, RESTYLE_TIMEOUT_MS, type RestyleResult } from "./restyle";
import { inMetric, type StylablePart } from "./restylePrompt";

/** A whole recipe as the model read it: its rows, what the dish is, and the method in the form, read against the author's. */
export type Interpreted<U, F> = {
  rows: ReviewRow<U, F>[];
  /** The rows read otherwise than the rules did, by their place in `rows`. */
  changed: number[];
  /** Which of the author's lines each row came of. */
  from: number[];
  description: Description;
  form: RestyleResult;
};

/** The rows as the restyle reads a recipe's: grouped by the author's parts, each row with its definition's name. A line of no definition is its own words. Pure. */
function stylableParts<U extends UnitCandidate, F extends DefinitionCandidate>(
  recipe: ScrapedRecipe,
  rows: readonly ReviewRow<U, F>[],
  from: readonly number[]
): StylablePart[] {
  let first = 0;
  return recipe.parts.map((part) => {
    const start = first;
    first += part.ingredients.length;
    const own = rows.filter((_, i) => from[i]! >= start && from[i]! < first);
    return {
      name: part.name,
      ingredients: own.map((row) => {
        const named =
          row.definition.kind === "existing" ? row.definition.row : row.definition.kind === "create" ? { name: row.definition.name, pluralName: null } : null;
        return {
          quantity: named ? row.quantity : null,
          quantityMax: named ? row.quantityMax : null,
          unit: named && row.unit.kind === "existing" ? row.unit.row : null,
          definition: named,
          note: named ? row.note : "",
          originalText: row.originalText,
        };
      }),
      steps: part.steps.map((text) => ({ title: "", text, summary: "", actions: null, ingredientIds: [], image: null })),
    } as unknown as StylablePart;
  });
}

/**
 * Read `recipe` whole. The first answer is what the model makes of the
 * author's words; its ounces and degrees are put in metric by code; and the
 * result is read against the author's recipe by a question that never saw it
 * made. What that finds goes back, ingredients and method alike, and what comes
 * of it is read again (`corrected`).
 */
export async function interpret<U extends UnitCandidate, F extends DefinitionCandidate>(
  recipe: ScrapedRecipe,
  household: Household<U, F>,
  { ai, model = ai.model("import"), now = Date.now }: { ai: AiClient; model?: string; now?: () => number }
): Promise<Interpreted<U, F>> {
  if (!interpretFits(recipe, household)) throw new AiError("failed", "That recipe is too long to read in one go.");
  const started = now();
  const schema = interpretJsonSchema();
  const fill = (prompt: string, schemaName: string, timeoutMs = RESTYLE_TIMEOUT_MS) => askModel(ai, { prompt, schema, schemaName, model, timeoutMs });
  const ask = (prompt: string) => askModel(ai, { prompt, schema: FORM_CHECK_JSON_SCHEMA, schemaName: "form-check", model, timeoutMs: FORM_CHECK_TIMEOUT_MS });
  const author = {
    parts: recipe.parts.map((part) => ({ ...part, steps: part.steps.map((text) => ({ title: "", text, summary: "" })) })),
    lists: [],
  };

  const read = async (answer: InterpretAnswer) => {
    const { form: words, given, ...lines } = rowsOf(answer, recipe, household);
    const parts = stylableParts(recipe, lines.rows, lines.from);
    const form = placed(parts, inMetric(words));
    const metric = parts.flatMap((part) => part.ingredients.map(lineInMetric));
    const check: RestyleCheck =
      author.parts.every((part) => part.steps.length === 0) && form.parts.every((part) => part.steps.length === 0) && metric.length === 0
        ? { ok: true, findings: [], unread: null }
        : await checkForm(
            {
              author,
              heldTo: {
                parts: parts.map((part) => ({
                  name: part.name,
                  ingredients: part.ingredients.map(({ originalText }) => ({ originalText, line: originalText })),
                  steps: part.steps,
                })),
                lines: [],
              },
              lines: metric,
              shown: metric.map((line, row) => (given[row] == null ? line : `${line} (author's ${given[row]})`)),
            },
            form,
            placed(parts, inMetric(words, givenBehind)),
            ask
          );
    return { answer, lines, form, check };
  };

  const { best, revisions } = await corrected(await read(parseInterpretAnswer(await fill(interpretPrompt(recipe, household), "interpret"))), {
    revise: async ({ answer }, problems, timeoutMs) =>
      read(parseInterpretAnswer(await fill(amendPrompt(recipe, household, { answer, problems }), "interpret-amend", timeoutMs))),
    left: () => RESTYLE_BUDGET_MS - (now() - started),
  });
  return { ...best.lines, form: { ...best.form, check: best.check, ...(revisions.length > 0 && { revisions }) } };
}
