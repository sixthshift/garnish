import { definitionForRecipe } from "../../../../api/rpc/ingredientDefinitions";
import { getRecipe, recipeByName } from "../../../../api/rpc/recipes";
import { type IngredientReview, importDraft, type PendingLines, type RecipeDraft } from "../../draft";
import { type Description, type FileRecipe, type ImportedRecipe, type MealieRecipe, review } from "../../import";
import { noFacets } from "../../recipe";
import type { IngredientDefinitionRow, Tag, Unit } from "../../reference";
import type { StyleAnswer } from "../style/styleSession";
import type { ReadFacts } from "./decided";
import type { DuplicateBy } from "./importSummary";

/**
 * The definition that is the recipe of this name ("Make this a definition"), when
 * that recipe is already here. A Tandoor export's nested recipe names its
 * child; if the child has been imported already, the row can point straight at
 * it. If it has not — the usual case, since an export is imported one recipe
 * at a time — this is null and the definition is created plain, to be linked later.
 * A failed lookup is "not here", never a failed import.
 */
export async function definitionForRecipeNamed(name: string): Promise<IngredientDefinitionRow | null> {
  try {
    const found = await recipeByName({ data: { name } });
    if (found === null) return null;
    const doc = await getRecipe({ data: { slug: found.slug } });
    return await definitionForRecipe({ data: { recipeId: doc.id } });
  } catch {
    return null;
  }
}

/** What one recipe out of an upload puts on the review. */
export type UploadReview = {
  imported: ImportedRecipe;
  rows: IngredientReview[];
  /** Which step of the row's part owns the row; only a Tandoor export knows. */
  rowSteps: number[] | null;
  /** The nested recipes the rows stand for; only a Tandoor export knows. */
  subRecipeNames: string[];
};

/** One recipe out of an upload, onto the same review the URL import uses. */
export function reviewOfUpload(recipe: FileRecipe, units: readonly Unit[], definitions: readonly IngredientDefinitionRow[]): UploadReview {
  const reviewed = review.rowsFromExport(recipe, { units, definitions });
  return {
    imported: { from: recipe.source, url: recipe.sourceUrl, recipe, pageText: "" },
    rows: reviewed.rows,
    rowSteps: reviewed.rowSteps,
    subRecipeNames: reviewed.subRecipeNames,
  };
}

/** What Review or Check opens on: the draft, the lines it still asks about, and what the read has to say. */
export type ImportedCheck = {
  draft: RecipeDraft;
  /** The page's picture, fetched into the form once Check opens. */
  imageUrl: string | null;
  pending: PendingLines;
  /** What the read has to say: a page with no recipe on it, or a question the model could not answer; null when nothing. */
  note: string | null;
  /** A recipe already here from the same address or under the same name. */
  duplicate: { name: string; slug: string; by: DuplicateBy } | null;
  /** What Review needs to tell what Garnish decided. */
  facts: ReadFacts;
  /** The method in the form, as the model read it with the rest; null when it did not. */
  form?: StyleAnswer | null;
  /** Whether the household skipped the model's reading, so that Review asks for no form either. */
  skipped?: boolean;
  /** Plain text pasted with no model to read it, for the household to sort on Check. */
  pastedText?: string;
  /** What the read was made from, as text, for a desktop's Check to show beside the editor; absent for a file. */
  sourceText?: string;
};

export type ReadToCheck = {
  imported: ImportedRecipe;
  rows: readonly IngredientReview[];
  rowSteps: number[] | null;
  subRecipes: readonly string[];
  /** The rows a model read otherwise than the rules did, by their place in `rows`. */
  settled?: readonly number[];
  /** The household's definitions, to tell a new one by. */
  definitions?: readonly IngredientDefinitionRow[];
  /** Whether the read goes to Review, where no line is asked about one by one, rather than to Check. */
  unasked?: boolean;
  tags?: readonly Tag[];
  /** What the model said the recipe is; null when there was no model or it could not say, and nothing is set. */
  description?: Description | null;
  /** The definition standing for a recipe already here under `name`; `definitionForRecipeNamed` unless a test overrides it. */
  linkSubRecipeDefinition?: (name: string) => Promise<IngredientDefinitionRow | null>;
};

/**
 * A read as the draft Review or Check opens on. Nothing is
 * created: a definition or unit the library lacks is a placeholder the save makes by
 * name, and so is an export's tag; a page's tags are the household's own. Another app's export keeps its own tags and layers, which are
 * the household's; a page's recipe takes the model's description already set,
 * for the household to take off what is wrong, or with none, nothing at all. A Tandoor export's nested recipe links to its definition
 * when that recipe is already here.
 */
export async function checkFromRead({
  imported,
  rows,
  rowSteps,
  subRecipes,
  settled = [],
  definitions = [],
  unasked = false,
  tags = [],
  description = null,
  linkSubRecipeDefinition,
}: ReadToCheck): Promise<Pick<ImportedCheck, "draft" | "pending" | "facts">> {
  const own = imported.from === "mealie" || imported.from === "tandoor";
  const said = own
    ? { tags: imported.recipe.tags, facets: imported.recipe.facets }
    : { tags: description?.tags ?? [], facets: description?.facets ?? noFacets() };
  const linked = new Map<string, IngredientDefinitionRow>();
  const creates = new Set(rows.flatMap((row) => (row.definition.kind === "create" ? [row.definition.name.toLowerCase()] : [])));
  for (const name of subRecipes) {
    if (!creates.has(name.toLowerCase())) continue;
    const definition = await (linkSubRecipeDefinition ?? definitionForRecipeNamed)(name);
    if (definition !== null) linked.set(name.toLowerCase(), definition);
  }
  const mealie = imported.from === "mealie" ? (imported.recipe as MealieRecipe) : null;
  const { draft, pending, rowIds } = importDraft({
    scraped: { ...imported.recipe, ...said },
    sourceUrl: imported.url,
    rows,
    knownTags: tags,
    rowSteps,
    linked,
    notes: mealie?.notes,
    rating: mealie?.rating ?? null,
    keepUnitWords: unasked,
  });
  const matched = Object.fromEntries(
    settled.flatMap((line) => {
      const id = rowIds[line];
      const definition = draft.parts.flatMap((part) => part.ingredients).find((row) => row.id === id)?.definition;
      return id && definition ? [[id, definition.id]] : [];
    })
  );
  return { draft, pending, facts: { knownDefinitions: new Set(definitions.map((definition) => definition.id)), matched } };
}
