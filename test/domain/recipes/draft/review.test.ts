// A pasted line reviewed, and a saved row parsed again, as the draft takes them.
import { describe, expect, test } from "vitest";
import {
  addIngredient,
  addPart,
  addReviewedIngredients,
  definitionReference,
  emptyDraft,
  isTextOnly,
  parsedRowPatch,
  parseRowFor,
  type RecipeDraft,
  renamePart,
  reviewedIngredient,
  updateIngredient,
  validateDraft,
} from "../../../../src/domain/recipes/draft";
import { type ReviewRow, reviewRows, rowCommit } from "../../../../src/domain/recipes/ingredient";
import { makeDefinitionRow, makeUnit } from "../../../helpers/recipe";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const gram = makeUnit("gram");
const cup = {
  ...gram,
  id: "ffffffff-ffff-4fff-8fff-ffffffffffff",
  name: "cup",
  pluralName: "cups",
  abbreviation: "",
  useAbbreviation: false,
  fraction: true,
  portion: false,
};
const units = [gram, cup];

function tart(): RecipeDraft {
  let draft = renamePart({ ...emptyDraft(), name: "Lemon tart" }, 0, "Pastry");
  draft = addPart(draft, "Filling");
  draft = addIngredient(draft, 0);
  draft = updateIngredient(draft, 0, 0, { quantity: 200, unit: gram, definition: definitionReference({ name: "flour" }) });
  draft = addIngredient(draft, 0);
  draft = updateIngredient(draft, 0, 1, { quantity: 1, unit: cup, note: "cold" });
  draft = addIngredient(draft, 1);
  draft = updateIngredient(draft, 1, 0, { quantity: 3, definition: definitionReference({ name: "lemon" }) });
  return draft;
}

// The bulk-add path after the review step (M17.5): a reviewed line only
// commits a structured row when its definition resolved, and a declined one falls
// back to the text-only row bulk add used to produce for every line.
const flourRow = makeDefinitionRow("flour");

function reviewOf(line: string): ReviewRow<typeof gram, typeof flourRow> {
  return reviewRows([line], { units, definitions: [flourRow] })[0]!;
}

describe("reviewedIngredient", () => {
  test("a matched line commits quantity, unit, ingredient and the raw line", () => {
    const row = reviewOf("200 g flour, sifted");
    const ingredient = reviewedIngredient(rowCommit(row), new Map(), new Map());
    expect(ingredient).toMatchObject({ quantity: 200, note: "sifted", originalText: "200 g flour, sifted" });
    expect(ingredient.unit?.name).toBe("gram");
    expect(ingredient.definition?.name).toBe("flour");
    expect(ingredient.id).toMatch(UUID);
  });

  test("an approved ingredient is taken from the created map, keyed by the approved name", () => {
    const almond = { ...flourRow, id: "22222222-2222-4222-8222-222222222222", name: "Almond Meal" };
    const row = reviewOf("100 g almond meal");
    const approved = { ...row, definition: { kind: "create" as const, name: row.definitionText } };
    const ingredient = reviewedIngredient(rowCommit(approved), new Map([["almond meal", almond]]), new Map());
    expect(ingredient.definition?.id).toBe(almond.id);
    expect(isTextOnly(ingredient)).toBe(false);
  });

  test("declining the ingredient leaves a text-only row holding the pasted line", () => {
    const row = reviewOf("100 g almond meal");
    expect(row.definition.kind).toBe("none");
    const ingredient = reviewedIngredient(rowCommit(row), new Map(), new Map());
    expect(ingredient).toMatchObject({ quantity: null, unit: null, definition: null, note: "", fixed: false, originalText: "100 g almond meal" });
    expect(isTextOnly(ingredient)).toBe(true);
  });

  test("an approved ingredient whose creation is missing falls back to text only rather than inventing a reference", () => {
    const row = reviewOf("100 g almond meal");
    const approved = { ...row, definition: { kind: "create" as const, name: row.definitionText } };
    expect(isTextOnly(reviewedIngredient(rowCommit(approved), new Map(), new Map()))).toBe(true);
  });

  test("a declined unit leaves a structured row with no unit", () => {
    const row = reviewOf("2 sprigs flour");
    expect(row.unitText).toBe("sprigs");
    const ingredient = reviewedIngredient(rowCommit(row), new Map(), new Map());
    expect(ingredient).toMatchObject({ quantity: 2, unit: null });
    expect(ingredient.definition?.name).toBe("flour");
  });
});

