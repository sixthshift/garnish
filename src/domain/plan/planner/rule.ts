import type { Meal } from "./meals";

// What the chooser works from and what a rule is (decisions.md row 264). The
// chooser knows slots, history, rules and how to compare two weeks, and
// nothing about fish, beef or rhythms: every judgement about a recipe is a
// rule's. Pure types and one helper.

/** A recipe as the chooser holds it: an id, and whatever else the rules read. */
export type ChoosableRecipe = { id: string };

/** A dinner (or any meal) to fill: one day, one meal. */
export type Slot = { date: string; meal: Meal };

/** What already stands on the plan around the slots: this week's entries and the end of the week before. */
export type Standing = { date: string; meal: Meal | null; recipeId: string | null; text: string };

/**
 * One meal eaten. A planned dinner on a day gone by counts as eaten
 * (`planned`); a Made this confirms one or adds one never planned (`made`).
 * Which of the two a rule trusts, and how far, is the rule's to say.
 */
export type Eaten = { date: string; recipeId: string; source: "planned" | "made" };

/** Everything a run reads, read once: the same snapshot always gives the same week. */
export type Snapshot<R extends ChoosableRecipe> = {
  /** The Monday of the week being planned, `YYYY-MM-DD`; it also seeds the final tie-break. */
  monday: string;
  today: string;
  slots: readonly Slot[];
  recipes: readonly R[];
  history: readonly Eaten[];
  standing: readonly Standing[];
};

/** One slot with the recipe the chooser put in it. */
export type Night<R extends ChoosableRecipe> = { slot: Slot; recipe: R };

/**
 * The week as a rule sees it when judging one night: the snapshot, the
 * other nights chosen so far (all of them once the week is complete, only
 * those placed yet while it is being searched), and a lookup for the
 * recipes the standing entries and the history name.
 */
export type WeekView<R extends ChoosableRecipe> = {
  snapshot: Snapshot<R>;
  others: readonly Night<R>[];
  recipe: (id: string) => R | undefined;
  /**
   * How many nights are still to be placed besides the one judged: 0 on a
   * complete week. A rule about what the week holds as a whole ("at least two
   * vegetarian nights") reads it to break only once the week can no longer
   * keep it, which is what lets it be judged early.
   */
  open: number;
};

/**
 * A must rule's word on one night: allowed (perhaps with a reason worth
 * showing), or broken, always with a reason. `times` says how far a rule about
 * the whole week is broken (one vegetarian night short, two new recipes over),
 * and a rule with a penalty costs it that many times; one unless said.
 */
export type MustVerdict = { allowed: true; reason?: string } | { allowed: false; reason: string; times?: number };

/** A points rule's word on one night. */
export type Points = { points: number; reason?: string };

/**
 * Must: whether a recipe may go on a night. The household orders must rules,
 * and when they cannot all be kept the lowest placed breaks first.
 *
 * `early` (true unless said) promises that placing more nights never lifts
 * a break this rule gives, so the search may judge it on a half-planned week
 * and drop what cannot win. "No beef two nights running" is early; so is "at
 * least two vegetarian nights", which breaks only once the nights still open
 * (`WeekView.open`) cannot make up the count. A rule that could not say that
 * of a half-planned week would be `early: false`, judged on complete weeks
 * only, and the search could then not steer towards keeping it.
 */
export type MustRule<R extends ChoosableRecipe> = {
  id: string;
  tier: "must";
  early?: boolean;
  /**
   * "night" (unless said): a break is about the night it is judged on, and is
   * said under it. "week": about the week as a whole ("at most two not made
   * yet"), so it is still counted a night at a time, but said once, for the
   * week, rather than under every night it touches.
   */
  scope?: "night" | "week";
  /**
   * What breaking it costs, in points off the week's total (decisions.md row
   * 267): on each night that breaks it, or once for a rule about the whole
   * week. Without one the rule is absolute: no number of points outweighs it,
   * and when such rules clash the lowest placed breaks first. The household's
   * rules all have one; "a recipe once a week" does not.
   */
  penalty?: number;
  judge: (recipe: R, slot: Slot, week: WeekView<R>) => MustVerdict | null;
};

/**
 * Score: points for a recipe on a night, added up over the week into one
 * total (how overdue it is, whether it is a favourite, whether it shares
 * Tuesday's coriander). A rule that reads the snapshot alone gives a recipe on
 * a night the same points whatever else is placed, so the search counts it
 * exactly. A rule that reads the other nights (`week.others`) says `most`: the
 * most it could ever give that recipe on that night, which is what lets the
 * search bound a half-planned week, and so find the best week rather than the
 * first.
 */
export type ScoreRule<R extends ChoosableRecipe> = {
  id: string;
  tier: "score";
  judge: (recipe: R, slot: Slot, week: WeekView<R>) => Points | null;
  most?: (recipe: R, slot: Slot, snapshot: Snapshot<R>) => number;
};

export type Rule<R extends ChoosableRecipe> = MustRule<R> | ScoreRule<R>;

/** A slot's key: date and meal together are the slot. Pure. */
export function slotKey(slot: Slot): string {
  return `${slot.date} ${slot.meal}`;
}
