import type { ScrapedRecipe } from "./scraped/types";

/**
 * Which rung produced the result, so the review can say how much it actually
 * got. `mealie` and `tandoor` are uploaded exports rather than
 * rungs of the URL import, and read as well as `schema` does: both apps have
 * already parsed the recipe. `ai` is the rung under both of the URL
 * import's: `claude -p` reading prose that carries no structure.
 */
export type ImportSource = "schema" | "stub" | "mealie" | "tandoor" | "ai";

/** What the import found, and where it came from. */
export type ImportedRecipe = {
  from: ImportSource;
  /** The page as it was asked for, after redirects. Becomes the recipe's `sourceUrl`. */
  url: string;
  recipe: ScrapedRecipe;
  /**
   * The page's readable text, for a future AI rung over a fetched
   * page to read alongside the rules' result. Empty for every source that
   * never held a page's HTML: the file imports, and the AI rung itself,
   * which is handed text rather than producing it.
   */
  pageText: string;
  /**
   * How a web page's markup was got: the plain fetch, or the browser it fell
   * back to. Only an address import sets it; nothing
   * after the import reads it but the server's log.
   */
  via?: "fetch" | "render";
  /**
   * Set when the page's own recipe card grouped the ingredients and left the
   * steps in the main body, for `placeSteps` to place against the library's
   * definitions.
   */
  stepsToPlace?: true;
};
