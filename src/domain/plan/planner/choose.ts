import { hash32 as hash } from "../../../lib/lists";
import type { ChoosableRecipe, MustRule, Night, Rule, ScoreRule, Slot, Snapshot, WeekView } from "./rule";
import { slotKey } from "./rule";

// The chooser (decisions.md row 264): the best week the rules allow, and the
// same week every time. Two weeks are compared on the absolute rules first
// (a must rule with no penalty: the one that breaks none, or breaks the
// lowest-placed one, wins); then the one with the higher total of points, a
// rule with a penalty taking it off for each break (row 267); then a seal
// hashed from the week's Monday and its recipes.
//
// The search fills the fussiest night first (the one fewest recipes may go
// on) and, within a night, tries recipes best first; it drops any
// half-planned week that cannot beat the weeks it already holds, judging
// early must rules on what is placed and assuming the most points for what is
// not, and for what a rule that reads the other nights may yet give. It stops after a fixed number of steps, so a run is bounded and still
// the same every time; `complete` says whether the week is proven the best,
// and when it is not it is the best found in that effort. Pure.

/** Something a rule said about a night, to show beside it. */
export type Reason = { rule: string; tier: Rule<ChoosableRecipe>["tier"]; text: string; points?: number; broken?: true };

/** A night of a chosen week, with what the rules said about it. */
export type ChosenNight<R extends ChoosableRecipe> = Night<R> & { reasons: Reason[] };

/** A must rule a week breaks: where, for a rule about a night; null for a rule about the whole week, said once. `points` is what it cost, for a rule with a penalty. */
export type Broken = { rule: string; slot: Slot | null; reason: string; points?: number };

/** A complete week and what it scored. Nights are in the snapshot's slot order. */
export type ChosenWeek<R extends ChoosableRecipe> = {
  nights: ChosenNight<R>[];
  broken: Broken[];
  /** Breaks per absolute rule (a must rule with no penalty), in the rules' order: compared first, highest-placed rule first. */
  must: number[];
  /** The week's points, every score rule on every night added up. */
  score: number;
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
const DEFAULT_BUDGET = 300_000;

/** Points closer than this are equal, so the order sums were added in never decides a week. */
const EPSILON = 1e-9;

/** Negative when `a` breaks less: the must rules compared highest-placed first. Pure. */
export function compareMust(a: readonly number[], b: readonly number[]): number {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return a[i]! - b[i]!;
  }
  return 0;
}

/** Negative when `a` is the more points, points closer than a billionth being equal. Pure. */
export function comparePoints(a: number, b: number): number {
  if (Math.abs(a - b) <= EPSILON) return 0;
  return b - a;
}

/** Negative when `a` is the better week. The must rules, then the points, then the seal. Pure. */
export function compareWeeks<R extends ChoosableRecipe>(a: ChosenWeek<R>, b: ChosenWeek<R>): number {
  return compareMust(a.must, b.must) || comparePoints(a.score, b.score) || a.seal - b.seal;
}

type Tiers<R extends ChoosableRecipe> = {
  /** Absolute: no penalty, compared before any points. */
  must: MustRule<R>[];
  /** With a penalty: each break costs it, off the points. */
  soft: (MustRule<R> & { penalty: number })[];
  /** Score rules that read the snapshot alone: exact however the week goes. */
  solo: ScoreRule<R>[];
  /** Score rules that read the other nights, each with the most it could give. */
  week: (ScoreRule<R> & { most: NonNullable<ScoreRule<R>["most"]> })[];
};

function tiers<R extends ChoosableRecipe>(rules: readonly Rule<R>[]): Tiers<R> {
  const score = rules.filter((rule): rule is ScoreRule<R> => rule.tier === "score");
  return {
    must: rules.filter((rule): rule is MustRule<R> => rule.tier === "must" && rule.penalty === undefined),
    soft: rules.filter((rule): rule is Tiers<R>["soft"][number] => rule.tier === "must" && rule.penalty !== undefined),
    solo: score.filter((rule) => rule.most === undefined),
    week: score.filter((rule): rule is Tiers<R>["week"][number] => rule.most !== undefined),
  };
}

