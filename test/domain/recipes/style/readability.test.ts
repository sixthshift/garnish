// What reads wrong in a rewrite though nothing was lost, each from the Chicken & Soft Tofu Casserole's first rewrite.
import { describe, expect, test } from "vitest";
import {
  boxedTwice,
  emptySteps,
  idleSteps,
  imperialMeasures,
  latePrepStep,
  noteFragments,
  otherKitchenWords,
  readingIssues,
  repeatedRuns,
  sortingHeadings,
  strayPrep,
  unknownUses,
} from "../../../../src/domain/recipes/style/readability";
import type { OriginalPart, RestyledPart } from "../../../../src/domain/recipes/style/restyleCheck";
import { restyledAction as act, formedStep, restyledStep } from "../../../helpers/restyle";
import { FORMS } from "../form/fixtures";

const water = { food: { name: "water", pluralName: null }, originalText: "2 cups water, hot, to soak the mushrooms", note: "hot" };
const mushrooms = { food: { name: "dried shiitake mushroom", pluralName: "dried shiitake mushrooms" }, originalText: "4 dried shiitake mushrooms", note: "" };

const original: OriginalPart[] = [
  {
    name: "",
    ingredients: [mushrooms, water],
    steps: [
      { text: "Rinse the dried shiitake mushrooms and soak them in 2 cups of hot water for at least 2 hours." },
      { text: "Cut the block of tofu into 19 mm cubes. Lay the cubes on a large plate, and set aside while you prepare the other ingredients." },
    ],
  },
];

function rewrite(steps: RestyledPart["steps"], notes = ["", "hot"]): RestyledPart[] {
  return [{ name: "", rows: [0, 1], notes, steps }];
}

describe("an instruction said twice", () => {
  test("in a step and its own supporting line is found once", () => {
    const parts = rewrite([
      restyledStep("- Soak the dried shiitake mushrooms in the hot water for at least 2 hours.", {
        summary: "Start first: soak the dried shiitake mushrooms in the hot water, at least 2 hours.",
      }),
    ]);
    expect(repeatedRuns(original, parts)).toEqual(["soak the dried shiitake mushrooms in the"]);
  });

  test("is not found in a supporting line that gives another way of doing the step, which repeats it on purpose", () => {
    const parts = rewrite([
      restyledStep("Top with the green parts of the spring onion, cover and simmer over medium heat, 8 minutes.", {
        summary: "Alternatively, keep it in the wok, top with the green parts of the spring onion, cover and simmer over medium heat, 8 minutes.",
      }),
    ]);
    expect(repeatedRuns(original, parts)).toEqual([]);
  });

  test("is not found where the author already said it twice, or where only a few words are shared", () => {
    const twice: OriginalPart[] = [
      { ...original[0]!, steps: [{ text: "Stir in the sauce and bring to a simmer." }, { text: "Stir in the sauce and bring to a simmer again." }] },
    ];
    expect(
      repeatedRuns(twice, rewrite([restyledStep("Stir in the sauce and bring to a simmer."), restyledStep("Stir in the sauce and bring to a simmer again.")]))
    ).toEqual([]);
    expect(repeatedRuns(original, rewrite([restyledStep("Add the garlic and stir."), restyledStep("Add the garlic and ginger.")]))).toEqual([]);
  });
});

test("a step that only sets something aside is a step with nothing to do, unless it waits for a time or a cue", () => {
  const parts = rewrite([
    restyledStep("Set the tofu aside while preparing the other ingredients."),
    restyledStep("Set the dough aside to rest for 30 minutes."),
    restyledStep("Leave it to stand until bubbly."),
  ]);
  expect(idleSteps(parts)).toEqual(["Set the tofu aside while preparing the other ingredients."]);
});

test("an ingredient's short note pasted in after its food reads as a fragment", () => {
  const parts = rewrite([restyledStep("Soak the dried shiitake mushrooms in the water, hot.")]);
  expect(noteFragments(original, parts)).toEqual(["water, hot"]);
  expect(noteFragments(original, rewrite([restyledStep("Soak them in the water, hot, for at least 2 hours.")], ["", "hot, to soak the mushrooms"]))).toEqual([
    "water, hot",
  ]);
  expect(noteFragments(original, rewrite([restyledStep("Soak the dried shiitake mushrooms in the hot water.")]))).toEqual([]);
});

