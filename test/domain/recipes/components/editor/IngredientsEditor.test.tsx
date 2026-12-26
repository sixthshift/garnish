// The ingredients editor on both layouts: its rows, the paste box and its
// review, a row's fields, and what it writes saved and read back. The draft it
// edits is test/domain/recipes/draft/'s.
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { listDefinitions } from "../../../../../src/api/rpc/ingredientDefinitions";
import { createRecipe, getRecipe } from "../../../../../src/api/rpc/recipes";
import { BulkInlinePanel } from "../../../../../src/components/ui/bulk/BulkInlinePanel";
import definitionRepo from "../../../../../src/db/models/ingredientDefinition/repo";
import { EMPTY_INGREDIENT_SUMMARY, IngredientFields, type IngredientFieldsProps } from "../../../../../src/domain/recipes/components/editor/IngredientFields";
import { INGREDIENT_DRAG_GROUP, IngredientsEditor } from "../../../../../src/domain/recipes/components/editor/IngredientsEditor";
import { confirmReviewedIngredients, ingredientReview } from "../../../../../src/domain/recipes/components/editor/ingredientReview";
import {
  addIngredient,
  addPart,
  type DraftIngredient,
  type DraftPart,
  definitionReference,
  emptyDraft,
  type IngredientReview,
  isTextOnly,
  moveIngredient,
  newIngredient,
  parsedRowPatch,
  parseRowFor,
  type RecipeDraft,
  renamePart,
  unitReference,
  updateIngredient,
  validateDraft,
} from "../../../../../src/domain/recipes/draft";
import { pendingCreations } from "../../../../../src/domain/recipes/ingredient";
import type { Layout } from "../../../../../src/lib/layout";
import { LayoutContext } from "../../../../../src/lib/useLayout";
import { makeDefinitionRow, makeUnit } from "../../../../helpers/recipe";
import { callServerFn, useTempDataDir } from "../../../../helpers/server";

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

/** Two components, Pastry (two rows) and Filling (one row), built with the helpers. */
/** Render as a desktop draws it (the fields on one line, under one header), or as a phone does. */
function render(node: ReactNode, layout: Layout = "desktop"): string {
  return renderToString(<LayoutContext value={layout}>{node}</LayoutContext>);
}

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

/** The opening tag of the control carrying `label`. */
function tagWithLabel(html: string, label: string): string {
  const match = html.match(new RegExp(`<(?:button|input)[^>]*aria-label="${label}"[^>]*>`));
  if (!match) throw new Error(`no control labelled ${label}`);
  return match[0];
}

// The bulk-add path after the review step (M17.5): a reviewed line only
// commits a structured row when its definition resolved, and a declined one falls
// back to the text-only row bulk add used to produce for every line.
const flourRow = makeDefinitionRow("flour");

