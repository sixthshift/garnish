// Dates as the app shows and reads them, through the design system's
// formatters in the household's locale (its guide: format through
// `/date-time`, never `toLocaleDateString`). Two exceptions (decisions.md row
// 261): the plan's day labels, written out in `domain/plan/plan/labels.ts`, and
// a Diagnostics event's moment to the second, which no formatter gives.

import { formatDateMedium, formatDateShort, formatDateShortYear, formatTime, Temporal } from "@sixthshift/design-system/date-time";

/** The one locale garnish writes in: the app's provider names it, and every formatter here takes it. */
export const LOCALE = "en-AU";

/** A timestamp as the calendar day and time it fell on in `timeZone` (the device's when left out); null for null, blank or unparseable. */
function zoned(value: string | null, timeZone?: string): Temporal.ZonedDateTime | null {
  if (value === null || value.trim() === "") return null;
  const ms = new Date(value).getTime();
  if (Number.isNaN(ms)) return null;
  return Temporal.Instant.fromEpochMilliseconds(ms).toZonedDateTimeISO(timeZone ?? Temporal.Now.timeZoneId());
}

/**
 * A timestamp as a date the way en-AU writes one: "11 Sept 2026". Empty for
 * null, blank or an unparseable value, so a missing date renders nothing
 * rather than "Invalid Date". Pure.
 */
export function formatDateStamp(value: string | null): string {
  const at = zoned(value);
  return at === null ? "" : formatDateShortYear(at.toPlainDate(), LOCALE);
}

/** A timestamp as its day and month in words: "11 September". Empty as `formatDateStamp` is. Pure. */
export function formatDayMonth(value: string | null): string {
  const at = zoned(value);
  return at === null ? "" : formatDateMedium(at.toPlainDate(), LOCALE);
}

/** A timestamp as its time of day: "3:04 pm". Empty as `formatDateStamp` is. Pure. */
export function formatTimeOfDay(value: string | null, timeZone?: string): string {
  const at = zoned(value, timeZone);
  return at === null ? "" : formatTime(at.toPlainTime(), LOCALE);
}

/** A timestamp as a recent moment, its year left out: "11 Sept, 3:04 pm". Empty as `formatDateStamp` is. Pure. */
export function formatDayTime(value: string | null, timeZone?: string): string {
  const at = zoned(value, timeZone);
  return at === null ? "" : `${formatDateShort(at.toPlainDate(), LOCALE)}, ${formatTime(at.toPlainTime(), LOCALE)}`;
}

/** The calendar day a timestamp fell on in `timeZone`, as YYYY-MM-DD; empty as `formatDateStamp` is. Pure. */
export function dayOf(value: string | null, timeZone?: string): string {
  return zoned(value, timeZone)?.toPlainDate().toString() ?? "";
}

/** True for a date the form will accept: a real calendar date in YYYY-MM-DD. Pure. */
export function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const at = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(at.getTime()) && at.toISOString().slice(0, 10) === value;
}

/** The calendar day and hour an instant falls on in `timeZone`: when a set hour has come (decisions.md row 272). Pure. */
export function zonedHour(ms: number, timeZone: string): { date: string; hour: number } {
  const at = Temporal.Instant.fromEpochMilliseconds(ms).toZonedDateTimeISO(timeZone);
  return { date: at.toPlainDate().toString(), hour: at.hour };
}

/** Whether `timeZone` is one this runtime knows. Pure. */
export function isTimeZone(timeZone: string): boolean {
  try {
    Temporal.Instant.fromEpochMilliseconds(0).toZonedDateTimeISO(timeZone);
    return true;
  } catch {
    return false;
  }
}

/** The zone this device is in, as an IANA name. */
export function deviceTimeZone(): string {
  return Temporal.Now.timeZoneId();
}

/** The instant `date` at `hour`:`minute` falls on in `timeZone`; a time a change of clocks skips or repeats is taken as the clock would read it first. Pure. */
export function zonedInstant(date: string, hour: number, minute: number, timeZone: string): number {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  return Temporal.ZonedDateTime.from({ timeZone, year, month, day, hour, minute }, { disambiguation: "compatible" }).epochMilliseconds;
}
