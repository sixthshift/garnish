// A step printed from its actions. The order and the joining words are fixed
// here, so every recipe reads the same and a change to the look is a change to
// this file.
import { type ActionNote, type ActionWords, HEATS } from "./action";
import { tidy } from "./tidy";

/** A field ready to be joined into a line: on one line, with no punctuation of its own at the end. */
export function clause(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[\s.,;:!]+$/, "");
}

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** For words that move inside a sentence. "I" and a word in capitals ("BBQ") keep theirs. */
export const uncapitalise = (text: string) => text.replace(/^(?!I\b)\p{Lu}(?=\p{Ll}|\s)/u, (letter) => letter.toLowerCase());

/** Tidied, opening with a capital and closing with a full stop. */
export function sentence(text: string): string {
  const out = capitalise(tidy(text.replace(/\s+/g, " ").trim()));
  return /[.?…]["”’]?$/.test(out) ? out : `${out}.`;
}

const STOVE = new RegExp(`^(?:${HEATS.join("|")})(?: to (?:${HEATS.join("|")}))?$`);

/**
 * " over medium heat" for a stove's heat, " at 180°C" for a temperature, " on
 * LOW" for anything else, which is an appliance's setting. Capitals are what
 * tell a slow cooker's LOW from a low flame. One that brings its own
 * preposition ("off the heat", "to 180°C") is kept.
 */
function heatPhrase(heat: string): string {
  if (heat === "") return "";
  if (/^(?:over|at|on|in|off|to) /i.test(heat)) return ` ${uncapitalise(heat)}`;
  const word = (/\p{Lu}{2}/u.test(heat) ? heat : heat.toLowerCase()).replace(/ heat$/, "").replace(/\bmedium (low|high)\b/g, "medium-$1");
  if (STOVE.test(word)) return ` over ${word} heat`;
  if (/^\d|\d ?(?:[°º]|[CF]\b)|^gas\b/i.test(heat)) return ` at ${heat}`;
  return ` on ${heat}`;
}

/** The cue with its "until", unless it opens with one ("just until") or with another word that does the job ("when golden", "to soft peaks"). */
function cuePhrase(until: string): string {
  const cue = uncapitalise(until);
  const bare = cue.replace(/^until (?=to\b)/, "");
  return /^(?:(?:just|only|or) )?(?:until|till|when|once|as soon as|to)\b/.test(bare) ? bare : `until ${bare}`;
}

/** `[When,] say [heat] [, during] [until cue][, time][, repeat].` */
function printAction(action: ActionWords): string {
  const when = clause(action.when);
  const say = clause(action.say);
  const during = clause(action.during);
  const until = clause(action.until);
  let line = when === "" ? say : `${when}, ${uncapitalise(say)}`;
  line += heatPhrase(clause(action.heat));
  if (during !== "") line += `, ${uncapitalise(during)}`;
  if (until !== "") line += `${during === "" ? "" : ","} ${cuePhrase(until)}`;
  for (const last of [clause(action.time).replace(/^for /i, ""), clause(action.repeat)]) if (last !== "") line += `, ${uncapitalise(last)}`;
  return sentence(line);
}

/** One line of a step: an action, with the recipe's notes it points at, or a warning or another note about the action before it. `note` is which kind of note. */
export type StepLine =
  | { kind: "action"; text: string; noteIds?: string[] }
  | { kind: "warning"; text: string }
  | { kind: "note"; note: Exclude<ActionNote["kind"], "warning">; text: string };

/** The step's lines in order: each action, then its notes a line each, as they were written. Pure. */
export function stepLines(actions: readonly ActionWords[]): StepLine[] {
  return actions.flatMap((action) => [
    { kind: "action" as const, text: printAction(action), ...(action.noteIds?.length && { noteIds: action.noteIds }) },
    ...action.notes.map(({ kind, text }) =>
      kind === "warning"
        ? // A warning is emphasised throughout, so bold of its own would end it early.
          { kind, text: sentence(text.replaceAll("**", "")) }
        : { kind: "note" as const, note: kind, text: sentence(text) }
    ),
  ]);
}

/** What the step says to do as one paragraph, with no list marks or bold: a timer's name, a prompt, a line of a review. Pure. */
export function stepProse(actions: readonly ActionWords[]): string {
  return stepLines(actions)
    .filter((line) => line.kind !== "note")
    .map((line) => line.text.replaceAll("**", ""))
    .join(" ");
}

/**
 * The step's text and supporting line, for a reader of words alone. The text is
 * the actions and warnings as a bullet list, a warning in bold; the supporting
 * line is every other note, in order. They stay apart because a timer is found
 * in the text, and "every peek adds 20 minutes" is not one. Pure.
 */
export function printStep(actions: readonly ActionWords[]): { text: string; summary: string } {
  const lines = stepLines(actions);
  const instructions = lines.filter((line) => line.kind !== "note").map(({ kind, text }) => (kind === "warning" ? `- **${text}**` : `- ${text}`));
  const support = lines.filter((line) => line.kind === "note").map((line) => line.text);
  return { text: instructions.join("\n"), summary: support.join(" ") };
}
