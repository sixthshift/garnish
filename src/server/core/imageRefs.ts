// The stored images as rows name them: what a write may point at, and what goes from the disk once nothing does.

import type { ImageKind } from "../../app/features/settings/model/backup";
import images from "../../db/models/image/repo";
import timeline from "../../db/models/timeline/repo";
import type { ParsedRecipeInput, Recipe } from "../../domain/recipes/recipe";
import { imageContentType } from "../../lib/imageFile";
import { deleteImage, imageDir, isStoredImage } from "./images";

/** One stored image as a row names it. */
export type ImageRef = { kind: ImageKind; file: string };

/** Every image a recipe names: its own photo and its steps'. Pure. */
export function recipeImageRefs(recipe: Pick<Recipe, "image" | "parts"> | null): ImageRef[] {
  if (recipe === null) return [];
  const refs: ImageRef[] = recipe.image === null ? [] : [{ kind: "recipe", file: recipe.image }];
  for (const part of recipe.parts) for (const step of part.steps) if (step.image !== null) refs.push({ kind: "step", file: step.image });
  return refs;
}

/** The photos of a recipe's cook log: what deleting the recipe lets go of beside its own. */
export function loggedImageRefs(recipeId: string): ImageRef[] {
  return timeline.list(recipeId).flatMap((event) => (event.image === null ? [] : [{ kind: "timeline" as const, file: event.image }]));
}

/**
 * Delete each file no row names any more. Called after the write that let go
 * of them has committed, so a write that fails or rolls back never costs a
 * photo; a file another row shares (a copy, a merged step) stays.
 */
export function releaseImages(refs: readonly ImageRef[]): void {
  for (const { kind, file } of refs) {
    if (!images.inUse(kind, file)) deleteImage(imageDir(kind), file);
  }
}

/**
 * Refuse an image reference a caller sent unless it is a stored file of
 * `kind`'s: a bare `<uuid>.<ext>` that is in its folder. `kept` are the names
 * the row already has, which may stand even when their file has gone missing
 * (a save is not refused over a lost file), but still only as bare names.
 * Anything else — a path, `..`, a name of another folder — is an error, so a
 * reference can never make a backup or a delete reach outside `images/`.
 */
export function checkImage(kind: ImageKind, file: string | null, kept: ReadonlySet<string> = new Set()): void {
  if (file === null) return;
  if (kept.has(file) && imageContentType(file) !== null) return;
  if (!isStoredImage(imageDir(kind), file)) throw new Error(`"${file}" is not a stored ${kind} photo`);
}

/** `checkImage` over a recipe document: its photo and every step's, against what `current` already names. */
export function checkRecipeImages(doc: Pick<ParsedRecipeInput, "image" | "parts">, current: Recipe | null): void {
  const kept = recipeImageRefs(current);
  checkImage("recipe", doc.image, new Set(kept.filter((ref) => ref.kind === "recipe").map((ref) => ref.file)));
  const steps = new Set(kept.filter((ref) => ref.kind === "step").map((ref) => ref.file));
  for (const part of doc.parts) for (const step of part.steps) checkImage("step", step.image, steps);
}
