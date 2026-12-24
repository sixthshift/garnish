// The restyle lab's pure half: the flags, the recipe rebuilt from the author's parts, a model answered from a file, and the report.

import type { SourcePart } from "../../db/models/recipe/schema";
import { startAhead, stepLines } from "../../domain/recipes/form";
import type { Recipe } from "../../domain/recipes/recipe";
import type { RestyledStep } from "../../domain/recipes/style";
import { type AiClient, AiError } from "./client";
import { type RestyleResult, runRestyle, type StylableRecipe } from "./restyle";
import { RESTYLE_JSON_SCHEMA } from "./restylePrompt";

export type LabFlags = {
  /** A slug, an id, or an exact name. */
  recipe: string;
  /** One part's name to try alone, or null for the whole recipe. */
  part: string | null;
  /** The models to ask, in order. */
  models: string[];
  /** A backup file to read the recipe from, or null for the live database. */
  backup: string | null;
  /** A file holding a model's answer, taken in place of asking one, or null to ask. */
  answerFile: string | null;
  /** Print the prompt and the JSON Schema before the answers. */
  showPrompt: boolean;
  /** Print what the app would send back over the answer file, in place of the report. */
  showRevision: boolean;
  /** Whether a model, or the answer file, is read at all: `--no-ask` stops at the prompt. */
  ask: boolean;
};

export const LAB_USAGE =
  "Usage: bun run restyle <recipe> [--part <name>] [--backup <file.zip>] [--model <a,b> | --answer <file.json> [--revision]] [--prompt [--no-ask]]";

/** The CLI's arguments. `selected` is what `--model` falls back to: the Restyle model selected in Settings › AI model, or null when none is. Unknown flags throw so a typo does not run a blank test. Pure. */
export function parseLabFlags(argv: readonly string[], selected: string | null): LabFlags {
  const flags: LabFlags = {
    recipe: "",
    part: null,
    models: selected === null ? [] : [selected],
    backup: null,
    answerFile: null,
    showPrompt: false,
    showRevision: false,
    ask: true,
  };
  let named = false;
  const rest = [...argv];
  while (rest.length > 0) {
    const arg = rest.shift()!;
    if (arg === "--prompt") flags.showPrompt = true;
    else if (arg === "--revision") flags.showRevision = true;
    // There is nothing to stop at but the prompt, so it is printed.
    else if (arg === "--no-ask") Object.assign(flags, { ask: false, showPrompt: true });
    else if (arg === "--part" || arg === "--model" || arg === "--backup" || arg === "--answer") {
      const value = rest.shift();
      if (value === undefined) throw new Error(`${arg} needs a value. ${LAB_USAGE}`);
      if (arg === "--part") flags.part = value;
      else if (arg === "--backup") flags.backup = value;
      else if (arg === "--answer") flags.answerFile = value;
      else {
        flags.models = value
          .split(",")
          .map((m) => m.trim())
          .filter((m) => m !== "");
        named = true;
        if (flags.models.length === 0) throw new Error(`--model needs at least one model. ${LAB_USAGE}`);
      }
    } else if (arg.startsWith("--")) throw new Error(`Unknown argument ${arg}. ${LAB_USAGE}`);
    else if (flags.recipe === "") flags.recipe = arg;
    else throw new Error(`One recipe at a time. ${LAB_USAGE}`);
  }
  if (flags.recipe === "") throw new Error(LAB_USAGE);
  if (flags.answerFile !== null && (named || !flags.ask))
    throw new Error(`--answer is read in place of a model, so not with --model or --no-ask. ${LAB_USAGE}`);
  if (flags.showRevision && flags.answerFile === null) throw new Error(`--revision is over an answer, so it needs --answer. ${LAB_USAGE}`);
  if (flags.ask && flags.answerFile === null && flags.models.length === 0)
    throw new Error(`No Restyle model is selected in Settings › AI model. Select one there, or pass --model. ${LAB_USAGE}`);
  return flags;
}

