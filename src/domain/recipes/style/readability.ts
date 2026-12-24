// What a rewrite can get wrong while losing nothing: the same instruction said twice, a step with nothing to do, an
// ingredient note pasted into a sentence, imperial units and words from another kitchen, and, where a step is a form,
// a thing put in a box it does not belong in. Reported, never failed: the household is shown each one beside the house
// style's version and decides.

import { stepLines } from "../form";
import { contentWordsOf } from "./conservation";
import { factsOf } from "./facts";
import type { OriginalPart, RestyledAction, RestyledLists, RestyledPart, RestyledStep } from "./restyleCheck";

/** One thing that reads wrong in a rewrite, and the words it is about. */
export type ReadingIssue = {
  kind: "repeated" | "idle" | "fragment" | "imperial" | "word" | "heading" | "prep" | "boxes" | "use" | "empty" | "stray";
  /** The rewrite's own words the issue is about, as they read there. */
  item: string;
  /** What to tell the household, one sentence. */
  message: string;
};

/** How long a run of words has to be before saying it twice counts: long enough that "1 tbsp of the vegetable oil in" does not. */
const RUN = 7;

/** How many of a run's words have to say something: "of the vegetable oil in the wok" is seven words and three things, and a method says it wherever it is true. */
const SAYING = 4;

/** A supporting line that gives another way of doing the step: written out whole, as the house style asks, so it repeats the step's words by design. */
const ALTERNATIVE = /^(?:alternatively|or\b|instead\b|to (?:bake|cook|make) (?:it|them) (?:in|on))|\b(?:can instead|instead of)\b/i;

/** A step's or a note's words, folded for comparing: lower case, letters and digits only. */
function wordsOf(text: string): string[] {
  return text.toLowerCase().match(/[\p{L}\p{N}½¼¾⅓⅔]+/gu) ?? [];
}

/** Every run of `RUN` words in each text, mapped to the texts it is in. */
function runsByText(texts: readonly string[]): Map<string, Set<number>> {
  const runs = new Map<string, Set<number>>();
  texts.forEach((text, t) => {
    const words = wordsOf(text);
    for (let i = 0; i + RUN <= words.length; i++) {
      const run = words.slice(i, i + RUN).join(" ");
      const at = runs.get(run) ?? new Set<number>();
      at.add(t);
      runs.set(run, at);
    }
  });
  return runs;
}

/**
 * What a step says, a text for each thing said: a form's clauses and notes one
 * by one, without the heats, cues and times the printer adds, since a curry
 * may simmer over medium-low heat twice; or a step in words as its text and
 * its supporting line. An instruction in two
 * of them is said twice. Another way of doing the step is left out, since it
 * repeats the step on purpose.
 */
function stepTexts(parts: readonly { steps: readonly { text: string; summary?: string; actions?: RestyledAction[] | null }[] }[]): string[] {
  return parts
    .flatMap((part) =>
      part.steps.flatMap((step) => {
        if (step.actions) return step.actions.flatMap(({ say, notes }) => [say, ...notes.flatMap((note) => (note.kind === "alternative" ? [] : [note.text]))]);
        return [step.text, ALTERNATIVE.test((step.summary ?? "").trim()) ? "" : (step.summary ?? "")];
      })
    )
    .filter((text) => text.trim() !== "");
}

/**
 * The runs of words the rewrite says in two places — two lines or steps, a
 * step and its own supporting line, a step and the recipe's `keeping` — that
 * the author did not already say twice. One finding for each pair of places,
 * however long the shared run. Pure.
 */
export function repeatedRuns(original: readonly OriginalPart[], restyled: readonly RestyledPart[], keeping: readonly string[] = []): string[] {
  const authorRepeats = new Set([...runsByText(stepTexts(original))].filter(([, at]) => at.size > 1).map(([run]) => run));
  const pairs = new Map<string, string>();
  for (const [run, at] of runsByText([...stepTexts(restyled), ...keeping])) {
    if (at.size < 2 || authorRepeats.has(run) || contentWordsOf([run]).length < SAYING) continue;
    const key = [...at].slice(0, 2).join(":");
    if (!pairs.has(key)) pairs.set(key, run);
  }
  return [...pairs.values()];
}

/** A step that only puts something aside, or only waits, with no time and no cue: nothing for the cook to do there. */
const IDLE = /^(?:set|leave|keep|put|let)\b[^.]*?\b(?:aside|rest|stand|sit)\b[^.]*?\.?$/i;

const isIdle = (text: string) => IDLE.test(text) && !/\d|\b(?:until|overnight)\b/i.test(text);

