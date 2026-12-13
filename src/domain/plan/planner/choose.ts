import { hash32 as hash } from "../../../lib/lists";
import type { ChoosableRecipe, MustRule, Night, Rule, ScoreRule, Slot, Snapshot, TieBreakRule, WeekView } from "./rule";
import { slotKey } from "./rule";

// The chooser (decisions.md row 264): the best week the rules allow, and the
// same week every time. Two weeks are compared tier by tier: the one that
// breaks no must rule, or breaks the lowest-placed one, wins; then the higher
// score; then the higher tie-break; then a seal hashed from the week's Monday
// and its recipes. A lower tier never outweighs a higher one.
//
// The search fills the fussiest night first (the one fewest recipes may go
// on) and, within a night, tries recipes best first; it drops any
// half-planned week that cannot beat the weeks it already holds, judging
// early must rules on what is placed and assuming the best score for what is
// not. It stops after a fixed number of steps, so a run is bounded and still
// the same every time; `complete` says whether the week is proven the best,
// and when it is not it is the best found in that effort. Pure.

/** Something a rule said about a night, to show beside it. */
export type Reason = { rule: string; tier: Rule<ChoosableRecipe>["tier"]; text: string; points?: number; broken?: true };

/** A night of a chosen week, with what the rules said about it. */
export type ChosenNight<R extends ChoosableRecipe> = Night<R> & { reasons: Reason[] };

/** A must rule a week breaks: where, for a rule about a night; null for a rule about the whole week, said once. */
export type Broken = { rule: string; slot: Slot | null; reason: string };

/** A complete week and what it scored. Nights are in the snapshot's slot order. */
export type ChosenWeek<R extends ChoosableRecipe> = {
  nights: ChosenNight<R>[];
  broken: Broken[];
  /** Breaks per must rule, in the rules' order: compared first, highest-placed rule first. */
  must: number[];
  score: number;
  tiebreak: number;
  /** The final tie-break, from the Monday and the recipes: lower wins. */
  seal: number;
};

export type ChooseResult<R extends ChoosableRecipe> = {
  /** Best first, each a different set of recipes: the first is the week, the rest are Next best week. */
  weeks: ChosenWeek<R>[];
  /** True when the first week is proven the best; false when the budget ran out first and it is the best found. */
  complete: boolean;
};

export type ChooseOptions = { weeks?: number; budget?: number };

/**
 * Steps (a rule judging a recipe for a night) the search may take: about a
 * third of a second for seven dinners over 300 recipes. The first week it
 * reaches is built best first. On a small library the budget is enough to prove
 * the week the best; on a large one it runs out, and the week kept is the best
 * found, which keeps every must rule it can but may be a step below the best on
 * score (`complete` says which).
 */
export const DEFAULT_BUDGET = 300_000;

/** Points closer than this are equal, so the order sums were added in never decides a week. */
const EPSILON = 1e-9;

function compareMust(a: readonly number[], b: readonly number[]): number {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return a[i]! - b[i]!;
  }
  return 0;
}

function comparePoints(a: number, b: number): number {
  if (Math.abs(a - b) <= EPSILON) return 0;
  return b - a;
}

/** Negative when `a` is the better week. Tier by tier, then the seal. Pure. */
export function compareWeeks<R extends ChoosableRecipe>(a: ChosenWeek<R>, b: ChosenWeek<R>): number {
  return compareMust(a.must, b.must) || comparePoints(a.score, b.score) || comparePoints(a.tiebreak, b.tiebreak) || a.seal - b.seal;
}

type Tiers<R extends ChoosableRecipe> = { must: MustRule<R>[]; score: ScoreRule<R>[]; tiebreak: TieBreakRule<R>[] };

function tiers<R extends ChoosableRecipe>(rules: readonly Rule<R>[]): Tiers<R> {
  return {
    must: rules.filter((rule): rule is MustRule<R> => rule.tier === "must"),
    score: rules.filter((rule): rule is ScoreRule<R> => rule.tier === "score"),
    tiebreak: rules.filter((rule): rule is TieBreakRule<R> => rule.tier === "tiebreak"),
  };
}

function lookup<R extends ChoosableRecipe>(snapshot: Snapshot<R>): (id: string) => R | undefined {
  const byId = new Map(snapshot.recipes.map((recipe) => [recipe.id, recipe]));
  return (id) => byId.get(id);
}

function soloScore<R extends ChoosableRecipe>(rules: readonly ScoreRule<R>[], recipe: R, slot: Slot, snapshot: Snapshot<R>): number {
  let total = 0;
  for (const rule of rules) total += rule.judge(recipe, slot, snapshot)?.points ?? 0;
  return total;
}

