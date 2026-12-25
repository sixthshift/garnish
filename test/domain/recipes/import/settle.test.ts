// What the importer asks a model about the lines the rules tied to no food, and how the answer is held: a food only
// from the household's list, a new food only in the line's own words, and anything else left as the rules read it.
// Pure; no model is ever called.
import { describe, expect, test } from "vitest";
import { ImportError } from "../../../../src/domain/recipes/import/errors";
import { MAX_AI_TEXT } from "../../../../src/domain/recipes/import/model";
import { linesToSettle, parseSettlement, SETTLE_JSON_SCHEMA, settleFits, settlePrompt, settleRows } from "../../../../src/domain/recipes/import/settle";
import { reviewRows, rowCommit } from "../../../../src/domain/recipes/ingredient";

const food = (name: string, pluralName: string | null = null, aliases: string[] = []) => ({ id: name, name, pluralName, aliases });
const FOODS = [food("pork belly"), food("honey"), food("soy sauce"), food("spring onion", "spring onions", ["scallion"]), food("onion", "onions")];
const unit = (name: string, abbreviation: string) => ({ id: name, name, pluralName: `${name}s`, abbreviation, pluralAbbreviation: abbreviation, aliases: [] });
const VOCABULARY = { units: [unit("gram", "g"), unit("tablespoon", "tbsp")], foods: FOODS };

const LINES = [
  "680 g lean, skin-on pork belly",
  "2 tbsp soy sauce",
  "2 tbsp Extra Honey",
  "2 tablespoons rock sugar ((or granulated sugar))",
  "salt and pepper, to taste",
];
const rows = () => reviewRows(LINES, VOCABULARY);
const bare = (lines = LINES) => reviewRows(lines, { ...VOCABULARY, foods: [] });
const answer = (lines: { line: number; food?: string; newFood?: string }[]) =>
  JSON.stringify({ lines: lines.map((entry) => ({ food: "", newFood: "", ...entry })) });

describe("linesToSettle", () => {
  test("every line is asked about, those the rules matched too, each by its place", () => {
    expect(linesToSettle(rows())).toEqual(LINES.map((text, line) => ({ line, text })));
    expect(linesToSettle([])).toEqual([]);
  });
});

describe("settlePrompt", () => {
  test("it carries each line under its number and the household's food names", () => {
    const prompt = settlePrompt(linesToSettle(rows()), FOODS);
    expect(prompt).toContain("0. 680 g lean, skin-on pork belly");
    expect(prompt).toContain("3. 2 tablespoons rock sugar ((or granulated sugar))");
    expect(prompt).toContain("THE HOUSEHOLD'S FOODS: pork belly, honey, soy sauce, spring onion, onion");
    expect(prompt).toContain("1. 2 tbsp soy sauce");
  });

  test("the schema wants every slot of every line, so a provider that honours it cannot leave one out", () => {
    expect(SETTLE_JSON_SCHEMA.properties.lines.items.required).toEqual(["line", "food", "newFood"]);
  });

  test("lines and food names past what one request carries do not fit", () => {
    expect(settleFits(linesToSettle(rows()), FOODS)).toBe(true);
    expect(settleFits([{ text: "x".repeat(MAX_AI_TEXT) }], FOODS)).toBe(false);
  });
});

