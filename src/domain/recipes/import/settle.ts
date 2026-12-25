// Which food each ingredient line is, as the model says: one of the household's, or a new one the line names. It is asked
// about every line, those the rules matched too, since "steamed rice" being the food "rice" is a question of meaning. The
// answer is held to the household's own list and to the line's own words, and where it says nothing the rules' match stands.

import { z } from "zod";
import { readJsonAnswer } from "../../../lib/ai";
import type { FoodCandidate, ReviewRow } from "../ingredient";
import { ImportError } from "./errors";
import { MAX_AI_TEXT } from "./model";

/** How long the question is given. It reads a few lines and picks from a list: seconds, with room for a slow provider. */
export const SETTLE_TIMEOUT_MS = 45_000;

/** The line Review shows when the model could not say which foods the lines are. */
export const SETTLE_NOTE = "Couldn't check the ingredients against your foods. They are matched by name alone.";

/** A new food's name longer than this is a description, not a food. */
export const MAX_SETTLED_FOOD_WORDS = 4;

/** What the model said one line is: a food the household has, or a new one by name. */
export type SettledLine<F> = { line: number; food: { kind: "existing"; row: F } | { kind: "create"; name: string } };

/** The lines the model is asked about, by their place among `rows`: every one that says something. Pure. */
export function linesToSettle<U, F>(rows: readonly ReviewRow<U, F>[]): { line: number; text: string }[] {
  return rows.flatMap((row, line) => (row.originalText.trim() !== "" ? [{ line, text: row.originalText }] : []));
}

/** Whether the question fits what one request may carry (`MAX_AI_TEXT`): the lines and the household's food names together. Pure. */
export function settleFits(lines: readonly { text: string }[], foods: readonly FoodCandidate[]): boolean {
  return lines.reduce((total, { text }) => total + text.length, 0) + foods.reduce((total, food) => total + food.name.length + 2, 0) <= MAX_AI_TEXT;
}

/** The answer's shape for the request's `response_format`: one entry a line, each slot a string that may be empty. */
export const SETTLE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["lines"],
  properties: {
    lines: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["line", "food", "newFood"],
        properties: { line: { type: "integer" }, food: { type: "string" }, newFood: { type: "string" } },
      },
    },
  },
} as const;

/**
 * What the model is asked: each line by its number, the household's foods to
 * choose from, and when a new food may be named. An empty answer for a line is
 * always allowed, because a line left as its author's text loses nothing and a
 * wrong food puts the wrong thing on a shopping list. Pure.
 */
export function settlePrompt(lines: readonly { line: number; text: string }[], foods: readonly FoodCandidate[]): string {
  return [
    "Each numbered line below is an ingredient line of a recipe. A household keeps a list of the foods it buys. For each line, say which food it is, and answer with JSON matching the schema, one entry for each line, by its number.",
    "",
    '- `food`: the household\'s food this line is, copied exactly from the list below. Choose one when the line is that food under another name or with words around it: a cut, a size, a brand, a state or a preparation ("lean, skin-on pork belly" is pork belly; "extra honey" is honey; "scallions" is spring onion). Read the whole line, not only its first word: onion powder is not onion, and beef stock is not beef. Never choose a food that is only similar. Where more than one fits, choose the most particular: chicken thigh before chicken. A line that offers a choice is its first one, read in full ("chicken or beef stock cube" is a chicken stock cube), or the next one when only that is on the list ("veal or pork chops" is pork chop where the list has no veal chop).',
    '- `newFood`: only when the household has no such food. The food\'s own name in the line\'s own words, lower case, singular, with no amount, unit, size, brand, state or preparation ("rock sugar" for "2 tablespoons rock sugar (or granulated sugar)"; "instant noodle" for "1 packet instant noodles"). Four words at most, every one of them a word of the line.',
    '- Leave both empty for a line that is not one food to buy: a heading, a line naming two foods ("salt and pepper"), or anything you are unsure of. An empty answer is better than a wrong one.',
    "- Never fill both `food` and `newFood` for one line.",
    "- Answer with the JSON only.",
    "",
    `THE HOUSEHOLD'S FOODS: ${foods.map((food) => food.name).join(", ")}`,
    "",
    "LINES:",
    ...lines.map(({ line, text }) => `${line}. ${text}`),
  ].join("\n");
}

const AnswerSchema = z.object({
  lines: z.array(z.object({ line: z.number().int(), food: z.string().default(""), newFood: z.string().default("") })).default([]),
});

/** A word as two spellings of it are compared: lower case, no accents, and without a plain plural's ending. Pure. */
function stem(word: string): string {
  const plain = word.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return plain.length > 3 ? plain.replace(/(?:ies|es|s)$/u, (ending) => (ending === "ies" ? "y" : "")) : plain;
}

