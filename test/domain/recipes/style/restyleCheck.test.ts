// What a lookup can say of a form beside its author's recipe: the numbers it cannot find, however each side writes them
// ("180C" and "180°C" are one), and whether the form has the shape a save needs. What the two mean is a model's to say
// (test/server/ai/formCheck.test.ts).
import { describe, expect, test } from "vitest";
import { factsOf } from "../../../../src/domain/recipes/style/facts";
import { type OriginalPart, type RestyledPart, structuralFindings, unfoundNumbers } from "../../../../src/domain/recipes/style/restyleCheck";
import { parseRestyleAnswer, placeLines, type StylablePart } from "../../../../src/server/ai/restylePrompt";
import curry from "../../../fixtures/restyle/curry-mid.json";
import eggplant from "../../../fixtures/restyle/eggplant-small.json";
import { formedStep, restyledAction, restyledPart } from "../../../helpers/restyle";

const NO_LISTS = { equipment: [], keeping: [] };
const step = (text: string, rows: OriginalPart["ingredients"] = []): OriginalPart => ({ name: "", ingredients: rows, steps: [{ text }] });
const unfound = (original: OriginalPart, parts: RestyledPart[] | string, lists = NO_LISTS as { equipment: string[]; keeping: string[] }, held: string[] = []) =>
  unfoundNumbers([original], { parts: typeof parts === "string" ? [restyledPart("", [parts], original.ingredients.length)] : parts, ...lists }, held);

describe("factsOf", () => {
  const cases: [string, string, string[]][] = [
    ["a temperature with a degree sign", "Heat to 180°C.", ["180c"]],
    ["the same temperature without one", "Heat to 180C.", ["180c"]],
    ["the same temperature spaced", "Heat to 180 C.", ["180c"]],
    ["a time in long form", "Bake for 20 minutes.", ["20min"]],
    ["a time in short form", "Bake for 20 min.", ["20min"]],
    ["a time abbreviated with an s", "Bake for 20 mins.", ["20min"]],
    ["hours fold to h", "Rest 2 hours.", ["2h"]],
    ["a decimal keeps its point", "Weigh 1.2kg.", ["1.2kg"]],
    ["a decimal that is a kitchen fraction is that fraction", "Add 0.5 cup, 1.25kg and 0.13 tsp.", ["1/2cup", "1 1/4kg", "1/8tsp"]],
    ["a spelled unit folds", "Weigh 1.2 kilograms.", ["1.2kg"]],
    ["a size gives both sides the unit", 'Cut into 7 x 1.5cm (2.7 x 0.6") batons.', ["7cm", "1 1/2cm", "2.7in", "0.6in"]],
    ["two of a weight is not a size", "Drain 2 x 400g tins.", ["2", "400g"]],
    ["an ASCII fraction", "Add 1/2 cup of milk.", ["1/2cup"]],
    ["a glyph fraction is the same fact", "Add ½ cup of milk.", ["1/2cup"]],
    ["a range gives both ends with the unit", "Bake 5-7 minutes.", ["5min", "7min"]],
    ["a written range gives both ends", "Bake 5 to 7 minutes.", ["5min", "7min"]],
    ["a number with a word that is not a unit stands alone", "Cut into 4 pieces.", ["4"]],
    ["a hyphen before the unit", "Cut into 2-inch or 5cm pieces, for a 30-minute bake.", ["2in", "5cm", "30min"]],
    ["a hyphen before a word that is no unit", "Make 2-ply strips.", ["2"]],
    ["a repeated number is a repeated fact", "Add 2 tbsp, then 2 tbsp more.", ["2tbsp", "2tbsp"]],
    ["no numbers is no facts", "Season to taste.", []],
  ];
  for (const [name, step, expected] of cases) {
    test(name, () => expect(factsOf([step])).toEqual(expected));
  }

  test("gathers across steps in order", () => {
    expect(factsOf(["Heat to 180°C.", "Bake 20 minutes."])).toEqual(["180c", "20min"]);
  });
});

