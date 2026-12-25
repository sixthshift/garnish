// Saving a read recipe with nobody to review it: its rows' proposals taken, the definitions and units they
// name matched or made, the draft validated and stored, and its picture kept. The whole-library import
// (library.ts) saves each recipe of an export this way; the MCP connector's import_recipe saves a page.

import definitions from "../../db/models/ingredientDefinition/repo";
import recipes from "../../db/models/recipe/repo";
import tags from "../../db/models/tag/repo";
import units from "../../db/models/unit/repo";
import { draftFromScraped, knownTagNames, validateDraft } from "../../domain/recipes/draft";
import { review, type ScrapedRecipe } from "../../domain/recipes/import";
import { pendingCreations, type ReviewRow, rowCommit, singularDefinition } from "../../domain/recipes/ingredient";
import type { ParsedRecipeInput, Recipe } from "../../domain/recipes/recipe";
import { type IngredientDefinitionRow, tagNamesFrom, type Unit } from "../../domain/recipes/reference";
import { sniffImage } from "../../lib/imageFile";
import { dataUrlFile } from "../../lib/images";
import { imageDir, storeImage } from "../core/images";
import { fetchImageBytes } from "./imageFetch";

/**
 * The household's definitions and units as a run of saves sees them. Shared across
 * the run and grown as it goes, so a definition one recipe made is matched, not made
 * again, by the next.
 */
export type SaveVocabulary = { definitions: IngredientDefinitionRow[]; units: Unit[] };

/** The definitions and units as they stand now, for a run of saves. */
export function currentVocabulary(): SaveVocabulary {
  return { definitions: definitions.list() as IngredientDefinitionRow[], units: units.list() };
}

/** A recipe as a duplicate check names it. */
export type HereAlready = { id: string; name: string; slug: string };

/** The recipe already here with this source address; null when there is none, or no address. */
export function fromSameAddress(sourceUrl: string): HereAlready | null {
  const url = sourceUrl.trim();
  const found = url === "" ? undefined : recipes.query({ by: "url", url })[0];
  return found ? { id: found.id, name: found.name, slug: found.slug } : null;
}

/** The recipe already here with this source address, else this name; null when there is none. */
export function alreadyHere(sourceUrl: string, name: string): HereAlready | null {
  const found = recipes.query({ by: "name", name: name.trim() })[0];
  return fromSameAddress(sourceUrl) ?? (found ? { id: found.id, name: found.name, slug: found.slug } : null);
}

/** One read to save, as the importer and the review leave it. */
export type ReadToSave = {
  scraped: ScrapedRecipe;
  sourceUrl: string;
  /** The read's rows, in part order, as `reviewRows` or an export's reader gave them; their proposals are taken here. */
  rows: ReviewRow<Unit, IngredientDefinitionRow>[];
  /** Whether the tags came from another app's export, where every one is the household's own and is kept; otherwise only those the household already has are. */
  ownTags: boolean;
  /** Which definitions not here yet are made: those read plainly unless said otherwise (`review.acceptUnattended`). */
  newDefinitions?: review.NewDefinitions;
  /** From Tandoor alone: the step each row was written under. */
  rowSteps?: number[] | null;
  /** From Tandoor alone: the names of the recipes some rows stand for. */
  subRecipeNames?: readonly string[];
  /** The definition that is the recipe of this name, for a row a nested recipe stands for; null when there is none. */
  definitionForRecipeNamed?: (name: string) => IngredientDefinitionRow | null;
  notes?: readonly { title: string; text: string }[];
  rating?: number | null;
};

/** What one save did beside storing the recipe: the definitions and units it had to make, by name. */
export type SaveReport = { recipe: Recipe; definitionsCreated: string[]; unitsCreated: string[] };