/** A complete week judged by every rule, each night against all the others. Pure. */
function evaluate<R extends ChoosableRecipe>(
  snapshot: Snapshot<R>,
  rules: Tiers<R>,
  nights: readonly Night<R>[],
  recipe: (id: string) => R | undefined
): ChosenWeek<R> {
  const must = rules.must.map(() => 0);
  const broken: Broken[] = [];
  let score = 0;
  let tiebreak = 0;
  const chosen = nights.map((night, index): ChosenNight<R> => {
    const week: WeekView<R> = { snapshot, others: nights.filter((_, i) => i !== index), recipe, open: 0 };
    const reasons: Reason[] = [];
    rules.must.forEach((rule, k) => {
      const verdict = rule.judge(night.recipe, night.slot, week);
      if (!verdict) return;
      if (!verdict.allowed) {
        must[k]! += 1;
        if (rule.scope === "week") {
          if (!broken.some((b) => b.rule === rule.id)) broken.push({ rule: rule.id, slot: null, reason: verdict.reason });
        } else {
          broken.push({ rule: rule.id, slot: night.slot, reason: verdict.reason });
          reasons.push({ rule: rule.id, tier: "must", text: verdict.reason, broken: true });
        }
      } else if (verdict.reason) {
        reasons.push({ rule: rule.id, tier: "must", text: verdict.reason });
      }
    });
    for (const rule of rules.score) {
      const said = rule.judge(night.recipe, night.slot, snapshot);
      if (!said) continue;
      score += said.points;
      if (said.reason) reasons.push({ rule: rule.id, tier: "score", text: said.reason, points: said.points });
    }
    for (const rule of rules.tiebreak) {
      const said = rule.judge(night.recipe, night.slot, week);
      if (!said) continue;
      tiebreak += said.points;
      if (said.reason) reasons.push({ rule: rule.id, tier: "tiebreak", text: said.reason, points: said.points });
    }
    return { ...night, reasons };
  });
  const seal = hash(`${snapshot.monday}|${nights.map((night) => night.recipe.id).join(",")}`);
  return { nights: chosen, broken, must, score, tiebreak, seal };
}

/** The weeks kept so far: the best few, each a different set of recipes. */
class Kept<R extends ChoosableRecipe> {
  readonly weeks: ChosenWeek<R>[] = [];
  private readonly keys: string[] = [];
  constructor(private readonly size: number) {}

  get full(): boolean {
    return this.weeks.length >= this.size;
  }

  get last(): ChosenWeek<R> | undefined {
    return this.weeks[this.weeks.length - 1];
  }

  offer(week: ChosenWeek<R>): void {
    const key = week.nights
      .map((night) => night.recipe.id)
      .sort()
      .join(",");
    const at = this.keys.indexOf(key);
    if (at >= 0) {
      if (compareWeeks(week, this.weeks[at]!) >= 0) return;
      this.weeks.splice(at, 1);
      this.keys.splice(at, 1);
    }
    let i = this.weeks.length;
    while (i > 0 && compareWeeks(week, this.weeks[i - 1]!) < 0) i--;
    if (i >= this.size) return;
    this.weeks.splice(i, 0, week);
    this.keys.splice(i, 0, key);
    if (this.weeks.length > this.size) {
      this.weeks.pop();
      this.keys.pop();
    }
  }
}

/**
 * The best week for the snapshot's slots, and after it up to `weeks - 1`
 * next best, each a different set of recipes (the same recipes on other
 * nights is not another week). No recipes, no weeks. Pure.
 */
