import type { ChooseOptions } from "./choose";
import { daysBetween, eatenFrom, lastEaten, shiftDate } from "./history";
import { dinnersPerWeek, type StoredPlanRule } from "./rules";
import { autoWeeks, DEFAULT_OVERDUE, type OverdueParams, rhythmOf } from "./rules/overdue";
import { type PlanEntryFact, type PlanInput, planWeek } from "./week";

// The simulator (decisions.md row 264): the household's rules run week after
// week over its own library, each planned week taken as eaten, and what makes
// a good run of weeks measured. Every recipe back within its rhythm, none
// forgotten for months, the template's days met, must rules broken rarely.
// Pure but for the clock it is given.

export type SimulationInput = Omit<PlanInput, "monday" | "today">;

export type SimulationReport = {
  weeks: number;
  /** Open dinners asked for, and how many the chooser could not fill. */
  nights: number;
  empty: number;
  /** Rules broken, by rule id, over the run: each cost its penalty, or was absolute. */
  broken: Record<string, number>;
  /** Weeks whose first offer was proven the best. */
  proven: number;
  msPerWeek: { mean: number; max: number };
  recipes: number;
  /** Recipes planned at least once, and the names of those never planned. */
  used: number;
  neverUsed: string[];
  /** How often a recipe came up: fewest, median, most. */
  timesUsed: { min: number; median: number; max: number };
  /** How overdue each dinner was when chosen: the mean, and the share chosen before it was due (under 1). */
  dueAtChoice: { mean: number; early: number };
  /** Recipes on the plan two weeks running. */
  backToBack: number;
  /** Recipes that went more than twice their rhythm unplanned by the run's end, and how many dinners each rhythm asks for in four weeks against how many the run plans. */
  forgotten: string[];
  demand: { perFourWeeks: number; plannedPerFourWeeks: number };
};

function overdueParams(rules: readonly StoredPlanRule[]): OverdueParams {
  const rule = rules.find((r) => r.type === "overdue" && r.enabled);
  return rule?.type === "overdue" ? rule.params : DEFAULT_OVERDUE;
}

function median(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

/**
 * Plan `weeks` weeks from the Monday `start`, each on the Sunday before it,
 * taking every planned dinner as eaten and every night off as written.
 */
export function simulate(input: SimulationInput, start: string, weeks: number, options: ChooseOptions & { clock?: () => number } = {}): SimulationReport {
  const clock = options.clock ?? (() => performance.now());
  const entries: PlanEntryFact[] = [...input.entries];
  const broken: Record<string, number> = {};
  const used = new Map<string, number>();
  const dues: number[] = [];
  const times: number[] = [];
  let nights = 0;
  let empty = 0;
  let proven = 0;
  let backToBack = 0;
  let previous = new Set<string>();

  for (let w = 0; w < weeks; w++) {
    const monday = shiftDate(start, 7 * w);
    const began = clock();
    const planned = planWeek({ ...input, entries, monday, today: shiftDate(monday, -1) }, options);
    times.push(clock() - began);
    nights += planned.slots.length;
    if (planned.complete) proven += 1;
    const best = planned.weeks[0];
    if (!best) {
      empty += planned.slots.length;
      continue;
    }
    const thisWeek = new Set<string>();
    for (const night of best.nights) {
      entries.push({ date: night.slot.date, meal: "dinner", recipeId: night.recipe.id, text: night.recipe.name });
      used.set(night.recipe.id, (used.get(night.recipe.id) ?? 0) + 1);
      thisWeek.add(night.recipe.id);
      if (previous.has(night.recipe.id)) backToBack += 1;
      const due = night.reasons.find((reason) => reason.rule === "overdue")?.points;
      // Overdue's points are a hundred to a rhythm: back to how many rhythms overdue.
      if (due !== undefined) dues.push(due / 100);
    }
    for (const off of planned.nightsOff) entries.push({ date: off.date, meal: null, recipeId: null, text: off.text });
    for (const fault of best.broken) broken[fault.rule] = (broken[fault.rule] ?? 0) + 1;
    previous = thisWeek;
  }

  const end = shiftDate(start, 7 * weeks);
  const params = overdueParams(input.rules);
  const auto = autoWeeks(input.recipes.length, dinnersPerWeek(input.rules));
  const last = lastEaten(eatenFrom(entries, input.cooks, end));
  const forgotten = input.recipes
    .filter((recipe) => {
      const eaten = last.get(recipe.id) ?? recipe.lastMade ?? null;
      const since = eaten === null ? daysBetween(start, end) : daysBetween(eaten, end);
      return since > 2 * rhythmOf(recipe, params, auto) * 7;
    })
    .map((recipe) => recipe.name);
  const counts = input.recipes.map((recipe) => used.get(recipe.id) ?? 0);
  const perFourWeeks = input.recipes.reduce((sum, recipe) => sum + 4 / rhythmOf(recipe, params, auto), 0);

  return {
    weeks,
    nights,
    empty,
    broken,
    proven,
    msPerWeek: { mean: times.reduce((a, b) => a + b, 0) / Math.max(1, times.length), max: Math.max(0, ...times) },
    recipes: input.recipes.length,
    used: counts.filter((n) => n > 0).length,
    neverUsed: input.recipes.filter((recipe) => !used.has(recipe.id)).map((recipe) => recipe.name),
    timesUsed: { min: counts.length === 0 ? 0 : Math.min(...counts), median: median(counts), max: Math.max(0, ...counts) },
    dueAtChoice: { mean: dues.reduce((a, b) => a + b, 0) / Math.max(1, dues.length), early: dues.filter((d) => d < 1).length / Math.max(1, dues.length) },
    backToBack,
    forgotten,
    demand: { perFourWeeks, plannedPerFourWeeks: (nights / Math.max(1, weeks)) * 4 },
  };
}

/** The report as lines to print. Pure. */
export function simulationLines(report: SimulationReport): string[] {
  const pct = (n: number, of: number) => (of === 0 ? "—" : `${Math.round((100 * n) / of)}%`);
  const broken = Object.entries(report.broken)
    .map(([rule, n]) => `${rule} ${n}`)
    .join(", ");
  const list = (names: readonly string[]) =>
    names.length === 0 ? "none" : names.length > 12 ? `${names.slice(0, 12).join(", ")} … (${names.length})` : names.join(", ");
  return [
    `Weeks ${report.weeks} · dinners ${report.nights} · left empty ${report.empty}`,
    `Rules broken: ${broken || "none"}`,
    `Proven best: ${report.proven} of ${report.weeks} weeks · ${report.msPerWeek.mean.toFixed(0)} ms a week (slowest ${report.msPerWeek.max.toFixed(0)} ms)`,
    `Recipes ${report.recipes} · planned at least once ${report.used} (${pct(report.used, report.recipes)}) · each came up ${report.timesUsed.min}–${report.timesUsed.max} times, median ${report.timesUsed.median}`,
    `Never planned: ${list(report.neverUsed)}`,
    `Overdue when chosen: mean ${report.dueAtChoice.mean.toFixed(2)} · chosen before due ${pct(report.dueAtChoice.early * 100, 100)}`,
    `Two weeks running: ${report.backToBack}`,
    `Forgotten (over twice their rhythm by the end): ${list(report.forgotten)}`,
    `Demand: the rhythms ask for ${report.demand.perFourWeeks.toFixed(0)} dinners in four weeks; the run plans ${report.demand.plannedPerFourWeeks.toFixed(0)}`,
  ];
}
