import { describe, expect, test } from "vitest";
import { DEV_LIBRARY } from "../../../../src/db/dev/library";
import { SAMPLE_RECIPES } from "../../../../src/db/dev/sampleRecipes";
import { type DisplayIngredient, formatIngredient } from "../../../../src/domain/recipes/ingredient/format";
import type { DefinitionCandidate } from "../../../../src/domain/recipes/ingredient/parseDefinition";
import { parseIngredient, type Vocabulary } from "../../../../src/domain/recipes/ingredient/parseIngredient";
import type { UnitCandidate } from "../../../../src/domain/recipes/ingredient/parseUnit";
import type { IngredientDefinition, Unit } from "../../../../src/domain/recipes/reference";

const unit = (name: string, pluralName: string | null, abbreviation: string): UnitCandidate => ({
  name,
  pluralName,
  abbreviation,
});

const definition = (name: string, pluralName: string | null = null, aliases: string[] = []): DefinitionCandidate => ({
  name,
  pluralName,
  aliases,
});

const CUP = unit("cup", "cups", "cup");
const TEASPOON = unit("teaspoon", "teaspoons", "tsp");
const TABLESPOON = unit("tablespoon", "tablespoons", "tbsp");
const GRAM = unit("gram", "grams", "g");
const BUNCH = unit("bunch", "bunches", "bunch");
const PINCH = unit("pinch", "pinches", "pinch");

const FLOUR = definition("plain flour");
const SALT = definition("salt");
const CORIANDER = definition("coriander", null, ["cilantro"]);
const CHICKEN_BREAST = definition("chicken breast", "chicken breasts");
const ROSEMARY = definition("rosemary");
const BANANA = definition("banana", "bananas");

const VOCABULARY: Vocabulary<UnitCandidate, DefinitionCandidate> = {
  units: [CUP, TEASPOON, TABLESPOON, GRAM, BUNCH, PINCH],
  definitions: [FLOUR, SALT, CORIANDER, CHICKEN_BREAST, ROSEMARY, BANANA],
};

const parse = (line: string) => parseIngredient(line, VOCABULARY);