test("an imperial measure left in a step or a note, but not a cup or a spoon", () => {
  const parts = rewrite(
    [
      restyledStep("Transfer to a clay pot or small 2-qt. Dutch oven."),
      restyledStep("Bake at 350°F."),
      restyledStep("Add 2 cups of the water and 1 tbsp of the oil."),
    ],
    ["sliced into 2-inch lengths", "hot"]
  );
  expect(imperialMeasures(parts)).toEqual(["2-qt.", "350°F", "2-inch"]);
  expect(imperialMeasures(rewrite([], ["cut into ¼-inch thick slices", "1½ inches long"]))).toEqual(["¼-inch", "1½ inches"]);
});

test("a word from another kitchen, with the household's word for it", () => {
  const parts = rewrite([restyledStep("Add the white parts of the scallions to the skillet."), restyledStep("Preheat the oven.")]);
  expect(otherKitchenWords(parts)).toEqual([
    { word: "skillet", ours: "frying pan" },
    { word: "Preheat", ours: "heat" },
    { word: "scallions", ours: "spring onion" },
  ]);
});

test("every issue is worded for the household, and a clean rewrite has none", () => {
  const messy = rewrite([
    restyledStep("Soak the dried shiitake mushrooms in the water, hot."),
    restyledStep("Set the tofu aside while preparing the other ingredients."),
  ]);
  expect(readingIssues(original, messy).map((issue) => issue.message)).toEqual([
    "“Set the tofu aside while preparing the other ingredients.” is a step with nothing to do.",
    "“water, hot” reads as a list note pasted into a sentence.",
  ]);
  const clean = rewrite([
    restyledStep("Soak the dried shiitake mushrooms in the hot water, at least 2 hours."),
    restyledStep("Cut the tofu into 19 mm cubes and lay them on a large plate."),
  ]);
  expect(readingIssues(original, clean)).toEqual([]);
});

test("a part named for how the list was sorted, not for what it makes", () => {
  const parts: RestyledPart[] = ["For the chicken and marinade", "For the rest of the dish", "Choose one", "Sauce", "", "To serve", "Fortune cookies"].map(
    (name) => ({
      name,
      rows: [],
      notes: [],
      steps: [],
    })
  );
  expect(sortingHeadings(parts)).toEqual(["For the chicken and marinade", "For the rest of the dish", "Choose one"]);
});

test("a prep step that is not the recipe's first step, wherever its part is", () => {
  const prep = restyledStep("- Dice the chicken.", { title: "Prepare the ingredients" });
  const marinade: RestyledPart = {
    name: "Marinade",
    rows: [],
    notes: [],
    steps: [restyledStep("Toss the chicken with the soy sauce.", { title: "Marinate the chicken" })],
  };
  const main: RestyledPart = { name: "", rows: [], notes: [], steps: [prep, restyledStep("Stir-fry the chicken.")] };
  expect(latePrepStep([marinade, main])).toEqual({ title: "Prepare the ingredients", n: 2 });
  expect(
    latePrepStep([
      { ...marinade, steps: [prep, ...marinade.steps] },
      { ...main, steps: main.steps.slice(1) },
    ])
  ).toBeNull();
  expect(latePrepStep([{ ...main, steps: main.steps.slice(1) }])).toBeNull();
});

