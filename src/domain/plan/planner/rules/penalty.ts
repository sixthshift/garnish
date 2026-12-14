import { z } from "zod";

// What a rule is worth (decisions.md row 267): for a must rule, the points
// taken off the night that breaks it; for an extra, the points it adds. Whole
// numbers up to 2000, on overdue's scale of 100 for a dish due. Large by default, so a
// rule is kept whenever the library allows and gives way only where nothing
// better fits; the household makes one smaller to let it bend. Pure.

/** The most a rule may be worth. Overdue gives a dish long missed about 500, so 2000 is a wall. */
export const MAX_POINTS = 2000;

/** A rule's points, as the household types them: a whole number from 0 to `MAX_POINTS`. */
export const pointsSchema = z.number().int().min(0).max(MAX_POINTS);

/** A rule's cost when broken, with its own default. */
export function penaltySchema(fallback: number) {
  return pointsSchema.default(fallback);
}
