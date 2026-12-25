// The Style space's model: what the check found, where the choice starts, and what is saved of the version chosen.
import { describe, expect, test } from "vitest";
import {
  assemble,
  asWritten,
  changesAnything,
  findingMessage,
  findingsLeft,
  forSaving,
  inPageWords,
  linesOf,
  type StyleAnswer,
  type StyleSource,
  saveWarning,
  stepKey,
  swapsOf,
  unfinishedLine,
} from "../../../../../src/domain/recipes/components/style/styleSession";
import type { RestyledPart, RestyledStep } from "../../../../../src/domain/recipes/style";
import { finding, formedStep, restyledAction, restyledStep, styleAnswer } from "../../../../helpers/restyle";

const garlic = {
  quantity: 3,
  unit: null,
  definition: { name: "garlic", pluralName: null },
  note: "smashed and sliced",
  originalText: "3 cloves garlic",
  fixed: false,
};

/** The Kung Pao method's last part, cut down: three steps, one of them with a condition to lose. */
function original(): StyleSource {
  return {
    parts: [
      {
        name: "",
        ingredients: [garlic],
        steps: [
          { text: "Heat 2 tablespoons oil in a wok over high heat." },
          { text: "Add the garlic and cook for a minute or two until fragrant." },
          { text: "Finally, add the peanuts and serve." },
        ],
      },
    ],
  };
}

/** A rewrite of `original()` that drops "until fragrant" from the second step and rewords the other two. */
function droppingCondition(): RestyledPart[] {
  return [
    {
      name: "",
      rows: [0],
      notes: ["smashed and sliced"],
      steps: [
        restyledStep("Heat 2 tbsp of the oil in a wok over high heat.", { title: "Sear" }),
        restyledStep("Add the garlic and cook for 1 or 2 minutes."),
        restyledStep("Add the peanuts and serve."),
      ],
    },
  ];
}

const LOST = finding("The garlic's cue is gone.", { quote: "until fragrant", step: 2 });
const answerFor = (parts: RestyledPart[]): StyleAnswer => styleAnswer(parts, { findings: [LOST] });

describe("what the reading found", () => {
  const badly = finding("Step 1 repeats itself.", { kind: "reading", step: 1 });
  const whole = finding("The keeping is gone.");
  const answer = styleAnswer(droppingCondition(), { findings: [LOST, badly, whole] });

  test("each is said with its step, and beside Save only what changes the dish", () => {
    expect(findingMessage(LOST)).toBe("Step 2: The garlic's cue is gone.");
    expect(findingMessage(whole)).toBe("The keeping is gone.");
    expect(saveWarning([badly])).toBeNull();
    expect(saveWarning([LOST, badly])).toBe("Step 2: The garlic's cue is gone.");
    expect(saveWarning([LOST, whole])).toBe("This differs from the original in 2 places. Each is marked in the recipe.");
  });

  test("editing a step answers what was found on it, and nothing else", () => {
    expect(findingsLeft(answer, {})).toEqual([
      { ...LOST, at: { step: stepKey(0, 1) } },
      { ...badly, at: { step: stepKey(0, 0) } },
      { ...whole, at: null },
    ]);
    expect(findingsLeft(answer, { [stepKey(0, 1)]: restyledStep("Fry the garlic until fragrant.") })).toMatchObject([badly, whole]);
  });
});