describe("a form", () => {
  test("an instruction said in two lines is found, a phrase of the kitchen's own is not, nor another way of doing a step", () => {
    const parts = rewrite([
      formedStep("Heat", act("Heat 1 tbsp of the neutral oil in the wok"), act("Swirl it to coat")),
      formedStep("Heat again", act("Heat another tablespoon of the neutral oil in the wok")),
    ]);
    expect(repeatedRuns(original, parts)).toEqual([]);

    const bake = act("Bake the pumpkin loaf on the middle shelf of the oven", {
      notes: [{ kind: "alternative", text: "To use a barbecue, bake the pumpkin loaf on the middle shelf of the oven rack." }],
    });
    expect(repeatedRuns(original, rewrite([formedStep("Bake", bake)]))).toEqual([]);
    const told = { ...bake, notes: [{ kind: "tip" as const, text: "Bake the pumpkin loaf on the middle shelf." }] };
    expect(repeatedRuns(original, rewrite([formedStep("Bake", told)]))).toEqual(["bake the pumpkin loaf on the middle"]);
  });

  test("a storage note left in a step as well as in the keeping is said twice", () => {
    const parts = rewrite([
      formedStep("Cool", act("Cool the loaf", { notes: [{ kind: "storage", text: "The cooled loaf keeps in a sealed tin for 3 days." }] })),
    ]);
    expect(repeatedRuns(original, parts, ["The cooled loaf keeps in a sealed tin for 3 days."])).toEqual(["the cooled loaf keeps in a sealed"]);
    expect(repeatedRuns(original, parts)).toEqual([]);
  });

  test("a step whose every action only sets something aside has nothing to do", () => {
    const aside = act("Set the tofu aside");
    expect(idleSteps(rewrite([formedStep("Set aside", aside), formedStep("Fry", act("Fry the tofu"), aside)]))).toEqual(["Set the tofu aside."]);
    expect(idleSteps(rewrite([formedStep("Marinate", act("Set the tofu aside", { time: "overnight" }))]))).toEqual([]);
  });

  test.each<[string, Record<string, string>, string | null]>([
    ["Sear the beef over high heat", { heat: "high" }, "heat"],
    ["Turn the heat up to high", { heat: "high" }, "heat"],
    ["Heat the oven to 180°C", { heat: "180C" }, "heat"],
    ["Heat the oil in a medium pan", { heat: "medium" }, null],
    ["Fry the onions until golden", { until: "until golden" }, "cue"],
    ["Fry the golden onions", { until: "until golden" }, null],
    ["Sauté until tender", { until: "until the onions become tender" }, "cue"],
    ["Whisk until smooth and simmer", { until: "until thick" }, null],
    ["If using dried beans, soak them", { when: "if using dried beans" }, "condition"],
    ["Soak the dried beans", { when: "if using dried beans" }, null],
    ["Simmer for 5 mins", { time: "5 minutes" }, "time"],
    ["Leave the dough overnight", { time: "overnight" }, "time"],
    ["Cut the dough into 5 pieces", { time: "5 minutes" }, null],
    ["Simmer, stirring occasionally", { during: "stirring occasionally" }, "meanwhile"],
  ])("“%s” with %o says its own box: %s", (say, boxes, box) => {
    expect(boxedTwice(rewrite([formedStep("", act(say, boxes))]))).toEqual(box === null ? [] : [{ say, box }]);
  });

  test("a step with no actions, a prep action about no ingredient, and a use of a line there is not", () => {
    const parts = rewrite([
      formedStep("Prepare the ingredients", act("Slice the mushrooms", { uses: [{ row: 0 }] }), act("Heat the oven to 180°C")),
      formedStep("Rest"),
      formedStep("Fry", act("Fry the mushrooms", { uses: [{ row: 0 }, { row: 2 }, { row: -1 }] })),
    ]);
    expect(strayPrep(parts)).toEqual(["Heat the oven to 180°C"]);
    expect(emptySteps(parts)).toEqual(["Rest"]);
    expect(unknownUses(2, parts)).toEqual([3, 0]);
    expect(readingIssues(original, parts).map((issue) => issue.message)).toEqual([
      "The step “Rest” says nothing to do.",
      "“Heat the oven to 180°C” is in the prep step but prepares no ingredient.",
      "A step uses ingredient 3, which the recipe does not have.",
      "A step uses ingredient 0, which the recipe does not have.",
    ]);
  });

  test("a word in the name of one of the recipe's foods is the household's; the equipment and keeping are read too", () => {
    const parts = rewrite([formedStep("", act("Mix the cornstarch with the water"))]);
    expect(otherKitchenWords(parts)).toEqual([{ word: "cornstarch", ours: "cornflour" }]);
    expect(otherKitchenWords(parts, { foods: ["Cornstarch"], listed: ["a cast-iron skillet"] })).toEqual([{ word: "skillet", ours: "frying pan" }]);
    expect(imperialMeasures(parts, ["a 9-inch tin"])).toEqual(["9-inch"]);
  });

  // The forms two stand-in models filled, which Jason has read as they print: only the words of another kitchen are left in them.
  test.each(Object.entries(FORMS))("the %s form as it was filled reads clean but for its words", (_name, steps) => {
    const parts = rewrite(steps.map(({ title, actions }) => formedStep(title, ...actions.map((action) => ({ ...action, uses: [{ row: 0, portion: "" }] })))));
    expect(readingIssues(original, parts).filter((issue) => issue.kind !== "word")).toEqual([]);
  });
});
