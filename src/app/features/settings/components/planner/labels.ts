import { type DayTemplate, RULE_NAMES, type StoredPlanRule, WEEKDAY_NAMES } from "../../../../../domain/plan/planner";
import { FACET_VALUES, type FacetLayer } from "../../../../../domain/recipes/recipe";

// What Settings › Planner calls things (decisions.md rows 264 and 265). Pure.

/** The must rules, in their stored order: the ones with a penalty, listed first in Settings. */
export function mustRules(rules: readonly StoredPlanRule[]): StoredPlanRule[] {
  return rules.filter((rule) => ["template", "recent", "running", "cap", "new", "vegetarian"].includes(rule.type));
}

/** The facet layers a day or a rule may ask about, with their words. */
export const ASKABLE_LAYERS: readonly { value: FacetLayer; label: string }[] = [
  { value: "mainIngredient", label: "Main ingredient" },
  { value: "diet", label: "Diet" },
  { value: "cuisine", label: "Cuisine" },
  { value: "method", label: "Method" },
  { value: "season", label: "Season" },
];

/** A facet value as a person reads it: "spice-mix" is "Spice mix". */
export function valueLabel(value: string): string {
  const words = value.replaceAll("-", " ");
  return `${words[0]?.toUpperCase() ?? ""}${words.slice(1)}`;
}

export function valueOptions(layer: FacetLayer): { value: string; label: string }[] {
  return FACET_VALUES[layer].map((value) => ({ value, label: valueLabel(value) }));
}

/** Weeks as a Select offers them. */
export function weekOptions(from: number, to: number): { value: string; label: string }[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i).map((n) => ({ value: String(n), label: n === 1 ? "1 week" : `${n} weeks` }));
}

/** A day of the template as its row's line says it, starting with a capital. */
export function dayLine(day: DayTemplate, describe: (day: DayTemplate) => string): string {
  const text = describe(day);
  return `${text[0]?.toUpperCase() ?? ""}${text.slice(1)}`;
}

export { RULE_NAMES, WEEKDAY_NAMES };

/** A day as the week strip shows it: what kind of night, and what it asks, a short line each. Pure. */
export function dayChip(day: DayTemplate): { kind: string; details: string[] } {
  if (!day.plan) return { kind: "Night off", details: day.text ? [day.text] : day.leftovers ? ["Leftovers"] : [] };
  const kind = day.week === "weeknight" ? "Weeknight" : day.week === "weekend" ? "Weekend" : "Any night";
  const details = day.facets.map((facet) => facet.values.map(valueLabel).join(" or "));
  if (day.maxMinutes !== null) details.push(`Under ${day.maxMinutes} min`);
  return { kind, details };
}