describe("IngredientsEditor", () => {
  test("has a Bulk add button beside Add ingredient, and the sheet is closed by default", () => {
    const html = render(<IngredientsEditor draft={tart()} pi={0} units={units} onChange={() => {}} />);
    expect(html).toContain(">Bulk add<");
    expect(html).toContain(">Add ingredient<");
    expect(html).not.toContain('role="dialog"');
  });

  test("each row has a drag handle and the list joins the shared drag group", () => {
    const draft = tart();
    const html = render(<IngredientsEditor draft={draft} pi={0} units={units} onChange={() => {}} />);
    expect(html).toContain(`data-reorder-group="${INGREDIENT_DRAG_GROUP}"`);
    expect(html.match(/aria-label="Drag ingredient \d"/g)).toHaveLength(2);
    // Each row's ⋯ (Fixed, Text only, Move to, and the moves on a narrow list) survives alongside the handle.
    expect(html.match(/aria-label="Ingredient \d actions"/g)).toHaveLength(2);
  });

  test("a desktop reads each line back as the recipe page shows it, a button that opens it in place; the rest is in the row's menu", () => {
    const html = render(<IngredientsEditor draft={tart()} pi={0} units={units} onChange={() => {}} />);
    expect(html).toContain(">Add ingredient<");
    expect(html.match(/aria-label="Edit ingredient \d"/g)).toHaveLength(2);
    expect(html).toContain('data-read-amount="">200 g</span> <strong class="font-semibold text-fg-strong">flour</strong>');
    // Closed, so none of the line's fields is drawn until it is opened.
    expect(html).not.toContain("Ingredient 1 quantity");
    expect(html).not.toContain("data-inline-fields");
    expect(tagWithLabel(html, "Ingredient 1 actions")).toContain('aria-haspopup="menu"');
    // Reorder and remove controls per row; the definition list does not query on the server.
    expect(html.match(/aria-label="Move ingredient \d up"/g)).toHaveLength(2);
    expect(html.match(/aria-label="Remove ingredient \d"/g)).toHaveLength(2);
    expect(html).not.toContain('role="listbox"');
  });

  test("a text-only row reads back as its own words, kept as text", () => {
    const draft = updateIngredient(addIngredient({ ...emptyDraft(), name: "Toast" }, 0), 0, 0, { originalText: "a pinch of salt" });
    const html = render(<IngredientsEditor draft={draft} pi={0} units={units} onChange={() => {}} />);
    expect(html).toContain('data-mode="text"');
    expect(html).toMatch(/data-read="text"[^>]*>a pinch of salt/);
    expect(html).toContain("as text");
    expect(html).not.toContain("Ingredient 1 quantity");
  });

  test("an empty component offers the textarea; disabled disables the lines and the add button; a line with an error stays open on it", () => {
    const empty = render(<IngredientsEditor draft={emptyDraft()} pi={0} units={units} onChange={() => {}} />);
    expect(empty).not.toContain("No ingredients yet");
    expect(empty).toContain("One ingredient per line");

    const html = render(
      <IngredientsEditor draft={tart()} pi={0} units={units} onChange={() => {}} disabled errors={{ "parts.0.ingredients.1.quantity": "Too small" }} />
    );
    expect(tagWithLabel(html, "Edit ingredient 1")).toContain('disabled=""');
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Add ingredient</);
    // The line Save found wrong is open, its error beside the field; the other stays read back.
    expect(tagWithLabel(html, "Ingredient 2 quantity")).toContain('aria-invalid="true"');
    expect(tagWithLabel(html, "Ingredient 2 quantity")).toContain('disabled=""');
    expect(html).not.toContain("Ingredient 1 quantity");
    expect(html).toContain('role="alert"');
    expect(html).toContain("Too small");
  });

  test("an unknown component index renders nothing", () => {
    expect(render(<IngredientsEditor draft={emptyDraft()} pi={3} units={units} onChange={() => {}} />)).toBe("");
  });
});

// M27.2: entry is text first. An empty list is a textarea, Add runs the same
// review the sheet runs but in place, and Confirm lands the rows through the
// same `confirmReviewedIngredients` — so a declined definition still lands text-only.
describe("Text-first ingredients (M27.2)", () => {
  /** The very review the editor hands both the sheet and the inline panel. */
  const inlineReview = (confirm: (rows: IngredientReview[]) => void | Promise<void> = () => {}) =>
    ingredientReview({ units, definitions: [flourRow], confirm });

  test("empty: the list renders a textarea, one ingredient per line, and no structured row", () => {
    const html = render(<IngredientsEditor draft={emptyDraft()} pi={0} units={units} onChange={() => {}} />);
    expect(html).not.toContain("No ingredients yet");
    expect(html).toContain('aria-label="New ingredients"');
    expect(html).toContain("One ingredient per line");
    expect(html).toContain(">Add<");
    expect(html).not.toContain("Ingredient 1 quantity");
    expect(html).not.toContain("Ingredient 1 name");
    // Bulk add stays in the header, and so does Add ingredient for a single row.
    expect(html).toContain(">Bulk add<");
    expect(html).toContain(">Add ingredient<");
  });

  test("reviewing: the textarea is replaced by the rows the sheet shows, with Back and Confirm", () => {
    const review = inlineReview();
    const rows = review.rows(["200 g flour", "100 g almond meal"]);
    const html = renderToString(
      <BulkInlinePanel
        itemName="ingredient"
        review={review}
        text="200 g flour\n100 g almond meal"
        rows={rows}
        onTextChange={() => {}}
        onRowsChange={() => {}}
        onAdvance={() => {}}
        onBack={() => {}}
      />
    );
    expect(html).not.toContain("One ingredient per line");
    expect(html).toContain("2 ingredients to review");
    expect(html).toContain("Nothing is created until you press Confirm.");
    expect(html).toContain(">Back<");
    expect(html).toContain(">Confirm<");
    // The review rows themselves: line 1 matched outright, line 2 offers to create its unknown definition.
    expect(html).toContain('data-status="matched"');
    expect(html).toContain('data-status="review"');
    expect(html).toContain('aria-label="Line 2 ingredient"');
    expect(html).toContain("“almond meal” isn’t one of your ingredients");
    expect(html).toContain("flour");
  });

  test("populated: the textarea is gone and the structured rows are back", () => {
    const html = render(<IngredientsEditor draft={tart()} pi={0} units={units} onChange={() => {}} />);
    expect(html).not.toContain("One ingredient per line");
    expect(html).not.toContain('aria-label="New ingredients"');
    expect(html).toContain('aria-label="Edit ingredient 1"');
    expect(html).toContain(">Bulk add<");
  });

  test("Confirm lands a declined ingredient as a text-only row holding the pasted line", async () => {
    const draft = { ...emptyDraft(), name: "Toast" };
    let landed: RecipeDraft | null = null;
    const review = inlineReview(async (rows) => {
      landed = await confirmReviewedIngredients(rows, draft, 0);
    });
    const rows = review.rows(["200 g flour", "100 g almond meal"]);
    // Nothing is approved by default, so the unknown definition creates nothing.
    expect(rows[1]!.definition.kind).toBe("none");
    expect(pendingCreations(rows)).toEqual({ definitions: [], units: [] });

    await review.confirm(rows);
    const ingredients = landed!.parts[0]!.ingredients;
    expect(ingredients).toHaveLength(2);
    expect(ingredients[0]).toMatchObject({ quantity: 200, originalText: "200 g flour" });
    expect(ingredients[0]!.definition?.name).toBe("flour");
    expect(ingredients[1]).toMatchObject({ quantity: null, unit: null, definition: null, originalText: "100 g almond meal" });
    expect(isTextOnly(ingredients[1]!)).toBe(true);
    expect(validateDraft(landed!).ok).toBe(true);
  });
});