/**
 * One read as the document to store, with nobody to review it (`review.acceptUnattended`): no
 * unit is made — a word the household has no unit for stays in the line's
 * note — and a definition nothing here matched is made only where the parser read
 * the line confidently, or the source named it itself (`newDefinitions`), under
 * its singular with the line's plural beside it ("green peppercorns" makes
 * "green peppercorn"); any other line is kept as its own text. Throws with
 * the validation's first complaint when the draft is not a recipe; the definitions
 * already made stay.
 */
export function documentOfRead(read: ReadToSave, vocabulary: SaveVocabulary): { doc: ParsedRecipeInput } & Omit<SaveReport, "recipe"> {
  const rows = read.rows.map((row) => review.acceptUnattended(row, read.newDefinitions));
  const pending = pendingCreations(rows);
  const nested = new Set((read.subRecipeNames ?? []).map((sub) => sub.toLowerCase()));
  const knownDefinitions = new Set(vocabulary.definitions.map((definition) => definition.id));
  const knownUnits = new Set(vocabulary.units.map((unit) => unit.id));
  const report = { definitionsCreated: [] as string[], unitsCreated: [] as string[] };

  const createdDefinitions = new Map<string, IngredientDefinitionRow>();
  for (const definitionName of pending.definitions) {
    const linked = nested.has(definitionName.toLowerCase()) ? read.definitionForRecipeNamed?.(definitionName) : undefined;
    const named = singularDefinition(definitionName);
    const definition = linked ?? definitions.findOrCreate(named.name, named.pluralName);
    createdDefinitions.set(definitionName.toLowerCase(), definition);
    if (!knownDefinitions.has(definition.id)) {
      knownDefinitions.add(definition.id);
      vocabulary.definitions.push(definition);
      report.definitionsCreated.push(definition.name);
    }
  }
  const createdUnits = new Map<string, Unit>();
  for (const unitName of pending.units) {
    const unit = units.findOrCreate(unitName);
    createdUnits.set(unitName.toLowerCase(), unit);
    if (!knownUnits.has(unit.id)) {
      knownUnits.add(unit.id);
      vocabulary.units.push(unit);
      report.unitsCreated.push(unit.name);
    }
  }

  const known = tags.list();
  // Another app's export carries the household's own tags, all kept; anything else may name only tags the household has.
  const tagNames = read.ownTags ? tagNamesFrom(read.scraped.tags) : knownTagNames(read.scraped.tags, known);
  const draft = draftFromScraped({
    scraped: { ...read.scraped, tags: tagNames },
    sourceUrl: read.sourceUrl,
    commits: rows.map(rowCommit),
    createdDefinitions,
    createdUnits,
    knownTags: known,
    rowSteps: read.rowSteps ?? undefined,
    notes: read.notes,
    rating: read.rating ?? null,
  });
  const valid = validateDraft(draft);
  if (!valid.ok) throw new Error(Object.values(valid.errors)[0] ?? "The recipe did not validate");
  return { doc: valid.data, ...report };
}

/** Store one read as a new recipe: `documentOfRead`, created. */
export function saveRead(read: ReadToSave, vocabulary: SaveVocabulary): SaveReport {
  const { doc, ...report } = documentOfRead(read, vocabulary);
  return { recipe: recipes.create(doc), ...report };
}

/**
 * The recipe's picture, stored and set: a `data:` URL out of an export, or a
 * page's http(s) address, fetched. A picture that fails costs the recipe
 * nothing; whether it was kept is the answer.
 */
export async function keepImage(recipeId: string, image: string | null): Promise<boolean> {
  if (image === null || image.trim() === "") return false;
  try {
    let bytes: Uint8Array;
    if (image.startsWith("data:")) bytes = new Uint8Array(await dataUrlFile(image).arrayBuffer());
    else bytes = new Uint8Array(Buffer.from((await fetchImageBytes(image)).base64, "base64"));
    const ext = sniffImage(bytes);
    if (ext === null) return false;
    recipes.ref(recipeId).setImage(await storeImage(imageDir("recipe"), recipeId, ext, bytes));
    return true;
  } catch {
    return false;
  }
}
