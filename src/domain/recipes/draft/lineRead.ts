// How garnish read an ingredient line, as a phone's editor shows it while it is
// typed: the amount and unit, the definition, the note, apart.
// A line typed into the box is read by the same parser bulk add reviews it
// with; a row already in the draft is read from its fields.

import { formatAmount, formatRange, inflectIngredient, parseIngredient } from "../ingredient";
import type { IngredientDefinitionRow, Unit } from "../reference";
import { displayIngredient } from "./ingredients";
import type { IngredientReview } from "./review";
import type { DraftIngredient } from "./types";

/**
 * One line as read. `read`: the amount and unit ("" for none), the definition, the
 * note, whether the amount is fixed, and whether the definition is one the library
 * already has. `text`: no definition could be read, and the line stays as written.
 */
export type LineRead = { kind: "read"; amount: string; definition: string; note: string; fixed: boolean; known: boolean } | { kind: "text"; text: string };

/** A draft row as read: its own fields, the way the recipe page words them. Null for a blank row. Pure. */
export function rowRead(ingredient: DraftIngredient): LineRead | null {
  const tokens = inflectIngredient(displayIngredient(ingredient));
  if (tokens.raw) return { kind: "text", text: tokens.text };
  if (tokens.definition === "" && tokens.quantity === "" && tokens.note === "") return null;
  return {
    kind: "read",
    amount: [tokens.quantity, tokens.unit].filter((part) => part !== "").join(" "),
    definition: tokens.definition,
    note: tokens.note,
    fixed: ingredient.fixed === true,
    known: Boolean(ingredient.definition),
  };
}

/**
 * A typed line as the parser reads it against the library: a matched unit
 * and definition by their names, an unmatched one by the words it would be created
 * from. A line with no words left for a definition is text. Pure.
 */
export function lineRead(line: string, vocabulary: { units: readonly Unit[]; definitions: readonly IngredientDefinitionRow[] }): LineRead {
  const parsed = parseIngredient(line, vocabulary);
  return parsedRead({
    originalText: parsed.originalText,
    quantity: parsed.quantity,
    quantityMax: parsed.quantityMax,
    fixed: parsed.fixed,
    note: parsed.note,
    unit: parsed.unit,
    unitText: parsed.unitText,
    definition: parsed.definition,
    definitionText: parsed.definitionText,
  });
}

/**
 * A line Check still asks about, as the parse proposed it: the unit and definition
 * it found, or the words it would create them from. Pure.
 */
export function reviewRead(row: IngredientReview): LineRead {
  return parsedRead({
    originalText: row.originalText,
    quantity: row.quantity,
    quantityMax: row.quantityMax,
    fixed: row.fixed,
    note: row.note,
    unit: row.unit.kind === "existing" ? row.unit.row : null,
    unitText: row.unit.kind === "create" ? row.unit.name : row.unitText,
    definition: row.definition.kind === "existing" ? row.definition.row : null,
    definitionText: row.definition.kind === "create" ? row.definition.name : row.definitionText,
  });
}

type Parsed = {
  originalText: string;
  quantity: number | null;
  quantityMax: number | null;
  fixed: boolean;
  note: string;
  unit: Unit | null;
  unitText: string;
  definition: IngredientDefinitionRow | null;
  definitionText: string;
};

function parsedRead(parsed: Parsed): LineRead {
  const definition = parsed.definition?.name ?? parsed.definitionText.trim();
  if (definition === "") return { kind: "text", text: parsed.originalText };
  const amount =
    parsed.unit !== null
      ? formatAmount(parsed.quantity, parsed.unit, parsed.quantityMax)
      : [formatRange(parsed.quantity, parsed.quantityMax), parsed.unitText.trim()].filter((part) => part !== "").join(" ");
  return {
    kind: "read",
    amount,
    definition,
    note: parsed.note,
    fixed: parsed.fixed,
    known: parsed.definition !== null,
  };
}
