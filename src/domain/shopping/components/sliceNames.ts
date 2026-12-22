import { addDays, dayLabel, dayName } from "../../plan/plan";

/** A day as the list's cards are titled: "Today", "Tomorrow", "Friday 25 December". Pure. */
export function dayTitle(key: string, today: string): string {
  if (key === "past") return "For meals that have passed";
  if (key === "any") return "Any time";
  if (key === today) return "Today";
  if (key === addDays(today, 1)) return "Tomorrow";
  return dayName(key);
}

/** The line under a dinner's name: "Wed 23 Dec, 6 to buy", "Tue 15 Dec, passed, all bought". Pure. */
export function mealLine(date: string | null, left: number, today: string): string {
  const day = date === null ? [] : [dayLabel(date), ...(date < today ? ["passed"] : [])];
  return [...day, left === 0 ? "all bought" : `${left} to buy`].join(", ");
}
