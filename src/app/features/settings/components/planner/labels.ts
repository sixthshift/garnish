import { type DayTemplate, type PlanRuleType, type StoredPlanRule, WEEKDAY_NAMES } from "../../../../../domain/plan/planner";
import { FACET_VALUES, type FacetLayer } from "../../../../../domain/recipes/recipe";

// What Settings › Planner calls things (decisions.md rows 264 and 265). Pure.

/** Each rule's name in the list. */
export const RULE_NAMES: Record<PlanRuleType, string> = {
  template: "Your week",
  recent: "Not two weeks running",
  running: "Not two nights running",
  cap: "A cuisine at most so often",
  new: "New recipes",
  vegetarian: "Vegetarian nights",
  overdue: "Bring back what is due",
  season: "In season",
  liked: "Favourites and high ratings",
  shared: "Shared fresh food",
};

/** The must rules, in their order: the ones Settings lets the household reorder. */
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

export { WEEKDAY_NAMES };
