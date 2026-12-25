// Parse all (M21.3). Static render only (no jsdom in this project's vitest
// config), so the sheet's body is rendered directly and the commit is checked
// through the pure helpers.
//
// The Checks the task asks for are here: the banner shows on an all-text part
// and not on a mixed one, and confirming applies every approved row while
// leaving declined rows text-only.
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import type { IngredientDefinition as IngredientDefinitionRow } from "../../../../../src/db/models/ingredientDefinition/repo";
import { IngredientsEditor } from "../../../../../src/domain/recipes/components/editor/IngredientsEditor";
import { ParseAllSheetContent, parsedSummary } from "../../../../../src/domain/recipes/components/editor/ParseAllSheet";
import {
  applyParsedRows,
  type DraftIngredient,
  emptyDraft,
  isTextOnly,
  needsParseAll,
  newIngredient,
  parseAllRows,
  type RecipeDraft,
  unparsedIndices,
} from "../../../../../src/domain/recipes/draft";
import type { Unit } from "../../../../../src/domain/recipes/reference";

const gram: Unit = {
  id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
  name: "gram",
  pluralName: "grams",
  abbreviation: "g",
  useAbbreviation: true,
  fraction: false,
  portion: false,
  standardQuantity: null,
  standardUnitId: null,
};
const units = [gram];
const flour: IngredientDefinitionRow = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "flour",
  pluralName: null,
  aliases: [],
  aisleId: null,
  recipeId: null,
  checkIn: null,
  lastGotAt: null,
  image: null,
  conversions: [],
};
const definitions = [flour];
const vocabulary = { units, definitions };

/** A text-only row holding `line`. */
function textRow(line: string): DraftIngredient {
  return { ...newIngredient(), originalText: line };
}

/** A structured row that already resolved to flour. */
function matchedRow(): DraftIngredient {
  return { ...newIngredient(), quantity: 200, unit: gram, definition: { ...flour, aisle: null }, originalText: "200 g flour" };
}

/** A part whose every row is plain text. */
function unparsed(): RecipeDraft {
  const base = emptyDraft();
  return { ...base, parts: [{ ...base.parts[0]!, ingredients: [textRow("200 g flour"), textRow("100 g almond meal"), textRow("salt")] }] };
}

describe("unparsedIndices and needsParseAll", () => {
  test("only text-only rows with a raw line count", () => {
    const part = { ...emptyDraft().parts[0]!, ingredients: [textRow("200 g flour"), matchedRow(), newIngredient(), textRow("  ")] };
    expect(unparsedIndices(part.ingredients)).toEqual([0]);
  });

  test("the banner shows on an all-text part", () => {
    expect(needsParseAll(unparsed().parts[0]!)).toBe(true);
  });

  test("and not on a mixed one, an empty one, or one with nothing to read", () => {
    const base = emptyDraft().parts[0]!;
    expect(needsParseAll({ ...base, ingredients: [textRow("salt"), matchedRow()] })).toBe(false);
    expect(needsParseAll({ ...base, ingredients: [] })).toBe(false);
    expect(needsParseAll({ ...base, ingredients: [newIngredient()] })).toBe(false);
  });
});

describe("parseAllRows", () => {
  test("reads every unparsed row, keyed by its id", () => {
    const ingredients = unparsed().parts[0]!.ingredients;
    const rows = parseAllRows(ingredients, vocabulary);
    expect(rows.map((row) => row.key)).toEqual(ingredients.map((row) => row.id));
    expect(rows[0]!.originalText).toBe("200 g flour");
    // The known definition and unit resolve; the unknown one is only proposed.
    expect(rows[0]!.definition.kind).toBe("existing");
    expect(rows[0]!.unit.kind).toBe("existing");
    expect(rows[1]!.definition.kind).toBe("none");
    expect(rows[1]!.definitionText).toBe("almond meal");
  });

  test("only the unparsed rows, by id; a row without one by its position", () => {
    const base = emptyDraft();
    const text = textRow("200 g flour");
    const mixed = { ...base, parts: [{ ...base.parts[0]!, ingredients: [matchedRow(), text, { ...textRow("1 egg"), id: undefined }] }] };
    expect(parseAllRows(mixed.parts[0]!.ingredients, vocabulary).map((row) => row.key)).toEqual([text.id, "#2"]);
  });
});

