import { readItem, type StorageLike, writeItem } from "../../../../lib/storage";

// What Plan the week remembers on the device between runs: how many are
// eating. The key is the one the Propose sheet used (decisions.md row 194), so
// a household's head count carries over. The vegetarian nights left the device
// for a rule, and the other meals with the model's planner (row 264).

/** Where "how many are eating" is remembered: a household's size outlives the week. */
export const PLANNER_SERVINGS_KEY = "garnish.planner.servings";

/** What a household that has never touched the stepper cooks for: four, the yield most recipes are written at. */
export const DEFAULT_SERVINGS = 4;

/** The remembered head count: a positive number, or the default when missing or malformed. */
export function readServings(storage: StorageLike | undefined): number {
  const positive = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value > 0;
  return storage ? readItem(storage, PLANNER_SERVINGS_KEY, DEFAULT_SERVINGS, positive) : DEFAULT_SERVINGS;
}

/** Remember the head count. A throwing storage just means it does not stick. */
export function writeServings(storage: StorageLike | undefined, servings: number): void {
  if (storage) writeItem(storage, PLANNER_SERVINGS_KEY, servings);
}