describe("Check: null quantity and text-only rows save", () => {
  useTempDataDir();

  test("three rows round-trip through createRecipe and getRecipe, and the new ingredient is created", async () => {
    let draft: RecipeDraft = { ...emptyDraft(), name: "Seasoned toast" };
    draft = addIngredient(draft, 0);
    draft = updateIngredient(draft, 0, 0, { quantity: 2, unit: unitReference("slice"), definition: definitionReference({ name: "bread" }), note: "thick" });
    draft = addIngredient(draft, 0);
    draft = updateIngredient(draft, 0, 1, { quantity: null, definition: definitionReference({ name: "butter" }), note: "to taste" });
    draft = addIngredient(draft, 0);
    draft = updateIngredient(draft, 0, 2, { originalText: "a pinch of flaky salt" });
    const rows = (draft.parts[0] as DraftPart).ingredients;
    expect(rows.map(isTextOnly)).toEqual([false, false, true]);

    const parsed = validateDraft(draft);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const created = await callServerFn(createRecipe, parsed.data);
    const fetched = await callServerFn(getRecipe, { slug: created.slug });
    expect(fetched).toEqual(created);
    const [bread, butter, salt] = fetched.parts[0]!.ingredients;
    expect(fetched.parts[0]!.ingredients).toHaveLength(3);

    // Normal row: quantity, unit and definition resolved to stored rows.
    expect(bread).toMatchObject({ quantity: 2, note: "thick", originalText: "", fixed: false });
    expect(bread!.unit).toMatchObject({ name: "slice" });
    expect(bread!.definition).toMatchObject({ name: "bread" });

    // Null quantity survives as null, not 0, and its definition is there.
    expect(butter!.quantity).toBeNull();
    expect(butter!.unit).toBeNull();
    expect(butter!.definition).toMatchObject({ name: "butter" });
    expect(butter!.note).toBe("to taste");

    // Text-only row: no definition, originalText preserved.
    expect(salt).toMatchObject({ quantity: null, unit: null, definition: null, originalText: "a pinch of flaky salt", note: "" });

    // The definitions the rows named were created on save, once each, with the server's own ids.
    const definitions = await callServerFn(listDefinitions, {});
    expect(definitions.map((f) => f.name).sort()).toEqual(["bread", "butter"]);
    expect(bread!.definition!.id).toBe(definitions.find((f) => f.name === "bread")!.id);
    expect(bread!.definition!.id).not.toBe(rows[0]!.definition!.id);
  });

  test("a row moved to another component saves there", async () => {
    let draft = addPart({ ...emptyDraft(), name: "Two part" }, "Sauce");
    draft = addIngredient(draft, 0);
    draft = updateIngredient(draft, 0, 0, { quantity: 1, definition: definitionReference({ name: "onion" }) });
    draft = moveIngredient(draft, 0, 0, 1);
    const parsed = validateDraft(draft);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const created = await callServerFn(createRecipe, parsed.data);
    const fetched = await callServerFn(getRecipe, { slug: created.slug });
    expect(fetched.parts[0]!.ingredients).toEqual([]);
    expect(fetched.parts[1]!.ingredients).toHaveLength(1);
    expect(fetched.parts[1]!.ingredients[0]!.definition).toMatchObject({ name: "onion" });
  });
});