describe("parseIngredient", () => {
  describe("end to end", () => {
    test("2 cups plain flour, sifted", () => {
      expect(parse("2 cups plain flour, sifted")).toEqual({
        quantity: 2,
        quantityMax: null,
        fixed: false,
        unit: CUP,
        unitText: "cups",
        definition: FLOUR,
        definitionText: "",
        note: "sifted",
        originalText: "2 cups plain flour, sifted",
      });
    });

    test("=1 tsp salt", () => {
      expect(parse("=1 tsp salt")).toEqual({
        quantity: 1,
        quantityMax: null,
        fixed: true,
        unit: TEASPOON,
        unitText: "tsp",
        definition: SALT,
        definitionText: "",
        note: "",
        originalText: "=1 tsp salt",
      });
    });

    test("salt, to taste", () => {
      expect(parse("salt, to taste")).toEqual({
        quantity: null,
        quantityMax: null,
        fixed: false,
        unit: null,
        unitText: "",
        definition: SALT,
        definitionText: "",
        note: "to taste",
        originalText: "salt, to taste",
      });
    });

    test("½ bunch coriander, chopped", () => {
      expect(parse("½ bunch coriander, chopped")).toEqual({
        quantity: 0.5,
        quantityMax: null,
        fixed: false,
        unit: BUNCH,
        unitText: "bunch",
        definition: CORIANDER,
        definitionText: "",
        note: "chopped",
        originalText: "½ bunch coriander, chopped",
      });
    });

    test("a parenthetical joins the note, wherever it falls", () => {
      expect(parse("2 chicken breasts (about 400 g), diced")).toMatchObject({
        quantity: 2,
        unit: null,
        unitText: "",
        definition: CHICKEN_BREAST,
        definitionText: "",
        note: "about 400 g, diced",
      });
    });

    test("an alias matches the ingredient", () => {
      expect(parse("1 bunch cilantro")).toMatchObject({ unit: BUNCH, definition: CORIANDER, definitionText: "" });
    });

    test("a line with an amount but no unit keeps the ingredient", () => {
      expect(parse("250 g plain flour")).toMatchObject({ quantity: 250, unit: GRAM, unitText: "g", definition: FLOUR });
    });
  });

  describe("misses report their text rather than inventing a row", () => {
    test("an unknown ingredient keeps the whole candidate", () => {
      expect(parse("2 cups semolina, sifted")).toMatchObject({
        unit: CUP,
        definition: null,
        definitionText: "semolina",
        note: "sifted",
      });
    });

    test("an adjective in front of a known ingredient is not dropped", () => {
      expect(parse("200 g strong plain flour")).toMatchObject({ definition: null, definitionText: "strong plain flour" });
    });

    test("nothing matches at all", () => {
      expect(parse("a good splash of whatever wine is open")).toMatchObject({
        quantity: 1,
        unit: null,
        unitText: "",
        definition: null,
        definitionText: "good splash of whatever wine is open",
        originalText: "a good splash of whatever wine is open",
      });
    });
  });

  describe("the unit backtrack", () => {
    test("an unknown unit after an amount is proposed, not created", () => {
      expect(parse("2 sprigs rosemary")).toMatchObject({
        quantity: 2,
        unit: null,
        unitText: "sprigs",
        definition: ROSEMARY,
        definitionText: "",
      });
    });

    test("it only stands when dropping the word finds an ingredient", () => {
      expect(parse("2 sprigs lovage")).toMatchObject({ unit: null, unitText: "", definition: null, definitionText: "sprigs lovage" });
    });

    test("an amount-less line never backtracks", () => {
      expect(parse("sprigs rosemary")).toMatchObject({ unit: null, unitText: "", definition: null, definitionText: "sprigs rosemary" });
    });
  });

  describe("an amount in a second unit after a slash", () => {
    const OUNCE = unit("ounce", "ounces", "oz");
    const ML = unit("millilitre", "millilitres", "ml");
    const MILK = definition("milk");
    const BEANS = definition("green bean", "green beans");
    const both = (line: string) => parseIngredient(line, { units: [...VOCABULARY.units, OUNCE, ML], definitions: [...VOCABULARY.definitions, MILK, BEANS] });

    test("goes to the note, as a bracketed one does, ahead of the comma tail", () => {
      expect(both("250g/ 8oz green beans, trimmed")).toMatchObject({ quantity: 250, unit: GRAM, definition: BEANS, definitionText: "", note: "8oz, trimmed" });
      expect(both("500g (1 lb) green beans")).toMatchObject({ quantity: 500, unit: GRAM, definition: BEANS, note: "1 lb" });
    });

    test("the metric one is the amount in either order, with or without spaces round the slash", () => {
      expect(both("8 oz / 250 g green beans")).toMatchObject({ quantity: 250, unit: GRAM, unitText: "g", definition: BEANS, note: "8 oz" });
      // Both metric (a cup is, here): the first stays.
      expect(both("1 cup/250ml milk")).toMatchObject({ quantity: 1, unit: CUP, definition: MILK, note: "250ml" });
      expect(both("=8 oz/250 ml milk")).toMatchObject({ quantity: 250, fixed: true, unit: ML, note: "8 oz" });
    });

    test("a slash with no amount and unit after it is left to the ingredient", () => {
      expect(both("1 cup / milk")).toMatchObject({ definition: null, definitionText: "/ milk", note: "" });
      expect(both("1 cup / 2 milk")).toMatchObject({ definition: null, definitionText: "/ 2 milk" });
      // An amount and unit that end the line measure nothing, so they are not a second amount.
      expect(both("250 g / 8 oz")).toMatchObject({ definitionText: "/ 8 oz" });
    });
  });

  describe("an amount-less line does not spend its last word on a unit", () => {
    test("pinch alone stays text", () => {
      expect(parse("pinch")).toMatchObject({ quantity: null, unit: null, unitText: "", definition: null, definitionText: "pinch" });
    });

    test("but a pinch of something still takes the unit", () => {
      expect(parse("a pinch salt")).toMatchObject({ quantity: 1, unit: PINCH, definition: SALT });
    });
  });

  test("originalText is the line as given, trimmed and otherwise untouched", () => {
    expect(parse("  =1½ cups plain flour, sifted  ").originalText).toBe("=1½ cups plain flour, sifted");
  });

  test("bananas plural matches the ingredient", () => {
    expect(parse("3 bananas, sliced")).toMatchObject({ quantity: 3, definition: BANANA, note: "sliced" });
  });
});