function lookup<R extends ChoosableRecipe>(snapshot: Snapshot<R>): (id: string) => R | undefined {
  const byId = new Map(snapshot.recipes.map((recipe) => [recipe.id, recipe]));
  return (id) => byId.get(id);
}

/** Points for a candidate before the search commits to it. */
function pointsFor<R extends ChoosableRecipe>(rules: readonly ScoreRule<R>[], recipe: R, slot: Slot, week: WeekView<R>): number {
  let total = 0;
  for (const rule of rules) total += rule.judge(recipe, slot, week)?.points ?? 0;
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
  const weekCost = new Map<string, { times: number; reason: string; penalty: number }>();
  const scores = [...rules.solo, ...rules.week];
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
    for (const rule of rules.soft) {
      const verdict = rule.judge(night.recipe, night.slot, week);
      if (!verdict) continue;
      if (!verdict.allowed) {
        // A rule about the whole week costs once for how far it is broken, and is said once, for the week.
        if (rule.scope === "week") {
          const times = verdict.times ?? 1;
          const said = weekCost.get(rule.id);
          if (!said || times > said.times) weekCost.set(rule.id, { times, reason: verdict.reason, penalty: rule.penalty });
        } else {
          broken.push({ rule: rule.id, slot: night.slot, reason: verdict.reason, points: -rule.penalty });
          reasons.push({ rule: rule.id, tier: "score", text: verdict.reason, points: -rule.penalty, broken: true });
          score -= rule.penalty;
        }
      } else if (verdict.reason) {
        reasons.push({ rule: rule.id, tier: "must", text: verdict.reason });
      }
    }
    for (const rule of scores) {
      const said = rule.judge(night.recipe, night.slot, week);
      if (!said) continue;
      score += said.points;
      if (said.reason) reasons.push({ rule: rule.id, tier: "score", text: said.reason, points: said.points });
    }
    return { ...night, reasons };
  });
  for (const [rule, { times, reason, penalty }] of weekCost) {
    broken.push({ rule, slot: null, reason, points: -penalty * times });
    score -= penalty * times;
  }
  const seal = hash(`${snapshot.monday}|${nights.map((night) => night.recipe.id).join(",")}`);
  return { nights: chosen, broken, must, score, seal };
}

