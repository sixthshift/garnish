// What the importer asks a model about how the ingredient lines read, and how the answer is held: over the line it copied,
// a food or unit only from the household's, a new food only in the line's own words, anything else left as the rules read it.
// Pure; no model is ever called.
import { describe, expect, test } from "vitest";
import { ImportError } from "../../../../src/domain/recipes/import/errors";
import { MAX_AI_TEXT } from "../../../../src/domain/recipes/import/model";
import { linesToSettle, parseSettlement, SETTLE_JSON_SCHEMA, settleFits, settlePrompt, settleRows } from "../../../../src/domain/recipes/import/settle";
import { reviewRows, rowCommit } from "../../../../src/domain/recipes/ingredient";
import { correctedLine } from "../../../helpers/settle";

const food = (name: string, pluralName: string | null = null, aliases: string[] = []) => ({ id: name, name, pluralName, aliases });
const FOODS = [food("pork belly"), food("honey"), food("soy sauce"), food("spring onion", "spring onions", ["scallion"]), food("onion", "onions")];
const unit = (name: string, abbreviation: string) => ({ id: name, name, pluralName: `${name}s`, abbreviation, pluralAbbreviation: abbreviation, aliases: [] });
const VOCABULARY = { units: [unit("gram", "g"), unit("tablespoon", "tbsp"), unit("cup", "cup"), unit("kilogram", "kg")], foods: FOODS };

const LINES = [
  "680 g lean, skin-on pork belly",
  "2 tbsp soy sauce",
  "2 tbsp Extra Honey",
  "2 tablespoons rock sugar ((or granulated sugar))",
  "salt and pepper, to taste",
];
const rows = () => reviewRows(LINES, VOCABULARY);
const bare = (lines = LINES) => reviewRows(lines, { ...VOCABULARY, foods: [] });
const vocabulary = VOCABULARY;
type Reading = Parameters<typeof correctedLine>[2];
const answer = (...lines: [number, Reading?, string?][]) =>
  JSON.stringify({ lines: lines.map(([line, reading, text]) => correctedLine(line, text ?? LINES[line - 1] ?? "", reading)) });

/** The rows of `lines` once the model has answered `readings`, a line's number from 1 to how it should read. */
function put(lines: string[], readings: Record<number, Reading>) {
  const read = reviewRows(lines, vocabulary);
  const content = JSON.stringify({ lines: Object.entries(readings).map(([line, reading]) => correctedLine(Number(line), lines[Number(line) - 1]!, reading)) });
  const { rows: after, changed } = settleRows(read, bare(lines), parseSettlement(content, linesToSettle(read), vocabulary));
  return { rows: after, commits: after.map(rowCommit), changed };
}

describe("the question", () => {
  test("every line is asked about with how it was read, those the rules matched too", () => {
    const asked = linesToSettle(rows());
    expect(asked.map(({ line, text }) => [line, text])).toEqual(LINES.map((text, line) => [line, text]));
    expect(asked[0]!.read).toBe("680 | gram | – | skin-on pork belly");
    expect(asked[1]!.read).toBe("2 | tablespoon | soy sauce | –");
    expect(linesToSettle([])).toEqual([]);
  });

  test("it numbers the lines from 1 and carries the household's units and foods", () => {
    const prompt = settlePrompt(linesToSettle(rows()), vocabulary);
    expect(prompt).toContain("1. 680 g lean, skin-on pork belly\n   read as: 680 | gram | – | skin-on pork belly\n2. 2 tbsp soy sauce");
    expect(prompt).toContain("THE HOUSEHOLD'S UNITS: gram, tablespoon, cup, kilogram");
    expect(prompt).toContain("THE HOUSEHOLD'S FOODS: pork belly, honey, soy sauce, spring onion, onion");
  });

  test("the schema wants every slot of an entry, so a provider that honours it cannot leave one out", () => {
    const item = SETTLE_JSON_SCHEMA.properties.lines.items;
    expect([...item.required].sort()).toEqual(Object.keys(item.properties).sort());
    expect([...item.required].sort()).toEqual(Object.keys(correctedLine(1, "")).sort());
  });

  test("lines and food names past what one request carries do not fit", () => {
    expect(settleFits(linesToSettle(rows()), FOODS)).toBe(true);
    expect(settleFits([{ line: 0, text: "x".repeat(MAX_AI_TEXT), read: "" }], FOODS)).toBe(false);
  });
});

