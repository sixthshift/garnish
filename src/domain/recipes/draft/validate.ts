import { type ParsedRecipeInput, recipeInputSchema } from "../recipe";
import { EMPTY_NOTE, NOTHING_TO_DO } from "./actions";
import { writtenLines } from "./lines";
import type { RecipeDraft } from "./types";

/** Field path ("name", "parts.0.name") to its first error message. */
export type FieldErrors = Record<string, string>;

export type ValidationResult = { ok: true; data: ParsedRecipeInput } | { ok: false; errors: FieldErrors };

/** A friendlier line for the errors a person can actually cause here. */
export function messageFor(path: string, code: string, fallback: string): string {
  if (path === "name" && code === "too_small") return "Name is required";
  if ((path === "prepTime" || path === "performTime") && code === "invalid_type") return "Enter whole minutes";
  if ((path === "prepTime" || path === "performTime") && code === "too_small") return "Minutes cannot be negative";
  if ((path === "prepTime" || path === "performTime") && code === "invalid_format") return "Enter whole minutes";
  if (path === "recipeYieldQuantity" && code === "too_small") return "Yield cannot be negative";
  if (path === "recipeServings" && code === "too_small") return "Servings cannot be negative";
  return fallback;
}

/**
 * A line of a step's form that cannot be saved, named by its place, since the
 * fields it is about may be closed: "Step 2, line 3: say what to do, or remove
 * the line". Its part is named where the recipe has several, whose steps each
 * count from 1. Null for any other path. Pure.
 */
function lineMessage(draft: RecipeDraft, path: string): string | null {
  const [, pi, si, ai, field] = path.match(/^parts\.(\d+)\.steps\.(\d+)\.actions\.(\d+)\.(say|notes)\b/) ?? [];
  if (field === undefined) return null;
  const part = draft.parts.length > 1 ? (draft.parts[Number(pi)]?.name ?? "").trim() : "";
  const place = `${part === "" ? "Step" : `${part}, step`} ${Number(si) + 1}, line ${Number(ai) + 1}`;
  return `${place}: ${field === "say" ? NOTHING_TO_DO : EMPTY_NOTE}`;
}

/** Parse the draft with `recipeInputSchema`; either the document to send, its blank equipment and keeping lines dropped, or one message per failing field. Pure. */
export function validateDraft(draft: RecipeDraft): ValidationResult {
  const result = recipeInputSchema.safeParse({ ...draft, equipment: writtenLines(draft.equipment), keeping: writtenLines(draft.keeping) });
  if (result.success) return { ok: true, data: result.data };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const path = issue.path.map(String).join(".");
    if (!(path in errors)) errors[path] = lineMessage(draft, path) ?? messageFor(path, issue.code, issue.message);
  }
  return { ok: false, errors };
}
