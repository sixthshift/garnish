// The conservation half of the restyle check: the conditions a rewrite may not
// drop, and the report of the author's words it no longer uses. The cases are
// the ones the lab found on a real ragu, where every number survived and the
// method still changed.
import { describe, expect, test } from "vitest";
import {
  addedConditions,
  conditionsOf,
  contentWordsOf,
  droppedWords,
  missingConditions,
  reversedInstructions,
} from "../../../../src/domain/recipes/style/conservation";
import { factsOf } from "../../../../src/domain/recipes/style/facts";
import { checkPart, checkRestyle, type OriginalPart, type RestyledPart, recipeWords } from "../../../../src/domain/recipes/style/restyleCheck";
import { formedStep, restyledAction, restyledPart } from "../../../helpers/restyle";

const markers = (prose: string[]) => conditionsOf(prose).map((condition) => condition.marker);

describe("conditionsOf", () => {
  const cases: [string, string, string[]][] = [
    ["an if", "Add 1/2 tsp sugar if the sauce is sour.", ["if"]],
    ["an until", "Cook until the beef is tender.", ["until"]],
    ["an or until, which is not an until", "Cook for 2 hours or until tender.", ["or until"]],
    ["a when", "When the pasta is ready, drain it.", ["when"]],
    ["a while", "Heat while the pasta cooks.", ["while"]],
    ["an once", "Once cooked, shred the beef.", ["once"]],
    ["an unless", "Leave the lid on unless the sauce is thin.", ["unless"]],
    ["an as soon as", "Serve as soon as it is tossed.", ["as soon as"]],
    ["two of a kind are two conditions", "If it is thick, loosen it; if it is thin, reduce it.", ["if", "if"]],
    ["none at all", "Add the garlic and onion and sauté for 2 minutes.", []],
  ];
  for (const [name, step, expected] of cases) {
    test(name, () => expect(markers([step])).toEqual(expected));
  }

  test("a marker inside a word is not a condition", () => {
    expect(markers(["Sift the flour and set it aside."])).toEqual([]);
  });

  test("the phrase is the author's clause, cut at the sentence", () => {
    expect(conditionsOf(["Add sugar if the sauce is sour. Serve."])[0]?.phrase).toBe("if the sauce is sour");
  });

  test("a long clause is cut to six words", () => {
    expect(conditionsOf(["Toss if it gets too thick and heavy and claggy and dull"])[0]?.phrase).toBe("if it gets too thick and heavy");
  });
});

describe("missingConditions", () => {
  const lost = (before: string[], after: string[]) => missingConditions(conditionsOf(before), conditionsOf(after));

  test("a condition that survives reworded is kept", () => {
    expect(lost(["Add sugar if the sauce is sour."], ["If it tastes sharp, add sugar."])).toEqual([]);
  });

  test("a dropped condition is reported as the author wrote it", () => {
    expect(lost(["Add 1/2 tsp sugar if the sauce is sour."], ["Add 1/2 tsp sugar."])).toEqual(["if the sauce is sour"]);
  });

  test("an or until is carried by an until, so a cue-first rewrite keeps it", () => {
    expect(lost(["Cook for 2 hours or until tender."], ["Cook until tender, 2 hours."])).toEqual([]);
  });

  test("an until is not carried by an or until", () => {
    expect(lost(["Cook until tender."], ["Cook for 2 hours or until tender."])).toEqual(["until tender"]);
  });

  test("two conditions need two back", () => {
    expect(lost(["If it thickens, loosen it. If it splits, whisk it."], ["If it thickens, loosen it."])).toEqual(["if it splits, whisk it"]);
  });

  test("a condition the rewrite adds is not a loss", () => {
    expect(lost(["Cook the beef."], ["Cook the beef until tender."])).toEqual([]);
  });
});

