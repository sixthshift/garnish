import { describe, expect, test } from "vitest";
import { printStep, stepLines } from "../../../../src/domain/recipes/form";
import { durationsIn } from "../../../../src/domain/recipes/recipe";
import { parseMarkdown } from "../../../../src/lib/markdown";
import { action, FORMS } from "../../../helpers/form";

/** One action's line, without its bullet. */
const line = (fields: Record<string, unknown>) => printStep([action(fields)]).text.replace(/^- /, "");

describe("an action's line", () => {
  test("every field, in the fixed order", () => {
    const all = {
      say: "Cook the onions",
      heat: "medium",
      during: "stirring occasionally",
      until: "until golden",
      time: "5 to 10 mins",
      when: "if using fresh onions",
      repeat: "in 2 batches",
    };
    expect(line(all)).toBe("If using fresh onions, cook the onions over medium heat, stirring occasionally, until golden, 5–10 minutes, in 2 batches.");
  });

  test.each<[string, Record<string, unknown>, string]>([
    ["the clause alone", {}, "Cook the onions."],
    ["a clause in lower case with its own full stop", { say: "stir well. " }, "Stir well."],
    ["a clause over two lines is one line", { say: "Stir\n- and fold" }, "Stir - and fold."],
    ["a cue with nothing meanwhile takes no comma", { until: "until golden" }, "Cook the onions until golden."],
    ["a cue without its until gets one", { until: "Golden" }, "Cook the onions until golden."],
    ["just until", { until: "just until soft" }, "Cook the onions just until soft."],
    ["a cue that says how far", { until: "to soft peaks" }, "Cook the onions to soft peaks."],
    ["and one that says both", { until: "until to soft peaks" }, "Cook the onions to soft peaks."],
    ["a cue that opens with when", { until: "when the edges curl" }, "Cook the onions when the edges curl."],
    ["a time with its for", { time: "for 10 minutes" }, "Cook the onions, 10 minutes."],
    ["a condition before a word in capitals", { when: "If you like", say: "BBQ the onions" }, "If you like, BBQ the onions."],
    ["punctuation left on a field", { during: "covered,", time: "5 minutes." }, "Cook the onions, covered, 5 minutes."],
  ])("%s", (_label, fields, expected) => {
    expect(line(fields)).toBe(expected);
  });

  test.each([
    ["low", "over low heat"],
    ["Medium-High", "over medium-high heat"],
    ["medium high heat", "over medium-high heat"],
    ["medium to medium-high", "over medium to medium-high heat"],
    ["180C / 350F", "at 180°C"],
    ["240C / 220C fan / 465F", "at 240°C (220°C fan)"],
    ["350F", "at 350F"],
    ["about 180°C", "at about 180°C"],
    ["gas mark 4", "at gas mark 4"],
    ["LOW", "on LOW"],
    ["HIGH pressure", "on HIGH pressure"],
    ["off the heat", "off the heat"],
    ["to 180C / 350F", "to 180°C"],
  ])("heat %s is '%s'", (heat, phrase) => {
    expect(line({ heat })).toBe(`Cook the onions ${phrase}.`);
  });
});

describe("a step", () => {
  test("no actions print nothing", () => {
    expect(printStep([])).toEqual({ text: "", summary: "" });
  });

  test("a warning is a bold line after its own action; every other note is a sentence of the summary, in order", () => {
    const printed = printStep([
      action({
        notes: [
          { kind: "reason", text: "it keeps them sweet" },
          { kind: "warning", text: "DO NOT let them **burn**!" },
        ],
      }),
      action({ say: "Add the stock", notes: [{ kind: "tip", text: "Water works too." }] }),
    ]);
    expect(printed.text).toBe("- Cook the onions.\n- **Do not let them burn.**\n- Add the stock.");
    expect(printed.summary).toBe("It keeps them sweet. Water works too.");
  });

  test("the text keeps to actions and warnings, so a tip's minutes are in the supporting line and never a timer", () => {
    const printed = printStep([
      action({ say: "Bake the loaf", time: "30 minutes", notes: [{ kind: "tip", text: "every peek adds 20 minutes" }] }),
      action({ say: "Cool it" }),
    ]);
    expect(printed).toEqual({ text: "- Bake the loaf, 30 minutes.\n- Cool it.", summary: "Every peek adds 20 minutes." });
    expect(durationsIn(printed.text).map((duration) => duration.text)).toEqual(["30 minutes"]);
  });
});