// --- M13.2 phone rows -------------------------------------------------------

/** The first element in `node` carrying `aria-label`, without rendering it. `IngredientFields` has no hooks, so its tree can be walked directly. */
function elementWithLabel(node: ReactNode, label: string): ReactElement<Record<string, any>> {
  const found = search(node);
  if (!found) throw new Error(`no element labelled ${label}`);
  return found;

  function search(current: ReactNode): ReactElement<Record<string, any>> | null {
    if (Array.isArray(current)) {
      for (const child of current) {
        const hit = search(child as ReactNode);
        if (hit) return hit;
      }
      return null;
    }
    if (!isValidElement(current)) return null;
    const props = current.props as Record<string, unknown>;
    if (props["aria-label"] === label) return current as ReactElement<Record<string, any>>;
    return search(props.children as ReactNode);
  }
}

/** The props `IngredientEditRow` hands `IngredientFields`, for row `ii` of part 0. */
function fieldProps(draft: RecipeDraft, ii: number, onPatch: (patch: Partial<DraftIngredient>) => void): IngredientFieldsProps {
  const ingredient = draft.parts[0]!.ingredients[ii]!;
  return {
    ingredient,
    path: `parts.0.ingredients.${ii}`,
    label: `Ingredient ${ii + 1}`,
    units,
    errors: {},
    textOnly: isTextOnly(ingredient),
    quantityDraft: null,
    unitText: ingredient.unit?.name ?? "",
    definitionText: ingredient.definition?.name ?? "",
    definitionRows: [],
    onPatch,
    onQuantityText: () => {},
    onUnitText: () => {},
    onUnitBlur: () => {},
    onDefinitionText: () => {},
    onDefinitionFocus: () => {},
    onDefinitionBlur: () => {},
  };
}

describe("IngredientsEditor at both widths", () => {
  test("a phone gets a one-line summary with a chevron, read apart; a desktop the same line, opening in place", () => {
    const html = render(<IngredientsEditor draft={tart()} pi={0} units={units} onChange={() => {}} />, "mobile");

    // Phone: one tappable line per row, and no inline fields.
    const summary = html.match(/<button[^>]*aria-label="Edit ingredient 1"[^>]*>/)?.[0] ?? "";
    expect(summary).toContain('aria-expanded="false"');
    // How garnish read each line: the amount as a chip, the definition in bold, the note quieter, and a row with no definition yet says so.
    expect(html).toContain('data-read-amount="">200 g</span> <strong class="font-semibold text-fg-strong">flour</strong>');
    expect(html).toContain('data-read-amount="">1 cup</span>');
    expect(html).toContain("no ingredient yet");
    expect(html).toMatch(/>, <!-- -->cold</);
    expect(html.match(/aria-label="Edit ingredient \d"/g)).toHaveLength(2);
    expect(html).toContain("m9 18 6-6-6-6");
    expect(html).not.toContain("data-inline-fields");
    expect(html).not.toContain('role="dialog"');

    // Desktop: the same read line, no chevron, closed until clicked; no sheet.
    const wide = render(<IngredientsEditor draft={tart()} pi={0} units={units} onChange={() => {}} />);
    expect(wide.match(/aria-label="Edit ingredient \d"/g)).toHaveLength(2);
    expect(wide).toContain('data-read-amount="">200 g</span>');
    expect(wide).not.toContain("data-inline-fields");
    expect(wide).not.toContain("m9 18 6-6-6-6");
    expect(wide).not.toContain('role="dialog"');
  });

  test("an empty row's summary reads as new, and a text-only row shows its raw line", () => {
    const blank = render(<IngredientsEditor draft={addIngredient(emptyDraft(), 0)} pi={0} units={units} onChange={() => {}} />, "mobile");
    expect(blank).toContain(`>${EMPTY_INGREDIENT_SUMMARY}<`);

    const text = updateIngredient(addIngredient(emptyDraft(), 0), 0, 0, { originalText: "a pinch of salt" });
    const html = render(<IngredientsEditor draft={text} pi={0} units={units} onChange={() => {}} />, "mobile");
    expect(html).toMatch(/aria-label="Edit ingredient 1"/);
    expect(html).toContain(">a pinch of salt<");
  });

  test("a parsed row reads back as its formatted line, not the raw original text, at both widths (M13.6)", () => {
    const draft = updateIngredient(tart(), 0, 0, { originalText: "200g plain flour" });
    for (const layout of ["desktop", "mobile"] as const) {
      const html = render(<IngredientsEditor draft={draft} pi={0} units={units} onChange={() => {}} />, layout);
      const summary = html.match(/<button[^>]*aria-label="Edit ingredient 1"[^>]*>[\s\S]*?<\/button>/)?.[0] ?? "";
      expect(summary).toContain(">200 g</span>");
      expect(summary).toContain(">flour</strong>");
      expect(summary).not.toContain("200g plain flour");
    }
  });
});

