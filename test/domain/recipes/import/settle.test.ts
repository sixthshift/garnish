// The model's reading of the ingredient lines as rows: taken as it is given, looked up in the household's lists, with what a
// lookup can say is wrong reported for the model to put right and never answered by the rules. Pure; no model is ever called.
import { describe, expect, test } from "vitest";
import { LINE_JSON_SCHEMA, readLines } from "../../../../src/domain/recipes/import/settle";
import { rowCommit } from "../../../../src/domain/recipes/ingredient";
import { correctedLine } from "../../../helpers/settle";

const definition = (name: string, pluralName: string | null = null, aliases: string[] = []) => ({ id: name, name, pluralName, aliases });
const unit = (name: string, abbreviation: string) => ({ id: name, name, pluralName: `${name}s`, abbreviation, pluralAbbreviation: abbreviation, aliases: [] });
const HOUSE = {
  units: [unit("gram", "g"), unit("tablespoon", "tbsp"), unit("cup", "cup"), unit("ounce", "oz"), unit("millilitre", "ml")],
  definitions: [definition("pork belly"), definition("honey"), definition("spring onion", "spring onions", ["scallion"]), definition("onion", "onions")],
};

type Reading = Parameters<typeof correctedLine>[2] & { id?: number; copied?: string };
/** `lines` as a model reads them, a line's number from 1 to its entry, or its entries. */
function read(lines: string[], readings: Record<number, Reading | Reading[]>) {
  const answers = Object.entries(readings).flatMap(([at, said]) =>
    [said].flat().map(({ id, copied, ...reading }, i) => ({
      id: id ?? (i === 0 ? Number(at) : lines.length + i),
      ...correctedLine(Number(at), copied ?? lines[Number(at) - 1]!, reading),
    }))
  );
  const { rows, ...rest } = readLines(answers, lines, HOUSE);
  return { ...rest, rows, commits: rows.map(rowCommit) };
}
/** What one line's ingredient is, a new one marked. */
const nameOf = (line: string, reading: Reading) => {
  const { definition: said } = read([line], { 1: reading }).commits[0]!;
  return said?.kind === "existing" ? said.row.name : said && `new ${said.name}`;
};

test("the schema wants every slot of a line, so a provider that honours it cannot leave one out", () => {
  expect([...LINE_JSON_SCHEMA.required].sort()).toEqual(Object.keys(LINE_JSON_SCHEMA.properties).sort());
  expect([...LINE_JSON_SCHEMA.required].sort()).toEqual(Object.keys(correctedLine(1, "")).sort());
});

describe("what the model says is what the row is", () => {
  test("the note is the model's, whatever of the line it left out and in whatever words", () => {
    const { commits, faults } = read(["800g / 28 oz can crushed tomato (Note 1)", "1 cebolla picada"], {
      1: { amount: 800, unit: "gram", ingredient: "canned tomatoes", isNew: true, note: "crushed" },
      2: { amount: 1, ingredient: "onion", note: "chopped" },
    });
    expect(commits).toMatchObject([
      { quantity: 800, unit: { row: { name: "gram" } }, definition: { kind: "create", name: "canned tomatoes" }, note: "crushed" },
      { quantity: 1, unit: null, definition: { row: { name: "onion" } }, note: "chopped", originalText: "1 cebolla picada" },
    ]);
    expect(faults).toEqual([]);
  });

  test("an ingredient is the household's by its name, its plural or another name of it", () => {
    expect(nameOf("belly", { ingredient: "Pork Belly" })).toBe("pork belly");
    expect(nameOf("2 oignons", { ingredient: "onions" })).toBe("onion");
    expect(nameOf("scallion", { ingredient: "scallion" })).toBe("spring onion");
    expect(nameOf("honey", { ingredient: "honey", isNew: true })).toBe("honey");
  });

  test("a new ingredient is named as the model names it, translated or longer than four words", () => {
    expect(nameOf("しらたき1袋", { ingredient: "Shirataki  noodles", isNew: true })).toBe("new shirataki noodles");
    expect(nameOf("1 jar of the sauce", { ingredient: "black bean and garlic stir-fry sauce", isNew: true })).toBe("new black bean and garlic stir-fry sauce");
  });

  test("a line of several ingredients is a row for each, amounts or none", () => {
    const { commits, from, entries, faults } = read(["Rice, honey", "2 tbsp honey"], {
      1: [
        { ingredient: "rice", isNew: true },
        { ingredient: "honey", note: "to serve" },
      ],
      2: { amount: 2, unit: "tablespoon", ingredient: "honey" },
    });
    expect(commits).toMatchObject([
      { definition: { name: "rice" }, quantity: null, originalText: "Rice, honey" },
      { definition: { row: { name: "honey" } }, note: "to serve", originalText: "Rice, honey" },
      { quantity: 2 },
    ]);
    expect(from).toEqual([0, 0, 1]);
    expect(entries.map((entry) => entry?.id)).toEqual([1, 3, 2]);
    expect(faults).toEqual([]);
  });

  test("a line of no ingredient is its own text", () => {
    expect(read(["honey glaze:"], { 1: { note: "a heading" } }).commits).toMatchObject([{ textOnly: true, originalText: "honey glaze:" }]);
  });
});

