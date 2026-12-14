import { z } from "zod";

// What breaking a rule costs (decisions.md row 267): points taken off the
// night that breaks it, in steps of 25 up to 2,000, on overdue's scale of 100
// for a dish due. Large by default, so a
// rule is kept whenever the library allows and gives way only where nothing
// better fits; the household makes one smaller to let it bend. Pure.

/** The most a rule may cost. Overdue gives a dish long missed about 500, so 2,000 is a wall. */
export const MAX_PENALTY = 2000;

/** A rule's cost when broken, with its own default. */
export function penaltySchema(fallback: number) {
  return z.number().int().min(25).max(MAX_PENALTY).multipleOf(25).default(fallback);
}
