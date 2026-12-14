import { createContext, useContext } from "react";

/**
 * The dinners a week planned on its own suggests and the household has not yet
 * added (decisions.md row 272), by date: the recipe's name. The Plan page
 * provides them; an empty night shows its suggestion faintly, and a week with
 * any offers to review them. Empty everywhere else.
 */
export const SuggestedContext = createContext<Readonly<Record<string, string>>>({});

/** The suggested dinners, by date. */
export function useSuggested(): Readonly<Record<string, string>> {
  return useContext(SuggestedContext);
}

/** How many of `monday`'s week's nights have a suggestion. Pure. */
export function suggestedIn(suggested: Readonly<Record<string, string>>, monday: string, sunday: string): number {
  return Object.keys(suggested).filter((date) => date >= monday && date <= sunday).length;
}
