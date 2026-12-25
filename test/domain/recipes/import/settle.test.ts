// How the model's reading of the ingredient lines is held: over the line it copied,
// a definition or unit only from the household's, a new definition only in the line's own words, anything else left as the rules read it.
// Pure; no model is ever called.
import { describe, expect, test } from "vitest";
import { LINE_JSON_SCHEMA, type LineAnswer, settleRows, standingLines } from "../../../../src/domain/recipes/import/settle";
import { reviewRows, rowCommit } from "../../../../src/domain/recipes/ingredient";
import { correctedLine } from "../../../helpers/settle";

const definition = (name: string, pluralName: string | null = null, aliases: string[] = []) => ({ id: name, name, pluralName, aliases });
const DEFINITIONS = [
  definition("pork belly"),
  definition("honey"),
  definition("soy sauce"),
  definition("spring onion", "spring onions", ["scallion"]),
  definition("onion", "onions"),
];
const unit = (name: string, abbreviation: string) => ({ id: name, name, pluralName: `${name}s`, abbreviation, pluralAbbreviation: abbreviation, aliases: [] });
const VOCABULARY = { units: [unit("gram", "g"), unit("tablespoon", "tbsp"), unit("cup", "cup"), unit("kilogram", "kg")], definitions: DEFINITIONS };

const LINES = [
  "680 g lean, skin-on pork belly",
  "2 tbsp soy sauce",
  "2 tbsp Extra Honey",
  "2 tablespoons rock sugar ((or granulated sugar))",
  "salt and pepper, to taste",
];
const rows = () => reviewRows(LINES, VOCABULARY);
const bare = (lines = LINES) => reviewRows(lines, { ...VOCABULARY, definitions: [] });
const vocabulary = VOCABULARY;
type Reading = Parameters<typeof correctedLine>[2];
const answer = (...lines: [number, Reading?, string?][]): LineAnswer[] =>
  lines.map(([line, reading, text]) => correctedLine(line, text ?? LINES[line - 1] ?? "", reading));
/** Each line as it is asked about. */
const askedOf = (lines: readonly string[]) => lines.map((text, line) => ({ line, text }));

/** The rows of `lines` once the model has answered `readings`, a line's number from 1 to how it should read. */
function put(lines: string[], readings: Record<number, Reading>) {
  const read = reviewRows(lines, vocabulary);
  const answers = Object.entries(readings).map(([line, reading]) => correctedLine(Number(line), lines[Number(line) - 1]!, reading));
  const { rows: after, changed } = settleRows(read, bare(lines), standingLines(answers, askedOf(lines), vocabulary));
  return { rows: after, commits: after.map(rowCommit), changed };
}

test("the schema wants every slot of a line, so a provider that honours it cannot leave one out", () => {
  expect([...LINE_JSON_SCHEMA.required].sort()).toEqual(Object.keys(LINE_JSON_SCHEMA.properties).sort());
  expect([...LINE_JSON_SCHEMA.required].sort()).toEqual(Object.keys(correctedLine(1, "")).sort());
});

