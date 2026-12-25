import { z } from "zod";
import {
  type ActionWords,
  MEASURE_KINDS,
  MEASURE_UNITS,
  type Measure,
  measureSchema,
  printStep,
  stepActionSchema,
  stepLines,
  tidy,
  withMeasures,
} from "../../domain/recipes/form";
import { formatIngredient } from "../../domain/recipes/ingredient";
import type { ParsedRecipeInput } from "../../domain/recipes/recipe";
import { type FormFinding, isSerious, type RestyledLists, type RestyledPart, rowsInPlace } from "../../domain/recipes/style";
import { readJsonAnswer } from "../../lib/ai";
import { AiError } from "./client";

/**
 * The answer's shape as a JSON Schema for the request's `response_format`,
 * written out for the same reason `SCRAPED_JSON_SCHEMA` is: structured output
 * wants every property named, every one required, and no extras. An
 * ingredient is answered by its number and a note, never by its words: the
 * model may move a line to another part and say how it is prepared, but has
 * nothing to rewrite its amount, unit or definition with. A step is a label and its
 * actions, in the order the printer reads their boxes.
 * `test/server/ai/restyle.test.ts` holds it to the zod schema.
 */
export const RESTYLE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["parts", "equipment", "keeping", "measures"],
  properties: {
    parts: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "ingredients", "steps"],
        properties: {
          name: { type: "string" },
          ingredients: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["line", "note"],
              properties: { line: { type: "integer" }, note: { type: "string" } },
            },
          },
          steps: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["title", "actions"],
              properties: {
                title: { type: "string" },
                actions: {
                  type: "array",
                  items: {
                    type: "object",
                    additionalProperties: false,
                    required: ["say", "heat", "during", "until", "time", "when", "repeat", "wait", "uses", "notes"],
                    properties: {
                      say: { type: "string" },
                      heat: { type: "string" },
                      during: { type: "string" },
                      until: { type: "string" },
                      time: { type: "string" },
                      when: { type: "string" },
                      repeat: { type: "string" },
                      wait: { type: "string", enum: ["none", "active", "hands-off"] },
                      uses: {
                        type: "array",
                        items: {
                          type: "object",
                          additionalProperties: false,
                          required: ["line", "portion"],
                          properties: { line: { type: "integer" }, portion: { type: "string" } },
                        },
                      },
                      notes: {
                        type: "array",
                        items: {
                          type: "object",
                          additionalProperties: false,
                          required: ["kind", "text"],
                          properties: {
                            kind: { type: "string", enum: ["warning", "reason", "expect", "recovery", "tip", "substitution", "alternative", "storage"] },
                            text: { type: "string" },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    equipment: { type: "array", items: { type: "string" } },
    keeping: { type: "array", items: { type: "string" } },
    measures: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "kind", "amounts", "unit"],
        properties: {
          id: { type: "integer" },
          kind: { type: "string", enum: [...MEASURE_KINDS] },
          amounts: { type: "array", items: { type: "number" } },
          unit: { type: "string", enum: [...MEASURE_UNITS] },
        },
      },
    },
  },
} as const;

const storedNotes = stepActionSchema.shape.notes.unwrap();

/** One action as the model answers it: the stored action, its ingredients by line number. A note left empty says nothing and is dropped. */
export const AnsweredActionSchema = stepActionSchema.extend({
  uses: z.array(z.object({ line: z.number().int(), portion: z.string().default("") })).default([]),
  notes: z.preprocess(
    (notes) => (Array.isArray(notes) ? notes.filter((note) => typeof note?.text !== "string" || note.text.trim() !== "") : notes),
    storedNotes.default([])
  ),
});

/** One step as the model answers it: its label and its actions. */
export const AnsweredStepSchema = z.object({ title: z.string().default(""), actions: z.array(AnsweredActionSchema).default([]) });

/** One ingredient line as the model answers it: its number in the prompt, from 1 through the whole recipe, and its note. */
export const AnsweredLineSchema = z.object({ line: z.number().int(), note: z.string().default("") });

/** One part as the model answers it. */
export const AnsweredPartSchema = z.object({
  name: z.string().default(""),
  ingredients: z.array(AnsweredLineSchema).default([]),
  steps: z.array(AnsweredStepSchema).default([]),
});

/** The recipe's own lines, tidied as the printer tidies a step, a blank one dropped. */
const answeredLines = z
  .array(z.string().trim())
  .default([])
  .transform((lines) => lines.filter((line) => line !== "").map(tidy));

/** The whole answer. Nothing else is read off it, so nothing else is declared. */
export const RestyleAnswerSchema = z.object({
  parts: z.array(AnsweredPartSchema).default([]),
  equipment: answeredLines,
  keeping: answeredLines,
  measures: z.array(measureSchema).default([]),
});

export type AnsweredPart = z.infer<typeof AnsweredPartSchema>;
export type RestyleAnswer = z.infer<typeof RestyleAnswerSchema>;

/** A part the restyle can read: a saved one, or one of an unsaved draft's, whose rows have no ids yet. */
export type StylablePart = ParsedRecipeInput["parts"][number];

/** A part as the prompt shows it: the name, the ingredient lines as the app renders them, and the steps as three fields each. */
export type PromptPart = { name: string; ingredients: string[]; steps: { title: string; text: string; summary: string }[] };

/**
 * The marker after an ingredient line that names its definition: what an action is
 * told to call the ingredient.
 *
 * Lower cased, because the model copies the marker verbatim into the middle of
 * a sentence and a library of Title Case definitions then reads as "melt Unsalted
 * Butter". Asking for the sentence's own case did not hold on either model; the
 * marker is the one place it can be made true rather than asked for, and lower
 * case is what a recipe writes mid-sentence anyway. Pure.
 */
export function definitionMarker(name: string): string {
  return `(ingredient: ${name.trim().toLowerCase()})`;
}

/**
 * The parts as the prompt shows them. Ingredient lines are formatted the way
 * the recipe page formats them (`formatIngredient`) rather than sent as the
 * raw `originalText`, because the list the model reads should be the list the
 * household reads. A row that formats to nothing falls back to its raw line so
 * no ingredient goes unmentioned. A row garnish could not read shows its raw
 * line, which leaves out the note it is stored with, so the note is put after
 * it: the answer writes every note afresh, and one it was never shown is one it
 * would blank. A row with a definition carries `(ingredient: …)` after
 * it: the name an action calls the ingredient by. Pure.
 */
export function promptParts(parts: readonly StylablePart[]): PromptPart[] {
  return parts.map((part) => ({
    name: part.name,
    ingredients: part.ingredients.map((row) => {
      const formatted = formatIngredient(row).trim();
      const read = formatted === "" ? row.originalText.trim() : formatted;
      const note = row.note.trim();
      const line = read.toLowerCase().includes(note.toLowerCase()) ? read : `${read}, ${note}`;
      return row.definition ? `${line} ${definitionMarker(row.definition.name)}` : line;
    }),
    steps: part.steps.map((step) => ({ title: step.title, text: step.text, summary: step.summary })),
  }));
}

/** The parts with a step: a recipe with none has nothing to rewrite, and the model is not called. Pure. */
export function partsWithSteps<P extends { steps: readonly unknown[] }>(parts: readonly P[]): P[] {
  return parts.filter((part) => part.steps.length > 0);
}

/**
 * The answer as the recipe's rows: each line number turned back into the
 * row's place (from 0), and every row the answer left out put back where it
 * was — in the answered part of the same name, or, when the answer has none,
 * in a part of that name with no steps, where the recipe has it. A model asked to rebuild
 * the parts still tends to leave out a part with nothing to rewrite, and the
 * row is the author's either way, so leaving it out costs nothing it must
 * not. A line named twice, or one the recipe does not have, is a broken
 * answer: `malformed`, and nothing is changed. An action's `uses` are turned
 * into rows the same way, but one the recipe does not have is left for the
 * check to report, since no line depends on it. A note is tidied as the
 * printer tidies a step ("¼-inch/6mm" is "6 mm"). Each step also carries the
 * words its actions print, which is what the second reading and the screens read. Pure.
 */
export function placeLines(original: readonly StylablePart[], answered: readonly AnsweredPart[]): RestyledPart[] {
  const inPlace = rowsInPlace(original);
  const count = inPlace.flat().length;
  const seen = new Set<number>();
  const parts = answered.map((part) => {
    const rows: number[] = [];
    const notes: string[] = [];
    for (const { line, note } of part.ingredients) {
      const row = line - 1;
      if (row < 0 || row >= count)
        throw new AiError("malformed", `The model named ingredient ${line}, which the recipe does not have, so nothing was changed.`);
      if (seen.has(row)) throw new AiError("malformed", `The model put ingredient ${line} in twice, so nothing was changed.`);
      seen.add(row);
      rows.push(row);
      notes.push(tidy(note));
    }
    const steps = part.steps.map(({ title, actions }) => ({
      title,
      ...printStep(actions),
      actions: actions.map(({ uses, ...action }) => ({ ...action, uses: uses.map(({ line, portion }) => ({ row: line - 1, portion })) })),
    }));
    return { name: part.name, rows, notes, steps };
  });
  const fold = (name: string) => name.trim().toLowerCase();
  original.forEach((part, p) => {
    const missing = inPlace[p]!.filter((row) => !seen.has(row));
    if (missing.length === 0) return;
    let home = parts.find((answeredPart) => fold(answeredPart.name) === fold(part.name));
    if (home === undefined) {
      // Back where it was: before the first answered part that the recipe has after it.
      const later = new Set(original.slice(p + 1).map((after) => fold(after.name)));
      const at = parts.findIndex((answeredPart) => later.has(fold(answeredPart.name)));
      home = { name: part.name, rows: [], notes: [], steps: [] };
      parts.splice(at === -1 ? parts.length : at, 0, home);
    }
    for (const row of missing) {
      home.rows.push(row);
      home.notes.push(part.ingredients[inPlace[p]!.indexOf(row)]!.note);
    }
  });
  if (parts.length === 0) throw new AiError("malformed", "The model answered with no parts, so nothing was changed.");
  return parts;
}

/**
 * The rule above every other: what the recipe tells you is the recipe's. It
 * leads the prompt because a model reads the top of it best, and the
 * second reading (`formCheck.ts`) looks for what was lost regardless.
 *
 * It says the whole rule rather than the numbers alone because the numbers were
 * never what went missing: the lab found a rewrite that kept every quantity and
 * still turned "add sugar if the sauce is sour" into "add sugar".
 */
export const FIXED_RESTYLE_LINE =
  "Temperatures, times and quantities keep the author's own values: you never convert, round or drop one. Nothing else the recipe tells you may be lost either: every instruction, condition, cue, warning, shortcut, storage note and description of how to do something must still be there afterwards, including any in brackets at the end of a step. Reword and regroup freely; do not drop.";

/** How a part is headed in the prompt. The unnamed part is the main body and says so. Pure. */
function partHeading(name: string): string {
  return name.trim() === "" ? 'PART "" (the recipe\'s main body)' : `PART "${name}"`;
}

/** One of the example's actions: the boxes it fills, the rest empty. */
const exampleAction = (filled: Partial<z.infer<typeof AnsweredActionSchema>> & { say: string }) => ({
  say: filled.say,
  heat: filled.heat ?? "",
  during: filled.during ?? "",
  until: filled.until ?? "",
  time: filled.time ?? "",
  when: filled.when ?? "",
  repeat: filled.repeat ?? "",
  wait: filled.wait ?? "none",
  uses: filled.uses ?? [],
  notes: filled.notes ?? [],
});

/**
 * The prompt's one worked step: an author's paragraph with something for most
 * boxes in it, and the actions it becomes. What it prints is printed here by
 * the real printer, so the example cannot drift from the page.
 */
export const EXAMPLE = {
  author:
    "Heat 2 tbsp of the corn oil in a large skillet over moderately high heat (any neutral oil is fine). Fry spoonfuls of the batter, 4 at a time, for 2-3 mins each side or until golden, then drain on paper towel. DON'T crowd the pan or they'll steam! I like to keep mine warm in a low oven while I fry the rest.",
  step: {
    title: "Fry the fritters",
    actions: [
      exampleAction({
        say: "Heat 2 tbsp of the corn oil in a large frying pan",
        heat: "medium-high",
        uses: [{ line: 6, portion: "2 tbsp" }],
        notes: [{ kind: "substitution", text: "Any neutral oil can be used in place of the corn oil." }],
      }),
      exampleAction({
        say: "Fry spoonfuls of the batter",
        until: "until golden",
        time: "2-3 mins each side",
        repeat: "4 at a time, draining each batch on paper towel",
        wait: "active",
        notes: [
          { kind: "tip", text: "The cooked fritters can be kept warm in a low oven while the rest are fried." },
          { kind: "warning", text: "Do not crowd the pan, or the fritters will steam." },
        ],
      }),
    ],
  },
};

/** What a step prints, as the page draws it: a line an action, its notes under it. Pure. */
export function printedLines(actions: readonly ActionWords[]): string[] {
  return stepLines(actions).map((line) => (line.kind === "action" ? `- ${line.text}` : `    ${line.text}`));
}

/**
 * How the form is filled: the whole of what the model is told but for the
 * recipe. It is code and not a setting, because each rule
 * here is one the printer or the parser depends on.
 *
 * What the printer does comes first, since every rule about the boxes follows
 * from it: a model that knows its clause will be joined to a heat and a time
 * leaves them out of the clause. Then the boxes, one worked step, how the
 * recipe is laid out, and the words. A rule is said once, with a short example
 * from a dish the household is unlikely to be sending, since a small model
 * copies its examples.
 */
const formInstructions = (naming: string) =>
  [
    "HOW THE FORM IS PRINTED",
    "A program, not a person, writes the page from your form. It prints each action as one line, joining the boxes in this fixed order and skipping the empty ones:",
    "    [when], say [over the heat], [during], [until] [, time] [, repeat].",
    "The program cannot fix grammar, move words or notice a gap. What you leave out is lost, and a thing you put in two boxes is printed twice. So each thing goes in the one box it belongs in, and nowhere else.",
    '- Nothing invented. A box the author did not fill is "". Never supply a heat, a cue, a time, a reason or advice the author did not give, however sensible.',
    '- Nothing dropped. Every instruction, number, cue, condition, warning, reason, tip, substitution and alternative goes in some box. Only words that tell a cook nothing may go: greetings, encouragement, the author\'s life and blog, a bare pointer such as "(Note 3)".',
    "- Copy every number, time, temperature and measure exactly as the author wrote it. The program tidies how they are written.",
    `- The page is in metric, and the program does the sums. Never write a measure the author gave only in °F, inches, ounces, pounds, pints, quarts or gallons into the words, in any box or line. Write a number in braces where it goes, and put the measure in \`measures\` under that number: "Heat the oven to {1}", with { "id": 1, "kind": "exact", "amounts": [350], "unit": "fahrenheit" }. Number them from 1 through the whole answer, a new number each time one is said. The braces stand for the figure and its unit alone: "two {2} tins", "a {3} can", "about {4} thick".`,
    '    `amounts` are the author\'s own figures, as numbers (1/2 is 0.5). `kind`: "exact" for one figure; "range" for its two ends ("2-3 lb"); "choice" for one or the other ("8- or 9-inch"); "size" for the sides of a tin ("9 x 13 inch"); "change" for a rise or fall in temperature ("lower it by 25°F" is "by {5}"). `unit`: say it where the author left it out ("Bake at 350" in an American recipe is fahrenheit). "1 lb 2 oz" is [1, 2] in "pound and ounce". Ounces of a liquid are "fluid ounce", and a British, Irish or Australian pint is "british pint".',
    "    Cups, spoons, times and anything metric are written in the words as they are. Where the author gave a measure in metric too, write their metric figure and leave the other out.",
    "",
    "THE BOXES OF AN ACTION",
    'An action is one thing the cook does, with its own heat, cue and time. "Add the ginger and cook 10 seconds. Turn the heat to high, add the garlic and toss for 10 seconds" is two actions.',
    '- `say`: the one thing done, as an instruction that starts with its verb, with full articles ("Add the garlic to the pan", not "Add garlic to pan"). What it is done to, where and how belong inside it, in natural order. Never put the condition, the heat, what goes on meanwhile, the cue or the time in it. Wrong: `say` "Simmer the beans, covered, over low heat until soft". Right: `say` "Simmer the beans", `heat` "low", `during` "covered", `until` "until soft". The cue is printed straight after `say`, so end on the verb it belongs to: "Spread the onions over the base and fry", then "until browned". Keep the author\'s technique words (sauté, deglaze, fold, blanch).',
    '- `heat`: the heat this action cooks at, only where it is set or changes. For a stove, one of: low, medium-low, medium, medium-high, high (the nearest of these to the author\'s own word). Otherwise the author\'s temperature or appliance setting ("180°C fan", "LOW"). "Turn the heat up to high and add the garlic" is `say` "Add the garlic", `heat` "high".',
    '    Heating an oven, or only turning a heat up or down, is an action whose `say` holds the setting, with `heat` "": "Heat the oven to 180°C fan", "Reduce the heat to low". Keep the fan or conventional setting the author gave, and do not work out the other.',
    '- `during`: what goes on while it cooks or waits: "covered", "stirring occasionally".',
    '- `until`: the cue that says it is done, beginning with "until": "until golden".',
    '- `time`: the bare time: "5 minutes", "at least 2 hours, up to 3 days". Where the author gives a time or a cue ("for 5 minutes or until golden"), fill both boxes.',
    '- `when`: the condition for doing this action at all ("if using dried beans"), or the wait it is done during ("while the rice cooks"), where the author says so with "meanwhile", "while" or "also". What the author only wrote after a wait is done after it.',
    '- `repeat`: a phrase that reads after a comma, for an action done in rounds. What finishes each round is inside it: "in 2 batches, removing each batch to a plate".',
    '- `wait`: "none" while the cook is working. "active" when they wait but must watch or stir. "hands-off" when they can walk away: marinating, soaking, chilling, resting, proving, a long covered simmer or roast. The page warns the cook to start ahead from the longest hands-off wait, so a wait of hours must be its own action with its `time`.',
    '- `uses`: every ingredient line the action touches, by its number, with `portion` "" for all of it or the part used ("1 tbsp", "half", "the white parts", "the rest"). A thing made earlier (the sauce, the dough) is not an ingredient line; an action on it alone has no `uses`.',
    "- `notes`: what the author says about this action that is not itself something to do. Each is one or more whole, plain sentences that make sense read alone, on the action it is about. The kinds:",
    "    reason (why it is done, or why a time is a range), expect (what will happen, or how it will look), recovery (what to do if it goes wrong), tip, substitution (another ingredient), alternative (another way of doing it), storage.",
    '    warning: what the cook must not do, or must do for safety, written as an instruction that carries its own reason: "Do not lift the lid, or the rice will cook unevenly." Write an action\'s other notes before its warnings.',
    '    An option the author offers ("if you prefer", "you can also", "optional") is a note that keeps its condition, never an instruction: "If you prefer a thinner soup, add a little water."',
    "    Another whole way of doing a step (on the barbecue, in a slow cooker) is one alternative note on the first action it replaces, written out in full and saying when it applies.",
    "",
    "EXAMPLE",
    `The author wrote: "${EXAMPLE.author}" In that recipe the corn oil is line #6, and the batter was made in an earlier step.`,
    "The step:",
    JSON.stringify(EXAMPLE.step),
    "It prints:",
    ...printedLines(EXAMPLE.step.actions),
    "",
    "PARTS, LINES AND STEPS",
    '- A part is a thing made on its own and joined in later (a marinade, a sauce mixed ahead), named with a short noun in sentence case: "Marinade". The dish itself is the part named "", and a recipe made in one go is that part alone. What is only for serving goes in a last part, "To serve". A heading that only sorts the list ("For the rest of the dish", "Extras") is not a part: its lines join the part that uses them. Parts come in the order the cook makes them, so a marinade comes before the dish.',
    '- Put every ingredient line in exactly one part, by its number, in the order that part\'s steps use them. Its `note` is how it is prepared, as the words that follow the ingredient: "finely diced", "at room temperature", "optional". Keep everything the line\'s own note says, a weight or size in it too ("large, 670 g"), add the preparation the method gives, and write "" for nothing. No brackets, no leading comma, and never the quantity, unit or ingredient the line opens with.',
    '- A step is one stage of the cooking, and a stage ends at a wait. It runs until the cook has to wait for a time or a cue; what has nothing to wait for (heating the oil, seasoning, tasting, setting something aside) joins the step it leads into or finishes. Fragments of one stage ("Add the onion." "Stir." "Cook 5 minutes.") are one step, and short waits may share a step where one label covers them. A marinade\'s wait ends the step that mixes it; a rest or a chill is a step of its own. Keep the author\'s order.',
    '- `title` is the step\'s label: a short verb phrase for what the stage achieves ("Sear the beef", "Simmer the soup"), so that the labels alone read as an outline of the recipe. Every step has one.',
    '- The recipe\'s first step, in whichever part comes first, is "Prepare the ingredients", when anything has to be cut, peeled, grated, soaked or brought to room temperature before the cooking. It has one action for each ingredient that has something done to it ("Peel the carrots and cut them into wedges"), taken from the method and from the ingredient lines, with a tip about that ingredient as a note on its action. An ingredient with nothing to prepare gets no action, and heating an oven or lining a tray belongs to the cooking. The cooking steps then name the ingredient alone: "Add the carrots".',
    "",
    "EQUIPMENT AND KEEPING",
    '- `equipment`: the special gear the author names that a kitchen might not have, one entry each, with the author\'s alternatives: "a wok", "a Dutch oven with a lid", "a sugar thermometer", "a slow cooker", "a banneton, or a bowl lined with a tea towel". Not bowls, spoons, knives, ordinary pans or a stove. [] when there is none.',
    "- `keeping`: how to store it, how long it keeps, how to reheat it, what can be made ahead, and how much it makes: each a short whole sentence. Take these out of the steps, so they are said once; a step that only stores the food becomes `keeping`. [] when the author says none of this.",
    "",
    "WORDS",
    `- ${naming} Write it in the sentence's own case, with a capital only for a proper name (Parmesan, Dijon). One with none goes by its plain name, in the Australian word for it: spring onion (not scallion), cornflour (not cornstarch), bicarbonate of soda (not baking soda), coriander (not cilantro), tomato sauce (not ketchup), plain flour (not all-purpose), icing sugar (not powdered), beef mince (not ground beef). Name each ingredient, never "the remaining ingredients".`,
    '- Give a quantity in `say` only where the action uses part of a line: "1 tbsp of the oil", then "the remaining oil".',
    '- Write the whole form in English, whatever language the recipe is in, since the program joins the boxes with English words: "faites fondre à feu doux jusqu\'à ce que ce soit doré" is `say` "Melt", `heat` "low", `until` "until golden". Notes, equipment and keeping too. A dish or an ingredient with no English name keeps its own.',
    '- Write to nobody and from nobody: no "I", "my" or "you\'ll love", no encouragement, no exclamation marks, no capitals for shouting. A personal aside that carries a tip becomes the tip.',
    '- Australian spelling and kitchen words: frying pan (not skillet), baking tray (not baking sheet), baking paper (not parchment), the grill (not the broiler), stick blender (not immersion blender), muslin (not cheesecloth), packet (not package), and "heat the oven", not "preheat".',
    "",
    "BEFORE YOU WRITE",
    "Read the recipe as a cook would: what the dish is, what each of the author's steps is for, every wait and when it has to start, and everything easy to lose (asides in brackets, alternatives, warnings, tips, serving notes).",
    "BEFORE YOU ANSWER",
    "Read each action back as it will print, and the whole against the original, as an editor who did not write it. Fix a line that is not one good sentence; a heat, cue or time said both in `say` and in its box; anything of the author's that is missing; anything the author never said; the same thing said in two places, though the prep step may repeat an ingredient's note.",
  ].join("\n");

/** The form over a recipe whose lines are read: each definition is marked after its line (`definitionMarker`). */
export const FORM_INSTRUCTIONS = formInstructions(
  'Call an ingredient by the name marked `(ingredient: …)` after its line, even where the author\'s method uses another: a line marked (ingredient: tomato sauce) is "the tomato sauce" though the author writes "ketchup".'
);

/** The form over a recipe whose lines the same answer reads. */
export const FORM_INSTRUCTIONS_READING = formInstructions(
  'Call an ingredient by the `ingredient` or `newIngredient` you gave it, even where the author\'s method uses another word: one whose `ingredient` is tomato sauce is "the tomato sauce" though the author writes "ketchup".'
);

const OPENING =
  "Below is one recipe as its author wrote it. Sort it into the form described here, and answer with JSON matching the schema. A cook following the form must get the author's result: the same dish, the same stages in the same order, the same cues, waits and warnings.";

/** `value` with `change` over every text in it. Pure. */
function eachText<T>(value: T, change: (text: string) => string): T {
  if (typeof value === "string") return change(value) as T;
  if (Array.isArray(value)) return value.map((item) => eachText(item, change)) as T;
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, eachText(item, change)])) as T;
}

