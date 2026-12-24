// The one check over a restyle: the server runs it on what a model answered and the Style page on what Save would
// write, a retyped step included, so the two never disagree about what is lost.
import { checkRestyle, type OriginalPart, type RestyleCheck, type RestyledLists, type RestyledPart } from "../style";

/** A recipe in the form as it would be saved: its parts, and its equipment and keeping. */
export type RestyledRecipe = { parts: RestyledPart[] } & RestyledLists;

/**
 * What a restyle is held to: the author's recipe as the check reads it.
 * `places` is each ingredient row's place in it, by the row's place in the
 * recipe as it stands, for a recipe whose rows have moved since; null when
 * they are the same. `lines` are the equipment and keeping it already had,
 * which stay on its lists.
 */
export type HeldTo = { parts: OriginalPart[]; places: number[] | null; lines: string[] };

/** The check over `recipe`, its rows, placed or used, first numbered as the author's are. Pure. */
export function checkHeld({ parts, places, lines }: HeldTo, recipe: RestyledRecipe): RestyleCheck {
  const place = (row: number) => places?.[row] ?? row;
  const placed = recipe.parts.map((part) => ({
    ...part,
    rows: part.rows.map(place),
    steps: part.steps.map((step) => ({
      ...step,
      actions: step.actions?.map((action) => ({ ...action, uses: action.uses.map((use) => ({ ...use, row: place(use.row) })) })),
    })),
  }));
  return checkRestyle(parts, placed, recipe, lines);
}
