import { describe, expect, test } from "vitest";
import { type DefinitionCandidate, parseDefinition } from "../../../../src/domain/recipes/ingredient/parseDefinition";

const definition = (name: string, pluralName: string | null, aliases: string[] = []): DefinitionCandidate => ({
  name,
  pluralName,
  aliases,
});

const FLOUR = definition("flour", null);
const ONION = definition("onion", "onions");
const CHICKEN = definition("chicken", "chicken");
const CHICKEN_BREAST = definition("chicken breast", "chicken breasts");
const SCALLION = definition("spring onion", "spring onions", ["scallion", "green onion"]);

const DEFINITIONS = [FLOUR, ONION, CHICKEN, CHICKEN_BREAST, SCALLION];

describe("parseDefinition", () => {
  describe("matches by name", () => {
    test.each([
      ["flour", FLOUR, ""],
      ["onion", ONION, ""],
    ] as const)("%s", (rest, expected, definitionText) => {
      expect(parseDefinition(rest, DEFINITIONS)).toEqual({ definition: expected, definitionText, note: "" });
    });
  });

  describe("matches by plural", () => {
    test.each([
      ["onions", ONION, ""],
      ["chicken breasts", CHICKEN_BREAST, ""],
    ] as const)("%s", (rest, expected, definitionText) => {
      expect(parseDefinition(rest, DEFINITIONS)).toEqual({ definition: expected, definitionText, note: "" });
    });
  });

  describe("matches by alias", () => {
    test.each([
      ["scallion", SCALLION, ""],
      ["green onion", SCALLION, ""],
    ] as const)("%s", (rest, expected, definitionText) => {
      expect(parseDefinition(rest, DEFINITIONS)).toEqual({ definition: expected, definitionText, note: "" });
    });
  });

  test("matching is case-insensitive", () => {
    expect(parseDefinition("FLOUR", DEFINITIONS)).toEqual({ definition: FLOUR, definitionText: "", note: "" });
    expect(parseDefinition("Scallion", DEFINITIONS)).toEqual({ definition: SCALLION, definitionText: "", note: "" });
  });

  describe("longest match wins over two candidate ingredients", () => {
    test("chicken breast over chicken", () => {
      expect(parseDefinition("chicken breast", DEFINITIONS)).toEqual({ definition: CHICKEN_BREAST, definitionText: "", note: "" });
    });

    test("the shorter ingredient still matches on its own", () => {
      expect(parseDefinition("chicken", DEFINITIONS)).toEqual({ definition: CHICKEN, definitionText: "", note: "" });
    });
  });

  describe("comma note", () => {
    test("head and tail split on the first comma", () => {
      expect(parseDefinition("flour, sifted", DEFINITIONS)).toEqual({ definition: FLOUR, definitionText: "", note: "sifted" });
    });

    test("a second comma stays inside the note", () => {
      expect(parseDefinition("flour, sifted, cooled", DEFINITIONS)).toEqual({ definition: FLOUR, definitionText: "", note: "sifted, cooled" });
    });

    test("no comma at all leaves the note empty", () => {
      expect(parseDefinition("flour", DEFINITIONS)).toEqual({ definition: FLOUR, definitionText: "", note: "" });
    });
  });

  describe("parenthetical note", () => {
    test("a parenthetical with no comma lifts into the note", () => {
      expect(parseDefinition("chicken breast (about 400 g)", DEFINITIONS)).toEqual({
        definition: CHICKEN_BREAST,
        definitionText: "",
        note: "about 400 g",
      });
    });

    test("a parenthetical alongside a comma tail joins it, in text order", () => {
      expect(parseDefinition("chicken breast (about 400 g), diced", DEFINITIONS)).toEqual({
        definition: CHICKEN_BREAST,
        definitionText: "",
        note: "about 400 g, diced",
      });
    });

    test("an empty parenthetical contributes nothing to the note", () => {
      expect(parseDefinition("flour ()", DEFINITIONS)).toEqual({ definition: FLOUR, definitionText: "", note: "" });
    });

    test("doubled brackets, as a recipe plugin wraps a note the author already bracketed, are one aside", () => {
      expect(parseDefinition("chicken breast ((cut into 3/4-inch/2cm cubes))", DEFINITIONS)).toEqual({
        definition: CHICKEN_BREAST,
        definitionText: "",
        note: "cut into 3/4-inch/2cm cubes",
      });
      expect(parseDefinition("raw peanuts ((shelled, with or without the skin))", DEFINITIONS)).toEqual({
        definition: null,
        definitionText: "raw peanuts",
        note: "shelled, with or without the skin",
      });
    });

    test("a bracket that is never closed takes the rest of the line as its aside", () => {
      expect(parseDefinition("spring onions ((white portions only, cut into 3/4-inch/2cm pieces", DEFINITIONS)).toEqual({
        definition: SCALLION,
        definitionText: "",
        note: "white portions only, cut into 3/4-inch/2cm pieces",
      });
    });
  });

  describe("the unmatched-adjective case", () => {
    test("an unmatched leading word stays part of definitionText rather than being dropped", () => {
      expect(parseDefinition("plain flour", [FLOUR])).toEqual({ definition: null, definitionText: "plain flour", note: "" });
    });

    test("the note is still split off an unmatched ingredient", () => {
      expect(parseDefinition("plain flour, sifted", [FLOUR])).toEqual({ definition: null, definitionText: "plain flour", note: "sifted" });
    });
  });

  describe("no match", () => {
    test("an empty line", () => {
      expect(parseDefinition("", [])).toEqual({ definition: null, definitionText: "", note: "" });
    });

    test("no ingredient in the vocabulary at all", () => {
      expect(parseDefinition("salt, to taste", [])).toEqual({ definition: null, definitionText: "salt", note: "to taste" });
    });
  });

  test("trailing text a shorter matched name doesn't cover stays in definitionText and leads the note", () => {
    expect(parseDefinition("chicken thigh", [CHICKEN])).toEqual({ definition: CHICKEN, definitionText: "thigh", note: "thigh" });
  });

  describe("keeps every word the line gave the ingredient", () => {
    const BASIL = definition("thai basil", null);
    const LIME = definition("lime", "limes", ["lime wedges"]);
    const TOMATO = definition("tomato", "tomatoes", ["ripe tomatoes"]);
    const SODA = definition("bicarbonate of soda", null, ["baking soda"]);
    const PEPPER = definition("black pepper", null, ["freshly ground black pepper"]);

    test("words after the match lead the note, before the comma tail", () => {
      expect(parseDefinition("Thai basil leaves, torn", [BASIL]).note).toBe("leaves, torn");
    });

    test("an alias that is the name plus words keeps those words, in the line's spelling", () => {
      expect(parseDefinition("Lime wedges", [LIME]).note).toBe("wedges");
      expect(parseDefinition("ripe tomatoes, halved", [TOMATO]).note).toBe("ripe, halved");
      expect(parseDefinition("freshly ground black pepper", [PEPPER]).note).toBe("freshly ground");
    });

    test("an alias that is a synonym adds nothing", () => {
      expect(parseDefinition("baking soda", [SODA]).note).toBe("");
      expect(parseDefinition("scallions", DEFINITIONS).note).toBe("");
    });

    test("bracketed asides follow the kept words", () => {
      expect(parseDefinition("lime wedges (to serve)", [LIME]).note).toBe("wedges, to serve");
    });
  });
});