describe("parseSettlement", () => {
  const asked = linesToSettle(rows()).filter(({ line }) => line !== 1);

  test("a food the household has stands, by its name, its plural or another name of it", () => {
    const settled = parseSettlement(
      answer([
        { line: 0, food: "Pork Belly" },
        { line: 2, food: "honey" },
      ]),
      asked,
      FOODS
    );
    expect(settled).toEqual([
      { line: 0, food: { kind: "existing", row: FOODS[0] } },
      { line: 2, food: { kind: "existing", row: FOODS[1] } },
    ]);
    expect(parseSettlement(answer([{ line: 0, food: "scallion" }]), asked, FOODS)[0]?.food).toEqual({ kind: "existing", row: FOODS[3] });
    expect(parseSettlement(answer([{ line: 0, food: "onions" }]), asked, FOODS)[0]?.food).toEqual({ kind: "existing", row: FOODS[4] });
  });

  test("a food the household lacks, answered as one it has, is dropped: it is not made a new food", () => {
    expect(parseSettlement(answer([{ line: 0, food: "bacon" }]), asked, FOODS)).toEqual([]);
  });

  test("a new food stands only in the line's own words, give or take a plural", () => {
    expect(parseSettlement(answer([{ line: 3, newFood: "Rock Sugar" }]), asked, FOODS)).toEqual([{ line: 3, food: { kind: "create", name: "rock sugar" } }]);
    expect(parseSettlement(answer([{ line: 3, newFood: "rock sugars" }]), asked, FOODS)).toHaveLength(1);
    // "caster" is nowhere in the line.
    expect(parseSettlement(answer([{ line: 3, newFood: "caster sugar" }]), asked, FOODS)).toEqual([]);
  });

  test("a new food the household already has under that name is that food", () => {
    expect(parseSettlement(answer([{ line: 2, newFood: "honey" }]), asked, FOODS)).toEqual([{ line: 2, food: { kind: "existing", row: FOODS[1] } }]);
  });

  test("a new food of more than four words, or with a number in it, is a description and is dropped", () => {
    const long = [{ line: 0, text: "one two three four five six" }];
    expect(parseSettlement(answer([{ line: 0, newFood: "one two three four five" }]), long, FOODS)).toEqual([]);
    expect(parseSettlement(answer([{ line: 0, newFood: "680 pork" }]), asked, FOODS)).toEqual([]);
  });

  test("a line that was not asked about, an empty answer and a second answer for one line are all ignored", () => {
    const settled = parseSettlement(
      answer([{ line: 1, food: "honey" }, { line: 4 }, { line: 2, food: "honey" }, { line: 2, food: "pork belly" }, { line: 99, food: "honey" }]),
      asked,
      FOODS
    );
    expect(settled).toEqual([{ line: 2, food: { kind: "existing", row: FOODS[1] } }]);
  });

  test("an answer that is not the JSON asked for is a malformed error", () => {
    expect(() => parseSettlement("I think line 0 is pork.", asked, FOODS)).toThrow(ImportError);
    expect(() => parseSettlement('{"lines": "none"}', asked, FOODS)).toThrow(/expected shape/);
  });
});

describe("settleRows", () => {
  const named = (line: number, at: number) => ({ line, food: { kind: "existing" as const, row: FOODS[at]! } });

  test("a line takes the food named, keeps its amount and unit, and its note keeps the words the food's name did not use", () => {
    const { rows: settled, changed } = settleRows(rows(), bare(), [named(0, 0), named(2, 1), { line: 3, food: { kind: "create", name: "rock sugar" } }]);
    const kept = settled.map(rowCommit);
    expect(kept[0]).toMatchObject({ textOnly: false, quantity: 680, unit: { kind: "existing" }, food: { row: FOODS[0] }, note: "lean, skin-on" });
    expect(kept[2]).toMatchObject({ quantity: 2, food: { row: FOODS[1] }, note: "Extra" });
    expect(kept[3]).toMatchObject({ quantity: 2, food: { kind: "create", name: "rock sugar" }, note: "or granulated sugar" });
    expect(settled[0]!.originalText).toBe(LINES[0]);
    expect(changed).toEqual([0, 2, 3]);
  });

  test("a food the rules read wrong is put right, with no word of the line lost", () => {
    const line = ["2 tbsp onion powder, heaped"];
    const before = reviewRows(line, VOCABULARY);
    expect(rowCommit(before[0]!).food).toMatchObject({ row: FOODS[4] });
    const { rows: after, changed } = settleRows(before, bare(line), [{ line: 0, food: { kind: "create", name: "onion powder" } }]);
    expect(rowCommit(after[0]!)).toMatchObject({ quantity: 2, food: { kind: "create", name: "onion powder" }, note: "heaped" });
    expect(changed).toEqual([0]);
  });

  test("a food the line names under another word keeps every word the line said, in the note", () => {
    const line = ["3 negi, sliced"];
    const { rows: after } = settleRows(reviewRows(line, VOCABULARY), bare(line), [named(0, 3)]);
    expect(rowCommit(after[0]!)).toMatchObject({ quantity: 3, food: { row: FOODS[3] }, note: "negi, sliced" });
  });

  test("a line answered as the rules had it, and one the answer left out, are untouched and not said to have changed", () => {
    const before = rows();
    expect(settleRows(before, bare(), [named(1, 2)])).toEqual({ rows: before, changed: [] });
  });
});
