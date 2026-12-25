import { type CommitRef, parseIngredient, type ReviewRow, type RowCommit, reviewRow, rowCommit } from "../ingredient";
import type { IngredientDefinition, IngredientDefinitionRow, Unit } from "../reference";
import { inRange, isTextOnly, newIngredient, updateIngredient, withIngredients } from "./ingredients";
import type { DraftIngredient, DraftPart, RecipeDraft } from "./types";
import { definitionReference } from "./vocabulary";

/** The review row type this component edits: units and definitions as the editor knows them. */
export type IngredientReview = ReviewRow<Unit, IngredientDefinitionRow>;

/**
 * One reviewed line as a draft row. `createdDefinitions`/`createdUnits` are
 * the rows Confirm found or created, keyed by the lowercased name that was
 * approved.
 *
 * A commit with no definition — declined, or never proposed — is a text-only row:
 * the raw line and nothing else, which is what declining "create" has to
 * leave behind. A definition that was approved but is missing from the map (the
 * creation failed) lands the same way rather than inventing a reference,
 * because a row is never worth more than the vocabulary behind it.
 * `originalText` is the pasted line either way. Pure apart from the row's id.
 */
export function reviewedIngredient(
  commit: RowCommit<Unit, IngredientDefinitionRow>,
  createdDefinitions: ReadonlyMap<string, IngredientDefinitionRow>,
  createdUnits: ReadonlyMap<string, Unit>
): DraftIngredient {
  const base = { ...newIngredient(), originalText: commit.originalText };
  const definition = resolveDefinition(commit.definition, createdDefinitions);
  if (commit.textOnly || definition === null) return base;
  return {
    ...base,
    quantity: commit.quantity,
    quantityMax: commit.quantityMax,
    fixed: commit.fixed,
    note: commit.note,
    unit: resolveUnit(commit.unit, createdUnits),
    definition,
    ...(commit.alternatives !== undefined && {
      // One with an ingredient that could not be made is no way to make the line.
      alternatives: commit.alternatives.flatMap(({ note, items }) => {
        const made = items.flatMap((item) => resolveDefinition(item.definition, createdDefinitions) ?? []);
        return made.length < items.length
          ? []
          : [{ note, items: items.map((item, i) => ({ quantity: item.quantity, unit: item.unit, definition: made[i]! })) }];
      }),
    }),
  };
}

export function resolveDefinition(ref: CommitRef<IngredientDefinitionRow>, created: ReadonlyMap<string, IngredientDefinitionRow>): IngredientDefinition | null {
  if (ref === null) return null;
  if (ref.kind === "existing") return definitionReference(ref.row);
  const row = created.get(ref.name.toLowerCase());
  return row === undefined ? null : definitionReference(row);
}

export function resolveUnit(ref: CommitRef<Unit>, created: ReadonlyMap<string, Unit>): Unit | null {
  if (ref === null) return null;
  if (ref.kind === "existing") return ref.row;
  return created.get(ref.name.toLowerCase()) ?? null;
}

/**
 * A saved row's `originalText`, parsed fresh against the current vocabulary
 * and turned into a review row — the same shape bulk add reviews a
 * pasted line with, so an unknown definition or unit still asks before anything is
 * created. `key` only needs to be stable for the life of the review; the row
 * keeps its own id regardless. Pure.
 */
export function parseRowFor(
  originalText: string,
  vocabulary: { units: readonly Unit[]; definitions: readonly IngredientDefinitionRow[] },
  key: string
): IngredientReview {
  return reviewRow(parseIngredient(originalText, vocabulary), key);
}

/**
 * What a parsed row's review applies to the row it came from: quantity,
 * unit, definition and note from the commit — never `originalText`, so the raw
 * line the row started with survives untouched whatever the parse decided.
 * A row whose definition is still undecided (declined, or never proposed) or whose
 * approved creation is missing from the map has nothing to apply: null,
 * meaning the row is left exactly as it was, text-only and all. Pure.
 */
