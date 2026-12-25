// The restyle read (M37.4): the prompt, the answer parser, placing the lines,
// and the whole pass against an injected runner. No provider is ever called —
// a test that spends a request is not a test — so every case drives
// `runRestyle` with a fake runner, or the fetch runner with a fake `fetch`.

import { isNotFound } from "@tanstack/react-router";
import { afterEach, describe, expect, test, vi } from "vitest";
import { createRecipe, getRecipe, listRecipes, updateRecipe } from "../../../src/api/rpc/recipes";
import aiSettings from "../../../src/db/models/ai/repo";
import recipes from "../../../src/db/models/recipe/repo";
import { printStep, stepActionSchema } from "../../../src/domain/recipes/form";
import type { Recipe, RecipeInput } from "../../../src/domain/recipes/recipe";
import { type RestyledPart, structuralFindings } from "../../../src/domain/recipes/style";
import { AI_TIMEOUT_MS, AiError } from "../../../src/server/ai/client";
import { FORM_CHECK_TIMEOUT_MS } from "../../../src/server/ai/formCheck";
import { apiProvider } from "../../../src/server/ai/provider/api";
import {
  applyRestyle,
  createRestyledRecipe,
  MAX_REVISIONS,
  RESTYLE_BUDGET_MS,
  RESTYLE_TIMEOUT_MS,
  restoreSteps,
  restyleDraft,
  restyleSteps,
  runRestyle,
} from "../../../src/server/ai/restyle";
import {
  AnsweredActionSchema,
  AnsweredLineSchema,
  type AnsweredPart,
  AnsweredPartSchema,
  AnsweredStepSchema,
  definitionMarker,
  EXAMPLE,
  FIXED_RESTYLE_LINE,
  FORM_INSTRUCTIONS,
  parseRestyleAnswer,
  partsWithSteps,
  placeLines,
  promptParts,
  RESTYLE_JSON_SCHEMA,
  RestyleAnswerSchema,
  restylePrompt,
  revisionProblems,
} from "../../../src/server/ai/restylePrompt";
import { connectAi, fakeAi, useChosenModels } from "../../helpers/ai";
import { answeredAction as act, answeredPart, finding, formAi, formedStep, restyledAction } from "../../helpers/restyle";
import { callServerFn, useTempDataDir } from "../../helpers/server";

const chosen = useChosenModels({ restyle: "test-model" });

useTempDataDir();

const ids = {
  butter: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  syrup: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
};

const definition = (id: string, name: string, pluralName: string | null = null) => ({
  id,
  name,
  pluralName,
  aliases: [],
  aisle: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
});

/** Two parts, so the pairing has something to get wrong: a main body and a named one. */
function doc(): RecipeInput {
  return {
    name: "Anzac biscuits",
    recipeServings: 24,
    parts: [
      {
        name: "",
        ingredients: [
          { quantity: 125, definition: definition(ids.butter, "butter"), fixed: false },
          { quantity: null, note: "a pinch of salt" },
        ],
        steps: [{ text: "Heat the oven to 180°C." }, { text: "Melt the butter." }, { text: "Bake for 15 minutes until golden." }],
      },
      {
        name: "Golden syrup mixture",
        ingredients: [{ quantity: 2, definition: definition(ids.syrup, "golden syrup"), fixed: false }],
        steps: [{ text: "Warm the golden syrup for 2 minutes." }],
      },
    ],
  };
}

/** The saved recipe, as `runRestyle` reads it. */
async function saved(): Promise<Recipe> {
  return await callServerFn(createRecipe, doc());
}

/** A chat completion envelope carrying `content`. */
const completion = (content: string) => ({ choices: [{ message: { content } }] });

function fakeFetch(status: number, body: unknown) {
  const calls: { url: string; init?: RequestInit }[] = [];
  const fetcher = async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  };
  return Object.assign(fetcher, { calls });
}

/** A model's whole answer as the JSON it sends; `findings` makes the same answer, read as the second question's, one that found nothing. */
const answer = (parts: readonly AnsweredPart[], lists: { equipment?: string[]; keeping?: string[]; measures?: object[] } = {}) =>
  JSON.stringify({ parts, equipment: [], keeping: [], measures: [], ...lists, findings: [] });

/** The syrup's part filled in right. */
const SYRUP = answeredPart(
  "Golden syrup mixture",
  [[3, ""]],
  ["Warm the syrup", act("Warm the golden syrup", { time: "2 minutes", uses: [{ line: 3, portion: "" }] })]
);
const BODY_LINES: [number, string][] = [
  [1, ""],
  [2, "a pinch of salt"],
];
const MELT = act("Melt the butter", { uses: [{ line: 1, portion: "" }] });

/** The form a model would fill if it did everything right: same parts, same names, every fact kept. */
const GOOD = [
  answeredPart(
    "",
    BODY_LINES,
    ["Melt the butter", act("Heat the oven to 180°C"), MELT],
    ["Bake the biscuits", act("Bake", { until: "until golden", time: "15 minutes", wait: "hands-off" })]
  ),
  SYRUP,
];

/** GOOD as the model's JSON. */
const GOOD_JSON = answer(GOOD);

