import type { Recipe } from "./recipe";
import { storedWords } from "./stepWords";

/** Where `handleGetImage` serves a recipe image from. */
export const IMAGE_URL_PREFIX = "/api/images/";

/** A stored image file name as the URL that serves it. Null stays null. */
export function imageUrl(file: string | null): string | null {
  const name = file?.trim() ?? "";
  return name === "" ? null : `${IMAGE_URL_PREFIX}${name}`;
}

/**
 * The document as it leaves the app: the image as a URL, and a step in the
 * form as its actions alone, its words '' as the editor's JSON view has them.
 * Words printed beside the actions would be this build's print: pasted back
 * into a later build, they would read as someone's edit and cost the step its
 * form. The Cooklang file is the export to read.
 */
export function exportedRecipe(recipe: Recipe): Recipe {
  return {
    ...recipe,
    image: imageUrl(recipe.image),
    parts: recipe.parts.map((part) => ({ ...part, steps: part.steps.map((step) => ({ ...step, ...storedWords(step) })) })),
  };
}
