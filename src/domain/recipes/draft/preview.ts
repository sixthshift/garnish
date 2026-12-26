import { type Alternative, type Ingredient, printedWords, type Recipe, type Step, storedWords } from "../recipe";
import { printable, stepActions } from "./actions";
import { writtenLines } from "./lines";
import type { DraftIngredient, DraftStep, RecipeDraft } from "./types";

/** The id a preview gives a recipe that has none yet. Never sent anywhere: a preview writes nothing. */
export const PREVIEW_ID = "preview";

/**
 * A line as the stored row it will be. Its unit, definition and alternatives are the
 * library's own rows (or a placeholder made whole, `placeholderDefinition`,
 * `unitReference`), typed loosely only because the draft is the write shape,
 * where the schema would fill their defaults; they are taken as they are. Pure.
 */
function rowOf(row: DraftIngredient, id: string): Ingredient {
  return {
    id,
    quantity: row.quantity ?? null,
    quantityMax: row.quantityMax ?? null,
    unit: (row.unit ?? null) as Ingredient["unit"],
    definition: (row.definition ?? null) as Ingredient["definition"],
    note: row.note ?? "",
    originalText: row.originalText ?? "",
    fixed: row.fixed ?? false,
    alternatives: (row.alternatives ?? []) as Alternative[],
    ...(row.noteIds?.length && { noteIds: row.noteIds }),
  };
}

/**
 * A step as it will read once saved: one in the form shows what its actions
 * print, a line not written yet left out, and any other its words. Pure.
 */
function stepOf(step: DraftStep, id: string): Step {
  const words = { text: step.text ?? "", summary: step.summary ?? "", actions: printable(stepActions(step) ?? []) };
  return {
    id,
    title: step.title ?? "",
    ingredientIds: step.ingredientIds ?? [],
    image: step.image ?? null,
    ...printedWords(storedWords(words)),
  };
}

/**
 * The draft as the recipe it will be saved as, for the editor's live preview: every field the save would default filled in, and a
 * row with no id yet given one by its place, so the view can key on it. Unlike
 * `validateDraft` it never refuses: a recipe with no name yet is still worth
 * looking at while it is typed. The server's slug and timestamps are blank. Pure.
 */
export function previewRecipe(draft: RecipeDraft): Recipe {
  return {
    ...draft,
    equipment: writtenLines(draft.equipment),
    keeping: writtenLines(draft.keeping),
    yieldUnit: draft.yieldUnit as Recipe["yieldUnit"],
    tags: draft.tags as Recipe["tags"],
    id: draft.id ?? PREVIEW_ID,
    slug: "",
    restyledAt: null,
    createdAt: "",
    updatedAt: "",
    notes: draft.notes.map((note, index) => ({ id: note.id ?? `note-${index}`, title: note.title ?? "", text: note.text ?? "" })),
    parts: draft.parts.map((part, pi) => ({
      id: part.id ?? `part-${pi}`,
      name: part.name ?? "",
      ingredients: part.ingredients.map((row, ii) => rowOf(row, row.id ?? `ingredient-${pi}-${ii}`)),
      steps: part.steps.map((step, si) => stepOf(step, step.id ?? `step-${pi}-${si}`)),
    })),
  };
}
