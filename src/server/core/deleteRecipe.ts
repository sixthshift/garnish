import recipes from "../../db/models/recipe/repo";
import timeline from "../../db/models/timeline/repo";
import type { Recipe } from "../../domain/recipes/recipe";
import { recipeImageRefs, releaseImages } from "./imageRefs";

/** Read after any asynchronous backup so the photos belong to the row actually deleted. */
export function deleteRecipeAndPhotos(id: string): Recipe | null {
  const doc = recipes.getById(id);
  if (!doc) return null;
  const photos = recipeImageRefs(doc);
  for (const event of timeline.list(id)) {
    if (event.image !== null) photos.push({ kind: "timeline", file: event.image });
  }
  if (!recipes.remove(id)) return null;
  releaseImages(photos);
  return doc;
}