describe("what is saved", () => {
  test("the rewrite, with a retyped step in place of the model's, and its notes", () => {
    const rewrite = droppingCondition();
    rewrite[0]!.notes = ["smashed, then sliced"];
    const [part] = assemble(original(), answerFor(rewrite), {
      [stepKey(0, 0)]: { ...rewrite[0]!.steps[0]!, text: "Heat 2 tbsp of the oil in the wok until smoking.", actions: null },
    }).parts;
    expect(part!.steps.map((step) => step.text)).toEqual([
      "Heat 2 tbsp of the oil in the wok until smoking.",
      "Add the garlic and cook for 1 or 2 minutes.",
      "Add the peanuts and serve.",
    ]);
    expect(part!.steps[0]!.title).toBe("Sear");
    expect(part!.notes).toEqual(["smashed, then sliced"]);
  });

  test("the recipe as written changes nothing", () => {
    const back = asWritten(original());
    expect(back.parts[0]).toMatchObject({ rows: [0], notes: ["smashed and sliced"] });
    expect(changesAnything(original(), back)).toBe(false);
    expect(changesAnything(original(), assemble(original(), answerFor(droppingCondition()), {}))).toBe(true);
  });

  test("a line in ounces is the author's as written and in metric in the rewrite, which is a change", () => {
    const ounce = { name: "ounce", pluralName: "ounces", abbreviation: "oz", useAbbreviation: true, fraction: false, portion: false };
    const source: StyleSource = { parts: [{ ...original().parts[0]!, ingredients: [{ ...garlic, quantity: 8, unit: ounce }] }] };
    expect(linesOf(source.parts)).toEqual(["8 oz garlic"]);
    expect(linesOf(source.parts, "rewrite")).toEqual(["230 g garlic"]);
    expect(changesAnything(source, asWritten(source))).toBe(true);
    expect(changesAnything(original(), asWritten(original()))).toBe(false);
  });

  test("what a line can be made with instead is said at its amount, in metric in the rewrite, with the author's word on it", () => {
    const ounce = { name: "ounce", pluralName: "ounces", abbreviation: "oz", useAbbreviation: true, fraction: false, portion: false };
    const swap = (note: string) => ({
      basisQuantity: null,
      basisUnit: null,
      planPicks: false,
      note,
      items: [{ quantity: null, unit: null, definition: { name: "leek", pluralName: null } }],
    });
    const row = {
      ...garlic,
      quantity: 8,
      unit: ounce,
      alternatives: [swap(""), swap("milder")],
    } as unknown as StyleSource["parts"][number]["ingredients"][number];
    const parts = [{ ...original().parts[0]!, ingredients: [row, garlic] }];
    expect(swapsOf(parts)).toEqual([["or 8 oz leek", "or 8 oz leek · milder"], []]);
    expect(swapsOf(parts, "rewrite")[0]).toEqual(["or 230 g leek", "or 230 g leek · milder"]);
  });

  test("an import's lines are shown in the page's own words, one read as several said once and one said twice said twice", () => {
    const named = (name: string, originalText: string) => ({ ...garlic, definition: { name, pluralName: null }, originalText });
    const both = "3 cloves garlic + 3 onions (Note 1)";
    const rows = [named("garlic", both), named("onion", both), named("salt", "salt"), named("salt", "salt"), named("oil", "")];
    const source: StyleSource = { parts: [{ ...original().parts[0]!, ingredients: rows }] };
    const { author, lines } = inPageWords(asWritten(source), source.parts, linesOf(source.parts));
    expect(author.parts[0]!.rows).toEqual([0, 2, 3, 4]);
    // The one the household added has no page's words, so it reads as it was given.
    expect(author.parts[0]!.notes).toEqual(["", "", "", "smashed and sliced"]);
    expect(author.parts[0]!.rows.map((row) => lines[row])).toEqual([both, "salt", "salt", "3 oil"]);
  });

  test("a part the rewrite gave no steps keeps the author's", () => {
    const rewrite = droppingCondition();
    rewrite[0]!.steps = [];
    const [part] = assemble(original(), answerFor(rewrite), {}).parts;
    expect(part!.steps.map((step) => step.text)).toEqual(original().parts[0]!.steps.map((step) => step.text));
  });
});