/** The answer's words with each measure they name in its place, in metric (`withMeasures`); `after` is what to put behind each. Pure. */
export function inMetric({ measures, ...words }: RestyleAnswer, after?: (measure: Measure) => string): Omit<RestyleAnswer, "measures"> {
  return eachText(words, (text) => withMeasures(text, measures, after));
}

/** A recipe as the prompts show it: its parts, and the equipment and keeping it already has. */
export type PromptRecipe = { parts: readonly PromptPart[] } & Partial<RestyledLists>;

/**
 * What the model is asked: the task, the fixed line, how the form is filled,
 * then the recipe part by part. The recipe comes last, so that everything
 * before it is the same for every recipe.
 *
 * Ingredient lines are numbered through the whole recipe (#1, #2, …) rather
 * than per part, because a line may move to another part and the number is
 * how the answer says which line it moved. Pure.
 */
export function restylePrompt(recipe: PromptRecipe): string {
  return [OPENING, FIXED_RESTYLE_LINE, "", FORM_INSTRUCTIONS, "", "Answer with the JSON only.", "", "RECIPE:", ...recipeLines(recipe)].join("\n");
}

/** The recipe as the prompts show it: part by part, its ingredient lines numbered through the recipe, its steps numbered within the part, then the equipment and keeping it already has. Pure. */
export function recipeLines({ parts, equipment = [], keeping = [] }: PromptRecipe): string[] {
  const lines: string[] = [];
  let line = 0;
  for (const part of parts) {
    lines.push("", partHeading(part.name), "INGREDIENTS:");
    if (part.ingredients.length === 0) lines.push("(none)");
    else for (const ingredient of part.ingredients) lines.push(`#${++line} ${ingredient}`);
    lines.push("STEPS:");
    if (part.steps.length === 0) lines.push("(none)");
    else for (const [index, step] of part.steps.entries()) lines.push(`${index + 1}. ${promptStep(step)}`);
  }
  if (equipment.length > 0) lines.push("", "EQUIPMENT (already noted, every line stays):", ...equipment.map((item) => `- ${item}`));
  if (keeping.length > 0) lines.push("", "KEEPING (already noted, every line stays):", ...keeping.map((item) => `- ${item}`));
  return lines;
}