test("a mixed number is one fact, written with a glyph or a fraction", () => {
  expect(factsOf(["Slow cook 2 - 2 1/2 hrs"])).toEqual(["2h", "2 1/2h"]);
  expect(factsOf(["Slow cook for 2 to 2½ hours"])).toEqual(["2h", "2 1/2h"]);
  expect(factsOf(["Add 1 1/4 cups of stock"])).toEqual(["1 1/4cup"]);
});

test("note and step references are pointers, not facts", () => {
  expect(factsOf(["Add 1/2 tsp sugar if sour (Note 6)."])).toEqual(["1/2tsp"]);
  expect(factsOf(["Return the beef (see Note 7) and simmer 30 min, as in Step 5 above."])).toEqual(["30min"]);
  expect(factsOf(["Repeat steps 2 to 4 for the second batch of 6 pieces"])).toEqual(["6"]);
});

test("a bracketed remark with no unit is chatter, not a fact; a bracketed quantity, time or temperature is a fact", () => {
  expect(factsOf(["Gently toss the pasta (I use 2 wooden spoons) for 1 to 2 minutes."])).toEqual(["1min", "2min"]);
  expect(factsOf(["Sear until very browned (3 - 5 minutes in total)."])).toEqual(["3min", "5min"]);
  expect(factsOf(["Heat the oven (180°C) and cut into 4 pieces (or 6)."])).toEqual(["180c", "4", "6"]);
  expect(factsOf(["Add the garlic (2 cloves) and the eggs (about 3)."])).toEqual(["2", "3"]);
  expect(factsOf(["Cover (Note 5 for slow cooker and pressure cooker) and cook 2 hours."])).toEqual(["2h"]);
});

describe("unfoundNumbers", () => {
  const bake = step("Heat the oven to 180°C. Melt 125 g of butter with 2 tbsp golden syrup and bake for 20 minutes.");

  test("the same numbers written another way are found, and a dropped or changed one is named as the author wrote it", () => {
    expect(unfound(bake, "Heat to 180C. Melt 125g butter with 2 tablespoons golden syrup, bake 20 min.")).toEqual([]);
    expect(unfound(bake, "Heat the oven. Melt 125 g butter with 2 tbsp golden syrup and bake 25 minutes.")).toEqual(["180°C", "20 minutes"]);
  });

  test("a quantity the method repeats from an ingredient's line is on the line, and a part of the line is not", () => {
    const rows = [{ line: "0.5 apple" }, { line: "1.5 lb chicken thigh" }];
    expect(unfound(step("Cut ½ apple into quarters. Trim 1½ lb chicken thigh.", rows), "Quarter the apple. Trim the chicken.")).toEqual([]);
    expect(unfound(step("Cut the apple into quarters. Trim ¾ lb chicken thigh.", rows), "Quarter the apple. Trim the chicken.")).toEqual(["¾ lb"]);
  });

  test("a number in an ingredient's note is missed when the note written in its place drops it, but for the imperial half of a pair", () => {
    const rows = [
      { line: "1 eggplant", note: '450 to 500g, 2.7 x 0.6", Note 2, cut into 7 x 1.5cm batons' },
      { line: "100 g pork mince", note: "3.5 oz, Note 3" },
    ];
    const noted = (note: string) => unfound(step("Fry both.", rows), [{ ...restyledPart("", ["Fry both."], 2), notes: [note, ""] }]);
    expect(noted("450 to 500 g, cut into 7 x 1.5 cm batons")).toEqual([]);
    expect(noted("cut into 7 x 1.5 cm batons")).toEqual(["450 to 500g"]);
  });

  test("a figure printed in metric alone is found, and one the author gave only in inches is not", () => {
    const cutTo = (say: string) => [{ name: "", rows: [], notes: [], steps: [formedStep("Cut", restyledAction(say))] }];
    expect(unfound(step("Cut the beef into 2-inch/5cm pieces."), cutTo("Cut the beef into 2-inch/5cm pieces"))).toEqual([]);
    expect(unfound(step("Cut the beef into 2-inch pieces."), cutTo("Cut the beef into pieces"))).toEqual(["2-inch"]);
    // Converted by the program, it is there; converted to something else, it is not.
    expect(unfound(step("Cut the beef into 2-inch pieces."), cutTo("Cut the beef into 5 cm pieces"))).toEqual([]);
    expect(unfound(step("Bake at 350°F."), cutTo("Bake at 177°C"))).toEqual([]);
    expect(unfound(step("Bake at 350°F."), cutTo("Bake at 220°C"))).toEqual(["350°F"]);
  });

  test("a time the author said again without its unit is found in the time in full, and a count is not", () => {
    const rise = step("Leave for 12 to 18 hours. In winter mine takes the full 18.");
    expect(unfound(rise, "Leave, 12 to 18 hours.")).toEqual([]);
    expect(unfound(step("Divide it into 8. Bake for 8 minutes."), "Divide it. Bake, 8 minutes.")).toEqual(["8"]);
  });

  test("the equipment and keeping count, and what the recipe already listed is looked for", () => {
    const freeze = step("Simmer. Freeze for up to 3 months.");
    expect(unfound(freeze, "Simmer.")).toEqual(["3"]);
    expect(unfound(freeze, "Simmer.", { equipment: [], keeping: ["Freezes for up to 3 months."] })).toEqual([]);
    expect(unfound(step("Simmer."), "Simmer.", NO_LISTS, ["Makes 24."])).toEqual(["24"]);
  });

  test("over two real forms: a middling model's curry kept every number, a small one's eggplant lost a weight", () => {
    const over = ({ author, reply }: { author: OriginalPart[]; reply: unknown }) => {
      const answer = parseRestyleAnswer(JSON.stringify(reply));
      return unfoundNumbers(author, { ...answer, parts: placeLines(author as unknown as StylablePart[], answer.parts) });
    };
    expect(over(curry)).toEqual([]);
    expect(over(eggplant)).toEqual(["450 to 500g"]);
  });
});

