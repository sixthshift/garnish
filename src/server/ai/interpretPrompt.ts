// The import's one question: a whole recipe as its author wrote it, answered whole in the household's own form. What each
// ingredient line is, what kind of dish it is and how the method goes are one reading of one page, so each can lean on
// the others: the method says which cream it is, and the lines say what the method's "the sauce" is made of.

import { z } from "zod";
import { asGiven, withMeasures } from "../../domain/recipes/form";
import {
  type Description,
  describeJsonSchema,
  dishAnswerSchema,
  dishOf,
  dishRules,
  ingredientLines,
  LINE_JSON_SCHEMA,
  LINE_RULES,
  type LineAnswer,
  type LineFault,
  lineAnswerSchema,
  MAX_AI_TEXT,
  readLines,
  type ScrapedRecipe,
} from "../../domain/recipes/import";
import type { DefinitionCandidate, ReviewRow, UnitCandidate } from "../../domain/recipes/ingredient";
import { noteLine } from "../../domain/recipes/style";
import { readJsonAnswer } from "../../lib/ai";
import { AiError } from "./client";
import {
  AnsweredActionSchema,
  AnsweredStepSchema,
  amendment,
  answeredLines,
  EXAMPLE,
  EXAMPLE_PRINTS,
  formJsonSchema,
  formRules,
  LAST_LOOK,
  type PromptPart,
  PURPOSE,
  type RestyleAnswer,
  recipeLines,
} from "./restylePrompt";

/** The household's own lists, which an answer chooses from. */
export type Household<U extends UnitCandidate, F extends DefinitionCandidate> = { units: readonly U[]; definitions: readonly F[]; tags: readonly string[] };

const NOTES_JSON_SCHEMA = {
  type: "array",
  items: {
    type: "object",
    additionalProperties: false,
    required: ["id", "title", "text"],
    properties: { id: { type: "integer" }, title: { type: "string" }, text: { type: "string" } },
  },
} as const;

/** The answer's shape for the request's `response_format`: the form, each ingredient read in the part that uses it, and the dish last. */
export function interpretJsonSchema() {
  const id = { type: "integer" } as const;
  const { required, properties, ...line } = LINE_JSON_SCHEMA;
  const form = formJsonSchema(
    { ...line, required: ["id", ...required, "seeNotes"], properties: { id, ...properties, seeNotes: { type: "array", items: id } } } as const,
    { id }
  );
  return {
    ...form,
    required: [...form.required, "notes", "dish"],
    properties: { ...form.properties, notes: NOTES_JSON_SCHEMA, dish: describeJsonSchema() },
  } as const;
}

const EntrySchema = lineAnswerSchema.extend({ id: z.number().int(), seeNotes: z.array(z.number().int()).default([]) });
const AnswerSchema = z.object({
  parts: z
    .array(
      z.object({
        name: z.string().default(""),
        ingredients: z.array(EntrySchema).default([]),
        steps: z
          .array(
            AnsweredStepSchema.extend({
              actions: z
                .array(AnsweredActionSchema.extend({ uses: z.array(z.object({ id: z.number().int(), portion: z.string().default("") })).default([]) }))
                .default([]),
            })
          )
          .default([]),
      })
    )
    .default([]),
  equipment: answeredLines,
  keeping: answeredLines,
  notes: z
    .array(z.object({ id: z.number().int().optional(), title: z.string().trim().default(""), text: z.string().trim().default("") }))
    .default([])
    .transform((notes) => notes.filter(({ text }) => text !== "")),
  // A dish that cannot be read costs its labels, not the recipe.
  dish: dishAnswerSchema.catch(() => dishAnswerSchema.parse({})),
});
export type InterpretAnswer = z.infer<typeof AnswerSchema>;

/** The recipe out of the message content. Throws `AiError("malformed", …)` for anything that is not an answer. Pure. */
export function parseInterpretAnswer(content: string): InterpretAnswer {
  const read = readJsonAnswer(content, AnswerSchema, "recipe", "nothing was read");
  if (!read.ok) throw new AiError("malformed", read.message);
  return read.value;
}

/** The author's recipe as the prompts show it, every ingredient line numbered through it. Pure. */
function authorLines(recipe: ScrapedRecipe): string[] {
  const parts: PromptPart[] = recipe.parts.map((part) => ({ ...part, steps: part.steps.map((text) => ({ title: "", text, summary: "" })) }));
  const times =
    recipe.prepMinutes === null && recipe.cookMinutes === null ? [] : [`Prep: ${recipe.prepMinutes ?? "?"} min, cook: ${recipe.cookMinutes ?? "?"} min`];
  return [
    `Name: ${recipe.name}`,
    ...(recipe.description.trim() === "" ? [] : [`Description: ${recipe.description}`]),
    ...times,
    ...(recipe.tags.length === 0 ? [] : [`The site's own labels: ${recipe.tags.join(", ")}`]),
    ...recipeLines({ parts }),
    ...(recipe.notes.length === 0 ? [] : ["", "THE AUTHOR'S NOTES:", ...recipe.notes.map(noteLine)]),
  ];
}