// Each is a false alarm two stand-in models' forms raised, beside the nearest thing that is a loss.
describe("a condition said another way", () => {
  const lost = (before: string[], after: string[]) => missingConditions(conditionsOf(before), conditionsOf(after), after);

  test("another word for the same moment carries it, over every word of the clause", () => {
    expect(lost(["Once thickened, serve."], ["Toss until it thickens, 45 seconds.", "Serve."])).toEqual([]);
    expect(lost(["When the pasta is ready, drain it."], ["Drain it as soon as the pasta is ready."])).toEqual([]);
    expect(lost(["Once thickened, serve."], ["Toss until it bubbles, 45 seconds."])).toEqual(["once thickened, serve"]);
    // A clause that is not set off runs through its commas.
    expect(lost(["Fry when soft, golden."], ["Fry until soft."])).toEqual(["when soft, golden"]);
  });

  test("until says when to stop, so it carries a start only where what starts is said after it, and a start never carries it", () => {
    expect(lost(["Cover the pasta once the water boils."], ["Cover the pasta until the water boils."])).toEqual(["once the water boils"]);
    expect(lost(["Once the water boils, cover the pasta."], ["Cover the pasta until the water boils."])).toHaveLength(1);
    expect(lost(["Cover the pasta once the water boils."], ["Heat until the water boils, then cover the pasta."])).toEqual([]);
    expect(lost(["Stir the milk when it starts to simmer."], ["Stir the milk until it starts to simmer."])).toEqual(["when it starts to simmer"]);
    expect(lost(["Stir the milk when it starts to simmer."], ["Once it starts to simmer, stir the milk."])).toEqual([]);
    expect(lost(["Keep the lid on until the water is absorbed."], ["Put the lid on once the water is absorbed."])).toEqual(["until the water is absorbed"]);
    // What was to be done once it thickened is gone.
    expect(lost(["Once thickened, serve."], ["Toss until it thickens, 45 seconds."])).toEqual(["once thickened, serve"]);
  });

  test("a moment does not carry an if, and carries one condition only", () => {
    expect(lost(["If the sauce is thick, loosen it."], ["Simmer until the sauce is thick, then loosen it."])).toEqual(["if the sauce is thick, loosen it"]);
    expect(lost(["Fry until golden. Once golden, flip."], ["Fry until golden, then flip."])).toEqual(["once golden, flip"]);
  });

  test("otherwise is carried by an or that says what would happen, about the same thing", () => {
    const stir = "When you stir, make sure that no roux is stuck to the bottom of the pot; otherwise, it may burn.";
    expect(lost([stir], ["When you stir, make sure no roux is stuck to the bottom of the pot, or it may burn."])).toEqual([]);
    expect(lost([stir], ["When you stir, make sure no roux is stuck to the bottom of the pot."])).toEqual(["otherwise , it may burn"]);
    expect(lost([stir], ["When you stir, scrape the pot.", "Toss the garlic, or it will burn."])).toEqual(["otherwise , it may burn"]);
    expect(lost(["Stir the roux often. Otherwise, it may burn."], ["Stir the roux often, or it may burn."])).toEqual([]);
    expect(lost([stir], ["Make sure no roux is stuck to the bottom of the pot when stirring, as it may burn."])).toEqual([]);
  });

  test("an otherwise hangs on its own instruction, not on another or on its opposite", () => {
    const custard = "Stir the custard. Otherwise it will burn.";
    expect(lost([custard], ["Stir the custard, or it will burn."])).toEqual([]);
    expect(lost([custard], ["Leave the custard, or it will burn."])).toEqual(["otherwise it will burn"]);
    expect(lost([custard], ["Do not stir the custard, or it will burn."])).toEqual(["otherwise it will burn"]);
  });

  test("if using is carried by with, about the same thing", () => {
    const salt = "If you're using homemade curry roux, you don't need to worry as it does not contain salt.";
    expect(lost([salt], ["With homemade curry roux, the sodium is not a worry, as the roux does not contain salt."])).toEqual([]);
    expect(lost([salt], ["The sodium is not a worry, as the curry roux does not contain salt."])).toHaveLength(1);
    expect(lost([salt], ["Serve with homemade curry roux on the side."])).toHaveLength(1);
    const beans = "If using dried beans, soak them overnight.";
    expect(lost([beans], ["With dried beans, soak overnight."])).toEqual([]);
    expect(lost([beans], ["For dried beans, soak them overnight."])).toEqual([]);
    // In the middle of an instruction, or with something else in it, it is no longer a condition.
    expect(lost([beans], ["Fill a bowl with dried beans and soak them, overnight."])).toHaveLength(1);
    expect(lost([beans], ["With the dried beans and the salt, soak overnight."])).toHaveLength(1);
    expect(lost([beans], ["With dried beans, do not soak them overnight."])).toHaveLength(1);
    // Only a condition about what is used: any other "if" is lost when its if is.
    expect(lost(["If the sauce is sour, add sugar."], ["With the sauce sour, add sugar."])).toEqual(["if the sauce is sour, add sugar"]);
  });
});

