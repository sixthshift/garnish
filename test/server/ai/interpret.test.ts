// An import read whole: one question over the author's recipe, garnish's sums, and a fresh reading of the whole result
// against the author's own words, whose findings go back, an ingredient's as much as a step's. The model is faked.
import { describe, expect, test } from "vitest";
import type { ScrapedRecipe } from "../../../src/domain/recipes/import";
import { noFacets } from "../../../src/domain/recipes/recipe";
import { DEFAULT_UNITS } from "../../../src/domain/recipes/reference";
import { AiError } from "../../../src/server/ai/client";
import { interpret } from "../../../src/server/ai/interpret";
import { INTERPRET_EXAMPLE, interpretJsonSchema, parseInterpretAnswer, rowsOf } from "../../../src/server/ai/interpretPrompt";
import { fakeAi } from "../../helpers/ai";
import { answeredAction as act, finding, interpretedPart } from "../../helpers/restyle";

const definition = (name: string) => ({ id: name, name, pluralName: null, aliases: [] as string[] });
const HOUSE = {
  units: DEFAULT_UNITS.map((unit) => ({ ...unit, id: unit.name })),
  definitions: ["butter", "salt", "cabbage", "egg", "egg yolk"].map(definition),
  tags: ["Quick"],
} as unknown as Parameters<typeof interpret>[1];

const SLAW: ScrapedRecipe = {
  name: "Quick buttered slaw",
  description: "",
  image: null,
  servings: 4,
  yieldText: "",
  prepMinutes: null,
  cookMinutes: null,
  tags: [],
  facets: noFacets(),
  notes: [],
  parts: [
    {
      name: "",
      ingredients: ["8 oz butter", "1/4 cup salt plus 1 tbsp for the slaw", "1 cabbage"],
      steps: ["Melt the butter at 350F.", "Toss with the salt."],
    },
  ],
};

const entry = (id: number, line: number, amount: number, unit: string, ingredient: string, more: object = {}) => ({
  id,
  line,
  text: SLAW.parts[0]!.ingredients[line - 1]!,
  amount,
  amountMax: 0,
  unit,
  ingredient,
  isNew: false,
  note: "",
  alternatives: [],
  ...more,
});
/** The slaw's salt is a line of two ingredients, used in two places. */
const BUTTER = entry(1, 1, 8, "ounce", "butter");
const SALT = entry(2, 2, 0.25, "cup", "salt");
const CABBAGE = entry(3, 3, 1, "", "cabbage", { note: "shredded" });
const MORE_SALT = entry(4, 2, 1, "tablespoon", "salt");
const DISH = {
  course: ["side"],
  meal: [],
  cuisine: [],
  diet: [],
  mainIngredient: [],
  method: [],
  season: [],
  tags: ["quick"],
};
const answer = ({ base = [BUTTER, SALT], slaw = [CABBAGE, MORE_SALT], ...over }: { base?: object[]; slaw?: object[] } & Record<string, unknown> = {}) =>
  JSON.stringify({
    parts: [
      interpretedPart("", base, ["Melt the butter", act("Melt the butter", { heat: "{350 fahrenheit}", uses: [{ line: 1, portion: "" }] })]),
      interpretedPart("Slaw", slaw, ["Toss", act("Toss the cabbage with the salt", { uses: [{ line: 4, portion: "" }] })]),
    ],
    equipment: [],
    keeping: [],
    dish: DISH,
    ...over,
  });

/** A model that gives `answers` in turn, and reads each with `findings` in turn. */
function model(answers: string[], findings: object[][] = []) {
  const [left, read] = [[...answers], [...findings]];
  return fakeAi(async ({ schemaName }) => (schemaName === "form-check" ? JSON.stringify({ findings: read.shift() ?? [] }) : left.shift()!));
}

