// M37.3: the facts check. A restyle may change every word, so these tests are
// about what it may not change — the numbers, and the ingredients the method
// names — and about the normalisation that keeps "180C" and "180°C" one fact.
import { describe, expect, test } from "vitest";
import { factsOf, foodsMentioned } from "../../../../src/domain/recipes/style/facts";
import { checkPart, checkRestyle, type OriginalPart, type RestyledPart } from "../../../../src/domain/recipes/style/restyleCheck";
import { formedStep, restyledAction, restyledPart } from "../../../helpers/restyle";

function food(name: string, pluralName: string | null = null) {
  return { food: { name, pluralName }, originalText: name };
}

const ORIGINAL: OriginalPart = {
  name: "",
  ingredients: [food("butter"), food("golden syrup"), food("onion", "onions"), food("bay leaf", "bay leaves")],
  steps: [{ text: "Heat the oven to 180°C." }, { text: "Melt 125 g of butter with 2 tbsp golden syrup." }, { text: "Add the onions and bake for 20 minutes." }],
};

/** The three steps as one, which must pass. */
const MERGED: RestyledPart = restyledPart("", ["Heat the oven to 180C. Melt 125g butter with 2 tbsp golden syrup, add the onion and bake 20 min."], 4);

/** The same content as five micro-steps, which must pass too. */
const SPLIT: RestyledPart = restyledPart(
  "",
  ["Heat the oven to 180°C.", "Melt 125 g butter.", "Stir in 2 tbsp golden syrup.", "Add the onions.", "Bake for 20 minutes."],
  4
);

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

describe("foodsMentioned", () => {
  const rows = [food("butter"), food("onion", "onions"), food("plain flour")];

  test("matches a name as a whole word", () => expect(foodsMentioned(["Melt the butter."], rows)).toEqual(["butter"]));
  test("matches a plural", () => expect(foodsMentioned(["Add the onions."], rows)).toEqual(["onion"]));
  test("matches case insensitively", () => expect(foodsMentioned(["Butter the tin."], rows)).toEqual(["butter"]));
  test("matches a multi-word name", () => expect(foodsMentioned(["Sift the plain flour."], rows)).toEqual(["plain flour"]));
  test("does not match inside a word", () => expect(foodsMentioned(["Use buttermilk."], rows)).toEqual([]));
  test("ignores a row with no food", () => expect(foodsMentioned(["Add salt."], [{ originalText: "salt to taste" }])).toEqual([]));
});