/** The words of a text, as letters and digits. Pure. */
function wordsOf(text: string): string[] {
  return text.split(/[^\p{L}\p{N}'’-]+/u).filter((word) => word !== "");
}

/** The household's food a name means: its own name or plural before another food's other name, as the parser and the connector choose. Pure. */
function foodNamed<F extends FoodCandidate>(name: string, foods: readonly F[]): F | null {
  const wanted = name.trim().toLocaleLowerCase("en-AU");
  if (wanted === "") return null;
  const is = (other: string | null) => other !== null && other.toLocaleLowerCase("en-AU") === wanted;
  return foods.find((food) => is(food.name) || is(food.pluralName)) ?? foods.find((food) => food.aliases.some(is)) ?? null;
}

/**
 * The model's answer as what each asked line is. A line it was not asked
 * about, or answered twice, is ignored. `food` stands only when the household
 * has a food of that name. `newFood` stands only as a food in its own right
 * said by the line itself: one to four words, each of them a word of the line,
 * give or take a plural; a name the household already has is that food. Every
 * other answer leaves its line out, so the row stays as the rules read it.
 * Throws `ImportError` when the answer is not the JSON asked for. Pure.
 */
export function parseSettlement<F extends FoodCandidate>(
  content: string,
  asked: readonly { line: number; text: string }[],
  foods: readonly F[]
): SettledLine<F>[] {
  const read = readJsonAnswer(content, AnswerSchema, "lines", "no line was matched");
  if (!read.ok) throw new ImportError("malformed", read.message);
  const texts = new Map(asked.map(({ line, text }) => [line, text]));
  const seen = new Set<number>();
  const settled: SettledLine<F>[] = [];
  for (const answer of read.value.lines) {
    const text = texts.get(answer.line);
    if (text === undefined || seen.has(answer.line)) continue;
    seen.add(answer.line);
    const existing = foodNamed(answer.food, foods) ?? foodNamed(answer.newFood, foods);
    if (existing !== null) {
      settled.push({ line: answer.line, food: { kind: "existing", row: existing } });
      continue;
    }
    // A food named under `food` that the household lacks is not a new food: the model was told to copy from the list.
    const name = answer.food.trim() === "" ? answer.newFood.trim().toLocaleLowerCase("en-AU").replace(/\s+/g, " ") : "";
    const words = wordsOf(name);
    const said = new Set(wordsOf(text).map(stem));
    const plain = words.length > 0 && words.length <= MAX_SETTLED_FOOD_WORDS && words.every((word) => /^\p{L}[\p{L}'’-]*$/u.test(word) && said.has(stem(word)));
    if (plain) settled.push({ line: answer.line, food: { kind: "create", name } });
  }
  return settled;
}

/** `text` without the first run of words that spell `name`, give or take a plural; unchanged when it has none. Pure. */
function without(text: string, name: string): string {
  const wanted = wordsOf(name).map(stem);
  if (wanted.length === 0) return text;
  const found = [...text.matchAll(/[\p{L}\p{N}'’-]+/gu)];
  for (let start = 0; start + wanted.length <= found.length; start++) {
    if (!wanted.every((word, i) => stem(found[start + i]![0]) === word)) continue;
    const from = found[start]!.index;
    const last = found[start + wanted.length - 1]!;
    return text.slice(0, from) + text.slice(last.index + last[0].length);
  }
  return text;
}

/** What is left of a line's words once the food's name is out of them, as a note: no doubled commas, no stray ones at either end. Pure. */
function leftover(text: string): string {
  return text
    .split(",")
    .map((piece) => piece.trim().replace(/\s+/g, " "))
    .filter((piece) => piece !== "")
    .join(", ");
}

/** The food a row is tied to, to tell whether an answer says anything new. */
const nameOf = <U, F extends FoodCandidate>({ food }: Pick<ReviewRow<U, F>, "food">) =>
  food.kind === "none" ? null : food.kind === "create" ? food.name : food.row.name;

/**
 * The rows with each line tied to the food the model named, and which of them
 * it changed: what a person should look at first. `bare` is the same lines read
 * against no foods, so that every word but the amount and unit is there. The
 * amount and the unit stay as the rules read them; the words the food's name
 * did not use become the note: "680 g lean, skin-on pork belly" as pork belly
 * keeps "lean, skin-on". A line the answer left out, or answered as the rules
 * had it, is untouched. Pure.
 */
export function settleRows<U, F extends FoodCandidate>(
  rows: readonly ReviewRow<U, F>[],
  bare: readonly ReviewRow<U, F>[],
  settled: readonly SettledLine<F>[]
): { rows: ReviewRow<U, F>[]; changed: number[] } {
  const byLine = new Map(settled.map(({ line, food }) => [line, food]));
  const changed: number[] = [];
  const next = rows.map((row, line) => {
    const food = byLine.get(line);
    const words = bare[line];
    if (food === undefined || words === undefined || nameOf({ food }) === nameOf(row)) return row;
    changed.push(line);
    const names = food.kind === "existing" ? [food.row.name, food.row.pluralName ?? "", ...food.row.aliases] : [food.name];
    const said = [words.foodText, words.note].filter((piece) => piece.trim() !== "").join(", ");
    // The longest spelling the line holds is the one to take out: "spring onions" before "onion".
    const spelt = [...names].sort((a, b) => b.length - a.length).find((name) => name.trim() !== "" && without(said, name) !== said);
    return { ...words, food, foodText: "", note: leftover(spelt === undefined ? said : without(said, spelt)) };
  });
  return { rows: next, changed };
}
