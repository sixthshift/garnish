// A step printed from its actions. The order and the joining words are fixed
// here, so every recipe reads the same and a change to the look is a change to
// this file.
import { HEATS, type StepAction } from "./action";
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
 * preposition ("off the heat") is kept.
 */
function heatPhrase(heat: string): string {
  if (heat === "") return "";
  if (/^(?:over|at|on|in|off) /i.test(heat)) return ` ${uncapitalise(heat)}`;
  const word = (/\p{Lu}{2}/u.test(heat) ? heat : heat.toLowerCase()).replace(/ heat$/, "").replace(/\bmedium (low|high)\b/g, "medium-$1");
  if (STOVE.test(word)) return ` over ${word} heat`;
  if (/^\d|\d ?(?:[°º]|[CF]\b)|^gas\b/i.test(heat)) return ` at ${heat}`;
  return ` on ${heat}`;
}

/** The cue with its "until", unless it opens with one ("just until") or with another word that does the job ("when golden"). */
function cuePhrase(until: string): string {
  const cue = uncapitalise(until);
  return /^(?:(?:just|only|or) )?(?:until|till|when|once|as soon as)\b/.test(cue) ? cue : `until ${cue}`;
}

/** `[When,] say [heat] [, during] [until cue][, time][, repeat].` */
function printAction(action: StepAction): string {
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

/** One line of a step: an action, or a warning about the action before it. */
export type StepLine = { kind: "action" | "warning"; text: string };

/** The step's lines in order, one an action and each warning a line of its own after the action it is about. Pure. */
export function stepLines(actions: readonly StepAction[]): StepLine[] {
  return actions.flatMap((action) => [
    { kind: "action" as const, text: printAction(action) },
    ...action.notes
      .filter((note) => note.kind === "warning")
      // A warning is emphasised throughout, so bold of its own would end it early.
      .map((note) => ({ kind: "warning" as const, text: sentence(note.text.replaceAll("**", "")) })),
  ]);
}

/**
 * The step's text and supporting line. The text is `stepLines` as a bullet
 * list, a warning in bold; the supporting line is every other note, in order. Pure.
 */
export function printStep(actions: readonly StepAction[]): { text: string; summary: string } {
  const lines = stepLines(actions).map(({ kind, text }) => (kind === "warning" ? `- **${text}**` : `- ${text}`));
  const support = actions.flatMap((action) => action.notes).filter((note) => note.kind !== "warning");
  return { text: lines.join("\n"), summary: support.map((note) => sentence(note.text)).join(" ") };
}