describe("interpret", () => {
  test("one question holds the author's whole recipe and the household's lists, and its answer is the whole recipe", async () => {
    const ai = model([answer()]);
    const { rows, from, description, form } = await interpret(SLAW, HOUSE, { ai });
    expect(ai.calls.map(({ schemaName }) => schemaName)).toEqual(["interpret", "form-check"]);
    const { prompt } = ai.calls[0]!;
    for (const said of ["#1 8 oz butter", "#2 1/4 cup salt plus 1 tbsp for the slaw", "1. Melt the butter at 350F.", "egg yolk", "tablespoon", "Quick"])
      expect(prompt).toContain(said);

    expect(
      rows.map(({ quantity, unit, definition }) => [quantity, unit.kind === "existing" && unit.row.name, definition.kind === "existing" && definition.row.name])
    ).toEqual([
      [8, "ounce", "butter"],
      [0.25, "cup", "salt"],
      [1, "tablespoon", "salt"],
      [1, false, "cabbage"],
    ]);
    expect(from).toEqual([0, 1, 1, 2]);
    expect(description).toMatchObject({ facets: { course: ["side"] }, tags: ["Quick"] });
    // The form's ingredients are the rows by place, each of the split line's in the part it belongs to.
    expect(form.parts.map(({ rows }) => rows)).toEqual([
      [0, 1],
      [3, 2],
    ]);
    expect(form.parts[1]!.steps[0]!.actions![0]!.uses).toEqual([{ row: 2, portion: "" }]);
    expect(form.parts[0]!.steps[0]!.text).toBe("- Melt the butter at 177°C.");
    expect(form.check).toEqual({ ok: true, findings: [], unread: null });
  });

  test("whoever waits is told each stage, the correction and its check only when something was found", async () => {
    const stages = async (findings: object[][]) => {
      const told: string[] = [];
      await interpret(SLAW, HOUSE, { ai: model([answer(), answer()], findings), onStage: (stage) => told.push(stage) });
      return told;
    };
    expect(await stages([])).toEqual(["interpret", "check"]);
    expect(await stages([[finding("The salt is gone.")]])).toEqual(["interpret", "check", "fix", "recheck"]);
  });

  test("the reader is shown the author's own lines, and the result in metric with the author's figure behind it", async () => {
    const ai = model([answer()]);
    await interpret(SLAW, HOUSE, { ai });
    const [author, rewrite] = ai.calls[1]!.prompt.split("=== THE REWRITE ===");
    expect(author).toContain("- 1/4 cup salt plus 1 tbsp for the slaw");
    expect(author).toContain("Melt the butter at 350F.");
    expect(rewrite).toContain("Line 1: 230 g butter (author's 8 ounce)");
    expect(rewrite).toContain("- Melt the butter at 177°C (author's 350°F).");
  });

  test("an ingredient read wrong is sent back with the rest, and the correction is taken and read again", async () => {
    const wrong = answer({ base: [entry(1, 1, 80, "ounce", "butter"), SALT] });
    const ai = model([wrong, answer()], [[finding("The butter is ten times too much.", { kind: "changed", quote: "8 oz butter" })]]);
    const { rows, form } = await interpret(SLAW, HOUSE, { ai });
    expect(ai.calls.map(({ schemaName }) => schemaName)).toEqual(["interpret", "form-check", "interpret-amend", "form-check"]);
    const { prompt } = ai.calls[2]!;
    expect(prompt).toContain("- The butter is ten times too much. The words: “8 oz butter”.");
    expect(prompt).toContain('"amount":80');
    expect(prompt).toContain("#1 8 oz butter");
    expect(rows[0]!.quantity).toBe(8);
    expect(form.check.ok).toBe(true);
    expect(form.revisions).toMatchObject([{ taken: true }]);
  });

  test("a line the answer left out goes back to be read, with nothing wrong found by the reader", async () => {
    const ai = model([answer({ base: [SALT] }), answer()]);
    const { rows, form } = await interpret(SLAW, HOUSE, { ai });
    expect(ai.calls[2]!.prompt).toContain("- An ingredient line: This line was not read. The words: “8 oz butter”.");
    expect(rows[0]).toMatchObject({ quantity: 8, definition: { row: { name: "butter" } } });
    expect(form.check).toEqual({ ok: true, findings: [], unread: null });
  });

  test("one still left out is shown on its line, and nothing is read in its place", async () => {
    const left = answer({ slaw: [MORE_SALT] });
    const { rows, form } = await interpret(SLAW, HOUSE, { ai: model([left, left]) });
    expect(rows[3]!.definition).toEqual({ kind: "none" });
    // The cabbage is put back where the author had it, the form's third line.
    expect(form.check).toMatchObject({ ok: false, findings: [{ problem: "This line was not read.", line: 3 }] });
  });

  test("the reader is shown what the dish is said to be, and a label it calls wrong is taken off with no more asked", async () => {
    const ai = fakeAi(async ({ schemaName }) =>
      schemaName === "form-check" ? JSON.stringify({ findings: [], wrongLabels: ["diet: vegan"] }) : answer({ dish: { ...DISH, diet: ["vegan", "nut-free"] } })
    );
    const { description, form } = await interpret(SLAW, HOUSE, { ai });
    expect(ai.calls[1]!.prompt).toContain("=== THE LABELS ===\ncourse: side\n");
    expect(ai.calls[1]!.prompt).toContain("tag: Quick");
    expect(ai.calls).toHaveLength(2);
    expect(description).toMatchObject({ facets: { course: ["side"], diet: ["nut-free"] }, tags: ["Quick"] });
    expect(form.check.ok).toBe(true);
  });

  test("the reader is shown the author's introduction, so a tip taken from it is not called made up", async () => {
    const ai = model([answer()]);
    await interpret({ ...SLAW, description: "Do not skip the salt!" }, HOUSE, { ai });
    const [author, rewrite] = ai.calls[1]!.prompt.split("=== THE REWRITE ===");
    expect(author).toContain("INTRODUCTION\nDo not skip the salt!");
    expect(rewrite).not.toContain("INTRODUCTION");
  });

  test("the author's notes are part of the question, and what is left of them of the answer, read against theirs", async () => {
    const notes = [{ title: "", text: "1. Savoy works too.\n2. Chill it below 40F." }];
    const left = { title: "Which cabbage", text: "Pick a heavy one, about {2 pound}." };
    const ai = model([answer({ notes: [left, { title: "Empty", text: " " }] })]);
    const { form } = await interpret({ ...SLAW, notes }, HOUSE, { ai });
    expect(ai.calls[0]!.prompt).toContain("THE AUTHOR'S NOTES:\n1. Savoy works too.\n2. Chill it below 40F.");
    expect(form.notes).toEqual([{ id: expect.any(String), title: "Which cabbage", text: "Pick a heavy one, about 910 g.", rows: [] }]);
    const [author, rewrite] = ai.calls[1]!.prompt.split("=== THE REWRITE ===");
    expect(author).toContain("NOTES\n- 1. Savoy works too.");
    expect(rewrite).toContain("NOTES\n- Which cabbage: Pick a heavy one, about 910 g (author's 2 lb).");
    // The figure in a note that went nowhere is one the reader is told to look for.
    expect(author).toMatch(/could not find these numbers.*40/);
  });

  test("an ingredient and an action point at the notes left by the number the answer gave each, and at none it did not leave", async () => {
    const notes = [
      { id: 7, title: "Which cabbage", text: "Pick a heavy one." },
      { id: 3, title: "Serving", text: "It is good with fish." },
    ];
    const parts = [
      interpretedPart("", [BUTTER, SALT], ["Melt", act("Melt the butter")]),
      interpretedPart("Slaw", [{ ...CABBAGE, seeNotes: [7] }, MORE_SALT], ["Toss", act("Toss the cabbage", { seeNotes: [3, 7, 99] }), act("Serve")]),
    ];
    const { rows, form } = await interpret({ ...SLAW, notes: [{ title: "", text: "Notes." }] }, HOUSE, { ai: model([answer({ parts, notes })]) });
    const [cabbage, serving] = form.notes!;
    // By row: the cabbage is the recipe's last, whichever part it is answered in.
    expect(rows[3]).toMatchObject({ definition: { row: { name: "cabbage" } } });
    expect([cabbage!.rows, serving!.rows]).toEqual([[3], []]);
    const [toss, serve] = form.parts[1]!.steps[0]!.actions!;
    expect(toss!.noteIds).toEqual([serving!.id, cabbage!.id]);
    expect(serve).not.toHaveProperty("noteIds");
  });

  test("a swap is on its ingredient, and the reader is shown it there in metric", async () => {
    const items = [
      { amount: 4, unit: "ounce", ingredient: "salt", isNew: false },
      { amount: 1, unit: "tablespoon", ingredient: "lemon juice", isNew: true },
    ];
    const ai = model([answer({ base: [{ ...BUTTER, note: "cubed", alternatives: [{ items, note: "for a sharper slaw" }] }, SALT] })]);
    const { rows } = await interpret(SLAW, HOUSE, { ai });
    expect(rows[0]!.alternatives).toMatchObject([{ note: "for a sharper slaw", items: [{ quantity: 110 }, { definition: { name: "lemon juice" } }] }]);
    expect(ai.calls[1]!.prompt).toContain("Line 1: 230 g butter (author's 8 ounce), cubed (or 110 g salt and 1 tbsp lemon juice: for a sharper slaw)");
  });

  test("a correction no better than the first is dropped, its lines with it, and what was found is shown", async () => {
    const worse = answer({ base: [entry(1, 1, 800, "ounce", "butter"), SALT] });
    const found = [finding("The salt is not the author's.", { kind: "changed" })];
    const { rows, form } = await interpret(SLAW, HOUSE, { ai: model([answer(), worse], [found, [...found, ...found]]) });
    expect(rows[0]!.quantity).toBe(8);
    expect(form.check.findings).toHaveLength(1);
    expect(form.revisions).toMatchObject([{ taken: false }]);
  });

  test("a fault the reader passed over the first time is held against both, so the correction that kept it is still taken", async () => {
    const keep = { keeping: ["Keeps for 3 days."] };
    const wrong = answer({ ...keep, base: [entry(1, 1, 80, "ounce", "butter"), SALT] });
    const late = finding("The author never says how long it keeps.", { kind: "added", quote: "Keeps for 3 days." });
    const ai = model([wrong, answer(keep), answer()], [[finding("Too much butter.", { kind: "changed" })], [late, { ...late, quote: "for 3 days" }]]);
    const { rows, form } = await interpret(SLAW, HOUSE, { ai });
    expect(form.revisions).toMatchObject([{ taken: true }, { taken: true }]);
    expect(rows[0]!.quantity).toBe(8);
    expect(form).toMatchObject({ keeping: [], check: { ok: true } });
  });

  test("a reader that cannot answer leaves the recipe read and says it was not checked", async () => {
    const ai = fakeAi(async ({ schemaName }) => {
      if (schemaName === "form-check") throw new AiError("timeout", "The model took too long to answer.");
      return answer();
    });
    const { rows, form } = await interpret(SLAW, HOUSE, { ai });
    expect(rows).toHaveLength(4);
    expect(form.check).toMatchObject({ ok: false, unread: "The model took too long to answer." });
  });

  test("a recipe too long for one question is refused before it is asked", async () => {
    const ai = model([answer()]);
    const long = { ...SLAW, parts: [{ ...SLAW.parts[0]!, steps: ["Stir. ".repeat(50_000)] }] };
    await expect(interpret(long, HOUSE, { ai })).rejects.toThrow(/too long/);
    expect(ai.calls).toHaveLength(0);
  });
});