describe("what of an answer stands", () => {
  const asked = linesToSettle(rows());
  const read = (...lines: Parameters<typeof answer>) => parseSettlement(answer(...lines), asked, vocabulary);
  const foodOf = (...lines: Parameters<typeof answer>) =>
    read(...lines).map(({ food: said }) => (said?.kind === "existing" ? said.row.name : said && `new ${said.name}`));

  test("a food the household has, by its name, its plural or another name of it; one it lacks is not made a new food", () => {
    expect(foodOf([1, { food: "Pork Belly" }])).toEqual(["pork belly"]);
    expect(foodOf([1, { food: "onions" }])).toEqual(["onion"]);
    expect(foodOf([1, { food: "scallion" }])).toEqual(["spring onion"]);
    expect(foodOf([3, { newFood: "honey" }])).toEqual(["honey"]);
    expect(foodOf([1, { food: "bacon" }])).toEqual([]);
  });

  test("a new food only in the line's own words, and never a unit, a joining word, a letter or a description", () => {
    expect(foodOf([4, { newFood: "Rock Sugars" }])).toEqual(["new rock sugars"]);
    for (const newFood of ["caster sugar", "2 rock sugar", "<b>sugar</b>", "sugar or granulated"]) expect(foodOf([4, { newFood }]), newFood).toEqual([]);
    expect(foodOf([4, { newFood: "tablespoon" }])).toEqual([]);
    const cloves = [{ line: 0, text: "5 cloves", read: "" }];
    const units = [unit("clove", "")];
    expect(parseSettlement(answer([1, { amount: 5, newFood: "clove" }, "5 cloves"]), cloves, { units, foods: [] })).toMatchObject([
      { food: { name: "clove" } },
    ]);
    expect(foodOf([1, { newFood: "g" }])).toEqual([]);
    expect(foodOf([5, { newFood: "salt and pepper" }])).toEqual([]);
  });

  test("a line written without spaces says what is found in it", () => {
    const lines = ["しらたき1袋", "牛薄切り肉 200g"];
    expect(
      put(lines, { 1: { amount: 1, newFood: "しらたき", note: "袋" }, 2: { amount: 200, unit: "gram", newFood: "牛肉" } }).commits.map(({ food, note }) => [
        food,
        note,
      ])
    ).toEqual([[expect.objectContaining({ name: "しらたき" }), "袋"], put(lines, {}).commits.map(({ food, note }) => [food, note])[1]]);
  });

  test("a new food may be the singular of the line's plural, however it is spelt", () => {
    for (const [plural, one] of [
      ["olives", "olive"],
      ["tomatoes", "tomato"],
      ["radishes", "radish"],
      ["berries", "berry"],
      ["limes", "lime"],
      ["leeks", "leek"],
    ]) {
      const line = [{ line: 0, text: `3 wild ${plural}`, read: "" }];
      expect(parseSettlement(answer([1, { amount: 3, newFood: one }, `3 wild ${plural}`]), line, { units: [], foods: [] }), one).toHaveLength(1);
    }
  });

  test("an entry stands only over the line it copied, so a slip in the numbering moves no food to its neighbour", () => {
    // Every entry one line early, as a model that counts from nought gives them.
    expect(read([1, { food: "soy sauce" }, LINES[1]], [2, { food: "honey" }, LINES[2]])).toEqual([]);
    expect(read([99, { food: "honey" }, LINES[2]], [0, { food: "honey" }, LINES[2]])).toEqual([]);
    // Spacing, case and a mark lost in copying are not a slip.
    expect(foodOf([1, { food: "pork belly" }, "680 G  lean skin-on pork bellies"])).toEqual(["pork belly"]);
  });

  test("a line answered twice counts once, and amounts that are none are none", () => {
    expect(foodOf([3, { food: "honey" }], [3, { food: "pork belly" }])).toEqual(["honey"]);
    expect(read([3, { food: "honey", amountMax: 4 }])).toMatchObject([{ quantity: null, quantityMax: null, unit: null }]);
    expect(read([3, { food: "honey", amount: 3, amountMax: 2 }])).toMatchObject([{ quantity: 3, quantityMax: null }]);
  });

  test("an answer that is not the JSON asked for is a malformed error", () => {
    for (const content of ["I think line 1 is pork.", '{"lines": "none"}', '{"lines":[{"line":1}]}', answer([1, { amount: -2 }])])
      expect(() => parseSettlement(content, asked, vocabulary)).toThrow(ImportError);
  });
});