describe("a method the author sums up as well as giving it", () => {
  const part = (name: string, ...steps: string[]): OriginalPart => ({ name, ingredients: [], steps: steps.map((text) => ({ text })) });
  const full = "Fry the eggplant until soft all the way through. Add the sauce and toss until it thickens.";
  const lost = (original: OriginalPart[], ...after: string[]) => checkRestyle(original, [restyledPart("Fry", after)]).missingConditions;

  test("what the summary and the method both say need be said once, whether a step or a part is headed as the summary", () => {
    const said = ["Fry the eggplant until soft all the way through.", "Add the sauce and toss until it thickens."];
    expect(lost([part("", "ABBREVIATED - Fry eggplant until soft. Add sauce, once thickened, serve!", full)], ...said)).toEqual([]);
    expect(lost([part("Abbreviated recipe", "Fry eggplant until soft."), part("Full", full)], ...said)).toEqual([]);
  });

  test("a cue lost from the method, or said only in the summary, is still lost", () => {
    const brief = "ABBREVIATED - Fry eggplant until soft. Toast the sesame until golden.";
    expect(lost([part("", brief, full)], "Fry the eggplant until soft all the way through.", "Toast the sesame until golden.", "Add the sauce.")).toEqual([
      "until it thickens",
    ]);
    expect(lost([part("", brief, full)], "Fry the eggplant until soft all the way through.", "Add the sauce and toss until it thickens.")).toEqual([
      "until golden",
    ]);
  });

  test("the method says a summary's cue only of the same thing", () => {
    const brief = "ABBREVIATED - Fry eggplant until soft. Simmer.";
    expect(
      lost([part("", brief, "Fry the onion until soft. Add the eggplant and simmer.")], "Fry the onion until soft.", "Add the eggplant and simmer.")
    ).toEqual(["until soft"]);
    const both = "Fry the onion until soft. Add the eggplant and fry until soft.";
    expect(lost([part("", brief, both)], "Fry the onion until soft.", "Add the eggplant and fry until soft.")).toEqual([]);
  });

  test("two steps of a method that share a cue each need theirs", () => {
    expect(lost([part("", "Fry the onion until golden.", "Fry the chicken until golden.")], "Fry the onion, then the chicken until golden.")).toEqual([
      "until golden",
    ]);
  });
});

describe("a do not turned into a do", () => {
  const reversed = (before: string, ...after: string[]) => reversedInstructions([before], after);

  test("is lost, and one reworded, or that the author says both ways, is not", () => {
    expect(reversed("Do not boil the custard.", "Boil the custard.")).toEqual(["do not boil the custard"]);
    expect(reversed("Don't cover the pot, or it boils over.", "Cover the pot.")).toEqual(["don't cover the pot"]);
    expect(reversed("Do not boil the custard.", "Heat the custard without letting it boil.")).toEqual([]);
    expect(reversed("Do not boil the custard.", "Boil the kettle.", "Heat the custard.")).toEqual([]);
    expect(reversed("Stir the onions. Don't stir the onions too often.", "Stir the onions now and then, not too often.")).toEqual([]);
    expect(reversed("Fry the onions. Never fry the onions from cold.", "Fry the onions.")).toEqual([]);
  });

  test("fails the part", () => {
    const original: OriginalPart = { name: "", ingredients: [], steps: [{ text: "Do not boil the custard." }] };
    expect(checkPart(original, restyledPart("", ["Boil the custard."])).ok).toBe(false);
  });
});

