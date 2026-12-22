// A food's check-in: how long after it was last got the shopping list goes on assuming it is in the house.

import { z } from "zod";

/** The lengths a food can be given, shortest first; `never` is a food always assumed (water, ice). */
export const CHECK_INS = ["2w", "1m", "3m", "6m", "never"] as const;
export const checkInSchema = z.enum(CHECK_INS);
export type CheckIn = z.infer<typeof checkInSchema>;

/** Each length as the household reads it after "Check in after". */
export const CHECK_IN_LABELS: Record<CheckIn, string> = {
  "2w": "2 weeks",
  "1m": "1 month",
  "3m": "3 months",
  "6m": "6 months",
  never: "Never",
};

/** What a check-in is worked out from: the length the household set and when the food was last got. */
export type CheckedIn = { checkIn: CheckIn | null; lastGotAt: string | null };

const DAYS: Partial<Record<CheckIn, number>> = { "2w": 14 };
const MONTHS: Partial<Record<CheckIn, number>> = { "1m": 1, "3m": 3, "6m": 6 };

/** `from` moved on by whole calendar months, in UTC, held to the month's last day: 31 August and six months is 28 February. */
function addMonths(from: Date, months: number): Date {
  const next = new Date(from);
  next.setUTCDate(1);
  next.setUTCMonth(from.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
  next.setUTCDate(Math.min(from.getUTCDate(), lastDay));
  return next;
}

/**
 * The moment the list stops assuming the food is in the house: when it was
 * last got, plus its length. Worked out, never stored, so a new length moves
 * it at once. Null when there is nothing to wait for: no length, `never`, or
 * a food not got since it was given one. Pure.
 */
export function nextCheckIn(food: CheckedIn): Date | null {
  if (food.checkIn === null || food.checkIn === "never" || food.lastGotAt === null) return null;
  const got = new Date(food.lastGotAt);
  if (Number.isNaN(got.getTime())) return null;
  const days = DAYS[food.checkIn];
  if (days !== undefined) return new Date(got.getTime() + days * 86_400_000);
  return addMonths(got, MONTHS[food.checkIn]!);
}

/**
 * Whether the list assumes the food is in the house at `now`: always for
 * `never`, and until its next check-in for a food with a length that has been
 * got. A food with no length, or one not got yet, is never assumed. Pure.
 */
export function assumedAt(food: CheckedIn, now: Date): boolean {
  if (food.checkIn === "never") return true;
  const next = nextCheckIn(food);
  return next !== null && now.getTime() < next.getTime();
}