/** The example's lines as their author wrote them, and each ingredient of them as it is read, in the restyle's order. */
const EXAMPLE_LINES = [
  "8 oz / 225g can corn, drained (Note 1)",
  "1 cup all-purpose flour, sifted",
  "1 large egg + 1 yolk",
  "3 tbsp corn oil (or peanut oil)",
  "Salt & pepper, to taste",
];
/** Its notes, one of each kind there is a rule for: to the ingredients, to keeping, and left a note. */
const EXAMPLE_NOTES =
  "1. Corn - get the kind canned in water, NOT creamed corn, it makes the batter way too wet. 2. These freeze well for a month! Reheat in the oven. 3. Oil - peanut oil works too.";
const exampleEntry = (id: number, line: number, ingredient: string, more: Partial<LineAnswer & { seeNotes: number[] }> = {}) => ({
  id,
  line,
  text: EXAMPLE_LINES[line - 1]!,
  amount: 0,
  amountMax: 0,
  unit: "",
  ingredient,
  isNew: false,
  note: EXAMPLE.read[id - 1]![1]!,
  alternatives: [],
  seeNotes: [] as number[],
  ...more,
});
export const INTERPRET_EXAMPLE = {
  parts: [
    {
      name: "",
      ingredients: [
        exampleEntry(1, 1, "canned corn", { amount: 225, unit: "gram", isNew: true, seeNotes: [1] }),
        exampleEntry(2, 2, "plain flour", { amount: 1, unit: "cup" }),
        exampleEntry(3, 3, "egg", { amount: 1 }),
        exampleEntry(4, 3, "egg yolk", { amount: 1 }),
        exampleEntry(5, 5, "salt"),
        exampleEntry(6, 5, "pepper"),
        exampleEntry(7, 4, "corn oil", {
          amount: 3,
          unit: "tablespoon",
          isNew: true,
          alternatives: [{ items: [{ amount: 0, unit: "", ingredient: "peanut oil", isNew: false }], note: "" }],
        }),
      ],
      steps: EXAMPLE.steps.map((step) => ({
        ...step,
        actions: step.actions.map((action) => ({ ...action, uses: action.uses.map(({ line, portion }) => ({ id: line, portion })) })),
      })),
    },
  ],
  equipment: [],
  keeping: ["The fritters freeze for 1 month. Reheat them in the oven."],
  notes: [{ id: 1, title: "Choosing the corn", text: "Use corn canned in water, not creamed corn, which makes the batter too wet." }],
  dish: {
    course: ["side"],
    meal: [],
    cuisine: [],
    diet: ["vegetarian", "nut-free"],
    mainIngredient: ["vegetables"],
    method: ["stovetop"],
    season: [],
    tags: [],
  },
};

function householdLines({ units, definitions }: Pick<Household<UnitCandidate, DefinitionCandidate>, "units" | "definitions">): string[] {
  return [
    `THE HOUSEHOLD'S UNITS: ${units.map((unit) => unit.name).join(", ")}`,
    "",
    `THE HOUSEHOLD'S INGREDIENTS: ${definitions.map((definition) => definition.name).join(", ")}`,
  ];
}

/** Whether the question fits what one request may carry (`MAX_AI_TEXT`): the recipe and the household's lists together. Pure. */
export function interpretFits(recipe: ScrapedRecipe, household: Household<UnitCandidate, DefinitionCandidate>): boolean {
  return [...authorLines(recipe), ...householdLines(household), ...household.tags].join("\n").length <= MAX_AI_TEXT;
}

/** Where the author's notes go. Each thing they say is said once, where the cook needs it, so that a note left is one worth turning to. */
const NOTES_RULE =
  "- notes: the author's notes are part of the recipe, so share out what they say to where a cook needs it. A swap for an ingredient goes in its alternatives, what bears on one action in that action's notes, and storing, reheating or making ahead in keeping. Only what has no such place stays here, such as how to choose an ingredient or a variation of the dish: an entry for each, with an id of your own from 1, a title of a few words and the rest in whole sentences. Where one is about a single ingredient or action, that one points at it: put its id in the ingredient's or the action's seeNotes, and nowhere else. Say each thing once. Leave out links, adverts and nutrition.";