export function chooseWeek<R extends ChoosableRecipe>(snapshot: Snapshot<R>, rules: readonly Rule<R>[], options: ChooseOptions = {}): ChooseResult<R> {
  const size = Math.max(1, options.weeks ?? 1);
  const budget = options.budget ?? DEFAULT_BUDGET;
  const ruled = tiers(rules);
  const recipe = lookup(snapshot);
  const slots = snapshot.slots;
  if (snapshot.recipes.length === 0) return { weeks: [], complete: true };
  if (slots.length === 0) return { weeks: [evaluate(snapshot, ruled, [], recipe)], complete: true };

  const early = ruled.must.map((rule) => rule.early !== false);
  const alone: WeekView<R> = { snapshot, others: [], recipe, open: slots.length - 1 };

  // Each night's recipes, best first: fewest early breaks on their own, then
  // the highest score, then the most tie-break points on their own (so the
  // first week reached already leans on the season and what is liked), then a
  // hash of the night and the recipe.
  const candidates = slots.map((slot) => {
    const ranked = snapshot.recipes.map((candidate) => {
      const breaks = ruled.must.map((rule, k) => (early[k] && rule.judge(candidate, slot, alone)?.allowed === false ? 1 : 0));
      return {
        recipe: candidate,
        breaks,
        score: soloScore(ruled.score, candidate, slot, snapshot),
        lean: ruled.tiebreak.reduce((sum, rule) => sum + (rule.judge(candidate, slot, alone)?.points ?? 0), 0),
        seal: hash(`${snapshot.monday}|${slotKey(slot)}|${candidate.id}`),
      };
    });
    ranked.sort((a, b) => compareMust(a.breaks, b.breaks) || comparePoints(a.score, b.score) || comparePoints(a.lean, b.lean) || a.seal - b.seal);
    return ranked;
  });

  // The fussiest night first: fewest recipes it may take without a break.
  const order = slots
    .map((_, index) => ({ index, free: candidates[index]!.filter((c) => c.breaks.every((b) => b === 0)).length }))
    .sort((a, b) => a.free - b.free || a.index - b.index)
    .map((entry) => entry.index);
  // The most the nights still to place could add to the score.
  const ceiling = new Array<number>(order.length + 1).fill(0);
  for (let i = order.length - 1; i >= 0; i--) {
    ceiling[i] = ceiling[i + 1]! + Math.max(...candidates[order[i]!]!.map((c) => c.score));
  }

  const kept = new Kept<R>(size);
  const placed: (Night<R> | undefined)[] = slots.map(() => undefined);
  let steps = 0;
  let complete = true;

  const search = (depth: number, must: number[], score: number): void => {
    if (depth === order.length) {
      // A complete week is judged by every rule on every night: it costs that many steps.
      steps += slots.length * rules.length;
      // The first complete week is always kept, however the budget stands: an answer, even unproven, beats none.
      if (steps > budget && kept.weeks.length > 0) {
        complete = false;
        return;
      }
      if (steps > budget) complete = false;
      kept.offer(evaluate(snapshot, ruled, placed as Night<R>[], recipe));
      return;
    }
    const index = order[depth]!;
    const slot = slots[index]!;
    const others = placed.filter((night): night is Night<R> => night !== undefined);
    const week: WeekView<R> = { snapshot, others, recipe, open: order.length - depth - 1 };
    // Judge every recipe for this night against the nights already placed,
    // then try them best first; once one cannot beat the kept weeks, none
    // after it can, so the rest are skipped.
    const tried = candidates[index]!.map((candidate) => {
      const next = must.slice();
      ruled.must.forEach((rule, k) => {
        if (early[k] && rule.judge(candidate.recipe, slot, week)?.allowed === false) next[k]! += 1;
      });
      return { recipe: candidate.recipe, next, total: score + candidate.score, lean: candidate.lean };
    });
    steps += tried.length * Math.max(1, early.filter(Boolean).length);
    if (steps > budget && kept.weeks.length > 0) {
      complete = false;
      return;
    }
    tried.sort((a, b) => compareMust(a.next, b.next) || comparePoints(a.total, b.total) || comparePoints(a.lean, b.lean));
    for (const { recipe: chosen, next, total } of tried) {
      const worst = kept.last;
      if (kept.full && worst) {
        const byMust = compareMust(next, worst.must);
        if (byMust > 0) break;
        if (byMust === 0 && comparePoints(total + ceiling[depth + 1]!, worst.score) > 0) break;
      }
      placed[index] = { slot, recipe: chosen };
      search(depth + 1, next, total);
      placed[index] = undefined;
      if (!complete) return;
    }
  };

  search(
    0,
    ruled.must.map(() => 0),
    0
  );
  return { weeks: kept.weeks, complete };
}

/**
 * A week as it stands, judged by every rule: the nights the household kept,
 * swapped or took off, with each night's reasons and what it breaks. Pure.
 */
export function judgeWeek<R extends ChoosableRecipe>(snapshot: Snapshot<R>, rules: readonly Rule<R>[], nights: readonly Night<R>[]): ChosenWeek<R> {
  return evaluate(snapshot, tiers(rules), nights, lookup(snapshot));
}

/**
 * Swap: every other recipe for one night, the rest of the week held as it
 * stands, best first by the same comparison. The first is what Swap puts
 * there; pressing again steps down the list. Pure.
 */
export function swapChoices<R extends ChoosableRecipe>(snapshot: Snapshot<R>, rules: readonly Rule<R>[], week: ChosenWeek<R>, slot: Slot): ChosenWeek<R>[] {
  const ruled = tiers(rules);
  const recipe = lookup(snapshot);
  const key = slotKey(slot);
  const at = week.nights.findIndex((night) => slotKey(night.slot) === key);
  if (at < 0) return [];
  const current = week.nights[at]!.recipe.id;
  const nights: Night<R>[] = week.nights.map(({ slot: s, recipe: r }) => ({ slot: s, recipe: r }));
  return snapshot.recipes
    .filter((candidate) => candidate.id !== current)
    .map((candidate) =>
      evaluate(
        snapshot,
        ruled,
        nights.map((night, i) => (i === at ? { slot: night.slot, recipe: candidate } : night)),
        recipe
      )
    )
    .sort(compareWeeks);
}