/**
 * Steps whose whole text is an idle instruction, with no number and no
 * "until": of a form, one whose every action is, as its lines read. Pure.
 */
export function idleSteps(restyled: readonly RestyledPart[]): string[] {
  return restyled
    .flatMap((part) => part.steps)
    .flatMap((step) => {
      const said = step.actions ? stepLines(step.actions).flatMap((line) => (line.kind === "action" ? [line.text] : [])) : [step.text.trim()];
      return said.length > 0 && said.every(isIdle) ? [said.join(" ")] : [];
    });
}

/**
 * An ingredient's note pasted into a sentence after its food, "the water,
 * hot": the note's words belong on the list, and in a step they read as a
 * fragment. Only a short first phrase of the note, and only right after the
 * food's own name.
 * Pure.
 */
export function noteFragments(original: readonly OriginalPart[], restyled: readonly RestyledPart[]): string[] {
  const rows = original.flatMap((part) => part.ingredients);
  const prose = restyled.flatMap((part) => part.steps.flatMap((step) => [step.text, step.summary])).join("\n");
  const found = new Set<string>();
  for (const part of restyled) {
    part.rows.forEach((row, i) => {
      const food = rows[row]?.food;
      // The note's first phrase: "hot, to soak the mushrooms" is pasted in as "the water, hot" just the same.
      const note = (part.notes[i] ?? "").split(/[,;(]/)[0]!.trim().replace(/[.]+$/, "");
      if (!food || note === "" || note.split(/\s+/).length > 3) return;
      for (const name of [food.name, food.pluralName ?? ""].filter((n) => n.trim() !== "")) {
        const pattern = new RegExp(`\\b${escapeRegExp(name.trim())},\\s+${escapeRegExp(note)}\\b`, "i");
        const match = prose.match(pattern);
        if (match) found.add(match[0]);
      }
    });
  }
  return [...found];
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** An imperial measure in a step or a note: inches, quarts, ounces, pounds, pints, gallons, °F, a fraction glyph's included ("¼-inch"). Cups and spoons are the household's own. */
const IMPERIAL =
  /(?<![\w½¼¾⅓⅔.])[\d½¼¾⅓⅔][\d./½¼¾⅓⅔]*(?:\s*(?:to|-|–)\s*[\d½¼¾⅓⅔][\d./½¼¾⅓⅔]*)?[\s-]*(?:inch(?:es)?|in\.|"|qt\.?|quarts?|oz\.?|ounces?|lbs?\.?|pounds?|pints?|gallons?|fl\.?\s?oz)(?=\W|$)|\b\d+\s*°\s*F\b/gi;

/** The imperial measures the rewrite's steps and notes, and its `listed` lines, still carry. Pure. */
export function imperialMeasures(restyled: readonly RestyledPart[], listed: readonly string[] = []): string[] {
  const texts = [...restyled.flatMap((part) => [...part.steps.flatMap((step) => [step.title, step.text, step.summary]), ...part.notes]), ...listed];
  return [...new Set(texts.flatMap((text) => text.match(IMPERIAL) ?? []).map((measure) => measure.trim()))];
}

/** Another kitchen's word, and the household's for the same thing (the seeded guide's Australian kitchen words, and its foods). */
const OTHER_WORDS: readonly [RegExp, string][] = [
  [/\bskillets?\b/i, "frying pan"],
  [/\bbaking sheets?\b|\bsheet pans?\b/i, "baking tray"],
  [/\bparchment(?: paper)?\b/i, "baking paper"],
  [/\bbroil(?:er|ed|ing)?\b/i, "grill"],
  [/\bimmersion blender\b/i, "stick blender"],
  [/\bcheesecloth\b/i, "muslin"],
  [/\bpackages?\b/i, "packet"],
  [/\bpreheat(?:ed|ing)?\b/i, "heat"],
  [/\bscallions?\b/i, "spring onion"],
  [/\bcornstarch\b/i, "cornflour"],
  [/\bcilantro\b/i, "coriander"],
  [/\ball-purpose flour\b/i, "plain flour"],
  [/\b(?:powdered|confectioners'?) sugar\b/i, "icing sugar"],
  [/\bground (?:beef|pork|chicken|lamb|turkey)\b/i, "mince"],
];

/** The household's words for the other kitchen's words in `texts`: what the rewrite is told to say in their place, so its author said them. Pure. */
export function householdWords(texts: readonly string[]): string[] {
  const prose = texts.join("\n");
  return OTHER_WORDS.flatMap(([pattern, ours]) => (pattern.test(prose) ? [ours] : []));
}

/** `text` with the household's word in place of each of another kitchen's. Pure. */
export function inHouseholdWords(text: string): string {
  return OTHER_WORDS.reduce((said, [pattern, ours]) => said.replace(new RegExp(pattern, "gi"), ours), text);
}

/**
 * The other kitchen's words the rewrite's steps, and its `listed` lines, still
 * use, each with the household's word for it. A word in the name of one of the
 * recipe's own `foods` is the household's, whatever this list says: a step is
 * told to call an ingredient by that name. Pure.
 */
export function otherKitchenWords(
  restyled: readonly RestyledPart[],
  { listed = [], foods = [] }: { listed?: readonly string[]; foods?: readonly string[] } = {}
): { word: string; ours: string }[] {
  const prose = [...restyled.flatMap((part) => part.steps.flatMap((step) => [step.title, step.text, step.summary])), ...listed].join("\n");
  return OTHER_WORDS.flatMap(([pattern, ours]) => {
    const match = foods.some((food) => pattern.test(food)) ? null : prose.match(pattern);
    return match ? [{ word: match[0], ours }] : [];
  });
}

/**
 * A part named for how the list was sorted rather than for what it makes —
 * "For the rest of the dish", "For the chicken and marinade", "Choose one",
 * "Extras" — which the house style lays out by what is made instead. Pure.
 */
const SORTING_HEADING = /^(?:for\b|(?:the )?rest of\b|choose\b|extras?\b|optional\b|other ingredients\b|everything else\b)/i;

export function sortingHeadings(restyled: readonly RestyledPart[]): string[] {
  return restyled.map((part) => part.name.trim()).filter((name) => SORTING_HEADING.test(name));
}

/** A step that prepares everything: what the house style's "Prepare the ingredients" is labelled. */
const PREP_STEP = /^prepare\b/i;

/**
 * The prep step when it is not the recipe's first step — after a marinade's
 * own step, say — with where it is: cutting comes before anything is cooked
 * or marinated. Null when there is no prep step or it is first. Pure.
 */
export function latePrepStep(restyled: readonly RestyledPart[]): { title: string; n: number } | null {
  const steps = restyled.flatMap((part) => part.steps);
  const at = steps.findIndex((step) => PREP_STEP.test(step.title.trim()));
  return at > 0 ? { title: steps[at]!.title.trim(), n: at + 1 } : null;
}

/** Whether `text` has the words of `phrase`, one after another. */
function saysRun(text: string, phrase: string): boolean {
  const run = wordsOf(phrase).join(" ");
  return run !== "" && ` ${wordsOf(text).join(" ")} `.includes(` ${run} `);
}

/** Whether `text` has every number of `phrase`, each with its unit; false where `phrase` has none with a unit. */
function saysNumbers(text: string, phrase: string): boolean {
  const wanted = factsOf([phrase]).filter((fact) => /[a-z]$/.test(fact));
  const said = factsOf([text]);
  return wanted.length > 0 && wanted.every((fact) => said.includes(fact));
}

/** Whether a clause already says the stove's heat: "over high heat", "turn the heat to high", but not "in a medium bowl". */
function saysHeat(say: string, heat: string): boolean {
  const word = escapeRegExp(heat.trim().replace(/ heat$/i, ""));
  if (word === "") return false;
  return new RegExp(String.raw`\b${word}\s+(?:heat|flame)\b|\b(?:heat|flame)\s+(?:(?:up|down|back)\s+)*to\s+${word}\b`, "i").test(say);
}

/** Whether a clause already has an "until" about what the cue is about: "sauté until tender" beside "until the onions are tender". One about something else is a cue of its own. */
function saysCue(say: string, until: string): boolean {
  const own = /\buntil\b(.*)/i.exec(say)?.[1];
  if (own === undefined) return false;
  const cue = new Set(contentWordsOf([until]).map((word) => word.key));
  return contentWordsOf([own]).some((word) => cue.has(word.key));
}

/** What an action's `say` holds that one of its own boxes holds too, by the name the household would give it; null when nothing is. */
function boxInSay({ say, heat, during, until, time, when }: RestyledAction): "heat" | "cue" | "time" | "meanwhile" | "condition" | null {
  if (saysRun(say, when)) return "condition";
  if (saysHeat(say, heat) || saysNumbers(say, heat)) return "heat";
  if (saysRun(say, until) || saysCue(say, until)) return "cue";
  if (saysNumbers(say, time) || saysRun(say, time)) return "time";
  if (saysRun(say, during)) return "meanwhile";
  return null;
}

const formedSteps = (restyled: readonly RestyledPart[]) =>
  restyled.flatMap((part) => part.steps).flatMap((step) => (step.actions ? [{ ...step, actions: step.actions }] : []));

/** The actions that say their own condition, heat, cue, time or meanwhile in the clause as well as in its box, so that it prints twice. Pure. */
export function boxedTwice(restyled: readonly RestyledPart[]): { say: string; box: string }[] {
  return formedSteps(restyled).flatMap((step) =>
    step.actions.flatMap((action) => {
      const box = boxInSay(action);
      return box === null ? [] : [{ say: action.say, box }];
    })
  );
}

/** The ingredient numbers, from 1, that an action uses and the recipe, of `count` rows, does not have. Pure. */
export function unknownUses(count: number, restyled: readonly RestyledPart[]): number[] {
  const used = formedSteps(restyled).flatMap((step) => step.actions.flatMap((action) => action.uses.map((use) => use.row)));
  return [...new Set(used.filter((row) => row < 0 || row >= count))].map((row) => row + 1);
}

/** The steps a form gave no actions, by label. Pure. */
export function emptySteps(restyled: readonly RestyledPart[]): string[] {
  return formedSteps(restyled).flatMap((step) => (step.actions.length === 0 ? [step.title.trim()] : []));
}

/** The prep step's actions that use no ingredient: heating an oven or lining a tray is the start of a cooking step. Pure. */
export function strayPrep(restyled: readonly RestyledPart[]): string[] {
  const isPrep = (step: RestyledStep) => PREP_STEP.test(step.title.trim());
  return formedSteps(restyled).flatMap((step) => (isPrep(step) ? step.actions.flatMap((action) => (action.uses.length === 0 ? [action.say] : [])) : []));
}

/**
 * Everything that reads wrong in a rewrite, each worded for the household.
 * The check over what the rewrite kept is `checkRestyle`; this is the one
 * over how it reads. Pure.
 */
export function readingIssues(
  original: readonly OriginalPart[],
  restyled: readonly RestyledPart[],
  { equipment, keeping }: RestyledLists = { equipment: [], keeping: [] }
): ReadingIssue[] {
  const rows = original.flatMap((part) => part.ingredients);
  const foods = rows.flatMap((row) => (row.food ? [row.food.name, row.food.pluralName ?? ""] : []));
  const listed = [...equipment, ...keeping];
  return [
    ...repeatedRuns(original, restyled, keeping).map((item) => ({ kind: "repeated" as const, item, message: `“${item}…” is said twice.` })),
    ...idleSteps(restyled).map((item) => ({ kind: "idle" as const, item, message: `“${item}” is a step with nothing to do.` })),
    ...noteFragments(original, restyled).map((item) => ({
      kind: "fragment" as const,
      item,
      message: `“${item}” reads as a list note pasted into a sentence.`,
    })),
    ...imperialMeasures(restyled, listed).map((item) => ({ kind: "imperial" as const, item, message: `“${item}” is still imperial.` })),
    ...[latePrepStep(restyled)].flatMap((late) =>
      late === null
        ? []
        : [{ kind: "prep" as const, item: late.title, message: `“${late.title}” is step ${late.n}: it belongs first, before anything is cooked or marinated.` }]
    ),
    ...sortingHeadings(restyled).map((item) => ({
      kind: "heading" as const,
      item,
      message: `“${item}” only sorts the list: its lines belong in the parts that use them.`,
    })),
    ...otherKitchenWords(restyled, { listed, foods }).map(({ word, ours }) => ({
      kind: "word" as const,
      item: word,
      message: `“${word}” is not the household's word: ${ours}.`,
    })),
    ...emptySteps(restyled).map((item) => ({ kind: "empty" as const, item, message: `The step “${item}” says nothing to do.` })),
    ...boxedTwice(restyled).map(({ say, box }) => ({
      kind: "boxes" as const,
      item: say,
      message: `“${say}” already says ${box === "meanwhile" ? "what goes on meanwhile" : `its ${box}`}, so it is printed twice.`,
    })),
    ...strayPrep(restyled).map((item) => ({ kind: "stray" as const, item, message: `“${item}” is in the prep step but prepares no ingredient.` })),
    ...unknownUses(rows.length, restyled).map((n) => ({
      kind: "use" as const,
      item: String(n),
      message: `A step uses ingredient ${n}, which the recipe does not have.`,
    })),
  ];
}