describe("addReviewedIngredients", () => {
  test("appends one row per reviewed line, in order, to the named component only", () => {
    const draft = tart();
    const rows = reviewRows(["200 g flour", "a pinch of pixie dust"], { units, definitions: [flourRow] });
    const next = addReviewedIngredients(draft, 1, rows.map(rowCommit), new Map(), new Map());
    expect(next.parts[1]!.ingredients).toHaveLength(3);
    expect(next.parts[1]!.ingredients[1]).toMatchObject({ quantity: 200, originalText: "200 g flour" });
    expect(next.parts[1]!.ingredients[2]).toMatchObject({ originalText: "a pinch of pixie dust", definition: null, quantity: null });
    expect(isTextOnly(next.parts[1]!.ingredients[2]!)).toBe(true);
    expect(next.parts[0]).toBe(draft.parts[0]);
    expect(draft.parts[1]!.ingredients).toHaveLength(1);
  });

  test("no rows, or an out-of-range component, returns an unchanged copy", () => {
    const draft = tart();
    const rows = reviewRows(["x"], { units, definitions: [flourRow] }).map(rowCommit);
    for (const next of [addReviewedIngredients(draft, 0, [], new Map(), new Map()), addReviewedIngredients(draft, 5, rows, new Map(), new Map())]) {
      expect(next.parts).toEqual(draft.parts);
      expect(next.parts).not.toBe(draft.parts);
    }
  });

  test("the result still validates", () => {
    const rows = reviewRows(["200 g flour", "salt to taste"], { units, definitions: [flourRow] }).map(rowCommit);
    const draft = addReviewedIngredients({ ...emptyDraft(), name: "Toast" }, 0, rows, new Map(), new Map());
    expect(validateDraft(draft).ok).toBe(true);
  });
});

describe("parseRowFor", () => {
  test("parses a line the same way bulk add's reviewRows does, for one row", () => {
    const row = parseRowFor("200 g flour, sifted", { units, definitions: [flourRow] }, "row-1");
    expect(row).toEqual({ ...reviewOf("200 g flour, sifted"), key: "row-1" });
  });

  test("an unmatched ingredient proposes a name to create, declined by default", () => {
    const row = parseRowFor("100 g almond meal", { units, definitions: [flourRow] }, "row-2");
    expect(row.definition).toEqual({ kind: "none" });
    expect(row.definitionText).toBe("almond meal");
  });
});

describe("parsedRowPatch", () => {
  test("a matched row patches quantity, unit, ingredient and note; originalText is never in it", () => {
    const row = reviewOf("200 g flour, sifted");
    const patch = parsedRowPatch(row, new Map(), new Map());
    expect(patch).toEqual({ quantity: 200, quantityMax: null, fixed: false, note: "sifted", unit: gram, definition: definitionReference(flourRow) });
    expect(patch).not.toHaveProperty("originalText");
  });

  test("a declined ingredient leaves nothing to apply", () => {
    const row = reviewOf("100 g almond meal");
    expect(row.definition).toEqual({ kind: "none" });
    expect(parsedRowPatch(row, new Map(), new Map())).toBeNull();
  });

  test("an approved creation is taken from the created map, keyed by the approved name", () => {
    const almond = { ...flourRow, id: "22222222-2222-4222-8222-222222222222", name: "Almond Meal" };
    const row = reviewOf("100 g almond meal");
    const approved = { ...row, definition: { kind: "create" as const, name: row.definitionText } };
    const patch = parsedRowPatch(approved, new Map([["almond meal", almond]]), new Map());
    expect(patch?.definition?.id).toBe(almond.id);
  });

  test("an approved creation missing from the map leaves nothing to apply, rather than inventing a reference", () => {
    const row = reviewOf("100 g almond meal");
    const approved = { ...row, definition: { kind: "create" as const, name: row.definitionText } };
    expect(parsedRowPatch(approved, new Map(), new Map())).toBeNull();
  });

  test("a declined unit still patches a structured row, just with no unit", () => {
    const row = reviewOf("2 sprigs flour");
    expect(row.unitText).toBe("sprigs");
    const patch = parsedRowPatch(row, new Map(), new Map());
    expect(patch).toMatchObject({ quantity: 2, unit: null });
    expect(patch?.definition?.name).toBe("flour");
  });
});
