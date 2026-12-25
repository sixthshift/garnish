import { type DefinitionCandidate, parseIngredient, type ReviewRow, reviewRow, type UnitCandidate } from "../../../ingredient";
import type { MealieIngredient, MealieRecipe } from "./types";

/** A review row from a row Mealie already structured, matched against the vocabulary by name. Pure. */
export function reviewRowFromMealie<U extends UnitCandidate, F extends DefinitionCandidate>(
  row: MealieIngredient,
  key: string,
  vocabulary: { units: readonly U[]; definitions: readonly F[] }
): ReviewRow<U, F> {
  // Nothing structured to carry across: the line is all Mealie had, so it is
  // parsed like any other pasted line.
  if (row.food === "") return reviewRow(parseIngredient(row.originalText, vocabulary), key);

  const definition = matchDefinition(row.food, vocabulary.definitions);
  const unit = row.unit === "" ? null : matchUnit(row.unit, vocabulary.units);
  return {
    key,
    originalText: row.originalText,
    quantity: row.quantity,
    // Mealie has no range: its rows are one amount.
    quantityMax: null,
    fixed: false,
    note: row.note,
    unitText: unit === null ? row.unit : "",
    definitionText: definition === null ? row.food : "",
    unit: unit === null ? { kind: "none" } : { kind: "existing", row: unit },
    definition: definition === null ? { kind: "none" } : { kind: "existing", row: definition },
  };
}

const same = (a: string | null | undefined, b: string): boolean => (a ?? "").trim().toLowerCase() === b.trim().toLowerCase();

/** The definition of that name, by name, plural or alias. Pure. */
export function matchDefinition<F extends DefinitionCandidate>(name: string, definitions: readonly F[]): F | null {
  return (
    definitions.find(
      (definition) => same(definition.name, name) || same(definition.pluralName, name) || definition.aliases.some((alias) => same(alias, name))
    ) ?? null
  );
}

/** The unit of that name, by name, plural or abbreviation. Pure. */
export function matchUnit<U extends UnitCandidate>(name: string, units: readonly U[]): U | null {
  return units.find((unit) => same(unit.name, name) || same(unit.pluralName, name) || same(unit.abbreviation, name)) ?? null;
}

/**
 * Every row of a Mealie recipe as a review row, in part order — the same order
 * the parts' own lines are in, which is how the draft puts each row back on the
 * part it came from. Pure.
 */
export function reviewRowsFromMealie<U extends UnitCandidate, F extends DefinitionCandidate>(
  recipe: MealieRecipe,
  vocabulary: { units: readonly U[]; definitions: readonly F[] }
): { rows: ReviewRow<U, F>[] } {
  const rows: ReviewRow<U, F>[] = [];
  for (const part of recipe.parts) {
    for (const row of part.rows) rows.push(reviewRowFromMealie(row, String(rows.length), vocabulary));
  }
  return { rows };
}
