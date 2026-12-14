import { z } from "zod";

// What a rule is worth (decisions.md row 268): signed points, stored and shown
// as they count. A rule broken costs its points, a negative number taken as it
// is; an extra met adds its own, a positive one. Whole numbers up to 2000 either
// way, on overdue's scale of 100 for a dish due. A broken rule's points are large
// by default, so a rule is kept whenever the library allows and gives way only
// where nothing better fits; the household makes one smaller to let it bend. Pure.

/** The most a rule may be worth, either way. Overdue gives a dish long missed about 500, so 2000 is a wall. */
export const MAX_POINTS = 2000;

/** An extra's points: a whole number from 0 to `MAX_POINTS`, added when it is met. */
export const pointsSchema = z.number().int().min(0).max(MAX_POINTS);

/** A rule's points when broken: a whole number from `-MAX_POINTS` to 0, with its own default. */
export function penaltySchema(fallback: number) {
  return z.number().int().min(-MAX_POINTS).max(0).default(fallback);
}
