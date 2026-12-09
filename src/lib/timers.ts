import { type StorageLike, signal, writeItem } from "./storage";

/**
 * Seconds left as a running timer prints them: "m:ss", the minutes not padded
 * and running past 59 for anything over an hour ("90:00"), the seconds always
 * two digits. Negative and fractional inputs clamp and round up, so a timer
 * reads "0:01" right up to the moment it is done. Pure.
 */
export function formatRemaining(seconds: number): string {
  const total = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(total / 60);
  return `${minutes}:${String(total % 60).padStart(2, "0")}`;
}

export type Timer = {
  /**
   * Stable within a recipe, and derived from where the timer was started (the
   * step id and the duration's offset), so the chip that started it can find
   * it again after a reload and re-tapping it restarts that same timer rather
   * than stacking a second one.
   */
  id: string;
  recipeId: string;
  /** What the strip and the notification say: the step's text, trimmed, or the matched duration text. */
  label: string;
  /** The timer's full length in seconds. */
  seconds: number;
  /** When it finishes, epoch ms. Null while paused. */
  endsAt: number | null;
  /** Seconds left. Meaningful while paused; kept in step on every write. */
  remaining: number;
  done: boolean;
};

/** What starting a timer needs. */
export type TimerInput = { id: string; label: string; seconds: number };

const EMPTY: Timer[] = [];

function storageKey(recipeId: string): string {
  return `garnish.timers.${recipeId}`;
}

function isTimer(value: unknown): value is Timer {
  if (typeof value !== "object" || value === null) return false;
  const timer = value as Record<string, unknown>;
  return (
    typeof timer.id === "string" &&
    typeof timer.recipeId === "string" &&
    typeof timer.label === "string" &&
    typeof timer.seconds === "number" &&
    (timer.endsAt === null || typeof timer.endsAt === "number") &&
    typeof timer.remaining === "number" &&
    typeof timer.done === "boolean"
  );
}

/** The timers stored for `recipeId`. Empty when unset, malformed, or the storage throws. */
export function getTimers(storage: StorageLike, recipeId: string): Timer[] {
  try {
    const raw = storage.getItem(storageKey(recipeId));
    if (raw == null) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    const timers = parsed.filter(isTimer);
    return timers.length === 0 ? EMPTY : timers;
  } catch {
    return EMPTY;
  }
}

/**
 * Everything currently reading timers. A recipe's chips, its strip above the
 * cook footer and the same strip on the view page all read one store, so a
 * write from any of them has to reach the rest.
 */
const changed = signal();

/** Listen for any timer write. Returns the unsubscribe. */
export const subscribeTimers = changed.subscribe;

/** Write `timers` for `recipeId`. A throwing storage just means timers do not survive a reload. */
function putTimers(storage: StorageLike, recipeId: string, timers: Timer[]): Timer[] {
  writeItem(storage, storageKey(recipeId), timers);
  changed.notify();
  return timers;
}

/** Seconds left on `timer` at `now`: zero once done, the frozen remainder while paused. Pure. */
export function remainingSeconds(timer: Timer, now: number): number {
  if (timer.done) return 0;
  if (timer.endsAt === null) return Math.max(0, Math.ceil(timer.remaining));
  return Math.max(0, Math.ceil((timer.endsAt - now) / 1000));
}

/** `timer` as the chip and the strip read it: the seconds left, and the m:ss they print. Pure. */
export function timerDisplay(timer: Timer, now: number): { remainingSeconds: number; text: string; done: boolean } {
  const left = remainingSeconds(timer, now);
  return { remainingSeconds: left, text: timer.done ? "Done" : formatRemaining(left), done: timer.done };
}

/** `timers` with `input` started (or restarted) at `now`. Pure. */
export function withStarted(timers: readonly Timer[], recipeId: string, input: TimerInput, now: number): Timer[] {
  const seconds = Math.max(1, Math.round(input.seconds));
  const started: Timer = {
    id: input.id,
    recipeId,
    label: input.label.trim() === "" ? `${seconds} seconds` : input.label.trim(),
    seconds,
    endsAt: now + seconds * 1000,
    remaining: seconds,
    done: false,
  };
  const others = timers.filter((timer) => timer.id !== input.id);
  return [...others, started];
}

