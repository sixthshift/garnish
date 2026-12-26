// The second reader of a form: a model given the author's recipe and the form as it prints, asked what was lost,
// changed or made up. Whether "if there is a lot of liquid" still stands is a question of meaning, which is why a
// model answers it (docs/design/recipes.md). Code only looks for the numbers, and says which it cannot find.

import { z } from "zod";
import { FINDING_KINDS, type FormFinding, formFindingSchema, noteLine, type RestyledRecipe } from "../../domain/recipes/style";
import { readJsonAnswer } from "../../lib/ai";
import { AiError } from "./client";

const AnswerSchema = z.object({ findings: z.array(formFindingSchema), wrongLabels: z.array(z.string()).default([]) });

/** How long a reading is given: it answers in seconds, with a sentence or two for each difference. */
export const FORM_CHECK_TIMEOUT_MS = 90_000;

export const FORM_CHECK_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["findings"],
  properties: {
    findings: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["kind", "quote", "problem", "fix", "step", "line"],
        properties: {
          kind: { type: "string", enum: [...FINDING_KINDS] },
          quote: { type: "string" },
          problem: { type: "string" },
          fix: { type: "string" },
          step: { type: "integer" },
          line: { type: "integer" },
        },
      },
    },
  },
} as const;

/** The same answer over a rewrite that says what kind of dish it is, with the labels that are wrong. */
export const LABELLED_CHECK_JSON_SCHEMA = {
  ...FORM_CHECK_JSON_SCHEMA,
  required: ["findings", "wrongLabels"],
  properties: { ...FORM_CHECK_JSON_SCHEMA.properties, wrongLabels: { type: "array", items: { type: "string" } } },
} as const;

/** One version of a recipe as text: its parts, each its lines and steps. */
export type ReadableRecipe = {
  parts: readonly { name: string; ingredients: readonly string[]; steps: readonly { title: string; text: string; summary: string }[] }[];
  /** Its equipment and keeping lines. */
  lists: readonly string[];
  /** Its notes, a line each. */
  notes?: readonly string[];
  /** What the author says of the dish before the recipe. */
  introduction?: string;
};

// The author's figure rides behind a converted one as characters no recipe has, so that the printer, which rewrites
// figures it knows, prints the line exactly as the page will.
const OPEN = "\uE000";
const CLOSE = "\uE001";
const HIDDEN_FROM = 0xe100;

/** The author's figure for a measure, to go unseen behind the converted one until the line is printed. Pure. */
export const givenBehind = (given: string) =>
  `${OPEN}${[...given].map((letter) => String.fromCodePoint(HIDDEN_FROM + letter.codePointAt(0)!)).join("")}${CLOSE}`;

const HIDDEN = new RegExp(`${OPEN}([^${CLOSE}]*)${CLOSE}`, "gu");
const shownGiven = (text: string) =>
  text.replace(HIDDEN, (_, given: string) => ` (author's ${[...given].map((letter) => String.fromCodePoint(letter.codePointAt(0)! - HIDDEN_FROM)).join("")})`);

/** A printed form with each figure `givenBehind` a converted one said after it: "177°C (author's 350°F)". Pure. */
export function withGivenFigures({ parts, lists, notes = [] }: ReadableRecipe): ReadableRecipe {
  return {
    parts: parts.map((part) => ({
      name: part.name,
      ingredients: part.ingredients.map(shownGiven),
      steps: part.steps.map(({ title, text, summary }) => ({ title: shownGiven(title), text: shownGiven(text), summary: shownGiven(summary) })),
    })),
    lists: lists.map(shownGiven),
    notes: notes.map(shownGiven),
  };
}

/** Each place in a form whose braces hold no measure, so the page would show them. Pure. */
export function unplacedMeasures(form: RestyledRecipe): FormFinding[] {
  const steps = form.parts.flatMap((part) => part.steps);
  const found = (text: string, step: number, line = 0): FormFinding[] =>
    [...text.matchAll(/\{[^{}]*\}/g)].map(([place]) => ({
      kind: "lost",
      quote: place,
      problem: `${place} is not a measure that can be converted.`,
      fix: "Give one figure and its unit in the braces, such as {350 fahrenheit}, or leave the braces out if it is metric.",
      step,
      line,
    }));
  return [
    ...steps.flatMap((step, i) => found([step.title, step.text, step.summary].join("\n"), i + 1)),
    ...form.parts.flatMap((part) => part.notes).flatMap((note, i) => found(note, 0, i + 1)),
    ...found([...form.equipment, ...form.keeping, ...(form.notes ?? []).map(noteLine)].join("\n"), 0),
  ];
}

/** A version as the reader sees it, its steps numbered through the recipe, and its ingredient lines too when they are to be pointed at. Pure. */
function recipeText({ parts, lists, notes = [], introduction = "" }: ReadableRecipe, numbered = false): string[] {
  let n = 0;
  let row = 0;
  const list = (heading: string, lines: readonly string[], mark = () => "-") =>
    lines.length === 0 ? [] : ["", heading, ...lines.map((line) => `${mark()} ${line}`)];
  return [
    ...(introduction.trim() === "" ? [] : ["", "INTRODUCTION", introduction.trim()]),
    ...parts.flatMap((part) => [
      ...list(`INGREDIENTS${part.name === "" ? "" : ` (${part.name})`}`, part.ingredients, numbered ? () => `Line ${++row}:` : undefined),
      ...(part.steps.length === 0 ? [] : ["", `METHOD${part.name === "" ? "" : ` (${part.name})`}`]),
      ...part.steps.flatMap((step) => [
        `Step ${++n}.${step.title === "" ? "" : ` ${step.title}`}`,
        step.text,
        ...(step.summary === "" ? [] : [`(${step.summary})`]),
      ]),
    ]),
    ...list("EQUIPMENT AND KEEPING", lists),
    ...list("NOTES", notes),
  ];
}

