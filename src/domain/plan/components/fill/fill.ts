import { type NightOff, ruleName } from "../../planner";

// Plan the week's choices as the page holds them (decisions.md row 264): the
// open nights, each with the recipe on it or none (a night off), and the lines
// the template writes on its nights off. The rules chose the first offer on the
// server; what is here only turns the choices into what is written. Pure.

/** A reason as the page shows it: which rule, what it said, and its points (none for a must rule). */
export type ReasonView = { rule: string; text: string; tier: "must" | "score" | "tiebreak"; broken: boolean; points: number | null };

/** A points rule's line in a night's breakdown. */
export type PointsLine = { name: string; text: string; points: number };

/**
 * A night's reasons as its breakdown shows them, in the order the planner
 * decides: the must rules (kept or broken) first, then the score and its
 * total, then the tie-breaks and theirs. A rule with nothing to say about the
 * night is not in it. Pure.
 */
export type Breakdown = {
  rules: { name: string; text: string; broken: boolean }[];
  score: { total: number; lines: PointsLine[] };
  tiebreak: { total: number; lines: PointsLine[] };
};

export function breakdown(reasons: readonly ReasonView[]): Breakdown {
  const points = (tier: "score" | "tiebreak") => {
    const lines = reasons
      .filter((reason) => reason.tier === tier)
      .map((reason) => ({ name: ruleName(reason.rule), text: reason.text, points: reason.points ?? 0 }))
      .sort((a, b) => b.points - a.points);
    return { total: lines.reduce((sum, line) => sum + line.points, 0), lines };
  };
  return {
    // Broken first: what gave way is what the household looks for.
    rules: reasons
      .filter((reason) => reason.tier === "must")
      .map((reason) => ({ name: ruleName(reason.rule), text: reason.text, broken: reason.broken }))
      .sort((a, b) => Number(b.broken) - Number(a.broken)),
    score: points("score"),
    tiebreak: points("tiebreak"),
  };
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