describe("the rows it leaves", () => {
  test("a food named, the amount as the rules had it: every other word of the line is in the note", () => {
    const { commits, changed } = put(LINES, {
      1: { amount: 680, unit: "gram", food: "pork belly", note: "lean" },
      3: { amount: 2, unit: "tablespoon", food: "honey" },
      4: { amount: 2, unit: "tablespoon", newFood: "rock sugar" },
    });
    // The answer's own notes lost words; the line's did not.
    expect(commits[0]).toMatchObject({ quantity: 680, unit: { row: { name: "gram" } }, food: { row: FOODS[0] }, note: "lean, skin-on" });
    expect(commits[2]).toMatchObject({ quantity: 2, food: { row: FOODS[1] }, note: "Extra" });
    expect(commits[3]).toMatchObject({ food: { kind: "create", name: "rock sugar" }, note: "or granulated sugar" });
    expect(changed).toEqual([0, 2, 3]);
  });

  test("an amount the rules misread is put right, and a third is stored as a third", () => {
    const { rows: after, changed } = put(["a third of a cup honey", "1,5 kg onions, peeled", "3 to 4 tbsp honey"], {
      1: { amount: 0.3333, unit: "cup", food: "honey" },
      2: { amount: 1.5, unit: "kilogram", food: "onion", note: "peeled" },
      3: { amount: 3, amountMax: 4, unit: "tablespoon", food: "honey" },
    });
    expect(after[0]).toMatchObject({
      quantity: 1 / 3,
      unit: { row: { name: "cup" } },
      food: { row: FOODS[1] },
      note: "",
      originalText: "a third of a cup honey",
    });
    expect(after[1]).toMatchObject({ quantity: 1.5, note: "peeled" });
    expect(changed).toEqual([0, 1]);
  });

  test("beside an amount put right, a note the line does not say is not taken: the line's own words are kept whole", () => {
    const { commits } = put(["1,5 kg onions, peeled"], { 1: { amount: 1.5, unit: "kilogram", food: "onion", note: "peeled and frozen" } });
    expect(commits[0]!.note).toBe("1,5 kg onions, peeled");
  });

  test("a unit the household lacks leads the note", () => {
    const { commits } = put(["1,5 punnets onions, peeled"], { 1: { amount: 1.5, unit: "punnets", food: "onion", note: "peeled" } });
    expect(commits[0]).toMatchObject({ quantity: 1.5, unit: null, note: "punnets, peeled" });
  });

  const EGGS = "1 large egg + 2 spring onions, at room temperature";

  test("a line that is two ingredients is a row for each, with what was said of each", () => {
    const read = reviewRows([EGGS, "2 tbsp soy sauce"], vocabulary);
    const entries = [
      correctedLine(1, EGGS, { amount: 1, newFood: "egg", note: "large, at room temperature" }),
      correctedLine(1, EGGS, { amount: 2, food: "spring onion", note: "at room temperature" }),
    ];
    const split = (lines: unknown[]) =>
      settleRows(read, bare([EGGS, "2 tbsp soy sauce"]), parseSettlement(JSON.stringify({ lines }), linesToSettle(read), vocabulary));
    const { rows: after, changed, from } = split(entries);
    expect(after.map(rowCommit)).toMatchObject([
      { quantity: 1, food: { name: "egg" }, note: "large, at room temperature", originalText: EGGS },
      { quantity: 2, food: { row: { name: "spring onion" } }, note: "at room temperature", originalText: EGGS },
      { quantity: 2, food: { row: { name: "soy sauce" } } },
    ]);
    expect([changed, from]).toEqual([
      [0, 1],
      [0, 0, 1],
    ]);
    // Said twice the same is once; and half of a split is no split, since the other half would be lost.
    expect(split([entries[0], entries[0]]).rows).toHaveLength(2);
    expect(split([entries[0], correctedLine(1, EGGS, { amount: 1, food: "bacon" })])).toMatchObject({ rows: read, changed: [] });
  });

  test("ounces stay ounces where the household has them, and a volume no row can hold is converted", () => {
    const withMetric = { units: [...VOCABULARY.units, unit("ounce", "oz"), unit("millilitre", "ml")], foods: FOODS };
    const lines = ["eight ounces honey", "a pint of soy sauce"];
    const read = reviewRows(lines, withMetric);
    const content = JSON.stringify({
      lines: [
        correctedLine(1, lines[0]!, { amount: 8, unit: "ounce", food: "honey" }),
        correctedLine(2, lines[1]!, { amount: 1, unit: "pint", food: "soy sauce" }),
      ],
    });
    expect(parseSettlement(content, linesToSettle(read), withMetric)).toMatchObject([
      { quantity: 8, unit: { name: "ounce" } },
      { quantity: 470, unit: { name: "millilitre" } },
    ]);
  });

  test("a line of no food is its own text, whether or not the rules had found one, and nobody is asked to make one", () => {
    const { rows: after, changed } = put(["honey glaze:", "salt and pepper, to taste"], { 1: {}, 2: {} });
    for (const row of after) expect(row).toMatchObject({ food: { kind: "none" }, foodText: "" });
    expect(rowCommit(after[0]!)).toMatchObject({ textOnly: true, originalText: "honey glaze:" });
    expect(changed).toEqual([0]);
  });

  test("a line answered as the rules had it, and one the answer left out, are untouched", () => {
    const before = rows();
    expect(put(LINES, { 2: { amount: 2, unit: "tablespoon", food: "soy sauce" } })).toMatchObject({ rows: before, changed: [] });
  });
});
