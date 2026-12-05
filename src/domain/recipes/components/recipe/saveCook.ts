import { messageFrom } from "../../../../lib/errors";
import { clearTicksNow } from "../../../../lib/useTicks";
import { clearTimersNow } from "../../../../lib/useTimers";
import type { TimelineEvent, TimelineEventInput } from "../../recipe";

/**
 * What one logged cook writes: the event and an optional photo. `logged` is
 * the event an earlier attempt already created, when only its photo failed:
 * a retry uploads the photo onto it rather than logging the cook twice.
 */
export type CookSave = { recipeId: string; event: TimelineEventInput; photo: File | null; logged?: TimelineEvent | null };

/** The writes a logged cook makes, injected so the order is testable without a server. */
export type CookWrites = {
  createEvent: (recipeId: string, event: TimelineEventInput) => Promise<TimelineEvent>;
  uploadPhoto: (eventId: string, photo: File) => Promise<unknown>;
};

/**
 * The cook was logged but its photo did not upload. Carries the event, so the
 * caller hands it back as `logged` and the retry only uploads the photo.
 */
export class CookPhotoError extends Error {
  override readonly name = "CookPhotoError";

  constructor(
    readonly event: TimelineEvent,
    cause: unknown
  ) {
    super(`The cook is logged, but its photo did not upload: ${messageFrom(cause)} Save again to retry the photo.`);
  }
}

/**
 * Log a cook: create the event (unless `logged` says an earlier attempt did),
 * then upload the photo under its id if there is one. Returns the event. A
 * photo that fails throws `CookPhotoError` with the event in it. Rating is not
 * this path's job any more: it lives in the header, written straight through
 * `setRating` from the recipe route. Pure apart from the injected writes.
 */
export async function saveCook({ recipeId, event, photo, logged = null }: CookSave, writes: CookWrites): Promise<TimelineEvent> {
  const created = logged ?? (await writes.createEvent(recipeId, event));
  if (photo) {
    try {
      await writes.uploadPhoto(created.id, photo);
    } catch (cause) {
      throw new CookPhotoError(created, cause);
    }
  }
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
