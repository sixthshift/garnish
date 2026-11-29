import type { Month } from "./entry";

export const MONTHS: readonly Month[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;

/** "November". Pure. */
export function monthName(month: Month): string {
  return NAMES[month - 1]!;
}

/** "Nov". Pure. */
export function monthShort(month: Month): string {
  return NAMES[month - 1]!.slice(0, 3);
}

/** The month a date falls in, by the device's calendar. */
export function monthOf(date: Date): Month {
  return (date.getMonth() + 1) as Month;
}

/** Australia's season for a month: summer is December to February. Pure. */
export function seasonOf(month: Month): "summer" | "autumn" | "winter" | "spring" {
  if (month === 12 || month <= 2) return "summer";
  if (month <= 5) return "autumn";
  if (month <= 8) return "winter";
  return "spring";
}

/**
 * A run of months said the way a person would: "December to March", "all
 * year", "June". Months are taken in calendar order wrapping at December, so
 * summer's [12, 1, 2] reads "December to February". Several runs join with
 * commas. Pure.
 */
export function monthsLabel(months: readonly Month[]): string {
  const set = new Set(months);
  if (set.size === 0) return "";
  if (set.size === 12) return "all year";
  // Start the walk just after a month that is out, so a run across December stays whole.
  const start = MONTHS.find((month) => !set.has(month) && set.has(((month % 12) + 1) as Month))!;
  const runs: Month[][] = [];
  for (let step = 1; step <= 12; step++) {
    const month = (((start - 1 + step) % 12) + 1) as Month;
    if (!set.has(month)) continue;
    const last = runs.at(-1);
    const previous = (((month + 10) % 12) + 1) as Month;
    if (last && last.at(-1) === previous) last.push(month);
    else runs.push([month]);
  }
  return runs.map((run) => (run.length === 1 ? monthName(run[0]!) : `${monthName(run[0]!)} to ${monthName(run.at(-1)!)}`)).join(", ");
}
