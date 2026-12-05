import { clearTicksNow } from "../../../../lib/useTicks";
import { clearTimersNow } from "../../../../lib/useTimers";
import type { TimelineEvent, TimelineEventInput } from "../../recipe";

/** What one logged cook writes: the event and an optional photo. */
export type CookSave = { recipeId: string; event: TimelineEventInput; photo: File | null };

/** The writes a logged cook makes, injected so the order is testable without a server. */
export type CookWrites = {
  createEvent: (recipeId: string, event: TimelineEventInput) => Promise<TimelineEvent>;
  uploadPhoto: (eventId: string, photo: File) => Promise<unknown>;
};

/**
 * Log a cook: create the event, then upload the photo under its id if there
 * is one. Returns the event. Rating is not this path's job any more:
 * it lives in the header, written straight through `setRating` from the
 * recipe route. Pure apart from the injected writes.
 */
export async function saveCook({ recipeId, event, photo }: CookSave, writes: CookWrites): Promise<TimelineEvent> {
  const created = await writes.createEvent(recipeId, event);
  if (photo) await writes.uploadPhoto(created.id, photo);
  return created;
}

/**
 * Clear what this tab kept for a cook of `recipeId`: the ingredient and step
 * ticks, and the timers with their server alarms. What finishing or
 * discarding a cook leaves behind: a fresh start next time.
 */
export function clearCook(recipeId: string): void {
  clearTicksNow(recipeId);
  clearTimersNow(recipeId);
}

/**
 * `saveCook`, then clear the recipe's ticks and timers (`clearCook`): a
 * logged cook is a fresh start next time, so they are wiped once the event
 * is safely saved — not before, so a failed save leaves them for another
 * attempt.
 */
export async function saveCookAndClear(save: CookSave, writes: CookWrites): Promise<TimelineEvent> {
  const created = await saveCook(save, writes);
  clearCook(save.recipeId);
  return created;
}