/**
 * The recipe as the author wrote it: with the parts a restyle kept
 * (`source_parts`), it is rebuilt from them — each part's name, its rows by
 * id with the author's notes, and its steps — so a recipe that was already
 * restyled is tried from the original rather than from the last rewrite, and
 * without the equipment and keeping that rewrite gave it. A kept row the recipe no longer has is skipped. Without them the recipe is
 * already the author's. Pure.
 */
export function authorRecipe(recipe: Recipe, kept: readonly SourcePart[] | null): Recipe {
  if (kept === null) return recipe;
  const rows = new Map(recipe.parts.flatMap((part) => part.ingredients.map((row) => [row.id, row] as const)));
  return {
    ...recipe,
    equipment: [],
    keeping: [],
    parts: kept.map((entry, p) => ({
      id: recipe.parts[p]?.id ?? `author:${p}`,
      name: entry.name,
      ingredients: entry.rows.flatMap((rowId, i) => {
        const row = rows.get(rowId);
        return row === undefined ? [] : [{ ...row, note: entry.notes[i] ?? row.note }];
      }),
      steps: entry.steps.map((step, s) => ({ id: `author:${p}:${s}`, ...step, actions: step.actions ?? null, ingredientIds: [], image: null })),
    })),
  };
}

/** The recipe cut to one part by name (case-insensitively), or unchanged when `name` is null. Throws when no part has the name. Pure. */
export function onlyPart(recipe: Recipe, name: string | null): Recipe {
  if (name === null) return recipe;
  const fold = (text: string) => text.trim().toLowerCase();
  const parts = recipe.parts.filter((part) => fold(part.name) === fold(name));
  if (parts.length === 0) throw new Error(`No part named "${name}". Parts: ${recipe.parts.map((part) => `"${part.name}"`).join(", ")}`);
  return { ...recipe, parts };
}

/**
 * A client that answers the first question with `answer`, whatever was asked:
 * a stand-in model's reply, read from a file. It is not asked to revise, so a
 * form the check flags is reported with what it would be sent back with, and
 * `asked` is handed each prompt as it is sent.
 */
export function answeredFrom(answer: string, asked: (prompt: string) => void = () => {}): AiClient {
  const unused = (): never => {
    throw new AiError("unavailable", "An answer read from a file has no provider.");
  };
  let given = false;
  return {
    configured: () => true,
    model: () => "file",
    status: unused,
    check: unused,
    ask: async ({ prompt }) => {
      asked(prompt);
      if (given) throw new AiError("unavailable", "the answer came from a file.");
      given = true;
      return answer;
    },
  };
}

/** The prompt the app would send `answer` back with, exactly as the pass writes it; null when the checks find nothing to send back. */
export async function revisionQuestion(recipe: StylableRecipe, answer: string): Promise<string | null> {
  const prompts: string[] = [];
  await runRestyle(recipe, { ai: answeredFrom(answer, (prompt) => prompts.push(prompt)) });
  return prompts[1] ?? null;
}

/** Everything a model is sent, marked where each part of it starts and ends: the prompt as its one message, and the schema its answer is held to. Pure. */
export function questionLines(prompt: string): string[] {
  return ["===== PROMPT =====", prompt, "===== JSON SCHEMA OF THE ANSWER =====", JSON.stringify(RESTYLE_JSON_SCHEMA), "===== END ====="];
}

/** How a part is headed in the report. */
function heading(name: string): string {
  return name.trim() === "" ? "(main body)" : name;
}