describe("what of an answer stands", () => {
  const asked = askedOf(LINES);
  const read = (...lines: Parameters<typeof answer>) => standingLines(answer(...lines), asked, vocabulary);
  const definitionOf = (...lines: Parameters<typeof answer>) =>
    read(...lines).map(({ definition: said }) => (said?.kind === "existing" ? said.row.name : said && `new ${said.name}`));

  test("an ingredient the household has, by its name, its plural or another name of it; one it lacks is not made a new ingredient", () => {
    expect(definitionOf([1, { ingredient: "Pork Belly" }])).toEqual(["pork belly"]);
    expect(definitionOf([1, { ingredient: "onions" }])).toEqual(["onion"]);
    expect(definitionOf([1, { ingredient: "scallion" }])).toEqual(["spring onion"]);
    expect(definitionOf([3, { newIngredient: "honey" }])).toEqual(["honey"]);
    expect(definitionOf([1, { ingredient: "bacon" }])).toEqual([]);
  });

  test("a new ingredient only in the line's own words, and never a unit, a joining word, a letter or a description", () => {
    expect(definitionOf([4, { newIngredient: "Rock Sugars" }])).toEqual(["new rock sugars"]);
    for (const newIngredient of ["caster sugar", "2 rock sugar", "<b>sugar</b>", "sugar or granulated"])
      expect(definitionOf([4, { newIngredient }]), newIngredient).toEqual([]);
    expect(definitionOf([4, { newIngredient: "tablespoon" }])).toEqual([]);
    const cloves = [{ line: 0, text: "5 cloves" }];
    const units = [unit("clove", "")];
    expect(standingLines(answer([1, { amount: 5, newIngredient: "clove" }, "5 cloves"]), cloves, { units, definitions: [] })).toMatchObject([
      { definition: { name: "clove" } },
    ]);
    expect(definitionOf([1, { newIngredient: "g" }])).toEqual([]);
    expect(definitionOf([5, { newIngredient: "salt and pepper" }])).toEqual([]);
  });

  test("a line written without spaces says what is found in it", () => {
    const lines = ["しらたき1袋", "牛薄切り肉 200g"];
    expect(
      put(lines, { 1: { amount: 1, newIngredient: "しらたき", note: "袋" }, 2: { amount: 200, unit: "gram", newIngredient: "牛肉" } }).commits.map(
        ({ definition, note }) => [definition, note]
      )
    ).toEqual([[expect.objectContaining({ name: "しらたき" }), "袋"], put(lines, {}).commits.map(({ definition, note }) => [definition, note])[1]]);
  });

  test("a new ingredient may be the singular of the line's plural, however it is spelt", () => {
    for (const [plural, one] of [
      ["olives", "olive"],
      ["tomatoes", "tomato"],
      ["radishes", "radish"],
      ["berries", "berry"],
      ["limes", "lime"],
      ["leeks", "leek"],
    ]) {
      const line = [{ line: 0, text: `3 wild ${plural}` }];
      expect(standingLines(answer([1, { amount: 3, newIngredient: one }, `3 wild ${plural}`]), line, { units: [], definitions: [] }), one).toHaveLength(1);
    }
  });

  test("an entry stands only over the line it copied, so a slip in the numbering moves no ingredient to its neighbour", () => {
    // Every entry one line early, as a model that counts from nought gives them.
    expect(read([1, { ingredient: "soy sauce" }, LINES[1]], [2, { ingredient: "honey" }, LINES[2]])).toEqual([]);
    expect(read([99, { ingredient: "honey" }, LINES[2]], [0, { ingredient: "honey" }, LINES[2]])).toEqual([]);
    // Spacing, case and a mark lost in copying are not a slip.
    expect(definitionOf([1, { ingredient: "pork belly" }, "680 G  lean skin-on pork bellies"])).toEqual(["pork belly"]);
  });

  test("a line answered twice counts once, and amounts that are none are none", () => {
    expect(definitionOf([3, { ingredient: "honey" }], [3, { ingredient: "pork belly" }])).toEqual(["honey"]);
    expect(read([3, { ingredient: "honey", amountMax: 4 }])).toMatchObject([{ quantity: null, quantityMax: null, unit: null }]);
    expect(read([3, { ingredient: "honey", amount: 3, amountMax: 2 }])).toMatchObject([{ quantity: 3, quantityMax: null }]);
  });
});