describe("addedConditions", () => {
  // Haiku's abbreviated ragu: "Cook the soffrito" came back as "cook the garlic and onion until fragrant", a cue the recipe never gives.
  const invented = (original: string[], restyled: string[], also: string[] = []) =>
    addedConditions(conditionsOf(original), conditionsOf(restyled), new Set(contentWordsOf([...original, ...also]).map((word) => word.key)));

  test("a cue the recipe never gives is invented", () => {
    expect(invented(["Cook the soffrito."], ["Cook the garlic and onion until fragrant."])).toEqual(["until fragrant"]);
  });

  test("a cue rephrased from the author's own words is not", () => {
    expect(invented(["Sauté slowly for 5 minutes (they will sweeten)."], ["Sauté slowly until they sweeten, 5 minutes."])).toEqual([]);
  });

  test("a cue carried from elsewhere in the recipe is not", () => {
    expect(invented(["Season beef, sear to brown."], ["Sear the beef until very browned."], ["Sear until very browned."])).toEqual([]);
  });

  test("a condition that answers one of the author's is not, even reworded", () => {
    expect(invented(["Cook for 2 hours or until tender."], ["Cook until it falls apart, 2 hours."])).toEqual([]);
    expect(invented(["Add sugar if the sauce is sour."], ["If it tastes sharp, add the sugar."])).toEqual([]);
  });

  test("a while for work the author ordered alongside a wait is not", () => {
    const wait = "Mix the sliced beef and soy sauce, and set aside for 30 minutes.";
    const added = (text: string) => {
      const original: OriginalPart = { name: "", ingredients: [], steps: [{ text }] };
      const made = formedStep("", restyledAction("Combine the sugar and vinegar in a bowl", { when: "while the beef marinates" }));
      return checkPart(original, { ...restyledPart("", ["Mix the sliced beef and soy sauce, and set aside, 30 minutes."]), steps: [made] }).addedConditions;
    };
    expect(added(`${wait} Also, combine the sugar and vinegar in a bowl.`)).toEqual([]);
    expect(added(`${wait} Meanwhile, combine the sugar and vinegar in a bowl.`)).toEqual([]);
    const flagged = ["while the beef marinates, combine the sugar"];
    // Written after the wait, it is done after it; and the overlap must be with a wait, of the thing the clause names.
    expect(added(`${wait} Combine the sugar and vinegar in a bowl.`)).toEqual(flagged);
    expect(added("Slice the beef. Also, combine the sugar and vinegar in a bowl.")).toEqual(flagged);
    expect(added("Soak the rice for 30 minutes. Also, combine the sugar and vinegar in a bowl.")).toEqual(flagged);
    expect(added(`${wait} Also, toast the sesame. Combine the sugar and vinegar in a bowl.`)).toEqual(flagged);
  });

  test("the household's word for the author's is the author's", () => {
    const thicken = (text: string): OriginalPart => ({ name: "", ingredients: [], steps: [{ text }] });
    const made = restyledPart("", ["Cook once the last of the cornflour slurry is in."]);
    expect(checkPart(thicken("Cook after adding the last of the cornstarch slurry."), made).addedConditions).toEqual([]);
    expect(checkPart(thicken("Cook after adding the last of the slurry."), made).addedConditions).toEqual(["once the last of the cornflour slurry"]);
  });

  test("fails the part, and a cue moved between parts passes the whole recipe", () => {
    const short: OriginalPart = { name: "Abbreviated", ingredients: [], steps: [{ text: "Season beef, sear, remove." }] };
    const full: OriginalPart = { name: "Full", ingredients: [], steps: [{ text: "Sear until very browned, then remove." }] };
    const made = restyledPart("Abbreviated", ["Sear the beef until very browned, then remove it."]);
    expect(checkPart(short, made).addedConditions).toEqual(["until very browned, then remove it"]);
    expect(checkPart(short, made).ok).toBe(false);
    const check = checkRestyle([short, full], [made, restyledPart("Full", ["Sear until very browned, then remove."])]);
    expect(check.addedConditions).toEqual([]);
    expect(check.ok).toBe(true);
    expect(recipeWords([full]).has("brown")).toBe(true);
  });
});

describe("contentWordsOf", () => {
  test("grammar and pronouns are free", () => {
    expect(contentWordsOf(["I use it for you and then we go."]).map((word) => word.text)).toEqual(["use"]);
  });

  test("numbers belong to the facts check", () => {
    expect(contentWordsOf(["Bake 20 minutes at 180C."]).map((word) => word.text)).toEqual(["bake", "minutes"]);
  });

  const folds: [string, string, boolean][] = [
    ["a plural folds to its singular", "juices juice", true],
    ["an -ies plural folds", "berries berry", true],
    ["an -ing folds to its stem", "seasoning season", true],
    ["an -ed folds to its stem", "marbled marble", true],
    ["a doubled last letter folds with its -ing", "stirring stir", true],
    ["a double letter of the word's own stays", "grilling grill", true],
    ["a word that merely ends in s does not fold", "gas ga", false],
  ];
  for (const [name, pair, same] of folds) {
    const [a, b] = pair.split(" ") as [string, string];
    test(name, () => expect(contentWordsOf([a])[0]?.key === contentWordsOf([b])[0]?.key).toBe(same));
  }

  test("the spelling shown is the author's, not the stem", () => {
    expect(contentWordsOf(["Including the pooled juices."]).map((word) => word.text)).toEqual(["including", "pooled", "juices"]);
  });

  test("a repeated word is listed once", () => {
    expect(contentWordsOf(["Toss the pasta, then toss again."]).map((word) => word.text)).toEqual(["toss", "pasta", "again"]);
  });
});