// --- Round trip over the seed corpus ----------------------------------------
// `formatIngredient` is this function's inverse, so every ingredient the
// project ships — the three sample recipes and the fifteen generated dev ones —
// must survive a trip out through the formatter and back. Only the rows that
// have a definition take part: a definition-less row formats to its `originalText`
// verbatim, which carries no structure to recover.
//
// Three losses are inherent to formatting, not parser bugs, and are asserted
// accordingly rather than being papered over:
//   - `fixed` is not rendered at all (no `=` on screen), so it cannot come
//     back. Not asserted.
//   - a row with a unit but no quantity drops its unit on the way out (Mealie
//     hides the unit of an amount-less line), so the unit is only asserted
//     where the row has an amount.
//   - a quantity on a `fraction` unit snaps to the nearest vulgar glyph, whose
//     table's smallest step is 1/10, so it can come back up to 0.05 off. Those
//     are compared to one decimal place; everything else must be exact.

type CorpusIngredient = {
  recipe: string;
  quantity: number | null;
  unit: Unit | null;
  definition: IngredientDefinition;
  note: string;
  originalText: string;
};

/** Every ingredient row with a definition, from both seed corpora, as plain data. */
function corpusIngredients(): CorpusIngredient[] {
  const documents = [...SAMPLE_RECIPES, ...DEV_LIBRARY.map((made) => made.input)];
  const rows: CorpusIngredient[] = [];
  for (const recipe of documents) {
    for (const part of recipe.parts) {
      for (const ingredient of part.ingredients ?? []) {
        if (!ingredient.definition) continue;
        rows.push({
          recipe: recipe.name,
          quantity: ingredient.quantity ?? null,
          unit: (ingredient.unit as Unit | null) ?? null,
          definition: ingredient.definition as IngredientDefinition,
          note: ingredient.note ?? "",
          originalText: ingredient.originalText ?? "",
        });
      }
    }
  }
  return rows;
}

const CORPUS = corpusIngredients();

/** The vocabulary the corpus uses, deduplicated by name the way the reference tables are. */
function corpusVocabulary(rows: readonly CorpusIngredient[]): Vocabulary<Unit, IngredientDefinition> {
  const units = new Map<string, Unit>();
  const definitions = new Map<string, IngredientDefinition>();
  for (const row of rows) {
    if (row.unit) units.set(row.unit.name.toLowerCase(), row.unit);
    definitions.set(row.definition.name.toLowerCase(), row.definition);
  }
  return { units: [...units.values()], definitions: [...definitions.values()] };
}

const CORPUS_VOCABULARY = corpusVocabulary(CORPUS);

