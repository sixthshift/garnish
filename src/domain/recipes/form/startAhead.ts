// The banner over a recipe with a long wait in it. It reads its own times
// rather than borrowing `recipe/durations.ts`: that one finds what a timer can
// count (seconds to hours, with offsets), this one needs only how long a wait
// is at least, and must know "overnight" and days, which no timer should offer.
import type { StepAction } from "./action";
import { amountOf, NUMBER } from "./numbers";
import { clause, sentence, uncapitalise } from "./print";
import { tidy } from "./tidy";

/** A hands-off wait this long, in minutes, has to be planned for. */
const LONG = 30;

const NUMBER_WORDS: Record<string, number> = {
  "half an": 0.5,
  "half a": 0.5,
  "a couple of": 2,
  "a few": 3,
  several: 3,
  an: 1,
  a: 1,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  eight: 8,
  ten: 10,
  twelve: 12,
};
const MINUTES: Record<string, number> = { minute: 1, hour: 60, h: 60, day: 1440, night: 480, week: 10080, month: 43200 };

const COUNT = String.raw`(?:${NUMBER}|\b(?:${Object.keys(NUMBER_WORDS).join("|")})\b)`;
const WAIT = new RegExp(
  String.raw`(up to (?:about )?)?(?:(overnight)|(${COUNT})(?:(?:–| to | or )[^\s–]+)?[\s-]*(minute|hour|h|day|night|week|month)s?\b(?:(?: and)? (${NUMBER}) minutes?\b)?)`,
  "gi"
);

const count = (text: string) => NUMBER_WORDS[text.toLowerCase()] ?? amountOf(text);

/** The least `time` asks for, in minutes: "12 to 18 hours" is 720. Zero where it names no length, or only a limit ("up to 3 days"). Pure. */
export function leastMinutes(time: string): number {
  for (const [, limit, overnight, amount, unit, minutes] of tidy(time).matchAll(WAIT)) {
    if (limit !== undefined) continue;
    if (overnight !== undefined) return MINUTES.night!;
    return count(amount!) * MINUTES[unit!.toLowerCase()]! + (minutes === undefined ? 0 : amountOf(minutes));
  }
  return 0;
}

/**
 * "Start ahead: set the beef aside, 30 minutes to 1 hour." for the longest
 * hands-off wait of 30 minutes or more, the first of equals; null when there
 * is none. `steps` are the recipe's, across its parts in order; one still in
 * its author's words has null actions and says nothing here. Pure.
 */
export function startAhead(steps: readonly { actions: readonly StepAction[] | null }[]): string | null {
  let longest: { action: StepAction; minutes: number } | undefined;
  for (const action of steps.flatMap((step) => step.actions ?? [])) {
    const minutes = action.wait === "hands-off" ? leastMinutes(action.time) : 0;
    if (minutes >= LONG && minutes > (longest?.minutes ?? 0)) longest = { action, minutes };
  }
  if (longest === undefined) return null;
  const { when, say, time } = longest.action;
  const said = [when, say, time].map((field) => uncapitalise(clause(field))).filter((field) => field !== "");
  return sentence(`Start ahead: ${said.join(", ")}`);
}
