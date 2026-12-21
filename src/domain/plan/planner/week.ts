import { type ChooseOptions, type ChooseResult, type ChosenWeek, chooseWeek, compareMust, comparePoints, compareWeeks, judgeWeek, swapChoices } from "./choose";
import { eatenFrom, type LoggedCook, shiftDate } from "./history";
import type { Meal } from "./meals";
import type { Slot, Snapshot, Standing } from "./rule";
import { activeTemplate, rulesFrom, type StoredPlanRule } from "./rules";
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

/** Open dinners without building the cook history just to check a suggestion. */
export function openingsFor(input: PlanInput) {
  return openNights(input.monday, input.today, input.entries, activeTemplate(input.rules));
}

/** The chooser's snapshot for a week, and the nights the template takes off. Pure. */
function snapshotFor(input: PlanInput): { snapshot: Snapshot<PlanRecipe>; nightsOff: NightOff[] } {
  const sunday = shiftDate(input.monday, 6);
  const { slots, nightsOff } = openingsFor(input);
  const previousMonday = shiftDate(input.monday, -7);
  // What stands around the slots: this week's entries and the week before, so a rule sees Sunday's beef from Monday.
  // Dinners only: a lunch of last night's pie is not a second pie this week, nor beef the night before.
  const standing: Standing[] = input.entries.filter((entry) => isDinner(entry) && entry.date >= previousMonday && entry.date <= sunday);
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

/** A night as the page holds it: the day and the recipe on it. */
export type ChosenNightFact = { date: string; recipeId: string };

function nightsOf(input: PlanInput, chosen: readonly ChosenNightFact[]) {
  const byId = new Map(input.recipes.map((recipe) => [recipe.id, recipe]));
  return [...chosen]
    .sort((a, b) => a.date.localeCompare(b.date))
    .flatMap((night) => {
      const recipe = byId.get(night.recipeId);
      return recipe ? [{ slot: { date: night.date, meal: "dinner" as const }, recipe }] : [];
    });
}

/** The week as the household has it now, judged: each night's reasons and what it breaks. A recipe no longer in the library is left out. Pure. */
export function judgePlannedWeek(input: PlanInput, chosen: readonly ChosenNightFact[]): ChosenWeek<PlanRecipe> {
  const { snapshot } = snapshotFor(input);
  return judgeWeek(snapshot, rulesFrom(input.rules), nightsOf(input, chosen));
}

/** Hold every other night fixed. For an empty night, include the first recipe
 * as the starting point so it competes with every replacement too. */
function alternativesFor(input: PlanInput, chosen: readonly ChosenNightFact[], date: string) {
  const current = chosen.find((night) => night.date === date);
  const initial = current?.recipeId ?? input.recipes[0]?.id;
  if (!initial) return null;
  const others = chosen.filter((night) => night.date !== date);
  const held = new Map(others.map((night) => [night.recipeId, night.date]));
  const { snapshot } = snapshotFor(input);
  const rules = rulesFrom(input.rules);
  const week = judgeWeek(snapshot, rules, nightsOf(input, [...others, { date, recipeId: initial }]));
  const swaps = swapChoices(snapshot, rules, week, { date, meal: "dinner" });
  return { current, held, week, swaps };
}

/**
 * Swap one night: the best recipe for it with the other nights held as they
 * are, never one another night already has, skipping the recipes in `skip`
 * (the ones it has already offered), so pressing again steps down the list;
 * back to the best when the list runs out, which the page takes as the start
 * of a fresh round. Null when the library has nothing else. Pure.
 */
export function swapPlannedNight(input: PlanInput, chosen: readonly ChosenNightFact[], date: string, skip: readonly string[]): ChosenWeek<PlanRecipe> | null {
  const choices = alternativesFor(input, chosen, date);
  if (!choices) return null;
  const { current, held, week, swaps } = choices;
  const ranked = current ? swaps : [week, ...swaps].sort(compareWeeks);
  let bestUnused: ChosenWeek<PlanRecipe> | undefined;
  for (const candidate of ranked) {
    const id = candidate.nights.find((night) => night.slot.date === date)?.recipe.id;
    if (!id || held.has(id)) continue;
    bestUnused ??= candidate;
    if (!skip.includes(id)) return candidate;
  }
  return bestUnused ?? ranked[0] ?? null;
}

/**
 * How one recipe stacks up on a night, the rest of the week held: its points
 * on the night, every score rule's added up, and why it is not the one there:
 * on another night already, a rule it would break, or nothing beyond its
 * points.
 */
export type NightChoice = {
  recipeId: string;
  /** True for the recipe on the night now. */
  current: boolean;
  total: number;
  /** The other night it is on, `YYYY-MM-DD`, when it is. */
  elsewhere: string | null;
  /** What it would break here, in the rules' words; empty when nothing. */
  breaks: string[];
};

/**
 * Every recipe for one night with the other nights held as they are, best
 * first: the must rules as the chooser compares them, then the points the
 * recipe gets on the night, which is the number the list shows, then the
 * week's comparison. (A shared food also adds to the night it is shared with,
 * which the week's own total counts; ordering by the night's points keeps the
 * list in the order of what it shows.) The recipe on the night now is in the
 * list, marked, for comparison. Pure.
 */
export function nightChoices(input: PlanInput, chosen: readonly ChosenNightFact[], date: string): NightChoice[] {
  if (!chosen.some((night) => night.date === date)) return [];
  const choices = alternativesFor(input, chosen, date);
  if (!choices?.current) return [];
  const { current, held, week, swaps } = choices;
  const ownBroken = new Set(week.broken.filter((b) => b.slot === null).map((b) => b.rule));
  return [week, ...swaps]
    .flatMap((candidate) => {
      const night = candidate.nights.find((n) => n.slot.date === date);
      if (!night) return [];
      const points = night.reasons.reduce((sum, reason) => sum + (reason.points ?? 0), 0);
      return [{ candidate, night, points }];
    })
    .sort((a, b) => compareMust(a.candidate.must, b.candidate.must) || comparePoints(a.points, b.points) || compareWeeks(a.candidate, b.candidate))
    .map(({ candidate, night, points }) => ({
      recipeId: night.recipe.id,
      current: night.recipe.id === current.recipeId,
      total: points,
      elsewhere: held.get(night.recipe.id) ?? null,
      breaks: [
        // A repeat is already explained by the date in "elsewhere".
        ...night.reasons.filter((r) => r.broken && r.rule !== "once").map((r) => r.text),
        ...candidate.broken.filter((b) => b.slot === null && !ownBroken.has(b.rule)).map((b) => b.reason),
      ],
    }));
}