describe("the rows it leaves", () => {
  test("an ingredient named, the amount as the rules had it: every other word of the line is in the note", () => {
    const { commits, changed } = put(LINES, {
      1: { amount: 680, unit: "gram", ingredient: "pork belly", note: "lean" },
      3: { amount: 2, unit: "tablespoon", ingredient: "honey" },
      4: { amount: 2, unit: "tablespoon", newIngredient: "rock sugar" },
    });
    // The answer's own notes lost words; the line's did not.
    expect(commits[0]).toMatchObject({ quantity: 680, unit: { row: { name: "gram" } }, definition: { row: DEFINITIONS[0] }, note: "lean, skin-on" });
    expect(commits[2]).toMatchObject({ quantity: 2, definition: { row: DEFINITIONS[1] }, note: "Extra" });
    expect(commits[3]).toMatchObject({ definition: { kind: "create", name: "rock sugar" }, note: "or granulated sugar" });
    expect(changed).toEqual([0, 2, 3]);
  });

  test("an amount the rules misread is put right, and a third is stored as a third", () => {
    const { rows: after, changed } = put(["a third of a cup honey", "1,5 kg onions, peeled", "3 to 4 tbsp honey"], {
      1: { amount: 0.3333, unit: "cup", ingredient: "honey" },
      2: { amount: 1.5, unit: "kilogram", ingredient: "onion", note: "peeled" },
      3: { amount: 3, amountMax: 4, unit: "tablespoon", ingredient: "honey" },
    });
    expect(after[0]).toMatchObject({
      quantity: 1 / 3,
      unit: { row: { name: "cup" } },
      definition: { row: DEFINITIONS[1] },
      note: "",
      originalText: "a third of a cup honey",
    });
    expect(after[1]).toMatchObject({ quantity: 1.5, note: "peeled" });
    expect(changed).toEqual([0, 1]);
  });

  test("beside an amount put right, a note the line does not say is not taken: the line's own words are kept whole", () => {
    const { commits } = put(["1,5 kg onions, peeled"], { 1: { amount: 1.5, unit: "kilogram", ingredient: "onion", note: "peeled and frozen" } });
    expect(commits[0]!.note).toBe("1,5 kg onions, peeled");
  });

  test("a unit the household lacks leads the note", () => {
    const { commits } = put(["1,5 punnets onions, peeled"], { 1: { amount: 1.5, unit: "punnets", ingredient: "onion", note: "peeled" } });
    expect(commits[0]).toMatchObject({ quantity: 1.5, unit: null, note: "punnets, peeled" });
  });

  const EGGS = "1 large egg + 2 spring onions, at room temperature";

  test("a line that is two ingredients is a row for each, with what was said of each", () => {
    const read = reviewRows([EGGS, "2 tbsp soy sauce"], vocabulary);
    const entries = [
      correctedLine(1, EGGS, { amount: 1, newIngredient: "egg", note: "large, at room temperature" }),
      correctedLine(1, EGGS, { amount: 2, ingredient: "spring onion", note: "at room temperature" }),
    ];
    const both = [EGGS, "2 tbsp soy sauce"];
    const split = (lines: LineAnswer[]) => settleRows(read, bare(both), standingLines(lines, askedOf(both), vocabulary));
    const { rows: after, changed, from } = split(entries);
    expect(after.map(rowCommit)).toMatchObject([
      { quantity: 1, definition: { name: "egg" }, note: "large, at room temperature", originalText: EGGS },
      { quantity: 2, definition: { row: { name: "spring onion" } }, note: "at room temperature", originalText: EGGS },
      { quantity: 2, definition: { row: { name: "soy sauce" } } },
    ]);
    expect([changed, from]).toEqual([
      [0, 1],
      [0, 0, 1],
    ]);
    // Said twice the same is once; and half of a split is no split, since the other half would be lost.
    expect(split([entries[0]!, entries[0]!]).rows).toHaveLength(2);
    expect(split([entries[0]!, correctedLine(1, EGGS, { amount: 1, ingredient: "bacon" })])).toMatchObject({ rows: read, changed: [] });
  });

  test("ounces stay ounces where the household has them, and a volume no row can hold is converted", () => {
    const withMetric = { units: [...VOCABULARY.units, unit("ounce", "oz"), unit("millilitre", "ml")], definitions: DEFINITIONS };
    const lines = ["eight ounces honey", "a pint of soy sauce"];
    const answers = [
      correctedLine(1, lines[0]!, { amount: 8, unit: "ounce", ingredient: "honey" }),
      correctedLine(2, lines[1]!, { amount: 1, unit: "pint", ingredient: "soy sauce" }),
    ];
    expect(standingLines(answers, askedOf(lines), withMetric)).toMatchObject([
      { quantity: 8, unit: { name: "ounce" } },
      { quantity: 470, unit: { name: "millilitre" } },
    ]);
  });

  test("a line of no ingredient is its own text, whether or not the rules had found one, and nobody is asked to make one", () => {
    const { rows: after, changed } = put(["honey glaze:", "salt and pepper, to taste"], { 1: {}, 2: {} });
    for (const row of after) expect(row).toMatchObject({ definition: { kind: "none" }, definitionText: "" });
    expect(rowCommit(after[0]!)).toMatchObject({ textOnly: true, originalText: "honey glaze:" });
    expect(changed).toEqual([0]);
  });

  test("a line answered as the rules had it, and one the answer left out, are untouched", () => {
    const before = rows();
    expect(put(LINES, { 2: { amount: 2, unit: "tablespoon", ingredient: "soy sauce" } })).toMatchObject({ rows: before, changed: [] });
  });
});
