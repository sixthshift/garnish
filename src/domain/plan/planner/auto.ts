import { z } from "zod";
import { isTimeZone, zonedHour, zonedInstant } from "../../../lib/dates";
import { shiftDate, weekday } from "./history";

// Planning on its own (decisions.md row 272): once a week, on a day and at a
// time the household sets, in its own time zone, next week's empty nights are
// planned by its rules and kept as a suggestion until the household adds them.
// When that is, and which week it plans. Pure: the clock is passed in.

/** Monday is 1, as `weekday` counts; the time is the household's own, in its zone. */
export const autoPlanSchema = z.object({
  enabled: z.boolean(),
  weekday: z.number().int().min(1).max(7),
  hour: z.number().int().min(0).max(23),
  minute: z.number().int().min(0).max(59),
  /** An IANA zone, as the browser that saved the setting gave it. */
  timeZone: z.string().min(1).refine(isTimeZone, "not a time zone"),
});
export type AutoPlan = z.infer<typeof autoPlanSchema>;

/** Off until switched on; Saturday at nine, the weekend being when a week is planned. */
export const DEFAULT_AUTO_PLAN: AutoPlan = { enabled: false, weekday: 6, hour: 9, minute: 0, timeZone: "UTC" };

/** The date and hour an instant falls on in `zone`. */
export function localTime(ms: number, zone: string): { date: string; hour: number } {
  return zonedHour(ms, zone);
}

/** The set time on each of the days from `date` on (`step` 1) or back (`step` -1), in the zone, as instants. */
function runs(date: string, step: 1 | -1, plan: AutoPlan): number[] {
  const out: number[] = [];
  for (let i = 0; i <= 8; i++) {
    const day = shiftDate(date, i * step);
    if (weekday(day) === plan.weekday) out.push(zonedInstant(day, plan.hour, plan.minute, plan.timeZone));
  }
  return out;
}

/**
 * The first set time after `now`, as an instant: the day and the time read on
 * the household's own clock, so a change of daylight saving moves it with the
 * clock, and a zone half an hour off UTC (Adelaide) is no different.
 */
export function nextRun(now: number, plan: AutoPlan): number {
  return runs(shiftDate(localTime(now, plan.timeZone).date, -1), 1, plan).find((at) => at > now)!;
}

/** The last set time at or before `now`. */
export function previousRun(now: number, plan: AutoPlan): number {
  return runs(shiftDate(localTime(now, plan.timeZone).date, 1), -1, plan).find((at) => at <= now)!;
}

/** The Monday after `date`: next week, whichever day of this one it is. */
export function mondayAfter(date: string): string {
  return shiftDate(date, 8 - weekday(date));
}

/**
 * The week a run should plan now, or null: the week after the last set hour,
 * unless that week was planned already or has begun. It is how a server that
 * was down at the set hour catches up when it starts, and how a run is never
 * made twice.
 */
export function dueWeek(now: number, plan: AutoPlan, lastMonday: string | null): string | null {
  if (!plan.enabled) return null;
  const monday = mondayAfter(localTime(previousRun(now, plan), plan.timeZone).date);
  if (monday === lastMonday) return null;
  return localTime(now, plan.timeZone).date < monday ? monday : null;
}
