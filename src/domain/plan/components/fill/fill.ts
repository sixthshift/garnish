import type { NightOff } from "../../planner";

// Plan the week's choices as the page holds them (decisions.md row 264): the
// open nights, each with the recipe on it or none (a night off), and the lines
// the template writes on its nights off. The rules chose the first offer on the
// server; what is here only turns the choices into what is written. Pure.

/** A reason as the page shows it: which rule and its name as the household set it, what it said, and its points (none for a must rule). */
export type ReasonView = { rule: string; name: string; text: string; tier: "must" | "score"; broken: boolean; points: number | null };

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
    name: reason.name,
    text: reason.text,
    points: reason.tier === "must" ? null : (reason.points ?? 0),
    broken: reason.broken,
  }));
  const rank = (line: BreakdownLine) => (line.broken ? 0 : line.points === null ? 1 : 2);
  lines.sort((a, b) => rank(a) - rank(b) || (b.points ?? 0) - (a.points ?? 0));
  return { lines, total: lines.reduce((sum, line) => sum + (line.points ?? 0), 0) };
}

/** Points as the breakdown writes them: at most two places, no trailing zeros, a sign on a line ("+2.25", "−8") and none on a total but a minus. Pure. */
export function pointsText(points: number, signed = true): string {
  const rounded = Math.round(points * 100) / 100;
  const text = String(Math.abs(rounded));
  if (rounded < 0) return `−${text}`;
  return signed ? `+${text}` : text;
}

/** What a night's line says: its reasons that are kept, must first, at most two. */
export function reasonLine(reasons: readonly ReasonView[]): string {
  return reasons
    .filter((reason) => !reason.broken)
    .slice(0, 2)
    .map((reason) => reason.text)
    .join(" · ");
}

/** A rule a night breaks as the page says it: what it cost first, when it has a penalty ("−8 · Had it 4 days ago"). Pure. */
export function costText(text: string, points: number | null | undefined): string {
  return points === null || points === undefined ? text : `${pointsText(points)} · ${text}`;
}

/** What a night breaks, if anything, as the line under it says, each with what it cost. */
export function brokenLine(reasons: readonly ReasonView[]): string | null {
  const broken = reasons.filter((reason) => reason.broken).map((reason) => costText(reason.text, reason.points));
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