export function parsedRowPatch(
  row: IngredientReview,
  createdDefinitions: ReadonlyMap<string, IngredientDefinitionRow>,
  createdUnits: ReadonlyMap<string, Unit>
): Partial<DraftIngredient> | null {
  const commit = rowCommit(row);
  const definition = resolveDefinition(commit.definition, createdDefinitions);
  if (commit.textOnly || definition === null) return null;
  return {
    quantity: commit.quantity,
    quantityMax: commit.quantityMax,
    fixed: commit.fixed,
    note: commit.note,
    unit: resolveUnit(commit.unit, createdUnits),
    definition,
  };
}

/**
 * The draft with one row appended per reviewed line, in order, to part
 * `pi`. What the bulk-add sheet's Add commits once the review step has run.
 * No rows, or an out-of-range `pi`, returns a copy unchanged. Pure apart from
 * the rows' ids.
 */
export function addReviewedIngredients(
  draft: RecipeDraft,
  pi: number,
  commits: readonly RowCommit<Unit, IngredientDefinitionRow>[],
  createdDefinitions: ReadonlyMap<string, IngredientDefinitionRow>,
  createdUnits: ReadonlyMap<string, Unit>
): RecipeDraft {
  if (!inRange(draft, pi) || commits.length === 0) return { ...draft, parts: draft.parts.slice() };
  const rows = commits.map((commit) => reviewedIngredient(commit, createdDefinitions, createdUnits));
  return withIngredients(draft, pi, [...draft.parts[pi]!.ingredients, ...rows]);
}

/** The positions of the rows Parse all would read: text-only rows that have a raw line. Pure. */
export function unparsedIndices(ingredients: readonly DraftIngredient[]): number[] {
  return ingredients.flatMap((row, index) => (isTextOnly(row) && (row.originalText ?? "").trim() !== "" ? [index] : []));
}

/**
 * Should the part offer Parse all? Only when it has rows, none of them has
 * resolved to a definition, and at least one has a raw line to read — the same
 * "nothing here is parsed" test Mealie's alert uses, narrowed to a part. A
 * part with one matched row has been looked at, so the banner goes away. Pure.
 */
export function needsParseAll(part: DraftPart): boolean {
  if (part.ingredients.length === 0) return false;
  if (part.ingredients.some((row) => row.definition)) return false;
  return unparsedIndices(part.ingredients).length > 0;
}

/**
 * Every unparsed row of `ingredients` read against the vocabulary, as review
 * rows keyed by the row's id (`#<index>` for one without), which is what
 * `applyParsedRows` patches by: the editor stays usable behind the sheet, so a
 * row deleted or moved meanwhile must not hand its parse to its neighbour. Pure.
 */
export function parseAllRows(
  ingredients: readonly DraftIngredient[],
  vocabulary: { units: readonly Unit[]; definitions: readonly IngredientDefinitionRow[] }
): IngredientReview[] {
  return unparsedIndices(ingredients).map((index) => parseRowFor(ingredients[index]!.originalText ?? "", vocabulary, ingredients[index]!.id ?? `#${index}`));
}

/**
 * The draft with each reviewed row applied to the row it came from in part
 * `pi`. A row whose definition is still undecided has nothing to apply and is left
 * exactly as it was, text-only and all. Pure.
 */
export function applyParsedRows(
  draft: RecipeDraft,
  pi: number,
  rows: readonly IngredientReview[],
  createdDefinitions: ReadonlyMap<string, IngredientDefinitionRow>,
  createdUnits: ReadonlyMap<string, Unit>
): RecipeDraft {
  let next = draft;
  const ingredients = draft.parts[pi]?.ingredients ?? [];
  for (const row of rows) {
    // By id where the row has one, so a row deleted or moved since the parse is found where it is now, or not at all.
    const index = row.key.startsWith("#") ? Number(row.key.slice(1)) : ingredients.findIndex((ingredient) => ingredient.id === row.key);
    const patch = parsedRowPatch(row, createdDefinitions, createdUnits);
    if (!Number.isInteger(index) || index < 0 || patch === null) continue;
    next = updateIngredient(next, pi, index, patch);
  }
  return next;
}