describe("the sums and the lists", () => {
  test("a third is stored as a third, a top that is no top is none, and no amount is none", () => {
    const amounts = (reading: Reading) => {
      const { quantity, quantityMax } = read(["honey"], { 1: { ingredient: "honey", ...reading } }).rows[0]!;
      return [quantity, quantityMax];
    };
    expect(amounts({ amount: 0.3333 })).toEqual([1 / 3, null]);
    expect(amounts({ amount: 3, amountMax: 4 })).toEqual([3, 4]);
    expect(amounts({ amount: 3, amountMax: 2 })).toEqual([3, null]);
    expect(amounts({ amountMax: 4 })).toEqual([null, null]);
  });

  test("ounces stay ounces where the household has them, and a volume no row can hold is converted", () => {
    const { rows } = read(["eight ounces honey", "a pint of honey"], {
      1: { amount: 8, unit: "ounce", ingredient: "honey" },
      2: { amount: 1, unit: "pint", ingredient: "honey" },
    });
    expect(rows).toMatchObject([
      { quantity: 8, unit: { row: { name: "ounce" } } },
      { quantity: 470, unit: { row: { name: "millilitre" } } },
    ]);
  });

  test("a unit the household lacks leads the note", () => {
    const { commits } = read(["1,5 punnets onions, peeled"], { 1: { amount: 1.5, unit: "punnets", ingredient: "onion", note: "peeled" } });
    expect(commits[0]).toMatchObject({ quantity: 1.5, unit: null, note: "punnets, peeled" });
  });
});