describe("the phone sheet's fields", () => {
  test("hold the same controls plus a read-only original text line", () => {
    const draft = updateIngredient(tart(), 0, 0, { originalText: "200g plain flour" });
    const html = renderToString(<IngredientFields {...fieldProps(draft, 0, () => {})} showOriginalText />);
    expect(tagWithLabel(html, "Ingredient 1 quantity")).toContain('value="200"');
    expect(tagWithLabel(html, "Ingredient 1 unit")).toContain('value="gram"');
    expect(tagWithLabel(html, "Ingredient 1 name")).toContain('value="flour"');
    expect(html).toContain("Original text");
    expect(html).toContain("200g plain flour");
    // Read only: the raw line is not an input.
    expect(html).not.toContain('name="parts.0.ingredients.0.originalText"');
  });

  test("a row with no original text says so, and a text-only row edits the line instead", () => {
    const plain = renderToString(<IngredientFields {...fieldProps(tart(), 0, () => {})} showOriginalText />);
    expect(plain).toContain("—");

    const text = updateIngredient(addIngredient(emptyDraft(), 0), 0, 0, { originalText: "a pinch of salt" });
    const html = renderToString(<IngredientFields {...fieldProps(text, 0, () => {})} showOriginalText />);
    expect(tagWithLabel(html, "Ingredient 1 text")).toContain('value="a pinch of salt"');
    expect(html).not.toContain("Original text");
  });

  test("editing in the sheet saves back into the draft", () => {
    const draft = tart();
    let next: RecipeDraft | null = null;
    const tree = IngredientFields({
      ...fieldProps(draft, 1, (patch) => {
        next = updateIngredient(draft, 0, 1, patch);
      }),
      showOriginalText: true,
    });

    elementWithLabel(tree, "Ingredient 2 quantity").props.onChange({ target: { value: "1 1/2" } });
    expect(next!.parts[0]!.ingredients[1]!.quantity).toBe(1.5);
    expect(draft.parts[0]!.ingredients[1]!.quantity).toBe(1);

    elementWithLabel(tree, "Ingredient 2 note").props.onChange({ target: { value: "chilled" } });
    expect(next!.parts[0]!.ingredients[1]!.note).toBe("chilled");

    elementWithLabel(tree, "Ingredient 2 fixed").props.onCheckedChange(true);
    expect(next!.parts[0]!.ingredients[1]!.fixed).toBe(true);

    elementWithLabel(tree, "Ingredient 2 unit").props.onSubmit("handful");
    expect(next!.parts[0]!.ingredients[1]!.unit).toMatchObject({ name: "handful" });

    elementWithLabel(tree, "Ingredient 2 name").props.onSubmit("butter");
    expect(next!.parts[0]!.ingredients[1]!.definition).toMatchObject({ name: "butter" });
    expect(validateDraft(next!).ok).toBe(true);
  });
});