describe("droppedWords", () => {
  const dropped = (before: string, after: string) => droppedWords(contentWordsOf([before]), contentWordsOf([after]));

  test("reports what the rewrite no longer says", () => {
    expect(dropped("Return the beef with the pooled juices.", "Return the beef.")).toEqual(["pooled", "juices"]);
  });

  test("a reworded inflection is not a drop", () => {
    expect(dropped("Season the beef.", "Seasoning the beef.")).toEqual([]);
  });
});

describe("checkPart, with conditions", () => {
  // The ragu's seasoning step: the current guide turned "add sugar if the sauce
  // is sour" into "add sugar", and every number and food survived it.
  const original: OriginalPart = {
    name: "",
    ingredients: [{ food: { name: "sugar", pluralName: null }, originalText: "1/2 tsp sugar" }],
    steps: [{ text: "Add 1/2 tsp sugar if the sauce is a bit sour for your taste." }],
  };
  const restyled: RestyledPart = restyledPart("", ["Add 1/2 tsp sugar."], 1);

  test("fails the part, where the facts and the foods both pass", () => {
    const check = checkPart(original, restyled);
    expect(check.missingFacts).toEqual([]);
    expect(check.missingFoods).toEqual([]);
    expect(check.missingConditions).toEqual(["if the sauce is a bit sour"]);
    expect(check.ok).toBe(false);
  });

  test("reports the words it lost without failing on them", () => {
    expect(checkPart(original, restyled).droppedWords).toEqual(["sauce", "bit", "sour", "taste"]);
  });

  test("a rewrite that keeps the condition passes", () => {
    const kept: RestyledPart = restyledPart("", ["If the sauce tastes a bit sour, add 1/2 tsp sugar."], 1);
    expect(checkPart(original, kept).ok).toBe(true);
  });
});

describe("missingConditions names the clause that actually went", () => {
  const lost = (before: string[], after: string[]) => missingConditions(conditionsOf(before), conditionsOf(after));

  test("with two conditions of one marker, the one dropped is the one reported", () => {
    expect(lost(["If your ragu is already warm, skip this step.", "If it gets too thick, loosen it."], ["If it gets too thick, loosen it."])).toEqual([
      "if your ragu is already warm, skip",
    ]);
  });

  test("the surviving one is matched however it was reworded", () => {
    expect(lost(["If your ragu is already warm, skip this step.", "If it gets too thick, loosen it."], ["Loosen it if the ragu gets too thick."])).toEqual([
      "if your ragu is already warm, skip",
    ]);
  });
});