describe("applyParsedRows", () => {
  test("applies what resolved and leaves what was declined as text", () => {
    const draft = unparsed();
    const next = applyParsedRows(draft, 0, parseAllRows(draft.parts[0]!.ingredients, vocabulary), new Map(), new Map());
    const [first, second, third] = next.parts[0]!.ingredients;
    expect(first!.definition?.name).toBe("flour");
    expect(first!.quantity).toBe(200);
    expect(first!.unit?.name).toBe("gram");
    // The raw line survives the parse, always.
    expect(first!.originalText).toBe("200 g flour");
    expect(isTextOnly(second!)).toBe(true);
    expect(second!.originalText).toBe("100 g almond meal");
    expect(isTextOnly(third!)).toBe(true);
    // The row ids are the rows that were already there.
    expect(next.parts[0]!.ingredients.map((row) => row.id)).toEqual(draft.parts[0]!.ingredients.map((row) => row.id));
  });

  test("an approved ingredient reaches its row once it has been created", () => {
    const almond: IngredientDefinitionRow = { ...flour, id: "22222222-2222-4222-8222-222222222222", name: "almond meal" };
    const draft = unparsed();
    const rows = parseAllRows(draft.parts[0]!.ingredients, vocabulary).map((row) =>
      row.definitionText === "almond meal" ? { ...row, definition: { kind: "create" as const, name: row.definitionText } } : row
    );
    const next = applyParsedRows(draft, 0, rows, new Map([["almond meal", almond]]), new Map());
    expect(next.parts[0]!.ingredients[1]!.definition?.name).toBe("almond meal");
    expect(next.parts[0]!.ingredients[1]!.quantity).toBe(100);
  });

  test("a row deleted while the sheet was open takes nothing, and the rows after it keep their own parse", () => {
    const draft = unparsed();
    const rows = parseAllRows(draft.parts[0]!.ingredients, vocabulary);
    // The first row is deleted in the editor behind the sheet before Apply.
    const after = { ...draft, parts: [{ ...draft.parts[0]!, ingredients: draft.parts[0]!.ingredients.slice(1) }] };
    const next = applyParsedRows(after, 0, rows, new Map(), new Map());
    expect(next.parts[0]!.ingredients.map((row) => row.originalText)).toEqual(["100 g almond meal", after.parts[0]!.ingredients[1]!.originalText]);
    // The flour's parse went with its row rather than onto the almond meal.
    expect(next.parts[0]!.ingredients[0]!.definition).toBeNull();
    expect(next.parts[0]!.ingredients[0]!.quantity).toBe(after.parts[0]!.ingredients[0]!.quantity);
  });

  test("no rows, or an out-of-range part, changes nothing", () => {
    const draft = unparsed();
    expect(applyParsedRows(draft, 0, [], new Map(), new Map()).parts).toEqual(draft.parts);
    expect(applyParsedRows(draft, 9, parseAllRows(draft.parts[0]!.ingredients, vocabulary), new Map(), new Map()).parts).toEqual(draft.parts);
  });
});

describe("parsedSummary", () => {
  test.each([
    [1, "1 line read. Nothing is created unless you ask for it below."],
    [3, "3 lines read. Nothing is created unless you ask for it below."],
  ])("%i -> %s", (count, expected) => {
    expect(parsedSummary(count)).toBe(expected);
  });
});

describe("ParseAllSheetContent", () => {
  const props = {
    units,
    searchDefinitions: (async () => []) as (q: string) => Promise<IngredientDefinitionRow[]>,
    onRowsChange: () => {},
    onApply: () => {},
    onCancel: () => {},
  };

  test("one review row per line, with Apply and Cancel", () => {
    const draft = unparsed();
    const html = renderToString(<ParseAllSheetContent {...props} rows={parseAllRows(draft.parts[0]!.ingredients, vocabulary)} />);
    expect(html).toContain('data-parse-all=""');
    expect(html).toContain("3 lines read");
    expect(html.match(/data-review-row=""/g)).toHaveLength(3);
    expect(html).toContain('data-status="matched"');
    expect(html).toContain("“almond meal” isn’t one of your ingredients");
    expect(html).toContain(">Apply<");
    expect(html).toContain(">Cancel<");
  });

  test("Apply is disabled while there is nothing to apply", () => {
    expect(renderToString(<ParseAllSheetContent {...props} rows={[]} />)).toMatch(/<button[^>]*disabled=""[^>]*>Apply</);
  });
});

describe("the banner in the ingredients editor", () => {
  test("shows on an all-text part", () => {
    const html = renderToString(<IngredientsEditor draft={unparsed()} pi={0} units={units} onChange={() => {}} />);
    expect(html).toContain('data-testid="parse-all-banner"');
    expect(html).toContain("Nothing here is parsed");
    expect(html).toContain(">Parse all<");
  });

  test("and not once any row has an ingredient", () => {
    const draft = unparsed();
    const mixed: RecipeDraft = { ...draft, parts: [{ ...draft.parts[0]!, ingredients: [matchedRow(), textRow("salt")] }] };
    const html = renderToString(<IngredientsEditor draft={mixed} pi={0} units={units} onChange={() => {}} />);
    expect(html).not.toContain('data-testid="parse-all-banner"');
  });

  test("and not on an empty part", () => {
    const html = renderToString(<IngredientsEditor draft={emptyDraft()} pi={0} units={units} onChange={() => {}} />);
    expect(html).not.toContain('data-testid="parse-all-banner"');
  });
});