describe("what an ingredient can be swapped for", () => {
  const item = (ingredient: string, amount = 0, unit = "", isNew = false) => ({ amount, unit, ingredient, isNew });
  const swaps = (reading: Reading) => {
    const { commits, faults } = read(["2 tbsp honey, or something else"], { 1: { amount: 2, unit: "tablespoon", ingredient: "honey", ...reading } });
    return { alternatives: commits[0]!.alternatives, faults };
  };

  test("each choice is an alternative, of one ingredient or of several together, and one with no amount takes the line's", () => {
    const { alternatives, faults } = swaps({
      alternatives: [
        { items: [item("maple syrup", 0, "", true)], note: "" },
        { items: [item("scallion", 1), item("onion", 0.3333, "cup")], note: "for baking" },
      ],
    });
    expect(alternatives).toMatchObject([
      { note: "", items: [{ quantity: null, unit: null, definition: { kind: "create", name: "maple syrup" } }] },
      {
        note: "for baking",
        items: [
          { quantity: 1, unit: null, definition: { row: { name: "spring onion" } } },
          { quantity: 1 / 3, unit: { name: "cup" }, definition: { row: { name: "onion" } } },
        ],
      },
    ]);
    expect(faults).toEqual([]);
  });

  test("its ounces are grams at once, since a save converts only the line's own, and a unit the household lacks is in its note", () => {
    expect(swaps({ alternatives: [{ items: [item("onion", 8, "ounce")], note: "" }] }).alternatives).toMatchObject([
      { items: [{ quantity: 230, unit: { name: "gram" } }] },
    ]);
    expect(swaps({ alternatives: [{ items: [item("onion", 2, "punnets")], note: "sliced {0.5 inch} thick" }] }).alternatives).toMatchObject([
      { note: "punnets, sliced 13 mm thick", items: [{ quantity: 2, unit: null }] },
    ]);
  });

  test("the ingredient itself, said again, is no alternative to it, nor is one that names nothing", () => {
    expect(
      swaps({
        alternatives: [
          { items: [item("Honey")], note: "" },
          { items: [item("honey", 2, "tablespoon")], note: "" },
          { items: [], note: "anything sweet" },
          { items: [item("onion"), item("")], note: "" },
        ],
      })
    ).toEqual({
      alternatives: undefined,
      faults: [],
    });
  });

  test("the same ingredient in another amount or of another kind is an alternative, as 2 small onions are for a large one", () => {
    expect(
      swaps({
        alternatives: [
          { items: [item("honey", 1, "tablespoon")], note: "" },
          { items: [item("honey")], note: "set" },
        ],
      }).alternatives
    ).toMatchObject([
      { note: "", items: [{ quantity: 1, unit: { name: "tablespoon" }, definition: { row: { name: "honey" } } }] },
      { note: "set", items: [{ quantity: null, definition: { row: { name: "honey" } } }] },
    ]);
  });

  test("one said to be the household's that is not goes back like any other", () => {
    expect(swaps({ alternatives: [{ items: [item("treacle")], note: "" }] }).faults).toMatchObject([
      { row: 0, problem: "“treacle” is not one of your ingredients." },
    ]);
  });
});

describe("what a lookup finds wrong goes back to the model, and the rules answer nothing", () => {
  test("a line left out is its own text and said so", () => {
    const { commits, faults, entries } = read(["2 tbsp honey", "1 onion"], { 2: { amount: 1, ingredient: "onion" } });
    expect(commits[0]).toMatchObject({ textOnly: true, originalText: "2 tbsp honey" });
    expect(entries[0]).toBeNull();
    expect(faults).toMatchObject([{ row: 0, quote: "2 tbsp honey", problem: "This line was not read.", fix: expect.stringContaining("line 1") }]);
  });

  test("an entry over another line's words is not taken, so a slip in the numbering moves no ingredient to its neighbour", () => {
    const { commits, faults } = read(["2 tbsp honey", "1 onion"], {
      1: { amount: 1, ingredient: "onion", copied: "1 onion" },
      2: { amount: 1, ingredient: "onion" },
    });
    expect(commits[0]).toMatchObject({ textOnly: true });
    expect(faults).toMatchObject([{ row: 0, problem: "This line was read as another one." }]);
  });

  test("case, spacing, a mark, an accent or a fraction lost in copying is no slip", () => {
    const line = "1½ tbsp  Honey, crème-coloured (thick)";
    expect(read([line], { 1: { amount: 1.5, ingredient: "honey", copied: "1 1/2 tbsp honey creme-coloured thick" } }).faults).toEqual([]);
  });

  test("an ingredient said to be the household's that is not is said so, and until then is the name given", () => {
    const { commits, faults } = read(["2 rashers bacon"], { 1: { amount: 2, ingredient: "bacon" } });
    expect(commits[0]).toMatchObject({ definition: { kind: "create", name: "bacon" } });
    expect(faults).toMatchObject([{ row: 0, problem: expect.stringContaining("bacon") }]);
  });

  test("the same entry twice is one ingredient", () => {
    expect(
      read(["2 tbsp honey"], {
        1: [
          { amount: 2, ingredient: "honey" },
          { id: 1, amount: 2, ingredient: "honey" },
        ],
      }).rows
    ).toHaveLength(1);
  });
});
