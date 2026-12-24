// The banner over a recipe with a long wait in it. It reads its own times
// rather than borrowing `recipe/durations.ts`: that one finds what a timer can
// count (seconds to hours, with offsets), this one needs only how long a wait
// is at least and at most, and must know "overnight" and days, which no timer should offer.
import type { ActionWords } from "./action";
import { amountOf, NUMBER } from "./numbers";
import { clause, sentence, uncapitalise } from "./print";
import { tidy } from "./tidy";

/** A hands-off wait that may take this long, in minutes, has to be planned for. */
const LONG = 60;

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
  String.raw`(up to (?:about )?)?(?:(overnight)|(${COUNT})(?:(?:–| to | or )([^\s–]+))?[\s-]*(minute|hour|h|day|night|week|month)s?\b(?:(?: and)? (${NUMBER}) minutes?\b)?)`,
  "gi"
);

const count = (text: string) => NUMBER_WORDS[text.toLowerCase()] ?? amountOf(text);

/** One length named in a time, in minutes; `limit` where it is only a limit ("up to 3 days"). */
type Length = { least: number; most: number; limit: boolean };

/** Every length `time` names, in order: "at least 2 hours, up to 3 days" names two. */
function lengths(time: string): Length[] {
  return [...tidy(time).matchAll(WAIT)].map(([, limit, overnight, low, high, unit, minutes]) => {
    if (overnight !== undefined) return { least: MINUTES.night!, most: MINUTES.night!, limit: limit !== undefined };
    const inMinutes = (amount: string) => count(amount) * MINUTES[unit!.toLowerCase()]! + (minutes === undefined ? 0 : amountOf(minutes));
    const least = inMinutes(low!);
    // "an hour or so" has no second figure to read.
    const most = high === undefined ? least : inMinutes(high) || least;
    return { least, most, limit: limit !== undefined };
  });
}

/** The least `time` asks for, in minutes: "12 to 18 hours" is 720. Zero where it names no length, or only a limit ("up to 3 days"). Pure. */
export function leastMinutes(time: string): number {
  return lengths(time).find((length) => !length.limit)?.least ?? 0;
}

/** The most `time` may take, in minutes: "30 minutes to 1 hour" is 60, "at least 2 hours, up to 3 days" is 4320. Zero where it names no length. Pure. */
export function mostMinutes(time: string): number {
  return Math.max(0, ...lengths(time).map((length) => length.most));
}

/**
 * "Start ahead: set the beef aside, 30 minutes to 1 hour." for the longest
 * hands-off wait that may take an hour or more; null when there is none. The
 * longest is the one that asks for most at the least, the first of equals, so
 * a wait with only a limit ("up to 3 days") asks for nothing. `steps` are the
 * recipe's, across its parts in order; one still in its author's words has
 * null actions and says nothing here. Pure.
 */
export function startAhead(steps: readonly { actions: readonly ActionWords[] | null }[]): string | null {
  let longest: { action: ActionWords; minutes: number } | undefined;
  for (const action of steps.flatMap((step) => step.actions ?? [])) {
    if (action.wait !== "hands-off" || mostMinutes(action.time) < LONG) continue;
    const minutes = leastMinutes(action.time);
    if (minutes > (longest?.minutes ?? 0)) longest = { action, minutes };
  }
  if (longest === undefined) return null;
  const { when, say, time } = longest.action;
  const said = [when, say, time].map((field) => uncapitalise(clause(field))).filter((field) => field !== "");
  return sentence(`Start ahead: ${said.join(", ")}`);
}