/** What was found in a form as the list its correction works through: what changes the dish first, then what only reads badly. Pure. */
export function revisionProblems(findings: readonly FormFinding[]): string[] {
  const inOrder = [...findings.filter(isSerious), ...findings.filter((finding) => !isSerious(finding))];
  return inOrder.map(({ quote, problem, fix, step, line }) =>
    [step > 0 ? `Step ${step}:` : line > 0 ? "An ingredient line:" : "", problem, quote === "" ? "" : `The words: “${quote}”.`, fix]
      .filter((piece) => piece !== "")
      .join(" ")
  );
}

/**
 * The second look, asked only when the reader found something in the first
 * form: how the form is filled, the original, the form as the model answered
 * it, and the problems, with the instruction to fix those and leave the rest
 * alone. A fresh call reads the form as something written, which the first
 * call, writing front to back, never does; and the list comes from a reader
 * that did not write it. Pure.
 */
export function revisePrompt({ recipe, answer, problems }: { recipe: PromptRecipe; answer: RestyleAnswer; problems: readonly string[] }): string {
  return [
    "Below are a recipe as its author wrote it, how a form is filled from a recipe, and the form as it was filled from this one. An editor has checked the form against the original and found the problems listed. Answer with the corrected form as JSON matching the schema, in the same shape.",
    "Fix every problem on the list. Change nothing else: keep the form's parts, labels, actions and wording wherever no problem touches them. The fix must keep the author's intent: the same stages, cues, waits and warnings.",
    FIXED_RESTYLE_LINE,
    "",
    "PROBLEMS:",
    ...problems.map((problem) => `- ${problem}`),
    "",
    FORM_INSTRUCTIONS,
    "",
    "THE ORIGINAL RECIPE:",
    ...recipeLines(recipe),
    "",
    "THE FORM (ingredient lines by their number above; the editor read each of its measures already put in metric):",
    JSON.stringify(answer),
    "",
    "Answer with the JSON only.",
  ].join("\n");
}

/**
 * One step as the prompt shows it. A step that already carries a label or a
 * supporting line is shown with them marked, so a second restyle reads what the
 * first wrote rather than finding a sentence it cannot place. Pure.
 */
function promptStep(step: PromptPart["steps"][number]): string {
  const label = step.title.trim() === "" ? "" : `[label: ${step.title.trim()}] `;
  const support = step.summary.trim() === "" ? "" : ` [supporting line: ${step.summary.trim()}]`;
  return `${label}${step.text}${support}`;
}

/**
 * The form out of the message content: JSON, because the request asked for
 * it, with a fence stripped for a model that fences anyway. Throws
 * `AiError("malformed", …)` for anything that is not an answer. Pure.
 */
export function parseRestyleAnswer(content: string): RestyleAnswer {
  const read = readJsonAnswer(content, RestyleAnswerSchema, "form", "nothing was changed");
  if (!read.ok) throw new AiError("malformed", read.message);
  return read.value;
}
