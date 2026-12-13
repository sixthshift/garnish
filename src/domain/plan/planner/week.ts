import { type ChooseOptions, type ChooseResult, chooseWeek } from "./choose";
import { eatenFrom, type LoggedCook, shiftDate } from "./history";
import type { Meal } from "./meals";
import type { Slot, Snapshot, Standing } from "./rule";
import { rulesFrom, type StoredPlanRule } from "./rules";
import type { PlanRecipe } from "./rules/recipe";
import { dayOf, type TemplateParams } from "./rules/template";

// A week planned from plain data (decisions.md row 264): the recipes that can
// be a dinner, the plan's entries and the cook log, and the household's rules,
// made into the chooser's snapshot and run. The server reads the data and the
// simulator makes it up; both plan the same way. Pure.

/** How far back the history reaches: a year covers every rhythm a household sets. */
export const HISTORY_DAYS = 365;

/** A plan entry as the planner reads it. */
export type PlanEntryFact = { date: string; meal: Meal | null; recipeId: string | null; text: string };

export type PlanInput = {
  monday: string;
  today: string;
  /** The recipes that can be a dinner on their own, already narrowed by course (row 209). */
  recipes: readonly PlanRecipe[];
  /** The plan from `HISTORY_DAYS` before today to the week's Sunday. */
  entries: readonly PlanEntryFact[];
  /** The cook log over the same stretch. */
  cooks: readonly LoggedCook[];
  rules: readonly StoredPlanRule[];
};

/** A night the template takes off, and the line it writes. */
export type NightOff = { date: string; text: string };

/** Whether an entry is its day's dinner: one that says dinner, or says no meal at all ("Dinner at Mum's"). */
function isDinner(entry: PlanEntryFact): boolean {
  return entry.meal === null || entry.meal === "dinner";
}

/**
 * The week's open dinners: a day from today on whose dinner is not already
 * planned, and that the template does not take off. A day the template takes
 * off with a line to write is a night off. Pure.
 */
export function openNights(
  monday: string,
  today: string,
  entries: readonly PlanEntryFact[],
  template: TemplateParams | null
): { slots: Slot[]; nightsOff: NightOff[] } {
  const taken = new Set(entries.filter(isDinner).map((entry) => entry.date));
  const slots: Slot[] = [];
  const nightsOff: NightOff[] = [];
  for (let i = 0; i < 7; i++) {
    const date = shiftDate(monday, i);
    if (date < today || taken.has(date)) continue;
    const day = template ? dayOf(template, date) : null;
    if (day && !day.plan) {
      if (day.text) nightsOff.push({ date, text: day.text });
      continue;
    }
    slots.push({ date, meal: "dinner" });
  }
  return { slots, nightsOff };
}

/** The template the household has on, if it has one. */
function templateOf(rules: readonly StoredPlanRule[]): TemplateParams | null {
  const rule = rules.find((r) => r.type === "template" && r.enabled);
  return rule?.type === "template" ? rule.params : null;
}

/** The chooser's snapshot for a week, and the nights the template takes off. Pure. */
export function snapshotFor(input: PlanInput): { snapshot: Snapshot<PlanRecipe>; nightsOff: NightOff[] } {
  const sunday = shiftDate(input.monday, 6);
  const week = input.entries.filter((entry) => entry.date >= input.monday && entry.date <= sunday);
  const { slots, nightsOff } = openNights(input.monday, input.today, week, templateOf(input.rules));
  // What stands around the slots: this week's entries and the week before, so a rule sees Sunday's beef from Monday.
  const standing: Standing[] = input.entries.filter((entry) => entry.date >= shiftDate(input.monday, -7) && entry.date <= sunday);
  // Eaten by the time the week starts: a dinner planned for tonight, when the
  // week ahead is planned on a Sunday, will have been eaten by its Monday, so it
  // counts; planning the week already under way, what is past counts.
  const history = eatenFrom(input.entries, input.cooks, input.today > input.monday ? input.today : input.monday);
  return { snapshot: { monday: input.monday, today: input.today, slots, recipes: input.recipes, history, standing }, nightsOff };
}

export type PlannedWeek = ChooseResult<PlanRecipe> & { slots: Slot[]; nightsOff: NightOff[] };

/** The week planned: the chooser's weeks over the household's rules, and the nights off. Pure. */
export function planWeek(input: PlanInput, options: ChooseOptions = {}): PlannedWeek {
  const { snapshot, nightsOff } = snapshotFor(input);
  return { ...chooseWeek(snapshot, rulesFrom(input.rules), options), slots: [...snapshot.slots], nightsOff };
}