describe("checkRestyle", () => {
  const cases: [string, RestyledPart, Partial<ReturnType<typeof checkRestyle>["parts"][number]>][] = [
    [
      "the original against itself passes",
      restyledPart(
        "",
        ORIGINAL.steps.map((s) => s.text),
        4
      ),
      { ok: true },
    ],
    ["a merged step passes, and 180C matches 180°C", MERGED, { ok: true, missingFacts: [], missingFoods: [] }],
    ["a split step passes", SPLIT, { ok: true, missingFacts: [], missingFoods: [] }],
    [
      "a dropped temperature fails, naming the fact as the author wrote it",
      restyledPart("", ["Heat the oven.", "Melt 125 g butter with 2 tbsp golden syrup.", "Add the onions and bake 20 min."], 4),
      { ok: false, missingFacts: ["180°C"] },
    ],
    [
      "a changed time fails",
      restyledPart("", ["Heat to 180°C.", "Melt 125 g butter with 2 tbsp golden syrup.", "Add the onions and bake 25 minutes."], 4),
      { ok: false, missingFacts: ["20 minutes"], addedNumbers: ["25 minutes"] },
    ],
    [
      "a renamed food fails, naming the food",
      restyledPart("", ["Heat to 180°C.", "Melt 125 g butter with 2 tbsp golden syrup.", "Add the vegetables and bake 20 min."], 4),
      { ok: false, missingFoods: ["onion"] },
    ],
    [
      "an extra number is listed, not failed",
      restyledPart("", ["Heat to 180°C.", "Melt 125 g butter with 1 of the 2 tbsp golden syrup.", "Add the onions and bake 20 min."], 4),
      { ok: true, addedNumbers: ["1"] },
    ],
  ];

  for (const [name, restyled, expected] of cases) {
    test(name, () => {
      const result = checkRestyle([ORIGINAL], [restyled]);
      expect(result.parts).toHaveLength(1);
      expect(result.parts[0]).toMatchObject({ name: "", ...expected });
      expect(result.ok).toBe(expected.ok ?? true);
    });
  }

  test("a food the original steps never named is not required", () => {
    const original: OriginalPart = {
      name: "",
      ingredients: [food("butter"), food("salt")],
      steps: [{ text: "Melt the butter." }],
    };
    expect(checkRestyle([original], [restyledPart("", ["Melt the butter."], 2)]).ok).toBe(true);
  });

  test("the recipe's verdict is the conjunction, with the parts' lists concatenated", () => {
    const other: OriginalPart = { name: "Sauce", ingredients: [], steps: [{ text: "Simmer 10 minutes." }] };
    const result = checkRestyle([ORIGINAL, other], [MERGED, restyledPart("Sauce", ["Simmer gently."], 0)]);
    expect(result.ok).toBe(false);
    expect(result.missingFacts).toEqual(["10 minutes"]);
    expect(result.parts.map((part) => part.ok)).toEqual([true, false]);
  });

  test("an answer that lays the recipe out afresh is checked whole, and one that loses a row fails", () => {
    const other: OriginalPart = { name: "Sauce", ingredients: [], steps: [{ text: "Simmer for 10 minutes." }] };
    // The sauce's step moved into the main body: nothing is lost, though no part pairs with its own.
    const merged = checkRestyle([ORIGINAL, other], [{ ...MERGED, steps: [...MERGED.steps, ...restyledPart("", ["Simmer for 10 minutes."]).steps] }]);
    expect(merged.rebuilt).toBe(true);
    expect(merged.parts).toHaveLength(1);
    expect(merged.ok).toBe(true);
    const empty = checkRestyle([ORIGINAL], []);
    expect(empty.ok).toBe(false);
    expect(empty.rowMismatch).toBe(true);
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
  const cloves: OriginalPart = { name: "", ingredients: [], steps: [{ text: "Add the garlic (2 cloves)." }] };
  expect(checkPart(cloves, restyledPart("", ["Add the garlic."])).ok).toBe(false);
  const original: OriginalPart = { name: "", ingredients: [], steps: [{ text: "Toss (I use 2 wooden spoons) for 1 to 2 minutes." }] };
  expect(checkPart(original, restyledPart("", ["Toss for 1 to 2 minutes."])).ok).toBe(true);
});

test("a number the author repeated in a step's title and body survives being said once", () => {
  const original: OriginalPart = {
    name: "",
    ingredients: [],
    steps: [{ text: "Slow cook 2 - 2 1/2 hrs - Cover the pot and let it cook for 2 - 2 1/2 hours, checking at 2 hours." }],
  };
  const restyled = restyledPart("", ["Cover the pot and cook for 2 - 2 1/2 hours, checking first at 2 hours."]);
  expect(checkPart(original, restyled).ok).toBe(true);
});

test("a quantity the method repeats from an ingredient's line is on the line, and a part of the line is not", () => {
  const cut = (text: string): OriginalPart => ({
    name: "",
    ingredients: [
      { ...food("apple", "apples"), line: "0.5 apple" },
      { ...food("chicken thigh"), line: "1.5 lb chicken thigh" },
    ],
    steps: [{ text }],
  });
  const said = [restyledPart("", ["Quarter the apple.", "Trim the chicken thigh."], 2)];
  expect(checkRestyle([cut("Cut ½ apple into quarters. Trim 1½ lb chicken thigh.")], said).ok).toBe(true);
  expect(checkRestyle([cut("Cut the apple into quarters. Trim ¾ lb chicken thigh.")], said).missingFacts).toEqual(["¾ lb"]);
});

test("a number in an ingredient's note is lost when the note written in its place drops it, but for the imperial half of a pair", () => {
  const eggplant: OriginalPart = {
    name: "",
    ingredients: [
      { ...food("eggplant"), line: "1 eggplant", note: '450 to 500g, 2.7 x 0.6", Note 2, cut into 7 x 1.5cm batons' },
      { ...food("pork mince"), line: "100 g pork mince", note: "3.5 oz, Note 3" },
    ],
    steps: [{ text: "Fry the eggplant and pork mince." }],
  };
  const noted = (note: string) => [{ ...restyledPart("", ["Fry the eggplant and pork mince."], 2), notes: [note, ""] }];
  expect(checkRestyle([eggplant], noted("450 to 500 g, cut into 7 x 1.5 cm batons")).missingFacts).toEqual([]);
  expect(checkRestyle([eggplant], noted("cut into 7 x 1.5 cm batons")).missingFacts).toEqual(["450 to 500g"]);
  expect(checkRestyle([eggplant], noted("450 to 500 g, cut into batons")).missingFacts).toEqual(["7 x 1.5cm"]);
});

test("a food is named by the main part of its name, where no other line has that word", () => {
  const whisk = (...others: ReturnType<typeof food>[]): OriginalPart => ({
    name: "",
    ingredients: [food("unsalted butter"), ...others],
    steps: [{ text: "Whisk the unsalted butter." }],
  });
  const missing = (original: OriginalPart, text: string) => checkRestyle([original], [restyledPart("", [text], original.ingredients.length)]).missingFoods;
  expect(missing(whisk(food("egg")), "Whisk the butter.")).toEqual([]);
  expect(missing(whisk(food("egg")), "Whisk the egg.")).toEqual(["unsalted butter"]);
  expect(missing(whisk(food("peanut butter")), "Whisk the butter.")).toEqual(["unsalted butter"]);
  // The word must be the food, not part of another thing's name, and not the food taken away.
  const rinse = (name: string, text: string): OriginalPart => ({ name: "", ingredients: [food(name)], steps: [{ text }] });
  const rice = rinse("brown rice", "Rinse the brown rice and tip it in the rice cooker.");
  expect(missing(rice, "Fill the rice cooker with water.")).toEqual(["brown rice"]);
  expect(missing(rice, "Rinse the rice and tip it in the rice cooker.")).toEqual([]);
  expect(missing(rinse("plain flour", "Sift the plain flour."), "Knead on a flour-dusted bench.")).toEqual(["plain flour"]);
  expect(missing(rinse("black pepper", "Season with black pepper."), "Add the capsicum with the pepper removed.")).toEqual(["black pepper"]);
  expect(missing(rinse("white sugar", "Add the white sugar."), "Stir until the sugar dissolves.")).toEqual([]);
  // Only the words that say which kind may go: "the sauce" is no name for soy sauce.
  const soy: OriginalPart = { name: "", ingredients: [food("soy sauce")], steps: [{ text: "Add the soy sauce." }] };
  expect(missing(soy, "Stir the sauce.")).toEqual(["soy sauce"]);
});

describe("a form's print", () => {
  const step = (text: string): OriginalPart => ({ name: "", ingredients: [food("beef")], steps: [{ text }] });

  test("a figure printed in metric alone has lost nothing, and one the author gave only in inches has", () => {
    const cut = (say: string) => [{ name: "", rows: [0], notes: [""], steps: [formedStep("Cut", restyledAction(say))] }];
    expect(checkRestyle([step("Cut the beef into 2-inch/5cm pieces.")], cut("Cut the beef into 2-inch/5cm pieces")).missingFacts).toEqual([]);
    expect(checkRestyle([step("Cut the beef into 2-inch pieces.")], cut("Cut the beef into pieces")).missingFacts).toEqual(["2-inch"]);
  });

  test("a time the author said again without its unit is kept by the time in full, and a count is not", () => {
    const rise = "Leave for 12 to 18 hours. In winter mine takes the full 18.";
    const said = (text: string) => [restyledPart("", [text], [0])];
    expect(checkRestyle([step(rise)], said("Leave, 12 to 18 hours.")).missingFacts).toEqual([]);
    expect(checkRestyle([step(rise)], said("Leave, 12 hours.")).missingFacts).toEqual(["12 to 18 hours", "18"]);
    // The same digits in one step are not one number said twice.
    expect(checkRestyle([step("Divide it into 8. Bake for 8 minutes.")], said("Divide it. Bake, 8 minutes.")).missingFacts).toEqual(["8"]);
    expect(checkRestyle([step("Shape it into 4, then fry 4 minutes each side.")], said("Shape it. Fry, 4 minutes each side.")).missingFacts).toEqual(["4"]);
    expect(checkRestyle([step("Cut into 4 pieces and fry for 4 minutes.")], said("Cut up and fry, 4 minutes.")).missingFacts).toEqual(["4"]);
  });

  test("a cue that turns the author's having into has is not invented", () => {
    const parts = [{ name: "", rows: [0], notes: [""], steps: [formedStep("Brown", restyledAction("Fry the beef", { until: "until it has browned" }))] }];
    expect(checkRestyle([step("Fry the beef. You want it to have browned.")], parts).addedConditions).toEqual([]);
  });
});

describe("the recipe's own lists", () => {
  const sauce: OriginalPart = {
    name: "Sauce",
    ingredients: [food("rice")],
    steps: [{ text: "Simmer the rice for 10 minutes. Once cold, freeze the rice for up to 3 months." }],
  };
  const kept = (text = "Simmer the rice for 10 minutes.") => [MERGED, restyledPart("Sauce", [text], [4])];
  const lists = (keeping: string[], equipment: string[] = []) => ({ equipment, keeping });

  test("what moved into the keeping counts for every part", () => {
    expect(checkRestyle([ORIGINAL, sauce], kept())).toMatchObject({ ok: false, missingFacts: ["3"], missingConditions: ["once cold, freeze the rice for up"] });
    expect(checkRestyle([ORIGINAL, sauce], kept(), lists(["Once cold, the rice can be frozen for up to 3 months."]))).toMatchObject({
      ok: true,
      rebuilt: false,
      addedNumbers: [],
      addedConditions: [],
    });
  });

  test("a condition they invent is found once, and fails", () => {
    const check = checkRestyle([ORIGINAL, sauce], kept(), lists(["Freeze up to 3 months once cold.", "Keeps for 5 days unless reheated."]));
    expect(check).toMatchObject({ ok: false, addedConditions: ["unless reheated"], addedNumbers: ["5"] });
  });

  test("a line the recipe already had stays on them, reworded or not, and is found when it goes", () => {
    const held = ["a mandoline", "Do not refreeze; keeps 3 days in the fridge.", "Makes 24."];
    const missing = (keeping: string[], equipment: string[] = []) => checkRestyle([ORIGINAL, sauce], kept(), lists(keeping, equipment), held).missingLines;
    expect(checkRestyle([ORIGINAL], [MERGED], lists([]), held)).toMatchObject({ ok: false, missingLines: held });
    expect(checkRestyle([ORIGINAL], [MERGED], lists(held)).ok).toBe(true);
    expect(missing(["Store in the fridge up to 3 days.", "Do not refreeze.", "24 biscuits."], ["mandoline"])).toEqual([]);
    // Each half of a line, its number and its "do not" are held.
    expect(missing(["Keeps 3 days in the fridge.", "Makes 24."], ["a mandoline"])).toEqual([held[1]]);
    expect(missing(["Refreeze; keeps 3 days in the fridge.", "Makes 24."], ["a mandoline"])).toEqual([held[1]]);
    expect(missing([held[1]!.replace("3", "5"), "Makes 24."], ["a mandoline"])).toEqual([held[1]]);
    const sheet = checkRestyle([ORIGINAL], [MERGED], lists([], ["a baking tray"]), ["a baking sheet"]);
    expect(sheet.missingLines).toEqual([]);
  });

  test("equipment named for a food does not stand for the food", () => {
    const freeze = ["Once cold, freeze for up to 3 months."];
    expect(checkRestyle([ORIGINAL, sauce], kept("Simmer for 10 minutes."), lists(freeze, ["a rice cooker"])).missingFoods).toEqual(["rice"]);
  });
});