describe("structuralFindings", () => {
  const original = [step("Fry the shallot.", [{ line: "1 shallot" }])];
  const form = (actions = [restyledAction("Fry the shallot", { uses: [{ row: 0 }] })], rows = [0]) => [
    { name: "", rows, notes: rows.map(() => ""), steps: [formedStep("Fry", ...actions)] },
  ];

  test("a form that places every line and says something in every step has none", () => {
    expect(structuralFindings(original, form())).toEqual([]);
  });

  test("a line left out or there twice changes the dish; a step with nothing in it, or a line the recipe lacks, only reads badly", () => {
    expect(structuralFindings(original, form(undefined, [])).map(({ kind }) => kind)).toEqual(["lost"]);
    expect(structuralFindings(original, form(undefined, [0, 0])).map(({ kind }) => kind)).toEqual(["lost"]);
    const [part] = form();
    const withEmpty = [{ ...part!, steps: [...part!.steps, formedStep("Serve")] }];
    expect(structuralFindings(original, withEmpty)).toMatchObject([{ kind: "reading", quote: "Serve", step: 2 }]);
    expect(structuralFindings(original, form([restyledAction("Fry it", { uses: [{ row: 8 }] })]))).toMatchObject([
      { kind: "reading", problem: "This step uses ingredient 9, which the recipe does not have.", step: 1 },
    ]);
  });

  test("a form with nothing of the method in it has lost it, whatever a reader says", () => {
    expect(structuralFindings(original, [{ name: "", rows: [0], notes: [""], steps: [] }])).toMatchObject([
      { kind: "lost", problem: "The whole method is missing." },
    ]);
    expect(structuralFindings(original, form([]))[0]).toMatchObject({ kind: "lost" });
    expect(structuralFindings([{ ...original[0]!, steps: [] }], [{ name: "", rows: [0], notes: [""], steps: [] }])).toEqual([]);
  });
});