/**
 * `timers` moved on to `now`: any running one whose end has passed is done,
 * and the rest keep their remainder in step so a paused-and-reloaded timer
 * reads correctly. Returns the new list and the ones that just expired — the
 * caller notifies for those. Pure.
 */
export function withTick(timers: readonly Timer[], now: number): { timers: Timer[]; expired: Timer[] } {
  const expired: Timer[] = [];
  const next = timers.map((timer) => {
    if (timer.done || timer.endsAt === null) return timer;
    const left = remainingSeconds(timer, now);
    if (left > 0) return timer.remaining === left ? timer : { ...timer, remaining: left };
    const finished: Timer = { ...timer, endsAt: null, remaining: 0, done: true };
    expired.push(finished);
    return finished;
  });
  return { timers: next, expired };
}

/** `timers` with `id` paused at `now`: its remainder frozen, its end time dropped. Pure. */
export function withPaused(timers: readonly Timer[], id: string, now: number): Timer[] {
  return timers.map((timer) =>
    timer.id !== id || timer.done || timer.endsAt === null ? timer : { ...timer, endsAt: null, remaining: remainingSeconds(timer, now) }
  );
}

/** `timers` with `id` running again from `now`, for whatever it had left. Pure. */
export function withResumed(timers: readonly Timer[], id: string, now: number): Timer[] {
  return timers.map((timer) =>
    timer.id !== id || timer.done || timer.endsAt !== null ? timer : { ...timer, endsAt: now + Math.max(0, timer.remaining) * 1000 }
  );
}

/** `timers` without `id`. Pure. */
export function withDismissed(timers: readonly Timer[], id: string): Timer[] {
  return timers.filter((timer) => timer.id !== id);
}

/** Start (or restart) a timer for `recipeId`. Returns the new list. */
export function startTimer(storage: StorageLike, recipeId: string, input: TimerInput, now: number): Timer[] {
  return putTimers(storage, recipeId, withStarted(getTimers(storage, recipeId), recipeId, input, now));
}

/** Move `recipeId`'s timers on to `now`, writing only when something changed. Returns the list and what just expired. */
export function tickTimers(storage: StorageLike, recipeId: string, now: number): { timers: Timer[]; expired: Timer[] } {
  const current = getTimers(storage, recipeId);
  const { timers, expired } = withTick(current, now);
  const changed = timers.some((timer, index) => timer !== current[index]);
  if (changed) putTimers(storage, recipeId, timers);
  return { timers, expired };
}

export function pauseTimer(storage: StorageLike, recipeId: string, id: string, now: number): Timer[] {
  return putTimers(storage, recipeId, withPaused(getTimers(storage, recipeId), id, now));
}

export function resumeTimer(storage: StorageLike, recipeId: string, id: string, now: number): Timer[] {
  return putTimers(storage, recipeId, withResumed(getTimers(storage, recipeId), id, now));
}

export function dismissTimer(storage: StorageLike, recipeId: string, id: string): Timer[] {
  return putTimers(storage, recipeId, withDismissed(getTimers(storage, recipeId), id));
}

/** Drop every timer for `recipeId`. */
export function clearTimers(storage: StorageLike, recipeId: string): Timer[] {
  return putTimers(storage, recipeId, EMPTY);
}

/** The id of the timer a duration chip starts: stable per step and per offset within its text. Pure. */
export function chipTimerId(stepId: string, offset: number, text: string): string {
  return `${stepId}#${offset}#${text}`;
}

/** Whether `id` is a timer one of `stepId`'s chips started. Pure. */
export function isStepTimer(id: string, stepId: string): boolean {
  return id.startsWith(`${stepId}#`);
}
