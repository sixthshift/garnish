// The note on a line whose definition has a check-in: when it was last bought, so the household looks in the cupboard before buying it again.

import type { ShoppingItem } from "./schema";

const DAY = 86_400_000;

/** How long ago `then` was, to the grain a cupboard is remembered at: days, then weeks, then months. Pure. */
function ago(then: Date, now: Date): string {
  const days = Math.max(0, Math.floor((now.getTime() - then.getTime()) / DAY));
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 14) return `${days} days ago`;
  if (days < 61) return `${Math.floor(days / 7)} weeks ago`;
  return `${Math.floor(days / 30.44)} months ago`;
}

/**
 * "last bought 7 months ago" for a line still to buy whose definition has a length
 * and has been got: its check-in has come round, or the household pulled it
 * back early, and either way the date says whether to look before buying.
 * Null for a ticked line, a typed one, and a definition with no length, `never`, or
 * no date. Pure.
 */
export function lastBoughtNote(item: Pick<ShoppingItem, "definition" | "ticked">, now: Date): string | null {
  const definition = item.definition;
  if (item.ticked || definition === null || definition.checkIn === null || definition.checkIn === "never" || definition.lastGotAt === null) return null;
  const got = new Date(definition.lastGotAt);
  return Number.isNaN(got.getTime()) ? null : `last bought ${ago(got, now)}`;
}
