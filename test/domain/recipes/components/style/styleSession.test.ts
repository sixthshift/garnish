// The Style space's model: what the check found, where the choice starts, and what is saved of the version chosen.
import { describe, expect, test } from "vitest";
import {
  assemble,
  asWritten,
  changesAnything,
  checkChoices,
  findingsOf,
  forSaving,
  type StyleAnswer,
  type StyleSource,
  stepKey,
  unfinishedLine,
} from "../../../../../src/domain/recipes/components/style/styleSession";
import type { RestyledPart, RestyledStep } from "../../../../../src/domain/recipes/style";
import { formedStep, restyledAction, restyledStep, styleAnswer } from "../../../../helpers/restyle";

const garlic = {
  quantity: 3,
  unit: null,
  food: { name: "garlic", pluralName: null },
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

function answerFor(parts: RestyledPart[], from = original()): StyleAnswer {
  return styleAnswer(from, parts);
}

const messages = (parts: RestyledPart[]) => findingsOf(answerFor(parts).check).map((finding) => finding.message);

describe("what the check found", () => {
  test("a lost phrase and an invented one, each worded for the house style's version", () => {
    expect(messages(droppingCondition())).toEqual(["“until fragrant” is in the original but not in the rewrite."]);
    const [first] = droppingCondition();
    const inventing = [
      {
        ...first!,
        steps: [
          first!.steps[0]!,
          restyledStep("Add the garlic and cook for a minute or two until fragrant."),
          restyledStep("Add the peanuts and toss until glossy, then serve."),
        ],
      },
    ];
    expect(messages(inventing)).toEqual(["The rewrite adds “until glossy, then serve”, which the recipe never says."]);
  });

  test("nothing when the check passed", () => {
    const [first] = droppingCondition();
    const parts = [{ ...first!, steps: [first!.steps[0]!, restyledStep("Add the garlic and cook for a minute or two until fragrant."), first!.steps[2]!] }];
    expect(messages(parts)).toEqual([]);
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

  test("a part the rewrite gave no steps keeps the author's", () => {
    const rewrite = droppingCondition();
    rewrite[0]!.steps = [];
    const [part] = assemble(original(), answerFor(rewrite), {}).parts;
    expect(part!.steps.map((step) => step.text)).toEqual(original().parts[0]!.steps.map((step) => step.text));
  });

  test("the check over what is saved catches a flagged rewrite, and a retyped step that puts the phrase back clears it", () => {
    const answer = answerFor(droppingCondition());
    expect(checkChoices(answer, assemble(original(), answer, {})).missingConditions).toEqual(["until fragrant"]);
    const fixed = { [stepKey(0, 1)]: restyledStep("Add the garlic and cook for 1 or 2 minutes, until fragrant.") };
    expect(checkChoices(answer, assemble(original(), answer, fixed)).ok).toBe(true);
  });
});

describe("a rewrite that is a form", () => {
  const from: StyleSource = { parts: [{ name: "", ingredients: [garlic], steps: [{ text: "Fry the garlic for 2 minutes. Keeps for 4 days." }] }] };
  const fry = formedStep("Fry the garlic", restyledAction("Fry the garlic", { time: "2 minutes", uses: [{ row: 0 }] }));
  const parts = [{ name: "", rows: [0], notes: [""], steps: [fry] }];
  const lists = { equipment: ["a wok"], keeping: ["Keeps for 4 days."] };
  const answer = styleAnswer(from, parts, lists);

  test("is saved with its actions, equipment and keeping, which count in the check", () => {
    const assembled = assemble(from, answer, {});
    expect(checkChoices(answer, assembled).ok).toBe(true);
    expect(checkChoices(answer, { ...assembled, keeping: [] }).missingFacts).toEqual(["4"]);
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

  test("a step edited as its form keeps the rows it uses, and is saved and checked as it now prints", () => {
    const shorter = { ...fry.actions![0]!, time: "1 minute" };
    const assembled = edit({ title: "Fry", text: "", summary: "", actions: [shorter] });
    expect(assembled.parts[0]!.steps[0]).toEqual({ title: "Fry", text: "- Fry the garlic, 1 minute.", summary: "", actions: [shorter] });
    expect(checkChoices(answer, assembled).missingFacts).toEqual(["2 minutes"]);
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

  test("has its findings over the whole recipe", () => {
    expect(answerFor(rebuilt()).check.rebuilt).toBe(true);
    expect(messages(rebuilt())).toEqual([]);

    const losing = rebuilt();
    losing[0]!.steps = [losing[0]!.steps[0]!, restyledStep("Add the garlic and cook for 1 or 2 minutes.")];
    expect(findingsOf(answerFor(losing).check).map((finding) => finding.item)).toEqual(["until fragrant"]);
  });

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
