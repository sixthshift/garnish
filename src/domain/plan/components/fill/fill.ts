import type { NightOff } from "../../planner";

// Plan the week's choices as the page holds them (decisions.md row 264): the
// open nights, each with the recipe on it or none (a night off), and the lines
// the template writes on its nights off. The rules chose the first offer on the
// server; what is here only turns the choices into what is written. Pure.

/** A reason as the page shows it. */
export type ReasonView = { text: string; tier: "must" | "score" | "tiebreak"; broken: boolean };

/** What a night's line says: its reasons that are kept, must first, at most two. */
export function reasonLine(reasons: readonly ReasonView[]): string {
  return reasons
    .filter((reason) => !reason.broken)
    .slice(0, 2)
    .map((reason) => reason.text)
    .join(" · ");
}

/** What a night breaks, if anything, as the line under it says. */
export function brokenLine(reasons: readonly ReasonView[]): string | null {
  const broken = reasons.filter((reason) => reason.broken).map((reason) => reason.text);
  return broken.length === 0 ? null : broken.join(" · ");
}

/** The nights with a recipe on them, for the server to judge or swap around. */
export function keptNights(dates: readonly string[], chosen: readonly (string | null)[]): { date: string; recipeId: string }[] {
  return dates.flatMap((date, i) => (chosen[i] ? [{ date, recipeId: chosen[i] }] : []));
}

/** Everything the session writes: a dinner for each night with a recipe, and a line for each of the template's nights off that has one. */
export function sessionEntries(
  dates: readonly string[],
  chosen: readonly (string | null)[],
  nightsOff: readonly NightOff[]
): { entries: { date: string; meal: "dinner"; recipeId: string }[]; lines: { date: string; text: string }[] } {
  return {
    entries: keptNights(dates, chosen).map((night) => ({ ...night, meal: "dinner" as const })),
    lines: nightsOff.filter((off) => off.text !== "").map((off) => ({ date: off.date, text: off.text })),
  };
}