describe("a rewrite that is a form", () => {
  const from: StyleSource = { parts: [{ name: "", ingredients: [garlic], steps: [{ text: "Fry the garlic for 2 minutes. Keeps for 4 days." }] }] };
  const fry = formedStep("Fry the garlic", restyledAction("Fry the garlic", { time: "2 minutes", uses: [{ row: 0 }] }));
  const parts = [{ name: "", rows: [0], notes: [""], steps: [fry] }];
  const lists = { equipment: ["a wok"], keeping: ["Keeps for 4 days."] };
  const answer = styleAnswer(parts, lists);

  test("is saved with its actions, equipment and keeping, and without the words this page printed", () => {
    const assembled = assemble(from, answer, {});
    // Without the words this page printed: a newer server may print others, and would take them for someone's own.
    const saved = forSaving(assembled);
    expect(saved).toEqual({ parts: [{ ...parts[0]!, steps: [{ ...fry, text: "", summary: "" }] }], ...lists });
    const retyped = { title: "Fry", text: "Fry it.", summary: "", actions: null };
    expect(forSaving({ ...assembled, parts: [{ ...parts[0]!, steps: [retyped] }] }).parts[0]!.steps).toEqual([retyped]);
  });

  const edit = (step: RestyledStep) => assemble(from, answer, { [stepKey(0, 0)]: step });

  test("a step turned into plain text is in words, and is no longer a form", () => {
    const step = { title: "Fry the garlic", text: "Fry the garlic, 2 minutes.", summary: "", actions: null };
    expect(edit(step).parts[0]!.steps[0]).toEqual(step);
  });

  test("a step edited as its form keeps the rows it uses, and is saved as it now prints", () => {
    const shorter = { ...fry.actions![0]!, time: "1 minute" };
    const assembled = edit({ title: "Fry", text: "", summary: "", actions: [shorter] });
    expect(assembled.parts[0]!.steps[0]).toEqual({ title: "Fry", text: "- Fry the garlic, 1 minute.", summary: "", actions: [shorter] });
  });

  test("a line left empty is not printed, and is named by its step's number", () => {
    const blank = { ...fry.actions![0]!, say: "" };
    const assembled = edit({ title: "", text: "", summary: "", actions: [fry.actions![0]!, blank] });
    expect(assembled.parts[0]!.steps[0]!.text).toBe(fry.text);
    expect(unfinishedLine(assembled)).toBe("Step 1, line 2: say what to do, or remove the line.");
    expect(unfinishedLine(assemble(from, answer, {}))).toBeNull();
  });

  test("over a recipe already in that form it changes nothing, and a new keeping line, or a wait, does", () => {
    const saved: StyleSource = {
      ...lists,
      parts: [
        {
          ...from.parts[0]!,
          ingredients: [{ ...garlic, note: "", id: "garlic-row" }],
          steps: [{ ...fry, actions: [{ ...fry.actions![0]!, uses: [{ ingredientId: "garlic-row", portion: "" }] }] }],
        },
      ],
    };
    expect(asWritten(saved)).toEqual({ parts, ...lists });
    expect(changesAnything(saved, { parts, ...lists })).toBe(false);
    expect(changesAnything(saved, { parts, ...lists, keeping: ["Keeps for 4 days.", "Makes 2 cups."] })).toBe(true);
    const waiting = formedStep("Fry the garlic", { ...fry.actions![0]!, wait: "hands-off" });
    expect(changesAnything(saved, { parts: [{ ...parts[0]!, steps: [waiting] }], ...lists })).toBe(true);
  });
});

describe("a rewrite that lays the recipe out afresh", () => {
  /** `original()` with the garlic moved into a new "To serve" part, with the last step. */
  function rebuilt(): RestyledPart[] {
    const [first] = droppingCondition();
    return [
      { name: "", rows: [], notes: [], steps: [first!.steps[0]!, restyledStep("Add the garlic and cook for a minute or two until fragrant.")] },
      { name: "To serve", rows: [0], notes: ["sliced"], steps: [restyledStep("Add the peanuts and serve.")] },
    ];
  }

  test("saves the rewrite's layout with any retyped step", () => {
    const saved = assemble(original(), answerFor(rebuilt()), { [stepKey(1, 0)]: restyledStep("Toss in the peanuts and serve.") });
    expect(saved.parts.map((part) => [part.name, part.rows, part.notes])).toEqual([
      ["", [], []],
      ["To serve", [0], ["sliced"]],
    ]);
    expect(saved.parts[1]!.steps[0]!.text).toBe("Toss in the peanuts and serve.");
    expect(changesAnything(original(), saved)).toBe(true);
  });
});