describe("the fields of one row", () => {
  test("stacked (the sheets), a parsed row's original text stays out unless asked for", () => {
    const draft = updateIngredient(tart(), 0, 0, { originalText: "200g plain flour" });
    const html = renderToString(<IngredientFields {...fieldProps(draft, 0, () => {})} />);
    expect(html).not.toContain("200g plain flour");
  });
});

// --- M17.6 Parse a single row ------------------------------------------------
//
// A text-only row's `originalText` gets the same treatment a pasted line
// does (M17.5): parsed, reviewed, and only ever applied once approved. Two
// pure functions carry the logic — `parseRowFor` (parse + wrap as a review
// row) and `parsedRowPatch` (the review's decision as a patch onto the row it
// came from) — so "fills the draft, leaves originalText intact" is checked
// without a DOM. The two placements (row menu inline, plain button in the
// phone sheet) are checked as markup, the same way `SortMenu`/`Menu` are
// (no jsdom in this project's vitest config).

/** A text-only row holding `text` as the sole ingredient of a fresh draft's first component. */
function textOnlyDraft(text: string): RecipeDraft {
  return updateIngredient(addIngredient({ ...emptyDraft(), name: "Toast" }, 0), 0, 0, { originalText: text });
}

describe("Check: parsing a saved row (M17.6)", () => {
  useTempDataDir();

  test("a matched parse fills the draft row and leaves originalText intact", () => {
    const draft = textOnlyDraft("200 g flour, sifted");
    const before = draft.parts[0]!.ingredients[0]!;
    const parsed = parseRowFor(before.originalText ?? "", { units, definitions: [flourRow] }, before.id ?? "row");
    expect(parsed.definition).toEqual({ kind: "existing", row: flourRow });

    const patch = parsedRowPatch(parsed, new Map(), new Map());
    expect(patch).not.toBeNull();
    expect(patch).not.toHaveProperty("originalText");

    const after = updateIngredient(draft, 0, 0, patch!).parts[0]!.ingredients[0]!;
    expect(after.originalText).toBe("200 g flour, sifted");
    expect(after.quantity).toBe(200);
    expect(after.note).toBe("sifted");
    expect(after.unit?.name).toBe("gram");
    expect(after.definition?.name).toBe("flour");
    expect(isTextOnly(after)).toBe(false);
  });

  test("declining an unknown ingredient leaves the row exactly as it was", () => {
    const draft = textOnlyDraft("100 g almond meal");
    const before = draft.parts[0]!.ingredients[0]!;
    const parsed = parseRowFor(before.originalText ?? "", { units, definitions: [flourRow] }, before.id ?? "row");
    expect(parsed.definition).toEqual({ kind: "none" });
    expect(parsedRowPatch(parsed, new Map(), new Map())).toBeNull();
    // Nothing to apply: the row is untouched, still text only.
    expect(draft.parts[0]!.ingredients[0]).toEqual(before);
    expect(isTextOnly(before)).toBe(true);
  });

  test("an approved creation is made only from the confirmed name, and originalText survives it", async () => {
    const draft = textOnlyDraft("100 g almond meal");
    const before = draft.parts[0]!.ingredients[0]!;
    const parsed = parseRowFor(before.originalText ?? "", { units, definitions: [] }, before.id ?? "row");
    const approved = { ...parsed, definition: { kind: "create" as const, name: parsed.definitionText } };
    const pending = pendingCreations([approved]);
    expect(pending).toEqual({ definitions: ["almond meal"], units: [] });

    const created = definitionRepo.findOrCreate(pending.definitions[0]!);
    const patch = parsedRowPatch(approved, new Map([[pending.definitions[0]!.toLowerCase(), created]]), new Map());
    const after = updateIngredient(draft, 0, 0, patch!).parts[0]!.ingredients[0]!;
    expect(after.originalText).toBe("100 g almond meal");
    expect(after.definition?.name).toBe("almond meal");
    expect(isTextOnly(after)).toBe(false);
  });
});

