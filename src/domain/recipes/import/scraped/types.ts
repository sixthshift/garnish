import type { Facets } from "../../recipe";

/** One part of a scraped recipe: a name (empty for the main body), its raw ingredient lines and its steps. */
export type ScrapedPart = { name: string; ingredients: string[]; steps: string[] };

/** A schema.org Recipe as this app's fields. Text only — no ids, nothing resolved. */
/** One of the author's notes, under the recipe: a title where it has one, and its words. */
export type ScrapedNote = { title: string; text: string };

export type ScrapedRecipe = {
  name: string;
  description: string;
  /** The first usable image URL, or null. */
  image: string | null;
  /** A number to scale by; 0 when the page did not say. */
  servings: number;
  /** What it makes, minus the count: "muffins", "loaf". Empty when the yield was only a number. */
  yieldText: string;
  prepMinutes: number | null;
  cookMinutes: number | null;
  /** A page's own labels (its category, cuisine and keywords), shown to the model as a hint and never saved as tags; another app's export's tags, which are the household's own. */
  tags: string[];
  /** The layers another app's export states (`facetsFromWords` over its categories); empty from a page, whose words are not read for them. */
  facets: Facets;
  /** At least one part; the unnamed one is the main body. Each owns its ingredient lines, for `parseIngredient`, and its steps. */
  parts: ScrapedPart[];
  /** The author's notes under the recipe, in their own words; empty when there are none or the source does not say. */
  notes: ScrapedNote[];
};