/**
 * What the reader is asked: the two versions, what the form changes on
 * purpose, and what counts. `unfound` is every number of the author's that
 * code could not find in the form, for the reader to say whether it matters.
 * `labels` is what an import says the dish is, for the reader to strike out what is wrong. Pure.
 */
export function formCheckPrompt(author: ReadableRecipe, form: ReadableRecipe, unfound: readonly string[], labels: readonly string[] = []): string {
  return [
    "Two versions of one recipe are below: the AUTHOR'S, and a REWRITE of it into a household's format. You are the careful editor who did not write either. Would a cook following only the rewrite do what the author said? Go through the author's version sentence by sentence and find each instruction, quantity, time, temperature, heat, cue, condition, warning and tip in the rewrite; then go through the rewrite line by line and find what the author said it from. Answer with JSON matching the schema: one finding for each real difference, and an empty list when there is none.",
    "",
    "THE KINDS",
    "- lost: something the author tells the cook is nowhere in the rewrite.",
    "- changed: the rewrite says it, but it would make the cook do something else: another number, heat, amount, order or meaning.",
    "- added: the rewrite tells the cook something the author never said.",
    "- reading: nothing is lost, but a line of the rewrite does not read as one good sentence, or says the same thing twice. Only when it would trip a cook.",
    "",
    "NOT FINDINGS, because the rewrite does them on purpose",
    "- Other words for the same thing: an ingredient by another of its names, Australian spelling and kitchen words, a sentence reworded, split, joined or moved.",
    "- A measure the author gave in °F, inches, ounces, pounds or pints given in metric instead, rounded as a cook would (350°F as 177°C, 8 oz as 230 g, 9 x 13 inches as 23 x 33 cm), or the metric one alone where the author gave both. A program does the sums, so do not check them. \"(author's 350°F)\" after a measure is not part of the rewrite: it is the figure the program was given. Check that figure against the author's version, and that the line reads well with the metric one.",
    '- Cutting and peeling said in the ingredient lines or in a first step that prepares the ingredients; a list called "the marinade ingredients" named one by one; an optional ingredient marked "optional" on its line.',
    "- An ingredient line sorted into an amount, a unit, the household's own name for the ingredient, and a note; one line of several ingredients said as several; a pack given as what is in it. The household buys one kind of some things, so its ingredient may be more particular than the author's word (a packet of yeast as instant dried yeast, cream as thickened cream). A wrong amount or unit, or an ingredient a cook would not use for that line, is a finding.",
    '- What an ingredient can be swapped for, said after its line as "(or …)" instead of in a note or a step. A swap the author never offered, or one that is really another ingredient the dish needs, is a finding.',
    "- Anything of the author's INTRODUCTION left out: the page keeps it as it is. A tip in the rewrite that comes from it is the author's, not added.",
    "- The rewrite being in English when the author's version is not. Compare what the two say.",
    "- Something said anywhere in the rewrite: in a step, an ingredient line, the equipment, the keeping or the notes. The author's notes are shared out among them on purpose, and their numbers and titles go.",
    "- Greetings, chat and pointers to notes left out. What any cook does without being told, such as serving the dish.",
    '- A time and a cue for one action printed one after the other ("until golden, 45 minutes"): the format writes "45 minutes or until golden" so.',
    '- An order the author left open. Work the author does "meanwhile" may come before or after, if the rewrite still says so.',
    "",
    "FOR EACH FINDING",
    "- `quote`: the exact words it is about, the author's for lost and changed, the rewrite's for added and reading. As few as show it.",
    "- `problem`: one plain sentence for the household, saying what differs.",
    "- `fix`: one plain sentence saying what the rewrite should say instead.",
    "- `step`: the number of the rewrite's step it is on, or 0.",
    '- `line`: the number of the rewrite\'s ingredient line it is on, or 0. The numbers after "Line" are only for this, not part of the rewrite.',
    "Do not report a doubt. Report what you can point to in both versions.",
    ...(labels.length === 0
      ? []
      : [
          "",
          "THE LABELS",
          "The rewrite is also labelled with what kind of dish it is. In `wrongLabels` copy, exactly, each label that is wrong for this recipe, and nothing else: a diet that an ingredient breaks (fish sauce in a vegetarian dish), a cuisine or a main ingredient it does not have, a tag that does not fit. They are taken off. A label that is only arguable stays. Say nothing of labels in `findings`.",
        ]),
    ...(unfound.length === 0
      ? []
      : [
          "",
          `A program could not find these numbers of the author's in the rewrite: ${unfound.join("; ")}. It cannot read, so check each one yourself: report it only if the rewrite really does not say it.`,
        ]),
    "",
    "=== THE AUTHOR'S VERSION ===",
    ...recipeText(author),
    "",
    "=== THE REWRITE ===",
    ...recipeText(form, true),
    ...(labels.length === 0 ? [] : ["", "=== THE LABELS ===", ...labels]),
    "",
    "Answer with the JSON only.",
  ].join("\n");
}

/** The findings out of the message content. Throws `AiError("malformed", …)` for anything else. Pure. */
export function parseFormCheck(content: string): { findings: FormFinding[]; wrongLabels: string[] } {
  const read = readJsonAnswer(content, AnswerSchema, "findings", "the form was not checked");
  if (!read.ok) throw new AiError("malformed", read.message);
  return read.value;
}