describe("the Parse action (M17.6)", () => {
  const noopParse = { review: null, busy: false, error: null, onStart: () => {}, onChange: () => {}, onCancel: () => {}, onConfirm: () => {} };

  test("the phone sheet (showOriginalText) renders the trigger as a plain button", () => {
    const draft = textOnlyDraft("3 lemons");
    const html = renderToString(<IngredientFields {...fieldProps(draft, 0, () => {})} parse={noopParse} showOriginalText />);
    expect(html).toContain('aria-label="Ingredient 1 parse"');
    expect(html).toContain(">Parse<");
    expect(html).not.toContain('aria-label="Ingredient 1 actions"');
  });

  test("a structured row never shows Parse, even if the caller supplies it", () => {
    const html = renderToString(<IngredientFields {...fieldProps(tart(), 0, () => {})} parse={noopParse} showOriginalText />);
    expect(html).not.toContain("Parse");
  });

  test("pressing Parse in the sheet calls onStart", () => {
    const draft = textOnlyDraft("3 lemons");
    let started = false;
    const parse = {
      ...noopParse,
      onStart: () => {
        started = true;
      },
    };
    const tree = IngredientFields({ ...fieldProps(draft, 0, () => {}), parse, showOriginalText: true });
    elementWithLabel(tree, "Ingredient 1 parse").props.onClick();
    expect(started).toBe(true);
  });

  test("once a review is open, Apply and Cancel are plain buttons in both widths", () => {
    const draft = textOnlyDraft("3 lemons");
    const row = parseRowFor("3 lemons", { units, definitions: [flourRow] }, "row");
    let confirmed = false;
    let cancelled = false;
    const parse = {
      review: row,
      busy: false,
      error: null,
      onStart: () => {},
      onChange: () => {},
      onCancel: () => {
        cancelled = true;
      },
      onConfirm: () => {
        confirmed = true;
      },
    };
    const tree = IngredientFields({ ...fieldProps(draft, 0, () => {}), parse });
    elementWithLabel(tree, "Ingredient 1 parse apply").props.onClick();
    expect(confirmed).toBe(true);
    elementWithLabel(tree, "Ingredient 1 parse cancel").props.onClick();
    expect(cancelled).toBe(true);
  });
});

// --- M21.4 keyboard append --------------------------------------------------

describe("Enter on the row's last field (M21.4)", () => {
  /** A one-row draft: a structured row, plus a text-only one when asked. */
  function rows(textOnly = false): RecipeDraft {
    const base = emptyDraft();
    const row = textOnly ? { ...newIngredient(), originalText: "a pinch of salt" } : newIngredient();
    return { ...base, parts: [{ ...base.parts[0]!, ingredients: [row] }] };
  }

  /** Press Enter on the field labelled `label`, returning whether the form's default was prevented. */
  function pressEnter(props: IngredientFieldsProps, label: string, shiftKey = false): boolean {
    const field = elementWithLabel(IngredientFields({ ...props, showOriginalText: false }), label);
    let prevented = false;
    field.props.onKeyDown?.({ key: "Enter", shiftKey, preventDefault: () => (prevented = true) });
    return prevented;
  }

  test("a structured row's note takes Enter, and calls back once", () => {
    let calls = 0;
    const props = { ...fieldProps(rows(), 0, () => {}), onEnter: () => (calls += 1) };
    expect(pressEnter(props, "Ingredient 1 note")).toBe(true);
    expect(calls).toBe(1);
  });

  test("a text-only row's line takes it too", () => {
    let calls = 0;
    const props = { ...fieldProps(rows(true), 0, () => {}), onEnter: () => (calls += 1) };
    expect(pressEnter(props, "Ingredient 1 text")).toBe(true);
    expect(calls).toBe(1);
  });

  test("Shift+Enter is left alone, so the form's own behaviour is untouched", () => {
    let calls = 0;
    const props = { ...fieldProps(rows(), 0, () => {}), onEnter: () => (calls += 1) };
    expect(pressEnter(props, "Ingredient 1 note", true)).toBe(false);
    expect(calls).toBe(0);
  });

  test("no handler at all where the caller gave none", () => {
    const field = elementWithLabel(IngredientFields({ ...fieldProps(rows(), 0, () => {}), showOriginalText: false }), "Ingredient 1 note");
    expect(field.props.onKeyDown).toBeUndefined();
  });

  test("the last row appends and an earlier one moves on", () => {
    // The wiring itself is `rowEnter`, tested in test/lib/rowKeys.test.ts;
    // what matters here is that the editor appends to the right part.
    const draft = rows();
    const next = addIngredient(draft, 0);
    expect(next.parts[0]!.ingredients).toHaveLength(2);
    expect(next.parts[0]!.ingredients[0]).toEqual(draft.parts[0]!.ingredients[0]);
  });
});
