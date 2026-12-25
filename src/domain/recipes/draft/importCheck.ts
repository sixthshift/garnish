// The import's read as the draft Check opens on: every
// line the library already knows is linked, a definition or unit the source named and
// the library lacks is a placeholder the save creates by name, and a line the
// parse could not settle stays as its raw text, waiting on the household.

import { randomUuid } from "../../../lib/id";
import { review, type ScrapedRecipe } from "../import";
import { pendingCreations, type RowCommit, rowCommit, rowStatus, singularDefinition } from "../ingredient";
import type { IngredientDefinitionRow, Tag, Unit } from "../reference";
import { isTextOnly } from "./ingredients";
import { type IngredientReview, parsedRowPatch } from "./review";
import { draftFromScraped } from "./scraped";
import type { DraftIngredient, RecipeDraft } from "./types";
import { unitReference } from "./vocabulary";

/** The lines Check still asks about, by the draft row's id: the parse that named what the library lacks. */
export type PendingLines = Readonly<Record<string, IngredientReview>>;

/**
 * A definition that exists only by name. The recipe repository finds or creates a
 * definition by name when the recipe is saved (`resolveDefinition`), so a placeholder
 * costs nothing until then and a cancelled import leaves nothing behind. A
 * plainly plural name is made singular, the line's word kept as its plural
 * (`singularDefinition`): "green peppercorns" is the definition "green peppercorn". Pure
 * apart from its id.
 */
export function placeholderDefinition(name: string): IngredientDefinitionRow {
  return {
    id: randomUuid(),
    ...singularDefinition(name),
    aliases: [],
    aisleId: null,
    recipeId: null,
    checkIn: null,
    lastGotAt: null,
    image: null,
    conversions: [],
  };
}

/**
 * The placeholders every `create` among `rows` needs, keyed by lowercased name
 * as `reviewedIngredient` reads them. `linked` names a definition that already
 * stands for a recipe here (a Tandoor export's nested recipe), used in place
 * of a placeholder. Pure apart from the ids.
 */
export function placeholders(
  rows: readonly IngredientReview[],
  linked: ReadonlyMap<string, IngredientDefinitionRow> = new Map()
): { definitions: Map<string, IngredientDefinitionRow>; units: Map<string, Unit> } {
  const pending = pendingCreations(rows);
  const definitions = new Map<string, IngredientDefinitionRow>();
  for (const name of pending.definitions) definitions.set(name.toLowerCase(), linked.get(name.toLowerCase()) ?? placeholderDefinition(name));
  const units = new Map<string, Unit>();
  for (const name of pending.units) units.set(name.toLowerCase(), unitReference(name));
  return { definitions, units };
}

/** A line committed as its raw text, whatever the parse made of it. Pure. */
function asText(row: IngredientReview): RowCommit<Unit, IngredientDefinitionRow> {
  return { textOnly: true, originalText: row.originalText, quantity: null, quantityMax: null, fixed: false, note: "", unit: null, definition: null };
}

export type ImportDraftOptions = {
  scraped: ScrapedRecipe;
  sourceUrl: string;
  /** The scraped lines read against the library, in part order. */
  rows: readonly IngredientReview[];
  knownTags?: readonly Tag[];
  /** Which step of its part each row was written under; only a Tandoor export knows. */
  rowSteps?: readonly number[] | null;
  /** Definitions standing for recipes already here, by lowercased name. */
  linked?: ReadonlyMap<string, IngredientDefinitionRow>;
  notes?: readonly { title: string; text: string }[];
  rating?: number | null;
  /** Nobody is asked line by line: a word read as a unit the library lacks ("large") stays in the note of a line whose definition is known, where Check would hold the line as text and ask. */
  keepUnitWords?: boolean;
};

/**
 * The draft Check opens on, and the lines it still asks about. A row the parse
 * settled goes in linked, with a placeholder for a definition or unit an export
 * names and the library lacks; a row the parse left undecided (a definition or a
 * unit named and not found) goes in as its raw text and is listed under its
 * draft id, so Check can offer Add, Pick or Text. `rowIds` is each row's draft
 * id, in the rows' order. Pure apart from the ids.
 */