/** One model's answer as lines: the timing and the check's verdict, the counts before and after, then the form as it prints: what heads the page, each part's steps and the notes it wrote, and what follows the last. Pure. */
export function reportLines(model: string, seconds: number, before: Recipe, result: RestyleResult): string[] {
  const { check, parts } = result;
  const lines = [`## ${model}  ${seconds.toFixed(1)}s  ${check.ok ? "check ok" : "check FAILED"}`];
  if (check.missingFacts.length > 0) lines.push(`   dropped: ${check.missingFacts.join(", ")}`);
  if (check.missingFoods.length > 0) lines.push(`   no longer mentions: ${check.missingFoods.join(", ")}`);
  if (check.missingConditions.length > 0) lines.push(`   lost conditions: ${check.missingConditions.map((phrase) => `"${phrase}"`).join(", ")}`);
  if (check.addedConditions.length > 0) lines.push(`   invented conditions: ${check.addedConditions.map((phrase) => `"${phrase}"`).join(", ")}`);
  if (check.missingLines.length > 0) lines.push(`   lost from its lists: ${check.missingLines.map((line) => `"${line}"`).join(", ")}`);
  if (check.rowMismatch) lines.push("   the answer does not place every ingredient line exactly once");
  if (check.addedNumbers.length > 0) lines.push(`   added numbers: ${check.addedNumbers.join(", ")}`);
  if (check.droppedWords.length > 0) lines.push(`   dropped words: ${check.droppedWords.join(" ")}`);
  for (const issue of check.issues) lines.push(`   reads wrong: ${issue.message}`);
  for (const [n, revision] of (result.revisions ?? []).entries()) {
    const outcome = revision.failed
      ? `no revision: ${revision.failed}`
      : revision.taken
        ? "the revision was better, and taken"
        : "the revision was no better, and dropped";
    lines.push(`   sent back (${n + 1}) with ${revision.problems.length} to fix; ${outcome}:`);
    for (const problem of revision.problems) lines.push(`     - ${problem}`);
  }
  const stepsBefore = before.parts.reduce((sum, part) => sum + part.steps.length, 0);
  const stepsAfter = parts.reduce((sum, part) => sum + part.steps.length, 0);
  lines.push(`   ${before.parts.length} -> ${parts.length} parts, ${stepsBefore} -> ${stepsAfter} steps${check.rebuilt ? ", laid out afresh" : ""}`);
  const ahead = startAhead(parts.flatMap((part) => part.steps.map((step) => ({ actions: step.actions ?? null }))));
  if (ahead !== null || result.equipment.length > 0) lines.push("");
  if (ahead !== null) lines.push(ahead);
  if (result.equipment.length > 0) lines.push(`You'll need: ${result.equipment.join("; ")}`);
  for (const part of parts) {
    if (part.rows.length === 0 && part.steps.length === 0) continue;
    lines.push(
      "",
      `--- ${heading(part.name)}  ${part.rows.length} ${part.rows.length === 1 ? "line" : "lines"}, ${part.steps.length} ${part.steps.length === 1 ? "step" : "steps"}`
    );
    for (const [n, step] of part.steps.entries()) lines.push(...printedStep(n + 1, step));
    // The notes only print where the rewrite wrote one, by the line's number in the prompt, so an unprepared list costs no lines.
    part.notes.forEach((note, n) => {
      if (note.trim() !== "") lines.push(`   #${part.rows[n]! + 1}: ${note}`);
    });
  }
  if (result.keeping.length > 0) lines.push("", "--- Keeping", ...result.keeping.map((item) => `- ${item}`));
  return lines;
}

/** One step as the report prints it: the label, then its actions a line each with their notes under them, each marked with its kind; a step in words as its text. Pure. */
function printedStep(n: number, step: RestyledStep): string[] {
  const label = step.title.trim();
  if (!step.actions) return [`${n}. ${label === "" ? "" : `${label} — `}${step.text}${step.summary.trim() === "" ? "" : `  [${step.summary.trim()}]`}`];
  return [
    `${n}. ${label}`,
    ...stepLines(step.actions).map((line) =>
      line.kind === "action" ? `   - ${line.text}` : `       ${line.kind === "note" ? line.note : line.kind}: ${line.text}`
    ),
  ];
}
