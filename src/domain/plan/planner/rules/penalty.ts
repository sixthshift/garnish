import { z } from "zod";

// What breaking a rule costs (decisions.md row 267): points taken off the
// night that breaks it, in quarter steps up to twenty. Large by default, so a
// rule is kept whenever the library allows and gives way only where nothing
// better fits; the household makes one smaller to let it bend. Pure.

/** The most a rule may cost. Overdue gives a dish long missed about 5, so 20 is a wall. */
export const MAX_PENALTY = 20;

/** A rule's cost when broken, with its own default. */
export function penaltySchema(fallback: number) {
  return z.number().min(0.25).max(MAX_PENALTY).multipleOf(0.25).default(fallback);
}