export function importDraft(options: ImportDraftOptions): { draft: RecipeDraft; pending: PendingLines; rowIds: string[] } {
  const { scraped, sourceUrl, rows, knownTags = [], rowSteps = null, linked, notes, rating, keepUnitWords = false } = options;
  const undecided = rows.map((row) => rowStatus(row) === "review" && !(keepUnitWords && row.definition.kind !== "none"));
  const made = placeholders(
    rows.filter((_, index) => !undecided[index]),
    linked
  );
  const commits = rows.map((row, index) => (undecided[index] ? asText(row) : rowCommit(row)));
  const draft = draftFromScraped({
    scraped,
    sourceUrl,
    commits,
    createdDefinitions: made.definitions,
    createdUnits: made.units,
    knownTags,
    rowSteps: rowSteps ?? undefined,
    notes,
    rating,
  });
  // The draft's rows are the review's rows in the same order, part after part.
  const ids = draft.parts.flatMap((part) => part.ingredients.map((row) => row.id ?? ""));
  const pending: Record<string, IngredientReview> = {};
  rows.forEach((row, index) => {
    const id = ids[index];
    if (undecided[index] && id) pending[id] = row;
  });
  return { draft, pending, rowIds: ids };
}

/** What Check says a pending line names: the definition the library lacks, or the unit when the definition matched. Pure. */
export function pendingLabel(row: IngredientReview): string {
  if (row.definition.kind === "none") return `New ingredient: ${row.definitionText}`;
  return `New unit: ${row.unitText}`;
}

/**
 * Add on a pending line: everything the parse proposed is taken, a missing
 * definition or unit as a placeholder the save creates. Pure apart from the ids.
 */
export function addedAsNew(row: IngredientReview): Partial<DraftIngredient> | null {
  const accepted = review.acceptProposals(row);
  const made = placeholders([accepted]);
  return parsedRowPatch(accepted, made.definitions, made.units);
}

/** The draft with the row whose id is `id` patched, wherever it is. Unchanged when no row has that id. Pure. */
export function withIngredientPatched(draft: RecipeDraft, id: string, patch: Partial<DraftIngredient>): RecipeDraft {
  if (!draft.parts.some((part) => part.ingredients.some((row) => row.id === id))) return draft;
  return {
    ...draft,
    parts: draft.parts.map((part) => ({ ...part, ingredients: part.ingredients.map((row) => (row.id === id ? { ...row, ...patch } : row)) })),
  };
}

/** The pending lines still in the draft: a line removed while Check was open is no longer asked about. Pure. */
export function livePending(draft: RecipeDraft, pending: PendingLines): PendingLines {
  const ids = new Set(draft.parts.flatMap((part) => part.ingredients.map((row) => row.id ?? "")));
  return Object.fromEntries(Object.entries(pending).filter(([id]) => ids.has(id)));
}

/** "17 linked · 2 need a definition": the ingredient lines as Check counts them, the empty counts left out. Pure. */
export function checkStatus(draft: RecipeDraft, pending: PendingLines): string {
  const rows = draft.parts.flatMap((part) => part.ingredients);
  const linked = rows.filter((row) => row.definition).length;
  const asking = Object.keys(livePending(draft, pending)).length;
  const clauses = [linked > 0 ? `${linked} linked` : "", asking > 0 ? `${asking} ${asking === 1 ? "needs" : "need"} an ingredient` : ""].filter(
    (clause) => clause !== ""
  );
  return clauses.join(" · ");
}

/**
 * A line Check puts first on a phone, and why. `definition`
 * and `unit` are the pending lines, a definition or a unit the library lacks; `text`
 * is a line the read found no definition in at all, so it is kept as written.
 * Nothing else the import does is unsure of itself: a matched line is matched.
 */
export type CheckFlag = { id: string; kind: "definition" | "unit" | "text"; reason: string };

/** The rows of a draft with no definition read from them, by id: what Check opens on as text without asking. Pure. */
export function textLines(draft: RecipeDraft, pending: PendingLines): string[] {
  return draft.parts.flatMap((part) => part.ingredients.flatMap((row) => (row.id !== undefined && !(row.id in pending) && isTextOnly(row) ? [row.id] : [])));
}

/**
 * The lines still to check, in the draft's order: each pending line, and each
 * line the import kept as text that is still text and has not been passed as
 * right (`seen`). A line removed, or given a definition, is no longer asked about. Pure.
 */
export function linesToCheck(draft: RecipeDraft, pending: PendingLines, text: readonly string[], seen: ReadonlySet<string>): CheckFlag[] {
  const live = livePending(draft, pending);
  return draft.parts.flatMap((part) =>
    part.ingredients.flatMap((row): CheckFlag[] => {
      const id = row.id;
      if (id === undefined) return [];
      const asking = live[id];
      if (asking !== undefined) {
        return asking.definition.kind === "none"
          ? [{ id, kind: "definition", reason: `“${asking.definitionText}” isn't one of your ingredients yet` }]
          : [{ id, kind: "unit", reason: `“${asking.unitText}” isn't one of your units yet` }];
      }
      if (text.includes(id) && !seen.has(id) && isTextOnly(row))
        return [{ id, kind: "text", reason: "No ingredient was read from this line, so it is kept as written" }];
      return [];
    })
  );
}