describe("stepLines", () => {
  test("each line with its kind, unmarked, an action's notes after it in the order they were written", () => {
    const actions = [
      action({
        notes: [
          { kind: "tip", text: "Shallots work" },
          { kind: "warning", text: "do not let them **burn**" },
          { kind: "recovery", text: "If they catch, add water." },
        ],
      }),
      action({ say: "Add the stock", notes: [{ kind: "reason", text: "it lifts the browning" }] }),
    ];
    expect(stepLines(actions)).toEqual([
      { kind: "action", text: "Cook the onions." },
      { kind: "note", note: "tip", text: "Shallots work." },
      { kind: "warning", text: "Do not let them burn." },
      { kind: "note", note: "recovery", text: "If they catch, add water." },
      { kind: "action", text: "Add the stock." },
      { kind: "note", note: "reason", text: "It lifts the browning." },
    ]);
    expect(stepLines([])).toEqual([]);
  });
});

describe("four recipes", () => {
  const steps = Object.entries(FORMS).flatMap(([recipe, form]) => form.map((step) => [recipe, step.title, step.actions] as const));

  test.each(steps)("%s, %s: one bullet an action and one a warning", (_recipe, _title, actions) => {
    const blocks = parseMarkdown(printStep(actions).text);
    const warnings = actions.flatMap((a) => a.notes).filter((note) => note.kind === "warning").length;
    expect(blocks).toHaveLength(1);
    const items = blocks[0]!.type === "list" ? blocks[0]!.items : [];
    expect(items).toHaveLength(actions.length + warnings);
    expect(items.filter((item) => item.length === 1 && item[0]!.type === "strong")).toHaveLength(warnings);
  });

  test.each<[keyof typeof FORMS, string[]]>([
    [
      "stirfry",
      [
        "- Set the beef aside, 30 minutes to 1 hour.",
        "- Spread the beef around the wok and sear until 80% done, 1 minute.",
        "- Heat another 1 tbsp of the oil in the wok over medium heat.",
        "- Add the beef, along with any beef juices, back to the wok and stir-fry everything over high heat until mixed well and sizzling, about 20 seconds.",
        "- **Do not overcook the tomatoes, or they will disintegrate into the sauce.**",
      ],
    ],
    [
      "curry",
      [
        "- Sauté the onions, stirring occasionally, until they become translucent and tender, about 5 minutes.",
        "- Simmer the curry over medium-low heat, covered, stirring occasionally, 15 minutes.",
        "- If using unsalted homemade curry roux, taste the curry now and add salt to your liking.",
      ],
    ],
    [
      "caramel",
      [
        "- Put the sugar and the water in the pan and stir gently over medium-low heat just until the sugar has dissolved.",
        "- **Stop stirring once the sugar has dissolved. From here on only swirl the pan.**",
        "- Boil the syrup without stirring over medium-high heat until it starts to colour at the edges, 6–8 minutes.",
        "- **Taste carefully: let it cool on the spoon first.**",
      ],
    ],
    [
      "bread",
      [
        "- Put your Dutch oven, with its lid on, into the oven and heat it at 240°C (220°C fan), at least 45 minutes before baking.",
        "- Cover the dough and let it prove until puffy, 1–2 hours.",
        "- Take the lid off, turn the oven down and bake the loaf at 220°C (200°C fan) until deep golden brown, another 15–20 minutes.",
      ],
    ],
  ])("%s prints these lines", (recipe, expected) => {
    const lines = FORMS[recipe].flatMap((step) => printStep(step.actions).text.split("\n"));
    expect(lines).toEqual(expect.arrayContaining(expected));
  });
});