/** What the model is asked: the whole recipe in, the whole recipe out. The household's lists and the recipe come last, so that everything before them is the same every time. Pure. */
export function interpretPrompt(recipe: ScrapedRecipe, household: Household<UnitCandidate, DefinitionCandidate>): string {
  return [
    "Put the recipe at the end into our household's format, as JSON.",
    "",
    PURPOSE,
    "",
    "INGREDIENTS",
    "Every line of the author's is an entry in the part that uses it, in the order it is used. Where a line holds several ingredients, or gives one ingredient in two amounts for two uses, give each its own entry.",
    "- id: your own number for the entry, from 1 through the whole recipe. The steps refer to it.",
    ...LINE_RULES,
    "",
    formRules({
      uses: "the ids of the ingredients it uses",
      see: "the ids of the notes you leave (see below) that are about this action",
      naming: "In the steps, call each ingredient by the name you gave it, and leave a swap to the ingredient's alternatives.",
      where: "In an ingredient's amount, just give the author's amount and unit. Anywhere else, put",
    }),
    NOTES_RULE,
    ...dishRules(household.tags),
    "",
    "EXAMPLE",
    "The author's recipe:",
    ...EXAMPLE_LINES.map((line, i) => `#${i + 1} ${line}`),
    EXAMPLE.method,
    `The author's notes: ${EXAMPLE_NOTES}`,
    "The answer:",
    JSON.stringify(INTERPRET_EXAMPLE),
    EXAMPLE_PRINTS,
    "",
    LAST_LOOK,
    "",
    ...householdLines(household),
    "",
    "THE RECIPE:",
    ...authorLines(recipe),
  ].join("\n");
}

/** The same question asked again over an answer a fresh reader found something wrong in. Pure. */
export function amendPrompt(
  recipe: ScrapedRecipe,
  household: Household<UnitCandidate, DefinitionCandidate>,
  { answer, problems }: { answer: InterpretAnswer; problems: readonly string[] }
): string {
  return `${interpretPrompt(recipe, household)}\n${amendment(answer, problems)}`;
}

/** An answer as the recipe's rows, and the form over them. */
export type ReadRows<U, F> = {
  /** Every ingredient, as the answer has it. */
  rows: ReviewRow<U, F>[];
  /** Which of the author's lines each row came of. */
  from: number[];
  /** The author's own figure for each row whose amount was put in metric on the way in. */
  given: (string | null)[];
  /** The form, its ingredients by their row, from 1. */
  form: RestyleAnswer;
  description: Description;
  /** What a lookup says is wrong with the reading of the lines (`readLines`). */
  faults: LineFault[];
};

/**
 * An answer as the recipe's rows and the form over them. The ingredients are
 * the model's reading, looked up in the household's lists (`readLines`), and
 * each is in the form where the answer has it, under its row's number. Its one
 * note is the form's, with its measures still in braces, and the row's, as the
 * author gave them. A note left gets the id it will be saved under, which is
 * what points at it from then on. Pure apart from those ids.
 */
export function rowsOf<U extends UnitCandidate, F extends DefinitionCandidate>(
  { dish, notes: left, ...answer }: InterpretAnswer,
  recipe: ScrapedRecipe,
  { units, definitions, tags }: Household<U, F>
): ReadRows<U, F> {
  const inPart = answer.parts.map((part) => part.ingredients);
  const { rows, from, entries, faults } = readLines(inPart.flat(), ingredientLines(recipe), { units, definitions });
  const rowOf = new Map(entries.flatMap((entry, row) => (entry === null ? [] : [[entry, row] as const])));
  // Two given one number: the steps mean the first.
  const byId = new Map<number, number>();
  for (const entry of inPart.flat()) if (rowOf.has(entry) && !byId.has(entry.id)) byId.set(entry.id, rowOf.get(entry)!);

  const parts = answer.parts.map((part) => ({
    name: part.name,
    ingredients: part.ingredients.flatMap((entry) => {
      const row = rowOf.get(entry);
      return row === undefined ? [] : [{ line: row + 1, note: rows[row]!.note }];
    }),
    steps: part.steps.map((step) => ({
      ...step,
      actions: step.actions.map(({ seeNotes = [], ...action }) => ({
        ...action,
        uses: action.uses.map(({ id, portion }) => ({ line: (byId.get(id) ?? -1) + 1, portion })),
        // By place, as `placeLines` counts them.
        seeNotes: seeNotes.flatMap((id) => {
          const at = left.findIndex((note) => note.id === id);
          return at === -1 ? [] : [at + 1];
        }),
      })),
    })),
  }));
  const notes = left.map(({ id, title, text }) => ({
    id: crypto.randomUUID(),
    title,
    text,
    rows: entries.flatMap((entry, row) => (id !== undefined && inPart.flat().some((own) => own === entry && own.seeNotes.includes(id)) ? [row] : [])),
  }));
  return {
    rows: rows.map((row) => ({ ...row, note: withMeasures(row.note, undefined, asGiven) })),
    from,
    given: entries.map((entry) => (entry === null ? null : imperialFigure(entry))),
    form: { ...answer, notes, parts },
    description: dishOf(dish, tags),
    faults,
  };
}

const IMPERIAL = /^(?:ounce|pound|fluid ounce|(?:british )?pint|quart|gallon)$/;

/** An entry's amount as the author gave it, when the program is to convert it. Pure. */
function imperialFigure({ amount, amountMax, unit }: LineAnswer): string | null {
  const name = unit.trim().toLowerCase();
  if (amount <= 0 || !IMPERIAL.test(name)) return null;
  const figure = (value: number) => String(Math.round(value * 1000) / 1000);
  return `${figure(amount)}${amountMax > amount ? `–${figure(amountMax)}` : ""} ${name}`;
}
