// An import read by a model: one question over the author's whole recipe, garnish's sums, and a fresh reading of the
// whole result against the author's own words. A recipe already saved has only its method put in the form (restyle.ts),
// with the same reader and the same corrections.

import { type Description, type LineFault, labelsOf, type ScrapedRecipe, withoutLabels } from "../../domain/recipes/import";
import type { DefinitionCandidate, ReviewRow, RowAlternative, UnitCandidate } from "../../domain/recipes/ingredient";
import { type FormFinding, noteLine, type RestyleCheck, type RestyledPart } from "../../domain/recipes/style";
import { type AiClient, AiError, askModel } from "./client";
import { FORM_CHECK_JSON_SCHEMA, FORM_CHECK_TIMEOUT_MS, givenBehind, LABELLED_CHECK_JSON_SCHEMA } from "./formCheck";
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
  /** Which of the author's lines each row came of. */
  from: number[];
  description: Description;
  form: RestyleResult;
};

/** Where a reading has got to, for whoever waits: the first reading, the check of it, and, when that finds something, what it found put right and checked again. */
export type InterpretStage = "interpret" | "check" | "fix" | "recheck";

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

/** What a row can be made with instead, as the reader is shown it after the line: " (or 1 cup milk and 1 tbsp lemon juice: for baking)". Pure. */
function swapsOf<U extends UnitCandidate, F extends DefinitionCandidate>({ alternatives = [] }: ReviewRow<U, F>): string {
  const item = ({ quantity, unit, definition }: RowAlternative<U, F>["items"][number]) =>
    lineInMetric({
      quantity,
      quantityMax: null,
      unit,
      definition: definition.kind === "existing" ? definition.row : definition.kind === "create" ? { name: definition.name, pluralName: null } : null,
      note: "",
      originalText: "",
    } as unknown as StylablePart["ingredients"][number]);
  return alternatives.map(({ items, note }) => ` (or ${items.map(item).join(" and ")}${note === "" ? "" : `: ${note}`})`).join("");
}

/** What a lookup found wrong with the lines, as the reader's own findings are given: each on the form's line that holds its row. Pure. */
function faultFindings(faults: readonly LineFault[], parts: readonly RestyledPart[]): FormFinding[] {
  const inForm = parts.flatMap((part) => part.rows);
  return faults.map(({ row, quote, problem, fix }) => ({ kind: "changed", quote, problem, fix, step: 0, line: inForm.indexOf(row) + 1 }));
}

/**
 * Read `recipe` whole. The first answer is what the model makes of the
 * author's words; its ounces and degrees are put in metric by code; and the
 * result, with what the dish is said to be, is read against the author's recipe by a question that never saw it
 * made. A label it calls wrong is taken off. What that finds goes back, ingredients and method alike, and what comes
 * of it is read again (`corrected`).
 */
export async function interpret<U extends UnitCandidate, F extends DefinitionCandidate>(
  recipe: ScrapedRecipe,
  household: Household<U, F>,
  { ai, model = ai.model("import"), now = Date.now, onStage }: { ai: AiClient; model?: string; now?: () => number; onStage?: (stage: InterpretStage) => void }
): Promise<Interpreted<U, F>> {
  if (!interpretFits(recipe, household)) throw new AiError("failed", "That recipe is too long to read in one go.");
  const started = now();
  const schema = interpretJsonSchema();
  const fill = (prompt: string, schemaName: string, timeoutMs = RESTYLE_TIMEOUT_MS) => askModel(ai, { prompt, schema, schemaName, model, timeoutMs });
  const author = {
    parts: recipe.parts.map((part) => ({ ...part, steps: part.steps.map((text) => ({ title: "", text, summary: "" })) })),
    lists: [],
    notes: recipe.notes.map(noteLine),
    introduction: recipe.description,
  };

  const read = async (answer: InterpretAnswer, stage: InterpretStage) => {
    onStage?.(stage);
    const { form: words, given, faults, description, ...lines } = rowsOf(answer, recipe, household);
    const labels = labelsOf(description);
    const parts = stylableParts(recipe, lines.rows, lines.from);
    const form = placed(parts, inMetric(words));
    const metric = parts.flatMap((part) => part.ingredients.map(lineInMetric));
    const swaps = lines.rows.map(swapsOf);
    const ask = (prompt: string) =>
      askModel(ai, {
        prompt,
        schema: labels.length > 0 ? LABELLED_CHECK_JSON_SCHEMA : FORM_CHECK_JSON_SCHEMA,
        schemaName: "form-check",
        model,
        timeoutMs: FORM_CHECK_TIMEOUT_MS,
      });
    const { wrongLabels = [], ...said }: RestyleCheck & { wrongLabels?: string[] } =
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
              swaps,
              labels,
            },
            form,
            placed(parts, inMetric(words, givenBehind)),
            ask
          );
    const wrong = faultFindings(faults, form.parts);
    const check: RestyleCheck = { ...said, ok: said.ok && wrong.length === 0, findings: [...wrong, ...said.findings] };
    return { answer, lines: { ...lines, description: withoutLabels(description, wrongLabels) }, form, check };
  };

  onStage?.("interpret");
  const first = parseInterpretAnswer(await fill(interpretPrompt(recipe, household), "interpret"));
  const { best, revisions } = await corrected(await read(first, "check"), {
    revise: async ({ answer }, problems, timeoutMs) => {
      onStage?.("fix");
      return read(parseInterpretAnswer(await fill(amendPrompt(recipe, household, { answer, problems }), "interpret-amend", timeoutMs)), "recheck");
    },
    left: () => RESTYLE_BUDGET_MS - (now() - started),
  });
  return { ...best.lines, form: { ...best.form, check: best.check, ...(revisions.length > 0 && { revisions }) } };
}
