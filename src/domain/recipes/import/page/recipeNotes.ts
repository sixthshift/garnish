import type { ScrapedNote } from "../scraped/types";
import { attributesOf, TAG, VOID_TAGS } from "./microdata";
import { readableText } from "./text";

// The notes under a recipe. schema.org has no field for them, so they never
// reach the JSON-LD; a recipe plugin writes them into its card the same way on
// every site that uses it:
//
//   WP Recipe Maker   div.wprm-recipe-notes       (its heading is outside)
//   Tasty Recipes     div.tasty-recipes-notes-body

const BODIES = new Set(["wprm-recipe-notes", "tasty-recipes-notes-body"]);

/** The markup inside the first element of one of `classes`, or null when there is none. Pure. */
function insideFirst(html: string, classes: ReadonlySet<string>): string | null {
  // Only the elements of its own kind are counted: whatever else the page left open inside it cannot move its end.
  let body: { tag: string; from: number; open: number } | null = null;
  for (const match of html.matchAll(TAG)) {
    const tag = match[2]!.toLowerCase();
    if (body === null) {
      if (match[1] === "/" || match[4] === "/" || VOID_TAGS.has(tag)) continue;
      const own = (attributesOf(match[3] ?? "").get("class") ?? "").split(/\s+/);
      if (own.some((name) => classes.has(name))) body = { tag, from: match.index + match[0].length, open: 1 };
    } else if (tag === body.tag && match[4] !== "/") {
      body.open += match[1] === "/" ? -1 : 1;
      if (body.open === 0) return html.slice(body.from, match.index);
    }
  }
  return null;
}

/**
 * The first recipe card's notes, whole and in the author's words: one note,
 * since where one of theirs ends and the next begins is for a reader to say.
 * Empty when the page has no card of a plugin known here, or its card has no
 * notes. Pure.
 */
export function recipeNotes(html: string): ScrapedNote[] {
  const text = readableText(insideFirst(html, BODIES) ?? "").replace(/^# /gm, "");
  return text === "" ? [] : [{ title: "", text }];
}