describe("round trip over the seed corpus", () => {
  test("the corpus is worth testing", () => {
    expect(CORPUS.length).toBeGreaterThan(100);
    expect(CORPUS_VOCABULARY.definitions.length).toBeGreaterThan(20);
    expect(CORPUS_VOCABULARY.units.length).toBeGreaterThan(5);
  });

  test("every ingredient recovers its quantity, unit and ingredient", () => {
    const failures: string[] = [];

    for (const row of CORPUS) {
      const display: DisplayIngredient = {
        quantity: row.quantity,
        unit: row.unit,
        definition: row.definition,
        note: row.note,
        originalText: row.originalText,
      };
      const line = formatIngredient(display);
      const parsed = parseIngredient(line, CORPUS_VOCABULARY);
      const where = `${row.recipe}: "${line}"`;

      // Quantity: exact, unless a fraction unit snapped it to a glyph.
      if (row.quantity === null || row.quantity === 0) {
        if (parsed.quantity !== null) failures.push(`${where} — expected no quantity, got ${parsed.quantity}`);
      } else if (row.unit?.fraction) {
        const recovered = parsed.quantity ?? Number.NaN;
        if (!(Math.abs(recovered - row.quantity) < 0.05)) {
          failures.push(`${where} — quantity ${recovered} is not within a glyph of ${row.quantity}`);
        }
      } else if (parsed.quantity !== row.quantity) {
        failures.push(`${where} — quantity ${parsed.quantity} !== ${row.quantity}`);
      }

      // Unit: only rendered when the row has an amount.
      const hasAmount = row.quantity !== null && row.quantity !== 0;
      if (hasAmount && row.unit) {
        if (parsed.unit?.name.toLowerCase() !== row.unit.name.toLowerCase()) {
          failures.push(`${where} — unit ${parsed.unit?.name ?? "none"} !== ${row.unit.name}`);
        }
      } else if (parsed.unit !== null) {
        failures.push(`${where} — expected no unit, got ${parsed.unit.name}`);
      }

      // Definition: identity by name, and nothing of it left unresolved.
      if (parsed.definition?.name.toLowerCase() !== row.definition.name.toLowerCase()) {
        failures.push(`${where} — ingredient ${parsed.definition?.name ?? "none"} !== ${row.definition.name}`);
      }
      if (parsed.definitionText !== "") failures.push(`${where} — unresolved ingredient text "${parsed.definitionText}"`);
      if (parsed.unitText !== "" && parsed.unit === null) {
        failures.push(`${where} — proposed a unit "${parsed.unitText}" the row does not have`);
      }
    }

    expect(failures).toEqual([]);
  });

  test("an abbreviation's full stop belongs to the unit, not the ingredient", () => {
    const parsed = parseIngredient("2 tbsp. plain flour", { units: [TABLESPOON], definitions: [FLOUR] });
    expect(parsed.unit).toBe(TABLESPOON);
    expect(parsed.definition).toBe(FLOUR);
    expect(parsed.definitionText).toBe("");
  });
});

describe("parseIngredient ranges", () => {
  test.each([
    ["5–6 tbsp plain flour", 5, 6, TABLESPOON, FLOUR],
    ["1-2 bananas", 1, 2, null, BANANA],
    ["600 to 750 g chicken breast", 600, 750, GRAM, CHICKEN_BREAST],
    ["1½–2 cups plain flour", 1.5, 2, CUP, FLOUR],
    ["1/2-1 tsp salt", 0.5, 1, TEASPOON, SALT],
  ])("%s keeps both bounds", (line, quantity, quantityMax, unit, definition) => {
    expect(parse(line)).toMatchObject({ quantity, quantityMax, unit, definition });
  });

  test("one amount has no upper bound", () => {
    expect(parse("2 cups plain flour").quantityMax).toBeNull();
  });

  test("a range round-trips through the formatter", () => {
    const parsed = parse("5–6 tbsp plain flour");
    const row: DisplayIngredient = {
      ...parsed,
      unit: { name: "tablespoon", pluralName: "tablespoons", abbreviation: "tbsp", useAbbreviation: true, fraction: true, portion: false },
      definition: { name: "plain flour", pluralName: null },
    };
    expect(formatIngredient(row)).toBe("5–6 tbsp plain flour");
  });
});
