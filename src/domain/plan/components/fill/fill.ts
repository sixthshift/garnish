import { type NightOff, ruleName } from "../../planner";

// Plan the week's choices as the page holds them (decisions.md row 264): the
// open nights, each with the recipe on it or none (a night off), and the lines
// the template writes on its nights off. The rules chose the first offer on the
// server; what is here only turns the choices into what is written. Pure.

/** A reason as the page shows it: which rule, what it said, and its points (none for a must rule). */
export type ReasonView = { rule: string; text: string; tier: "must" | "score" | "tiebreak"; broken: boolean; points: number | null };

/**
 * A rule's line in a night's breakdown: its name, what it said, and its points,
 * or for a must rule (which gives none) whether the night kept it.
 */
export type BreakdownLine = { name: string; text: string; points: number | null; broken: boolean };

/** A night's breakdown: every rule that said something about it, one list, and the points added up. */
export type Breakdown = { lines: BreakdownLine[]; total: number };

/**
 * A night's reasons as one plain list: what gave way first, then the rules it
 * keeps, then the points, most first; and the total of the points. A rule with
 * nothing to say about the night is not in it. Pure.
 */
export function breakdown(reasons: readonly ReasonView[]): Breakdown {
  const lines = reasons.map((reason) => ({
    name: ruleName(reason.rule),
    text: reason.text,
    points: reason.tier === "must" ? null : (reason.points ?? 0),
    broken: reason.broken,
  }));
  const rank = (line: BreakdownLine) => (line.broken ? 0 : line.points === null ? 1 : 2);
  lines.sort((a, b) => rank(a) - rank(b) || (b.points ?? 0) - (a.points ?? 0));
  return { lines, total: lines.reduce((sum, line) => sum + (line.points ?? 0), 0) };
}

/** Points as the breakdown writes them: at most two places, no trailing zeros, a sign on a line ("+2.25") and none on a total. Pure. */
export function pointsText(points: number, signed = true): string {
  const text = String(Math.round(points * 100) / 100);
  return signed && points >= 0 ? `+${text}` : text;
}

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