describe("rowsOf", () => {
  const read = (over: Parameters<typeof answer>[0]) => rowsOf(parseInterpretAnswer(answer(over)), SLAW, HOUSE);

  test("an entry left out leaves its line as its own text, and is a fault", () => {
    const { rows, faults } = read({ base: [SALT] });
    expect(rows[0]).toMatchObject({ definition: { kind: "none" }, quantity: null, originalText: "8 oz butter" });
    expect(faults).toMatchObject([{ row: 0, quote: "8 oz butter" }]);
  });

  test("of two entries given one number, a step means the first, and both stay where they were put", () => {
    const { form } = read({ slaw: [MORE_SALT, { ...CABBAGE, id: 4 }] });
    expect(form.parts.map(({ ingredients }) => ingredients.map(({ line }) => line))).toEqual([
      [1, 2],
      [3, 4],
    ]);
    expect(form.parts[1]!.steps[0]!.actions[0]!.uses).toEqual([{ line: 3, portion: "" }]);
  });

  test("an ingredient's one note is the form's, its measure still to convert, and the row's, as the author gave it", () => {
    const { rows, form } = read({
      base: [
        { ...BUTTER, note: "in {1 inch} cubes" },
        { ...SALT, unit: "punnets", note: "" },
      ],
    });
    expect(rows.slice(0, 2).map(({ note }) => note)).toEqual(["in 1 inch cubes", "punnets"]);
    expect(form.parts[0]!.ingredients).toEqual([
      { line: 1, note: "in {1 inch} cubes" },
      { line: 2, note: "punnets" },
    ]);
  });

  test("a dish that cannot be read costs its labels and not the recipe; what is not an answer is refused", () => {
    expect(read({ dish: "a slaw" }).description).toEqual({ facets: noFacets(), tags: [] });
    expect(() => parseInterpretAnswer("It is a slaw.")).toThrow(AiError);
  });
});

test("the worked recipe is an answer: every box there, every line of its author's read, nothing at fault", () => {
  expect(parseInterpretAnswer(JSON.stringify(INTERPRET_EXAMPLE))).toEqual(INTERPRET_EXAMPLE);
});

test("the schema names every property and requires each, as structured output wants", () => {
  const strict = (node: unknown): void => {
    if (node === null || typeof node !== "object") return;
    const { type, properties, required, additionalProperties } = node as Record<string, unknown>;
    if (type === "object") {
      expect(additionalProperties).toBe(false);
      expect([...(required as string[])].sort()).toEqual(Object.keys(properties as object).sort());
    }
    Object.values(node).forEach(strict);
  };
  strict(interpretJsonSchema());
});