/** GOOD placed: what the pass hands back, and what a save takes. */
const GOOD_PARTS: RestyledPart[] = [
  {
    name: "",
    rows: [0, 1],
    notes: ["", "a pinch of salt"],
    steps: [
      formedStep("Melt the butter", restyledAction("Heat the oven to 180°C"), restyledAction("Melt the butter", { uses: [{ row: 0, portion: "" }] })),
      formedStep("Bake the biscuits", restyledAction("Bake", { until: "until golden", time: "15 minutes", wait: "hands-off" })),
    ],
  },
  {
    name: "Golden syrup mixture",
    rows: [2],
    notes: [""],
    steps: [formedStep("Warm the syrup", restyledAction("Warm the golden syrup", { time: "2 minutes", uses: [{ row: 2, portion: "" }] }))],
  },
];

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("the prompt", () => {
  const promptStep = (text: string, title = "", summary = "") => ({ title, text, summary });
  const parts = [
    { name: "", ingredients: ["125 g butter"], steps: [promptStep("Melt the butter."), promptStep("Bake for 15 minutes.")] },
    { name: "Topping", ingredients: ["2 tbsp golden syrup"], steps: [promptStep("Warm the syrup.")] },
  ];

  test("opens with the task and the fixed line, and ends with the recipe", () => {
    const prompt = restylePrompt({ parts });
    expect(prompt.split("\n")[1]).toBe(FIXED_RESTYLE_LINE);
    expect(FIXED_RESTYLE_LINE).toMatch(/you never convert, round or drop one/);
    expect(prompt.indexOf(FORM_INSTRUCTIONS)).toBeGreaterThan(prompt.indexOf(FIXED_RESTYLE_LINE));
    expect(prompt.indexOf("RECIPE:")).toBeGreaterThan(prompt.indexOf(FORM_INSTRUCTIONS));
  });

  // Each is a decision about how a recipe reads. A small model does what it is told and no more, so a phrase edited out of the prompt is a decision dropped.
  test.each<[string, RegExp]>([
    ["a program prints the form, in a fixed order", /\[when\], say \[over the heat\], \[during\], \[until\] \[, time\] \[, repeat\]/],
    ["the printer cannot mend grammar", /cannot fix grammar, move words/],
    ["a thing in two boxes is printed twice", /in two boxes is printed twice/],
    ["the actions are read back as they print", /Read each action back as it will print/],
    ["nothing invented", /Nothing invented\. A box the author did not fill is ""/],
    ["nothing dropped", /Nothing dropped\. Every instruction, number, cue, condition, warning, reason, tip, substitution and alternative/],
    ["numbers as the author wrote them", /Copy every number, time, temperature and measure exactly as the author wrote it/],
    ["parts by what is made", /A part is a thing made on its own and joined in later \(a marinade, a sauce mixed ahead\)/],
    ["the dish itself unnamed", /The dish itself is the part named ""/],
    ["To serve last", /goes in a last part, "To serve"/],
    ["a sorting heading is no part", /"For the rest of the dish", "Extras"\) is not a part/],
    ["each line placed once", /Put every ingredient line in exactly one part, by its number/],
    ["a note is the preparation, never the amount", /`note` is how it is prepared.*never the quantity, unit or ingredient the line opens with/],
    ["a note keeps the weight its line's note had", /Keep everything the line's own note says, a weight or size in it too/],
    ["a stage ends at a wait", /a stage ends at a wait/],
    ["fragments are one step", /Fragments of one stage .* are one step/],
    ["the author's order", /Keep the author's order/],
    ["labels read as an outline", /the labels alone read as an outline/],
    ["the prep step comes first", /first step, in whichever part comes first, is "Prepare the ingredients"/],
    ["one prep action an ingredient", /one action for each ingredient that has something done to it/],
    ["no prep action for nothing", /An ingredient with nothing to prepare gets no action/],
    ["then the ingredient alone", /The cooking steps then name the ingredient alone/],
    ["say is one imperative clause with articles", /`say`: the one thing done, as an instruction that starts with its verb, with full articles/],
    ["say holds no other box", /Never put the condition, the heat, what goes on meanwhile, the cue or the time in it/],
    [
      "say holds no other box, shown wrong and right",
      /Wrong: `say` "Simmer the beans, covered, over low heat until soft"\. Right: `say` "Simmer the beans", `heat` "low"/,
    ],
    ["technique words kept", /Keep the author's technique words/],
    ["ingredients by their marker", /Call an ingredient by the name marked `\(ingredient: …\)` after its line, even where the author's method uses another/],
    ["in the sentence's own case", /in the sentence's own case/],
    ["quantities only for a portion", /Give a quantity in `say` only where the action uses part of a line/],
    ["impersonal", /no "I", "my".*no encouragement, no exclamation marks/],
    ["an aside becomes the tip", /A personal aside that carries a tip becomes the tip/],
    ["the five heats", /low, medium-low, medium, medium-high, high/],
    ["heat only where it is set", /only where it is set or changes/],
    ["the oven's setting is in say", /Heating an oven.*is an action whose `say` holds the setting, with `heat` ""/],
    ["the author's oven setting alone", /Keep the fan or conventional setting the author gave, and do not work out the other/],
    ["until begins with until", /beginning with "until"/],
    ["the bare time", /`time`: the bare time/],
    ["when is a condition", /`when`: the condition for doing this action at all/],
    [
      "when overlaps a wait only as the author ordered",
      /where the author says so with "meanwhile", "while" or "also"\. What the author only wrote after a wait is done after it/,
    ],
    ["repeat reads after a comma, its finish inside", /`repeat`: a phrase that reads after a comma.*What finishes each round is inside it/],
    ["the three waits", /"none" while the cook is working\. "active" when they wait but must watch or stir\. "hands-off" when they can walk away/],
    ["the banner needs the wait", /start ahead from the longest hands-off wait/],
    ["uses by line and portion", /`uses`: every ingredient line the action touches, by its number, with `portion`/],
    ["a warning carries its reason", /warning: .*written as an instruction that carries its own reason/],
    ["notes before warnings", /other notes before its warnings/],
    ["notes stand alone, on their action", /make sense read alone, on the action it is about/],
    ["an option is a note", /An option the author offers .* is a note .*never an instruction/],
    [
      "another whole way is one alternative",
      /Another whole way of doing a step .* is one alternative note on the first action it replaces, written out in full/,
    ],
    ["special equipment only", /special gear the author names.*Not bowls, spoons/],
    ["keeping, said once", /how much it makes: each a short whole sentence\. Take these out of the steps, so they are said once/],
    ["a storing step becomes keeping", /a step that only stores the food becomes `keeping`/],
    [
      "the Australian kitchen words",
      /frying pan \(not skillet\).*baking tray.*baking paper.*the grill.*stick blender.*muslin.*packet.*"heat the oven", not "preheat"/,
    ],
    ["read as an editor who did not write it", /as an editor who did not write it/],
  ])("tells the model: %s", (_decision, phrase) => {
    expect(FORM_INSTRUCTIONS).toMatch(phrase);
  });

  test("its worked step is an answer the parser takes, and is shown with what the printer makes of it", () => {
    expect(AnsweredStepSchema.parse(EXAMPLE.step)).toEqual(EXAMPLE.step);
    expect(FORM_INSTRUCTIONS).toContain(JSON.stringify(EXAMPLE.step));
    for (const line of printStep(AnsweredStepSchema.parse(EXAMPLE.step).actions.map((action) => ({ ...action, notes: [] }))).text.split("\n"))
      expect(FORM_INSTRUCTIONS).toContain(`\n${line}\n`);
  });

  test("the equipment and keeping a recipe already has are shown, so a second run does not lose them", () => {
    expect(restylePrompt({ parts, equipment: ["a wok"], keeping: ["Keeps for 3 days."] })).toMatch(
      /EQUIPMENT \(already noted, every line stays\):\n- a wok\n\nKEEPING \(already noted, every line stays\):\n- Keeps for 3 days\.$/
    );
    expect(restylePrompt({ parts })).not.toContain("already noted");
  });

  test("carries each part's name, its ingredient lines and its steps, in order", () => {
    const prompt = restylePrompt({ parts });
    expect(prompt).toContain("(the recipe's main body)");
    expect(prompt).toContain('PART "Topping"');
    // Lines are numbered through the whole recipe, so a line can be moved by its number.
    expect(prompt).toContain("#1 125 g butter");
    expect(prompt).toContain("#2 2 tbsp golden syrup");
    expect(prompt).toContain("1. Melt the butter.");
    expect(prompt).toContain("2. Bake for 15 minutes.");
    expect(prompt.indexOf("125 g butter")).toBeLessThan(prompt.indexOf("2 tbsp golden syrup"));
  });

  test("a part with no ingredients or no steps says so", () => {
    const prompt = restylePrompt({ parts: [{ name: "Empty", ingredients: [], steps: [] }] });
    expect(prompt).toContain("INGREDIENTS:\n(none)");
    expect(prompt).toContain("STEPS:\n(none)");
  });

  test("ingredient lines are formatted the way the recipe page formats them, falling back to the raw line", () => {
    const lines = promptParts([
      {
        id: "p",
        name: "",
        ingredients: [
          {
            id: "i1",
            quantity: 125,
            quantityMax: null,
            unit: null,
            definition: { ...definition(ids.butter, "butter"), conversions: [] },
            note: "",
            originalText: "",
            fixed: false,
            alternatives: [],
          },
          {
            id: "i2",
            quantity: null,
            quantityMax: null,
            unit: null,
            definition: null,
            note: "",
            originalText: "  a pinch of salt  ",
            fixed: false,
            alternatives: [],
          },
        ],
        steps: [{ id: "s", text: "Melt.", title: "", summary: "", ingredientIds: [], image: null, actions: null }],
      },
    ]);
    expect(lines).toEqual([
      { name: "", ingredients: ["125 butter (ingredient: butter)", "a pinch of salt"], steps: [{ title: "", text: "Melt.", summary: "" }] },
    ]);
  });
});

test("a line garnish could not read is shown with its note, so a restyle that returns the note keeps it", async () => {
  const line = "1 handful of whatever greens are in the fridge";
  const created = await callServerFn(createRecipe, {
    name: "Greens",
    parts: [
      {
        ingredients: [
          { originalText: line, note: "packed" },
          { originalText: `${line}, chopped`, note: "chopped" },
        ],
        steps: [{ text: "Wilt the greens." }],
      },
    ],
  } as RecipeInput);
  const ai = fakeAi(
    JSON.stringify({
      parts: [
        answeredPart(
          "",
          [
            [1, "packed"],
            [2, "chopped"],
          ],
          ["Wilt the greens", act("Wilt the greens")]
        ),
      ],
      equipment: [],
      keeping: [],
    })
  );
  const { parts, equipment, keeping } = await runRestyle(created, { ai });
  // Said once where the line already says it.
  expect(ai.calls[0]!.prompt).toContain(`#1 ${line}, packed\n#2 ${line}, chopped\n`);
  const stored = recipes.ref(created.id).restyle(parts, { equipment, keeping })!;
  expect(stored.parts[0]!.ingredients.map((row) => row.note)).toEqual(["packed", "chopped"]);
});

describe("placing the lines", () => {
  const part = (name: string, lines: string[], ...texts: string[]) => ({
    id: name,
    name,
    ingredients: lines.map((note, i) => ({
      id: `${name}:${i}`,
      quantity: null,
      quantityMax: null,
      unit: null,
      definition: null,
      note,
      originalText: `line ${name} ${i}`,
      fixed: false,
      alternatives: [],
    })),
    steps: texts.map((text) => ({ id: text, text, title: "", summary: "", ingredientIds: [], image: null, actions: null })),
  });
  // Rows by place: the body holds 0 and 1, Sauce 2, Topping none.
  const body = part("", ["", "sifted"]);
  const sauce = part("Sauce", ["cold"], "Simmer 10 minutes.");
  const topping = part("Topping", [], "Melt the butter.");
  const answered = (name: string, lines: [number, string][], ...texts: string[]) => ({
    name,
    ingredients: lines.map(([line, note]) => ({ line, note })),
    steps: texts.map((text) => ({ title: "", actions: [act(text)] })),
  });

  test("partsWithSteps names the parts with something to rewrite", () => {
    expect(partsWithSteps([body, sauce, topping]).map((p) => p.name)).toEqual(["Sauce", "Topping"]);
  });

  test("an answer placing every line is taken as it is, its numbers turned into rows", () => {
    const placed = placeLines(
      [body, sauce, topping],
      [
        answered("", [
          [1, ""],
          [2, "sifted"],
        ]),
        answered("Sauce", [[3, "cold"]], "Simmer."),
        answered("Topping", [], "Melt."),
      ]
    );
    expect(placed.map((p) => [p.name, p.rows, p.notes])).toEqual([
      ["", [0, 1], ["", "sifted"]],
      ["Sauce", [2], ["cold"]],
      ["Topping", [], []],
    ]);
  });

  test("an answer may move lines between parts and lay the recipe out afresh", () => {
    const placed = placeLines(
      [body, sauce, topping],
      [
        answered(
          "",
          [
            [3, "cold"],
            [1, ""],
          ],
          "Simmer.",
          "Melt."
        ),
        answered("To serve", [[2, "sifted"]], "Serve."),
      ]
    );
    expect(placed.map((p) => [p.name, p.rows])).toEqual([
      ["", [2, 0]],
      ["To serve", [1]],
    ]);
  });

  test("a line the answer leaves out goes back to its own part, and a part left out comes back where it was, with its notes", () => {
    const placed = placeLines([body, sauce, topping], [answered("Sauce", [[3, "cold"]], "Simmer."), answered("Topping", [], "Melt.")]);
    expect(placed).toEqual([
      { name: "", rows: [0, 1], notes: ["", "sifted"], steps: [] },
      { name: "Sauce", rows: [2], notes: ["cold"], steps: [formedStep("", restyledAction("Simmer."))] },
      { name: "Topping", rows: [], notes: [], steps: [formedStep("", restyledAction("Melt."))] },
    ]);
    const partly = placeLines(
      [body, sauce, topping],
      [answered("", [[2, "sifted"]]), answered("Sauce", [[3, "cold"]], "Simmer."), answered("Topping", [], "Melt.")]
    );
    expect(partly[0]).toMatchObject({ rows: [1, 0], notes: ["sifted", ""] });
  });

  test("a line named twice, or one the recipe does not have, is malformed", () => {
    const malformed = (parts: ReturnType<typeof answered>[]) => {
      try {
        placeLines([body, sauce, topping], parts);
      } catch (error) {
        return error as AiError;
      }
      throw new Error("expected a malformed answer");
    };
    expect(
      malformed([
        answered("", [
          [1, ""],
          [1, ""],
        ]),
      ]).message
    ).toMatch(/ingredient 1 in twice/);
    expect(malformed([answered("", [[4, ""]])]).message).toMatch(/ingredient 4, which the recipe does not have/);
    expect(malformed([answered("", [[0, ""]])]).kind).toBe("malformed");
  });

  test("a step carries the words its actions print, its uses as rows, and a note is tidied as a step is", () => {
    const [placed] = placeLines(
      [body],
      [
        answeredPart(
          "",
          [
            [1, "cut into 5cm / 2 inch pieces"],
            [2, ""],
          ],
          ["Fry", act("Fry the shallot", { heat: "high", time: "2 mins", uses: [{ line: 2, portion: "half" }] })]
        ),
      ]
    );
    expect(placed!.notes).toEqual(["cut into 5 cm pieces", ""]);
    expect(placed!.steps).toEqual([
      {
        title: "Fry",
        text: "- Fry the shallot over high heat, 2 minutes.",
        summary: "",
        actions: [restyledAction("Fry the shallot", { heat: "high", time: "2 mins", uses: [{ row: 1, portion: "half" }] })],
      },
    ]);
  });

  test("an action using a line the recipe does not have is not malformed: it is found in the form", () => {
    const parts = placeLines([body], [answeredPart("", [], ["Fry", act("Fry the shallot", { uses: [{ line: 9, portion: "" }] })])]);
    const found = structuralFindings([{ ...body, ingredients: body.ingredients.map(({ note }) => ({ note })) }], parts);
    expect(revisionProblems(found)[0]).toBe(
      "Step 1: This step uses ingredient 9, which the recipe does not have. Name the line by its number in the recipe, or leave it out."
    );
  });

  test("a recipe with no steps at all is its own answer, and the model is not called", async () => {
    const input = doc();
    const recipe = await callServerFn(createRecipe, { ...input, parts: input.parts.map((part) => ({ ...part, steps: [] })) });
    const ai = fakeAi("never read");
    const { parts, check } = await runRestyle(recipe, { ai });
    expect(ai.calls).toEqual([]);
    // An untouched part answers with its own rows and notes, so the check sees it lining up.
    expect(parts).toEqual([
      { name: "", rows: [0, 1], notes: ["", "a pinch of salt"], steps: [] },
      { name: "Golden syrup mixture", rows: [2], notes: [""], steps: [] },
    ]);
    expect(check.ok).toBe(true);
  });

  test("runRestyle takes a two-part answer for a three-part recipe whose main body has no steps, and keeps its layout", async () => {
    const input = doc();
    const recipe = await callServerFn(createRecipe, {
      ...input,
      parts: [{ ...input.parts[0]!, steps: [] }, input.parts[1]!, { name: "Topping", ingredients: [], steps: [{ text: "Melt the butter." }] }],
    });
    const ai = fakeAi(answer([SYRUP, answeredPart("Topping", [], ["Melt the butter", act("Melt the butter slowly")])]));
    const { parts, check } = await runRestyle(recipe, { ai });
    // The stepless main body is still sent, so the model reads the ingredients it holds.
    expect(ai.calls[0]!.prompt).toContain('PART "" (the recipe\'s main body)');
    expect(ai.calls[0]!.prompt).toContain("a pinch of salt");
    expect(parts.map((part) => part.name)).toEqual(["", "Golden syrup mixture", "Topping"]);
    expect(parts[0]).toEqual({ name: "", rows: [0, 1], notes: ["", "a pinch of salt"], steps: [] });
    expect(check.ok).toBe(true);

    const written = await callServerFn(applyRestyle, { id: recipe.id, expectedUpdatedAt: recipe.updatedAt, parts: plain(parts) });
    expect(written.restyledAt).not.toBeNull();
    expect(written.parts.map((part) => part.id)).toEqual(recipe.parts.map((part) => part.id));
    expect(
      recipes
        .ref(recipe.id)
        .authorParts()!
        .map((part) => part.steps.map((step) => step.text))
    ).toEqual([[], ["Warm the golden syrup for 2 minutes."], ["Melt the butter."]]);
  });

  test("notes answered on a stepless main body are written, and its original notes kept", async () => {
    const input = doc();
    const recipe = await callServerFn(createRecipe, { ...input, parts: [{ ...input.parts[0]!, steps: [] }, input.parts[1]!] });
    const body = answeredPart("", [
      [1, "sifted"],
      [2, "a pinch of salt"],
    ]);
    const ai = fakeAi(answer([body, SYRUP]));
    const { parts } = await runRestyle(recipe, { ai });
    expect(parts[0]).toEqual({ name: "", rows: [0, 1], notes: ["sifted", "a pinch of salt"], steps: [] });

    const written = await callServerFn(applyRestyle, { id: recipe.id, expectedUpdatedAt: recipe.updatedAt, parts: plain(parts) });
    expect(written.parts[0]!.ingredients.map((row) => row.note)).toEqual(["sifted", "a pinch of salt"]);
    const restored = await callServerFn(restoreSteps, { id: recipe.id });
    expect(restored.parts[0]!.ingredients.map((row) => row.note)).toEqual(recipe.parts[0]!.ingredients.map((row) => row.note));
  });
});

/** Parts as `applyRestyle` takes them: plain copies, so a test cannot mutate what it was given. */
function plain(parts: readonly RestyledPart[]) {
  return parts.map((part) => ({ name: part.name, rows: [...part.rows], notes: [...part.notes], steps: part.steps.map((step) => ({ ...step })) }));
}

describe("the answer's schema", () => {
  const actionNoteSchema = stepActionSchema.shape.notes.unwrap().element;
  /** Every object of a JSON Schema with the zod object that reads it: the same names, all required, no extras. */
  const held = (schema: { properties: object; required: readonly string[]; additionalProperties: boolean }, zod: { shape: object }) => {
    const names = Object.keys(zod.shape).sort();
    expect(Object.keys(schema.properties).sort()).toEqual(names);
    expect([...schema.required].sort()).toEqual(names);
    expect(schema.additionalProperties).toBe(false);
  };

  test("the JSON Schema names exactly the fields the zod schema does, and requires all of them", () => {
    const part = RESTYLE_JSON_SCHEMA.properties.parts.items;
    const step = part.properties.steps.items;
    const action = step.properties.actions.items;
    held(RESTYLE_JSON_SCHEMA, RestyleAnswerSchema);
    held(part, AnsweredPartSchema);
    held(part.properties.ingredients.items, AnsweredLineSchema);
    held(step, AnsweredStepSchema);
    held(action, AnsweredActionSchema);
    held(action.properties.uses.items, AnsweredActionSchema.shape.uses.unwrap().element);
    held(action.properties.notes.items, actionNoteSchema);
    expect([...action.properties.wait.enum]).toEqual(stepActionSchema.shape.wait.unwrap().options);
    expect([...action.properties.notes.items.properties.kind.enum]).toEqual(actionNoteSchema.shape.kind.options);
  });

  const malformed = (content: string) => {
    try {
      parseRestyleAnswer(content);
    } catch (cause) {
      return cause as AiError;
    }
    throw new Error("expected a malformed answer");
  };

  test("an action with nothing to say, or a note of a kind there is not, is malformed", () => {
    const parts = (action: object) => JSON.stringify({ parts: [{ name: "", ingredients: [], steps: [{ title: "", actions: [action] }] }] });
    expect(malformed(parts({ heat: "low" })).kind).toBe("malformed");
    expect(malformed(parts({ say: " " })).message).toMatch(/parts\.0\.steps\.0\.actions\.0\.say.*Nothing was changed/);
    expect(malformed(parts({ say: "Stir", notes: [{ kind: "joke", text: "Ha." }] })).kind).toBe("malformed");
  });

  test("an empty note, and an empty line of equipment or keeping, says nothing and is dropped; the rest is tidied", () => {
    const read = parseRestyleAnswer(
      JSON.stringify({
        parts: [{ name: "", ingredients: [], steps: [{ title: "", actions: [{ say: "Stir", notes: [{ kind: "tip", text: " " }] }] }] }],
        equipment: ["a wok", ""],
        keeping: [" ", "Makes about 1 1/2 cups."],
      })
    );
    expect(read.parts[0]!.steps[0]!.actions[0]!.notes).toEqual([]);
    expect(read.equipment).toEqual(["a wok"]);
    expect(read.keeping).toEqual(["Makes about 1½ cups."]);
  });

  test("a fenced answer is read, and prose is malformed", () => {
    expect(parseRestyleAnswer(`\`\`\`json\n${GOOD_JSON}\n\`\`\``).parts).toHaveLength(2);
    expect(malformed("Sure! Here is your recipe.")).toBeInstanceOf(AiError);
  });
});

describe("the model", () => {
  test("the model chosen for this pass is asked, and the import's is not", () => {
    chosen.import = "import-model";
    delete chosen.restyle;
    expect(() => apiProvider(() => null).model("restyle")).toThrow(/No Restyle model is selected/);
    chosen.restyle = "big-model";
    expect(apiProvider(() => null).model("restyle")).toBe("big-model");
  });

  test("the request asks for the restyle schema and the restyle model", async () => {
    const connection = { apiKey: "secret", baseUrl: "https://provider.test/v1" };
    chosen.import = "import-model";
    chosen.restyle = "big-model";
    const fetcher = fakeFetch(200, completion(GOOD_JSON));
    await runRestyle(await saved(), { ai: apiProvider(() => connection, fetcher) });
    const body = JSON.parse(String(fetcher.calls[0]!.init?.body)) as Record<string, unknown>;
    expect(body.model).toBe("big-model");
    expect(body.response_format).toEqual({
      type: "json_schema",
      json_schema: { name: "restyle", schema: RESTYLE_JSON_SCHEMA, strict: true },
    });
  });
});

describe("runRestyle", () => {
  test("an answer that keeps every fact passes the check, and nothing is written", async () => {
    const recipe = await saved();
    const ai = fakeAi(GOOD_JSON);
    const { parts, check } = await runRestyle(recipe, { ai });

    expect(check).toEqual({ ok: true, findings: [], unread: null });
    expect(parts.map((part) => part.name)).toEqual(["", "Golden syrup mixture"]);
    expect(parts).toEqual(GOOD_PARTS);
    expect(parts[0]!.steps[1]!.text).toBe("- Bake until golden, 15 minutes.");
    // The instructions and the recipe both reached the prompt.
    expect(ai.calls[0]!.prompt).toContain(FORM_INSTRUCTIONS);
    expect(ai.calls[0]!.prompt).toContain("Heat the oven to 180°C.");
    // Then it is read against the original, by the same model, and with nothing found it is not sent back.
    expect(ai.calls.map((call) => call.schemaName)).toEqual(["restyle", "form-check"]);
    expect(ai.calls[1]!.prompt).toContain("Bake for 15 minutes until golden.");
    expect(ai.calls[1]!.prompt).toContain("- Bake until golden, 15 minutes.");
    // Nothing written: the recipe still has the steps it was saved with.
    const again = await saved();
    expect(again.parts[0]!.steps.map((step) => step.text)).toEqual(doc().parts[0]!.steps!.map((step) => step.text));
  });

  describe("a form something is lost from is sent back, while each correction is better, up to three times", () => {
    const dropped = () =>
      answer([
        answeredPart("", BODY_LINES, ["Melt the butter", act("Heat the oven"), MELT], ["Bake the biscuits", act("Bake", { until: "until golden" })]),
        SYRUP,
      ]);
    const OVEN = finding("The oven's temperature is gone.", { quote: "Heat the oven to 180°C.", fix: "Heat it to 180°C.", step: 1 });
    const TIME = finding("The baking time is gone.", { quote: "15 minutes", fix: "Bake for 15 minutes.", step: 2 });
    const CLUMSY = finding("The step repeats itself.", { kind: "reading", step: 2 });
    const asked = (ai: { calls: { schemaName: string }[] }) => ai.calls.map((call) => call.schemaName);

    test("with what was found, the instructions, the original and the form; a better one is taken", async () => {
      const recipe = await saved();
      const ai = formAi([dropped(), GOOD_JSON], [[CLUMSY, OVEN, TIME]]);
      const result = await runRestyle(recipe, { ai });
      expect(asked(ai)).toEqual(["restyle", "form-check", "restyle-revise", "form-check"]);
      // The reader is told which of the author's numbers code could not find.
      expect(ai.calls[1]!.prompt).toContain("could not find these numbers of the author's in the rewrite: 180°C; 15 minutes.");
      const revise = ai.calls[2]!.prompt;
      expect(revise).toContain("- Step 1: The oven's temperature is gone. The words: “Heat the oven to 180°C.”. Heat it to 180°C.");
      expect(revise).toContain(FORM_INSTRUCTIONS);
      expect(revise).toMatch(/Change nothing else/);
      expect(result.check.ok).toBe(true);
      expect(result.parts).toEqual(GOOD_PARTS);
      // What changes the dish comes first in the list, then what only reads badly.
      expect(result.revisions).toEqual([
        { problems: [expect.stringContaining("oven"), expect.stringContaining("time"), expect.stringContaining("repeats")], taken: true },
      ]);
    });

    test("what only reads badly is shown, and is not worth another minute's wait", async () => {
      const ai = formAi(GOOD_JSON, [[CLUMSY]]);
      const result = await runRestyle(await saved(), { ai });
      expect(asked(ai)).toEqual(["restyle", "form-check"]);
      expect(result.check).toEqual({ ok: true, findings: [CLUMSY], unread: null });
    });

    test("a correction that is no better, or that fails, leaves the first form standing", async () => {
      const recipe = await saved();
      const same = await runRestyle(recipe, { ai: formAi(dropped(), [[OVEN], [TIME]]) });
      expect(same.check.findings).toEqual([OVEN]);
      expect(same.revisions).toEqual([{ problems: expect.any(Array), taken: false }]);

      const failing = fakeAi(async ({ schemaName }) => {
        if (schemaName === "restyle") return dropped();
        if (schemaName === "form-check") return JSON.stringify({ findings: [OVEN] });
        throw new Error("The model took too long to answer.");
      });
      const failed = await runRestyle(recipe, { ai: failing });
      expect(failed.parts[0]!.steps.map((step) => step.text)).toEqual(["- Heat the oven.\n- Melt the butter.", "- Bake until golden."]);
      expect(failed.revisions).toEqual([{ problems: expect.any(Array), taken: false, failed: expect.stringContaining("took too long") }]);
    });

    test("a better one that still has something is sent back again, with what is left", async () => {
      const ai = formAi([dropped(), dropped(), GOOD_JSON], [[OVEN, TIME], [TIME]]);
      const result = await runRestyle(await saved(), { ai });
      expect(asked(ai).filter((name) => name === "restyle-revise")).toHaveLength(2);
      expect(ai.calls[4]!.prompt).toContain("The baking time is gone.");
      expect(ai.calls[4]!.prompt).not.toContain("The oven's temperature is gone.");
      expect(result.check.ok).toBe(true);
      expect(result.revisions?.map((revision) => revision.taken)).toEqual([true, true]);
    });

    test("does not start one that the time left could not hold, and says so", async () => {
      const ai = formAi(dropped(), [[OVEN]]);
      const clock = [0];
      const result = await runRestyle(await saved(), { ai, now: () => clock.shift() ?? RESTYLE_BUDGET_MS - 10_000 });
      expect(asked(ai)).toEqual(["restyle", "form-check"]);
      expect(result.revisions).toEqual([{ problems: expect.any(Array), taken: false, failed: "No time left to send it back again." }]);
    });

    test("gives a form a whole form's time, longer than any other call, but a correction never past the time left", async () => {
      const recipe = await saved();
      const times = (ai: { calls: { timeoutMs: number }[] }) => ai.calls.map((call) => call.timeoutMs);
      const ai = formAi([dropped(), GOOD_JSON], [[OVEN]]);
      await runRestyle(recipe, { ai, now: () => 0 });
      expect(times(ai)).toEqual([RESTYLE_TIMEOUT_MS, FORM_CHECK_TIMEOUT_MS, RESTYLE_TIMEOUT_MS, FORM_CHECK_TIMEOUT_MS]);
      expect(RESTYLE_TIMEOUT_MS).toBeGreaterThan(AI_TIMEOUT_MS);

      const late = formAi([dropped(), GOOD_JSON], [[OVEN]]);
      const clock = [0];
      await runRestyle(recipe, { ai: late, now: () => clock.shift() ?? RESTYLE_BUDGET_MS - 90_000 });
      expect(times(late)[2]).toBe(90_000);
    });

    test("stops after three, keeping the best, even while each is better", async () => {
      const found = (n: number) => Array.from({ length: n }, (_, i) => finding(`Lost ${i}.`));
      const ai = formAi(dropped(), [found(5), found(4), found(3), found(2), found(1)]);
      const result = await runRestyle(await saved(), { ai });
      expect(MAX_REVISIONS).toBe(3);
      expect(asked(ai).filter((name) => name === "restyle-revise")).toHaveLength(MAX_REVISIONS);
      expect(result.revisions?.map((revision) => revision.taken)).toEqual([true, true, true]);
      expect(result.check.findings).toHaveLength(2);
    });
  });

  test("the reader is shown each note under its own line, as the page draws it", async () => {
    const tip = act("Melt the butter", { uses: [{ line: 1, portion: "" }], notes: [{ kind: "tip", text: "It will foam." }] });
    const ai = fakeAi(
      answer([
        answeredPart(
          "",
          BODY_LINES,
          ["Melt the butter", tip, act("Heat the oven to 180°C")],
          ["Bake", act("Bake", { until: "until golden", time: "15 minutes" })]
        ),
        SYRUP,
      ])
    );
    await runRestyle(await saved(), { ai });
    expect(ai.calls[1]!.prompt).toContain("Step 1. Melt the butter\n- Melt the butter.\n    It will foam.\n- Heat the oven to 180°C.");
  });

  test("a form nobody could read back is not a pass: it says why, and shows the numbers code could not find", async () => {
    const dropped = [
      answeredPart("", BODY_LINES, ["Melt the butter", act("Heat the oven"), MELT], ["Bake the biscuits", act("Bake", { until: "until golden" })]),
      SYRUP,
    ];
    const ai = fakeAi(async ({ schemaName }) => {
      if (schemaName === "form-check") throw new AiError("timeout", "The model took too long to answer.");
      return answer(dropped);
    });
    const { check, revisions } = await runRestyle(await saved(), { ai });
    expect(check).toMatchObject({ ok: false, unread: "The model took too long to answer." });
    expect(check.findings.map(({ quote }) => quote)).toEqual(["180°C", "15 minutes"]);
    // With nothing read there is nothing to send back.
    expect(revisions).toBeUndefined();
  });

  test("a part the answer leaves out comes back with its lines, and the reader sees that its steps are gone", async () => {
    const recipe = await saved();
    const ai = fakeAi(answer([answeredPart("", BODY_LINES, ["Bake the biscuits", act("Heat the oven to 180°C"), act("Bake", { time: "15 minutes" })])]));
    const { parts } = await runRestyle(recipe, { ai });
    expect(parts.map((part) => [part.name, part.rows])).toEqual([
      ["", [0, 1]],
      ["Golden syrup mixture", [2]],
    ]);
    expect(ai.calls[1]!.prompt).toContain("could not find these numbers of the author's in the rewrite: 2 minutes.");
  });

  test("a recipe's own equipment and keeping reach the form's question and the reader's, and the form's own come back with it", async () => {
    const recipe = await callServerFn(createRecipe, { ...doc(), equipment: ["a biscuit tin"], keeping: ["Keeps for 14 days."] });
    const ai = fakeAi(answer(GOOD, { equipment: ["a rack"], keeping: ["Makes 24."] }));
    const result = await runRestyle(recipe, { ai });
    expect(result).toMatchObject({ equipment: ["a rack"], keeping: ["Makes 24."] });
    expect(ai.calls[0]!.prompt).toContain("- Keeps for 14 days.");
    const [author, rewrite] = ai.calls[1]!.prompt.split("=== THE REWRITE ===");
    expect(author).toContain("- a biscuit tin\n- Keeps for 14 days.");
    expect(rewrite).toContain("- a rack\n- Makes 24.");
  });

  test("the model captures inches and °F as they are given, code puts them in metric, and the reader sees both", async () => {
    const ounce = { id: "o", name: "ounce", pluralName: "ounces", abbreviation: "oz", useAbbreviation: true, fraction: false, portion: false };
    const base = await saved();
    const recipe = {
      ...base,
      parts: [
        {
          ...base.parts[0]!,
          ingredients: [{ ...base.parts[0]!.ingredients[0]!, quantity: 8, unit: ounce, originalText: "8 oz butter" }],
          steps: [{ ...base.parts[0]!.steps[0]!, text: "Bake in a 9x13-inch pan at 350F." }],
        },
      ],
    } as unknown as Recipe;
    const ai = formAi(
      answer([answeredPart("", [[1, "in {1} cubes"]], ["Bake", act("Bake in a {2} tin", { heat: "{3}", uses: [{ line: 1, portion: "{4}" }] })])], {
        equipment: ["a {2} tin"],
        measures: [
          { id: 1, kind: "exact", amounts: [0.5], unit: "inch" },
          { id: 2, kind: "size", amounts: [9, 13], unit: "inch" },
          { id: 3, kind: "exact", amounts: [350], unit: "fahrenheit" },
          { id: 4, kind: "exact", amounts: [4], unit: "ounce" },
        ],
      })
    );
    const result = await runRestyle(recipe, { ai });
    const [asked, read] = ai.calls.map(({ prompt }) => prompt);
    expect(asked).toContain("8 oz butter");
    expect(asked).toContain("Bake in a 9x13-inch pan at 350F.");
    expect(result.parts[0]).toMatchObject({ notes: ["in 13 mm cubes"], steps: [{ actions: [{ heat: "177°C", uses: [{ row: 0, portion: "110 g" }] }] }] });
    expect(result.parts[0]!.steps[0]!.text).toContain("Bake in a 23 x 33 cm tin");
    expect(result.equipment).toEqual(["a 23 x 33 cm tin"]);
    const [author, rewrite] = read!.split("=== THE REWRITE ===");
    expect(author).toContain("- 8 oz butter");
    expect(author).toContain("at 350F");
    expect(rewrite).toContain("Line 1: 230 g butter, in 13 mm (author's 0.5 inch) cubes");
    expect(rewrite).toContain("Bake in a 23 x 33 cm (author's 9 x 13 inch) tin at 177°C (author's 350°F).");
    expect(read).not.toContain("could not find these numbers");
  });

  test("a measure the answer names and does not give is found, and sent back", async () => {
    const bake = (measures: object[]) =>
      answer(
        [
          answeredPart(
            "",
            [
              [1, ""],
              [2, ""],
            ],
            ["Bake", act("Bake", { heat: "{1}" })]
          ),
          answeredPart("Golden syrup mixture", [[3, ""]]),
        ],
        { measures }
      );
    const ai = formAi([bake([]), bake([{ id: 1, kind: "exact", amounts: [350], unit: "fahrenheit" }])]);
    const result = await runRestyle(await saved(), { ai });
    expect(ai.calls[2]!.prompt).toContain("A measure is missing where it says {1}.");
    expect(result.parts[0]!.steps[0]!.text).toBe("- Bake at 177°C.");
    expect(result.check.ok).toBe(true);
  });

  test("the runner's own failures come through untouched", async () => {
    const recipe = await saved();
    const boom = fakeAi(async () => {
      throw new AiError("timeout", "The model took too long to answer.");
    });
    const caught = await runRestyle(recipe, { ai: boom }).catch((cause: unknown) => cause);
    expect((caught as AiError).kind).toBe("timeout");
  });
});

describe("applyRestyle and restoreSteps", () => {
  test("writes the accepted steps, keeps the author's, links them again and stamps the recipe", async () => {
    const recipe = await saved();

    const after = await callServerFn(applyRestyle, {
      id: recipe.id,
      expectedUpdatedAt: recipe.updatedAt,
      parts: plain(GOOD_PARTS),
      equipment: ["a biscuit tin"],
      keeping: ["Keeps for 14 days."],
    });

    expect(after).toMatchObject({ equipment: ["a biscuit tin"], keeping: ["Keeps for 14 days."] });
    expect(after.parts.map((part) => part.steps.map((step) => step.text))).toEqual(GOOD_PARTS.map((part) => part.steps.map((step) => step.text)));
    expect(after.restyledAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    // The step card's rows: the first step's second action uses the butter, and the action keeps it by id.
    const butter = after.parts[0]!.ingredients[0]!.id;
    expect(after.parts[0]!.steps[0]!.ingredientIds).toEqual([butter]);
    expect(after.parts[0]!.steps[0]!.actions![1]!.uses).toEqual([{ ingredientId: butter, portion: "" }]);
    expect(after.parts[1]!.steps[0]!.ingredientIds).toEqual([after.parts[1]!.ingredients[0]!.id]);
    // Everything but the steps is untouched.
    expect(after.parts.map((part) => part.ingredients)).toEqual(recipe.parts.map((part) => part.ingredients));

    // And the original comes back, stamp and all.
    const restored = await callServerFn(restoreSteps, { id: recipe.id });
    expect(restored.parts.map((part) => part.steps.map((step) => step.text))).toEqual(recipe.parts.map((part) => part.steps.map((step) => step.text)));
    expect(restored).toMatchObject({ restyledAt: null, equipment: [], keeping: [] });
    expect(restored.parts.flatMap((part) => part.steps.map((step) => step.actions))).toEqual([null, null, null, null]);
  });

  test("a step retyped on the Style page is saved in words, and the others stay forms", async () => {
    const recipe = await saved();
    const parts = plain(GOOD_PARTS);
    parts[0]!.steps[1] = { ...parts[0]!.steps[1]!, text: "Bake for 15 minutes, until golden." };
    const after = await callServerFn(applyRestyle, { id: recipe.id, expectedUpdatedAt: recipe.updatedAt, parts });
    expect(after.parts[0]!.steps[1]).toMatchObject({ text: "Bake for 15 minutes, until golden.", actions: null });
    expect(after.parts[0]!.steps[0]!.actions).toHaveLength(2);
  });

  test("a restyle of a recipe saved since is refused, so no note lands on another ingredient", async () => {
    const recipe = await saved();
    const parts = plain(GOOD_PARTS);
    parts[0]!.notes = ["cubed", "a pinch of salt"];
    const [body, syrup] = recipe.parts;
    const swapped = await callServerFn(updateRecipe, {
      id: recipe.id,
      doc: { ...recipe, parts: [{ ...body!, ingredients: [...body!.ingredients].reverse() }, syrup!] },
    });
    const stale = callServerFn(applyRestyle, { id: recipe.id, expectedUpdatedAt: recipe.updatedAt, parts });
    await expect(stale).rejects.toThrow("This recipe changed elsewhere — reload");
    expect(recipes.getById(recipe.id)).toEqual(swapped);
    expect(recipes.ref(recipe.id).authorParts()).toBeNull();
  });

  test("a form sent without its words is saved as one, printed, with its photo and its links", async () => {
    const recipe = await saved();
    const wordless = plain(GOOD_PARTS).map((part) => ({ ...part, steps: part.steps.map((step) => ({ ...step, text: "", summary: "" })) }));
    const after = await callServerFn(applyRestyle, { id: recipe.id, expectedUpdatedAt: recipe.updatedAt, parts: wordless });
    expect(after.parts.map((part) => part.steps.map((step) => step.text))).toEqual(GOOD_PARTS.map((part) => part.steps.map((step) => step.text)));
    expect(after.parts.flatMap((part) => part.steps).every((step) => step.actions !== null)).toBe(true);

    // The same form again is the same steps, so their photos and ids stay with them.
    recipes.ref(recipe.id).setStepImage(after.parts[0]!.steps[1]!.id, "tray.webp");
    const again = recipes.ref(recipe.id).restyle(wordless)!;
    expect(again.parts[0]!.steps.map((step) => [step.id, step.image])).toEqual([
      [after.parts[0]!.steps[0]!.id, null],
      [after.parts[0]!.steps[1]!.id, "tray.webp"],
    ]);
  });

  test("parts that do not hold every row exactly once are refused", async () => {
    const recipe = await saved();
    const caught = await callServerFn(applyRestyle, { id: recipe.id, expectedUpdatedAt: recipe.updatedAt, parts: plain(GOOD_PARTS.slice(0, 1)) }).catch(
      (cause: unknown) => cause
    );
    expect(caught).toBeInstanceOf(Error);
    expect(String(caught)).toContain("exactly once");
    expect((await callServerFn(getRecipe, { slug: recipe.slug }))!.restyledAt).toBeNull();
  });

  test("an unknown recipe is not found, either way", async () => {
    const id = "00000000-0000-4000-8000-000000000000";
    expect(isNotFound(await callServerFn(applyRestyle, { id, expectedUpdatedAt: "", parts: [] }).catch((cause: unknown) => cause))).toBe(true);
    expect(isNotFound(await callServerFn(restoreSteps, { id }).catch((cause: unknown) => cause))).toBe(true);
  });
});

describe("restyleSteps", () => {
  test("takes a recipe id, and answers with the form and what was found in it", async () => {
    const recipe = await saved();
    connectAi("secret");
    const fetcher = fakeFetch(200, completion(GOOD_JSON));
    vi.stubGlobal("fetch", fetcher);

    const result = await callServerFn(restyleSteps, { id: recipe.id });
    expect(result.check.ok).toBe(true);
    expect(result.parts.map((part) => part.name)).toEqual(["", "Golden syrup mixture"]);
    const prompt = String(JSON.parse(String(fetcher.calls[0]!.init?.body)).messages[0].content);
    expect(prompt).toBe(restylePrompt({ parts: promptParts(recipe.parts) }));
  });

  test("a recipe restyled before is checked against the author's words, not the last rewrite", async () => {
    const recipe = await saved();
    // A first restyle that lost the baking time: what the recipe now says.
    const lossy = [
      answeredPart("", BODY_LINES, ["Melt the butter", act("Heat the oven to 180°C"), MELT], ["Bake the biscuits", act("Bake", { until: "until golden" })]),
      SYRUP,
    ];
    await callServerFn(applyRestyle, { id: recipe.id, expectedUpdatedAt: recipe.updatedAt, parts: plain(placeLines(recipe.parts, lossy)) });

    // A second run that answers the recipe as it stands has not lost anything from it, but has from the author's.
    connectAi("secret");
    const fetcher = fakeFetch(200, completion(answer(lossy)));
    vi.stubGlobal("fetch", fetcher);
    const result = await callServerFn(restyleSteps, { id: recipe.id });
    const read = String(JSON.parse(String(fetcher.calls[1]!.init?.body)).messages[0].content);
    expect(read.split("=== THE REWRITE ===")[0]).toContain("Bake for 15 minutes until golden.");
    expect(read).toContain("could not find these numbers of the author's in the rewrite: 15 minutes.");
    // The answer still numbers the rows as the recipe stands, which is what a save places.
    expect(result.parts.map((part) => part.rows)).toEqual([[0, 1], [2]]);
  });

  test("a recipe already in the form is restyled from what it prints, and Restore still brings back the author's first steps", async () => {
    const recipe = await saved();
    const first = await callServerFn(applyRestyle, {
      id: recipe.id,
      expectedUpdatedAt: recipe.updatedAt,
      parts: plain(GOOD_PARTS),
      equipment: ["a biscuit tin"],
      keeping: [],
    });
    connectAi("secret");
    const again = [
      answeredPart("", BODY_LINES, ["Make the dough", act("Heat the oven to 180°C"), MELT], ["Bake the biscuits", act("Bake", { time: "15 minutes" })]),
      SYRUP,
    ];
    const fetcher = fakeFetch(200, completion(answer(again)));
    vi.stubGlobal("fetch", fetcher);

    const result = await callServerFn(restyleSteps, { id: recipe.id });
    const prompt = String(JSON.parse(String(fetcher.calls[0]!.init?.body)).messages[0].content);
    expect(prompt).toBe(restylePrompt({ parts: promptParts(first.parts), equipment: ["a biscuit tin"], keeping: [] }));
    expect(prompt).toContain(first.parts[0]!.steps[0]!.text);

    const second = await callServerFn(applyRestyle, {
      id: recipe.id,
      expectedUpdatedAt: result.updatedAt,
      parts: plain(result.parts),
      equipment: [],
      keeping: ["Makes 24."],
    });
    expect(second.parts[0]!.steps.map((step) => step.title)).toEqual(["Make the dough", "Bake the biscuits"]);
    expect(second.parts[0]!.steps.every((step) => step.actions !== null)).toBe(true);
    expect(second).toMatchObject({ equipment: [], keeping: ["Makes 24."] });

    const restored = await callServerFn(restoreSteps, { id: recipe.id });
    expect(restored.parts.map((part) => part.steps.map((step) => step.text))).toEqual(recipe.parts.map((part) => part.steps.map((step) => step.text)));
    expect(restored).toMatchObject({ restyledAt: null, equipment: [], keeping: [] });
  });

  test("a line added to the lists since the first restyle, and one the author had, are held to in the second", async () => {
    const recipe = await callServerFn(createRecipe, { ...doc(), keeping: ["Makes 24."] });
    const first = await callServerFn(applyRestyle, {
      id: recipe.id,
      expectedUpdatedAt: recipe.updatedAt,
      parts: plain(GOOD_PARTS),
      equipment: [],
      keeping: ["Makes 24."],
    });
    await callServerFn(updateRecipe, { id: recipe.id, doc: { ...first, equipment: ["a mandoline"], keeping: ["Do not refreeze."] } });
    connectAi("secret");
    const fetcher = fakeFetch(200, completion(GOOD_JSON));
    vi.stubGlobal("fetch", fetcher);
    await callServerFn(restyleSteps, { id: recipe.id });
    const read = String(JSON.parse(String(fetcher.calls[1]!.init?.body)).messages[0].content);
    expect(read.split("=== THE REWRITE ===")[0]).toContain("- a mandoline\n- Do not refreeze.\n- Makes 24.");
  });

  test("restoring the author's steps needs no model", async () => {
    expect(aiSettings.connection()).toBeNull();
    const recipe = await saved();
    await callServerFn(applyRestyle, { id: recipe.id, expectedUpdatedAt: recipe.updatedAt, parts: plain(GOOD_PARTS) });
    const restored = await callServerFn(restoreSteps, { id: recipe.id });
    expect(restored.restyledAt).toBeNull();
    expect(restored.parts[0]!.steps.map((step) => step.text)).toEqual(recipe.parts[0]!.steps.map((step) => step.text));
  });

  test("an unknown recipe is not found", async () => {
    const caught = await callServerFn(restyleSteps, { id: "00000000-0000-4000-8000-000000000000" }).catch((cause: unknown) => cause);
    expect(isNotFound(caught)).toBe(true);
  });
});

describe("the ingredient marker", () => {
  test("is lower cased, so a Title Case library does not read as 'melt Unsalted Butter' mid-sentence", () => {
    expect(definitionMarker(" Unsalted Butter ")).toBe("(ingredient: unsalted butter)");
    expect(definitionMarker("beef")).toBe("(ingredient: beef)");
  });
});

describe("before the recipe is saved", () => {
  /** The accepted answer as `applyRestyle` takes it. */
  const accepted = () => plain(GOOD_PARTS);

  test("restyleDraft rewrites a document that has no id, and writes nothing", async () => {
    connectAi("secret");
    vi.stubGlobal("fetch", fakeFetch(200, completion(GOOD_JSON)));

    const result = await callServerFn(restyleDraft, { doc: doc() });
    expect(result.check.ok).toBe(true);
    expect(result.parts.map((part) => part.steps.map((step) => step.text))).toEqual(GOOD_PARTS.map((part) => part.steps.map((step) => step.text)));
    expect(await callServerFn(listRecipes, {})).toEqual([]);
  });

  test("createRestyledRecipe saves the styled steps and keeps the author's, so Restore brings them back", async () => {
    const created = await callServerFn(createRestyledRecipe, { doc: doc(), parts: accepted(), equipment: ["a biscuit tin"], keeping: ["Makes 24."] });
    expect(created).toMatchObject({ equipment: ["a biscuit tin"], keeping: ["Makes 24."] });
    expect(created.parts.flatMap((part) => part.steps).every((step) => step.actions !== null)).toBe(true);
    expect(created.restyledAt).not.toBeNull();
    expect(created.parts.map((part) => part.steps.map((step) => step.text))).toEqual(GOOD_PARTS.map((part) => part.steps.map((step) => step.text)));

    const restored = await callServerFn(restoreSteps, { id: created.id });
    expect(restored.parts.map((part) => part.steps.map((step) => step.text))).toEqual(doc().parts.map((part) => (part.steps ?? []).map((step) => step.text)));
    expect(restored.restyledAt).toBeNull();
  });

  test("a refused restyle leaves no recipe behind", async () => {
    const caught = await callServerFn(createRestyledRecipe, { doc: doc(), parts: accepted().slice(0, 1) }).catch((cause: unknown) => cause);
    expect(String(caught)).toContain("exactly once");
    expect(await callServerFn(listRecipes, {})).toEqual([]);
  });
});
