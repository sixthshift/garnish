import type { Eaten } from "./rule";

// What the household has eaten, as the chooser reads it (decisions.md row
// 264). The plan is the main evidence: a recipe planned on a day gone by
// counts as eaten, because Made this is optional and a forgotten tap must not
// make a dish come back week after week. A Made this confirms a planned
// dinner, or adds one cooked without being planned. Pure.

/** A plan entry as history reads it: a day, and the recipe if it is one. */
export type PlannedEntry = { date: string; recipeId: string | null };

/** A logged cook: the day and the recipe. */
export type LoggedCook = { date: string; recipeId: string };

/**
 * Every meal eaten before `today`, oldest first: each recipe entry on a day
 * gone by as `planned`, each logged cook as `made`. A cook logged the same
 * day as its planned entry is the same meal and is kept once, as `made`.
 */
export function eatenFrom(entries: readonly PlannedEntry[], cooks: readonly LoggedCook[], today: string): Eaten[] {
  const made = cooks.filter((cook) => cook.date < today);
  const confirmed = new Set(made.map((cook) => `${cook.date}|${cook.recipeId}`));
  const planned = entries.flatMap((entry): Eaten[] =>
    entry.recipeId !== null && entry.date < today && !confirmed.has(`${entry.date}|${entry.recipeId}`)
      ? [{ date: entry.date, recipeId: entry.recipeId, source: "planned" }]
      : []
  );
  return [...planned, ...made.map((cook): Eaten => ({ date: cook.date, recipeId: cook.recipeId, source: "made" }))].sort(
    (a, b) => a.date.localeCompare(b.date) || a.recipeId.localeCompare(b.recipeId) || a.source.localeCompare(b.source)
  );
}

/** Each recipe's latest day eaten. Pure. */
export function lastEaten(history: readonly Eaten[]): Map<string, string> {
  const last = new Map<string, string>();
  for (const meal of history) {
    const seen = last.get(meal.recipeId);
    if (seen === undefined || meal.date > seen) last.set(meal.recipeId, meal.date);
  }
  return last;
}

/** Whole days from `from` to `to`, both `YYYY-MM-DD`. Pure. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** The weekday of a date, Monday 1 to Sunday 7. Pure. */
export function weekday(date: string): number {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return day === 0 ? 7 : day;
}

/** `date` moved by `days`. Pure. */
export function shiftDate(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