describe("a metric and imperial pair is one quantity written twice", () => {
  const original: OriginalPart = {
    name: "",
    ingredients: [{ originalText: "800g / 28oz crushed tomatoes", note: "" }],
    steps: [{ text: "Heat the oven to 350°F (180°C) and bake for 20 minutes." }],
  };

  test("dropping the imperial half passes: the house style keeps metric alone", () => {
    const check = checkPart(original, restyledPart("", ["Heat the oven to 180°C and bake for 20 minutes."], 1));
    expect(check.missingFacts).toEqual([]);
    expect(check.ok).toBe(true);
  });

  test("dropping the metric half still fails: it is the one the household keeps", () => {
    const check = checkPart(original, restyledPart("", ["Heat the oven to 350°F and bake for 20 minutes."], 1));
    expect(check.missingFacts).toEqual(["180°C"]);
    expect(check.ok).toBe(false);
  });

  test("an imperial figure with no metric twin in its step is a quantity of its own", () => {
    const lone: OriginalPart = { name: "", ingredients: [], steps: [{ text: "Preheat to 425F." }] };
    expect(checkPart(lone, restyledPart("", ["Preheat the oven."])).missingFacts).toEqual(["425F"]);
  });

  test("an imperial figure goes only with a metric one that agrees with it beside it", () => {
    const missing = (before: string, after: string) =>
      checkPart({ name: "", ingredients: [], steps: [{ text: before }] }, restyledPart("", [after])).missingFacts;
    expect(missing("Cut into 2-inch cubes and lay them 1 cm apart.", "Cut into cubes and lay them 1 cm apart.")).toEqual(["2-inch"]);
    expect(missing("Cut into 2-inch cubes and lay them 5 cm apart.", "Cut into cubes and lay them 5 cm apart.")).toEqual(["2-inch"]);
    expect(missing("Melt 2 oz of butter, then add 100 g of flour.", "Melt the butter, then add 100 g of flour.")).toEqual(["2 oz"]);
    expect(missing("Roast at 180°C to an inside temperature of 130°F.", "Roast at 180°C.")).toEqual(["130°F"]);
    expect(missing("Cut into cubes, 2 inches (5 cm) thick.", "Cut into cubes, 5 cm thick.")).toEqual([]);
    expect(missing("Trim 2 lb of beef (900 g).", "Trim 900 g of beef.")).toEqual([]);
    expect(missing("Trim 2 lb 4 oz/1kg beef.", "Trim 1 kg beef.")).toEqual([]);
    expect(missing("Heat to 180°C (160°C fan) / 350°F.", "Heat to 180°C (160°C fan).")).toEqual([]);
    expect(missing("Add 8 fl oz (240 ml) of milk.", "Add 240 ml of milk.")).toEqual([]);
  });

  test("grams beside ounces pair the same way", () => {
    const rows: OriginalPart = { name: "", ingredients: [], steps: [{ text: "Add 800g / 28oz crushed tomatoes." }] };
    expect(checkPart(rows, restyledPart("", ["Add the crushed tomatoes, 800g."])).missingFacts).toEqual([]);
  });
});

describe("optionality belongs to the ingredient row", () => {
  const original: OriginalPart = {
    name: "",
    ingredients: [{ originalText: "2 tbsp fish sauce", note: "" }],
    steps: [{ text: "Add the fish sauce (if using) and simmer for 5 minutes." }],
  };

  test("an (if using) the rewrite marked optional on the row is not a lost condition", () => {
    const moved = { name: "", rows: [0], notes: ["optional"], steps: [{ title: "", text: "Add the fish sauce and simmer for 5 minutes.", summary: "" }] };
    expect(checkPart(original, moved).missingConditions).toEqual([]);
  });

  test("an (if using) that went nowhere still fails", () => {
    expect(checkPart(original, restyledPart("", ["Add the fish sauce and simmer for 5 minutes."], 1)).missingConditions).toEqual(["if using"]);
  });

  test("any other condition has nowhere else to live, optional notes or not", () => {
    const cue: OriginalPart = { name: "", ingredients: [{ originalText: "1 onion", note: "" }], steps: [{ text: "Fry until the onion is golden." }] };
    const gone = { name: "", rows: [0], notes: ["optional"], steps: [{ title: "", text: "Fry the onion for 5 minutes.", summary: "" }] };
    expect(checkPart(cue, gone).missingConditions).toEqual(["until the onion is golden"]);
  });
});

describe("a step's own number is not a quantity", () => {
  const cases: [string, string[]][] = [
    ["1. For the miso marinade, simmer 5 minutes.", ["5min"]],
    ["2) Coat the fish and leave 30 minutes.", ["30min"]],
    ["2 tbsp of the oil, warmed.", ["2tbsp"]],
    ["4. Preheat the oven to 220°C.", ["220c"]],
  ];
  for (const [step, expected] of cases) {
    test(step, () => expect(factsOf([step])).toEqual(expected));
  }

  test("an imported method that numbered itself passes when the rewrite drops the numbers", () => {
    const original: OriginalPart = {
      name: "",
      ingredients: [],
      steps: [{ text: "1. Simmer for 5 minutes." }, { text: "2. Preheat the oven to 220°C." }],
    };
    expect(checkPart(original, restyledPart("", ["Simmer for 5 minutes.", "Preheat the oven to 220°C."])).ok).toBe(true);
  });
});