/** The same dinners on different nights count as one suggestion. Repeats still count. */
export function dinnerSetKey(ids: string[]): string {
  return ids.toSorted().join(",");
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
    const key = dinnerSetKey(week.nights.map((night) => night.recipe.id));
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

  // Rules with a penalty the search can count as it goes: those whose break on a half-planned week is final.
  const softEarly = ruled.soft.filter((rule) => rule.early !== false);
  const stepCost = Math.max(1, ruled.must.filter((rule) => rule.early !== false).length + softEarly.length + ruled.week.length);
  const alone: WeekView<R> = { snapshot, others: [], recipe, open: slots.length - 1 };

  // Each night's recipes, best first: fewest early breaks on their own, then
  // the most points on their own, then the most a rule that reads the other
  // nights could add, then a hash of the night and the recipe. `exact` is what
  // the rules that read the snapshot alone give, `most` that and the most the
  // others could.
  const candidates = slots.map((slot) => {
    const ranked = snapshot.recipes.map((candidate) => {
      const breaks = ruled.must.map((rule) => (rule.early !== false && rule.judge(candidate, slot, alone)?.allowed === false ? 1 : 0));
      const exact = pointsFor(ruled.solo, candidate, slot, alone);
      // What its breaks on its own would cost, to rank it before any night is placed; the search counts them again against what is placed.
      const cost = softEarly.reduce(
        (sum, rule) => sum + (rule.scope !== "week" && rule.judge(candidate, slot, alone)?.allowed === false ? rule.penalty : 0),
        0
      );
      return {
        recipe: candidate,
        breaks,
        exact,
        cost,
        most: exact + ruled.week.reduce((sum, rule) => sum + rule.most(candidate, slot, snapshot), 0),
        seal: hash(`${snapshot.monday}|${slotKey(slot)}|${candidate.id}`),
      };
    });
    ranked.sort(
      (a, b) => compareMust(a.breaks, b.breaks) || comparePoints(a.exact - a.cost, b.exact - b.cost) || comparePoints(a.most, b.most) || a.seal - b.seal
    );
    return ranked;
  });

  // The fussiest night first: fewest recipes it may take without a break.
  const order = slots
    .map((_, index) => ({ index, free: candidates[index]!.filter((c) => c.breaks.every((b) => b === 0)).length }))
    .sort((a, b) => a.free - b.free || a.index - b.index)
    .map((entry) => entry.index);
  // The most the nights still to place could add to the points.
  const ceiling = new Array<number>(order.length + 1).fill(0);
  for (let i = order.length - 1; i >= 0; i--) {
    ceiling[i] = ceiling[i + 1]! + Math.max(...candidates[order[i]!]!.map((c) => c.most));
  }

  const kept = new Kept<R>(size);
  const placed: (Night<R> | undefined)[] = slots.map(() => undefined);
  let steps = 0;
  let complete = true;

  // `score` is the most the nights placed could end with: what the rules that
  // read the snapshot alone gave them, and the most the others could, since a
  // night placed early may yet share Thursday's coriander once Thursday is placed.
  // `paid` is the rules about the whole week already broken, which cost once.
  const search = (depth: number, must: number[], score: number, paid: ReadonlySet<string>): void => {
    if (depth === order.length) {
      // A complete week is judged by every rule on every night: it costs that many steps.
      steps += slots.length * rules.length;
      // The first complete week is always kept, however the budget stands: an answer, even unproven, beats none.
      if (steps > budget) {
        complete = false;
        if (kept.weeks.length > 0) return;
      }
      kept.offer(evaluate(snapshot, ruled, placed as Night<R>[], recipe));
      return;
    }
    const index = order[depth]!;
    const slot = slots[index]!;
    const others = placed.filter((night): night is Night<R> => night !== undefined);
    const week: WeekView<R> = { snapshot, others, recipe, open: order.length - depth - 1 };
    // Judge every recipe for this night against the nights already placed,
    // and try them best first: fewest breaks, then the most points they give
    // now. A recipe that can no longer beat the kept weeks is skipped.
    const tried = candidates[index]!.map((candidate) => {
      const next = must.slice();
      ruled.must.forEach((rule, k) => {
        if (rule.early !== false && rule.judge(candidate.recipe, slot, week)?.allowed === false) next[k]! += 1;
      });
      // A break of a rule with a penalty against the nights placed is final: it is taken off now, the week's own once.
      let cost = 0;
      let nextPaid = paid;
      for (const rule of softEarly) {
        if (rule.scope === "week" && nextPaid.has(rule.id)) continue;
        const verdict = rule.judge(candidate.recipe, slot, week);
        if (verdict?.allowed !== false) continue;
        // How far a rule about the week is broken can only grow as nights are placed: what it is now is a floor.
        cost += rule.penalty * (rule.scope === "week" ? (verdict.times ?? 1) : 1);
        if (rule.scope === "week") nextPaid = new Set([...nextPaid, rule.id]);
      }
      const now = candidate.exact - cost + pointsFor(ruled.week, candidate.recipe, slot, week);
      return { recipe: candidate.recipe, next, now, total: score + candidate.most - cost, paid: nextPaid };
    });
    steps += tried.length * stepCost;
    if (steps > budget && kept.weeks.length > 0) {
      complete = false;
      return;
    }
    tried.sort((a, b) => compareMust(a.next, b.next) || comparePoints(a.now, b.now) || comparePoints(a.total, b.total));
    for (const { recipe: chosen, next, total, paid: nextPaid } of tried) {
      const worst = kept.last;
      if (kept.full && worst) {
        const byMust = compareMust(next, worst.must);
        // Sorted by must first: once one breaks more than the kept, every one after does.
        if (byMust > 0) break;
        if (byMust === 0 && comparePoints(total + ceiling[depth + 1]!, worst.score) > 0) continue;
      }
      placed[index] = { slot, recipe: chosen };
      search(depth + 1, next, total, nextPaid);
      placed[index] = undefined;
      if (!complete) return;
    }
  };

  search(
    0,
    ruled.must.map(() => 0),
    0,
    new Set()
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
