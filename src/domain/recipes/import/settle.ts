// How each ingredient line reads, as the model says in its reading of the whole recipe (src/server/ai/interpretPrompt.ts):
// its amount, its unit and which definition it is, since "a third of a cup" being 1/3 and "steamed rice" being the definition "rice"
// are questions of meaning. Its answer is held to the household's own
// definitions and units and to the line's own words, and where it says nothing the rules' reading stands. The lines are the page's
// own, ounces and all: a line of two ingredients is split here, because the model says it is two.

import { z } from "zod";
import { IMPERIAL_AMOUNTS, metricAmount } from "../form";
import type { DefinitionCandidate, ReviewRow, UnitCandidate } from "../ingredient";

/** A new definition's name longer than this is a description, not a definition. */
export const MAX_SETTLED_DEFINITION_WORDS = 4;

/** A line as the model is asked about it: its place among the rows, and its words. */
export type AskedLine = { line: number; text: string };

/** What a line is, put right: `null` for a definition it does not name, an amount it does not give, or a unit it has none of. */
export type SettledLine<U, F> = {
  line: number;
  definition: { kind: "existing"; row: F } | { kind: "create"; name: string } | null;
  quantity: number | null;
  quantityMax: number | null;
  unit: U | null;
  /** The rest of what the line says; null when the answer's was not the line's own words. */
  note: string | null;
};

/** One line's reading, as the answer's schema asks for it. */
export const LINE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["line", "text", "amount", "amountMax", "unit", "ingredient", "newIngredient", "note"],
  properties: {
    line: { type: "integer" },
    text: { type: "string" },
    amount: { type: "number" },
    amountMax: { type: "number" },
    unit: { type: "string" },
    ingredient: { type: "string" },
    newIngredient: { type: "string" },
    note: { type: "string" },
  },
} as const;

/** What a right reading of a line is, box by box. */
export const LINE_RULES: readonly string[] = [
  "- `line` is the line's number, and `text` its words, copied exactly.",
  '- `amount`: how much, as a number, whatever way the line says it: "a third of a cup" is 0.3333, "one and a half" and "1-1/2" are 1.5, "a dozen" is 12, "1,5 kg" is 1.5 and "1,500 g" is 1500. 0 when the line gives none ("salt, to taste"). `amountMax` is the top of a range ("3 to 4" is 3 and 4), else 0.',
  '    For a pack, give what is in all of them where the line says it: "2 x 400 g tins" is 800 gram, "1 stick (8 tablespoons) butter" is 8 tablespoon. Two measures of one ingredient that together make one amount are added up in the first\'s unit ("1 cup + 2 tbsp flour" is 1.125 cup, "1 lb 2 oz" is 1.125 pound). Where a line gives one amount in two systems, use the metric one. Where it gives only ounces or pounds, answer in them: a program converts them, so never do it yourself.',
  `- \`unit\`: copied exactly from the household's units below, or one of these, which the program converts: ${IMPERIAL_AMOUNTS.join(", ")}. Ounces of a drink or another liquid are fluid ounces, whatever the line calls them ("2 (12-ounce) bottles beer" is 24 fluid ounce), and a pint in a British, Irish or Australian recipe is a british pint. "" when the line has none, or none of them fits. Never a size ("large") and never the ingredient itself.`,
  '- `ingredient`: the household\'s ingredient this line is, copied exactly from the list below. Choose one when the line is that ingredient under another name, in another language, or with words around it: a cut, a size, a brand, a state or a preparation ("lean, skin-on pork belly" is pork belly; "extra honey" is honey; "beurre doux" is unsalted butter). Read the whole line, not only its first word: onion powder is not onion, and beef stock is not beef. Never choose an ingredient that is only similar. Where more than one fits, choose the most particular: chicken thigh before chicken. A line that offers a choice is its first one, read in full ("chicken or beef stock cube" is a chicken stock cube), or the next one when only that is on the list.',
  '- `newIngredient`: only when the household has no such ingredient, and then `ingredient` is "". The ingredient\'s own name in the line\'s own words, lower case, singular, with no amount, unit, size, brand, state or preparation: "rock sugar", "instant noodle". Four words at most, every one of them a word of the line.',
  '- Leave both empty for a line that is not one ingredient to buy: a heading, an instruction, or two ingredients at once that the list does not have together ("salt and pepper").',
  '- A line that is two or more ingredients, each with an amount of its own, needs an entry for each, all with the same `line` and `text`, in the line\'s order: "1 large egg + 1 egg yolk" is one egg and one egg yolk, and "1/2 tsp EACH thyme and oregano" is 0.5 teaspoon thyme and 0.5 teaspoon oregano. One ingredient given in two amounts for two uses needs two entries as well, so that each can go where it is used: "1/2 cup sugar plus 2 tbsp for the topping" is 0.5 cup sugar and 2 tablespoon sugar. Each entry\'s `note` is what the line says of that one, and of all of them.',
  "- `note`: whatever else the line says about it, in the line's own words, with nothing left out: the preparation, the size, the alternative, the second measure. Not the amount, unit or ingredient again.",
];

/** One line, or one ingredient of it, as the model reads it. */
export const lineAnswerSchema = z.object({
  line: z.number().int(),
  text: z.string(),
  amount: z.number().min(0),
  amountMax: z.number().min(0),
  unit: z.string(),
  ingredient: z.string(),
  newIngredient: z.string(),
  note: z.string(),
});
export type LineAnswer = z.infer<typeof lineAnswerSchema>;

/** Words no definition's name holds: a new definition with one in it is a phrase, or two definitions. */
const NO_DEFINITION = new Set(["a", "an", "and", "as", "for", "from", "of", "or", "some", "the", "to", "with"]);

/** A word as two spellings of it are compared: lower case, no accents, and without a plain plural's ending or a last e, so that "tomatoes" is "tomato" and "olives" is "olive". Pure. */
function stem(word: string): string {
  const plain = word.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  if (plain.length <= 3) return plain;
  if (plain.endsWith("ies")) return `${plain.slice(0, -3)}y`;
  return plain.replace(/(?<!s)s$/u, "").replace(/e$/u, "");
}

/** The words of a text, as letters and digits. Pure. */
function wordsOf(text: string): string[] {
  return text.split(/[^\p{L}\p{N}'’-]+/u).filter((word) => word !== "");
}

const spelt = (name: string) => name.trim().toLocaleLowerCase("en-AU");

/** The household's row a name means: its own name or plural before another's other name, as the parser and the connector choose. Pure. */
function named<R extends { name: string; pluralName?: string | null; aliases?: readonly string[] }>(name: string, rows: readonly R[]): R | null {
  const wanted = spelt(name);
  if (wanted === "") return null;
  const is = (other: string | null | undefined) => other != null && spelt(other) === wanted;
  return rows.find((row) => is(row.name) || is(row.pluralName)) ?? rows.find((row) => row.aliases?.some(is)) ?? null;
}

/** Scripts written without spaces between words, where a line's words cannot be told apart. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;

/** Whether every word of `words` is one the line says. */
function saysAll(text: string, words: string): boolean {
  const said = new Set(wordsOf(text).map(stem));
  return wordsOf(words).every((word) => said.has(stem(word)) || (UNSPACED.test(word) && text.includes(word)));
}

/**
 * The model's answer as what each line it corrected is. An entry stands only
 * over the line it copied, so a slip in the numbering cannot put a definition on its
 * neighbour's line. `ingredient` stands only when the household has a definition of that
 * name, and `newIngredient` only as a definition's name said by the line itself: one to
 * four of its words, give or take a plural, and none that joins or measures. A
 * definition that does not stand drops the entry, amount and all, since the answer
 * was not about this line as it is. A unit the household lacks goes to the
 * front of the note, but for an imperial volume, which is converted there and
 * then, since no row could hold it. A line answered more than once is several
 * ingredients when each has an amount, and stands only if every one of them
 * does; otherwise its first entry is the one. Pure.
 */
export function standingLines<U extends UnitCandidate, F extends DefinitionCandidate>(
  answers: readonly LineAnswer[],
  asked: readonly AskedLine[],
  { units, definitions }: { units: readonly U[]; definitions: readonly F[] }
): SettledLine<U, F>[] {
  const texts = new Map(asked.map(({ line, text }) => [line, text]));
  // Each line's entries in the order answered, null for one that does not stand.
  const byLine = new Map<number, (SettledLine<U, F> | null)[]>();
  const same = (a: string, b: string) => wordsOf(a).map(stem).join(" ") === wordsOf(b).map(stem).join(" ");
  for (const answer of answers) {
    const line = answer.line - 1;
    const text = texts.get(line);
    if (text === undefined || !same(answer.text, text)) continue;
    const entries = byLine.get(line) ?? [];
    byLine.set(line, entries);
    const given = { quantity: answer.amount > 0 ? answer.amount : null, quantityMax: answer.amountMax > answer.amount ? answer.amountMax : null };
    let unit = named(answer.unit, units);
    // A pint has no row here to be in, so it is millilitres from the start.
    const metric = unit === null ? metricAmount(given.quantity, given.quantityMax, answer.unit) : null;
    if (metric !== null) unit = named(metric.unit, units);
    const { quantity, quantityMax } = metric !== null && unit !== null ? metric : given;
    const existing = named(answer.ingredient, definitions) ?? named(answer.newIngredient, definitions);
    const name = spelt(answer.newIngredient).replace(/\s+/g, " ");
    const words = wordsOf(name);
    const isDefinition =
      words.length > 0 &&
      words.length <= MAX_SETTLED_DEFINITION_WORDS &&
      words.every((word) => /^\p{L}[\p{L}'’-]*$/u.test(word) && !NO_DEFINITION.has(word)) &&
      words.some((word) => word.length > 2) &&
      saysAll(text, name) &&
      // "tablespoon" of "2 tablespoons rock sugar"; but the clove of "5 cloves", a line with nothing else to be, is a definition.
      (named(name, units) === null || wordsOf(text).filter((word) => /\p{L}/u.test(word)).length === 1);
    const nothing = answer.ingredient.trim() === "" && name === "";
    // A definition named under `ingredient` that the household lacks is not a new definition: the model was told to copy from the list.
    if (existing === null && !nothing && (answer.ingredient.trim() !== "" || !isDefinition)) {
      entries.push(null);
      continue;
    }
    const strayUnit = unit === null && saysAll(text, answer.unit) ? answer.unit.trim() : "";
    entries.push({
      line,
      definition: existing !== null ? { kind: "existing", row: existing } : nothing ? null : { kind: "create", name },
      quantity,
      quantityMax: quantity === null ? null : quantityMax,
      unit,
      note: saysAll(text, answer.note) ? leftover([strayUnit, answer.note].join(", ")) : null,
    });
  }
  return [...byLine.values()].flatMap((entries) => {
    const once = entries.filter((entry, i) => entry === null || entries.findIndex((other) => JSON.stringify(other) === JSON.stringify(entry)) === i);
    const stand = once.filter((entry) => entry !== null);
    if (once.length > 1 && stand.length === once.length && stand.every(({ definition, quantity }) => definition !== null && quantity !== null)) return stand;
    // Half of a split would lose the other half, so the rules' reading of the whole line is kept.
    if (once.length > 1 && stand.some(({ quantity }) => quantity !== null)) return [];
    return stand.slice(0, 1);
  });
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

/** What is left of a line's words, as a note: no doubled commas, no stray ones at either end. Pure. */
function leftover(text: string): string {
  return text
    .split(",")
    .map((piece) => piece.trim().replace(/\s+/g, " "))
    .filter((piece) => piece !== "")
    .join(", ");
}

const nameOf = <F extends DefinitionCandidate>(definition: ReviewRow<unknown, F>["definition"]) =>
  definition.kind === "none" ? null : definition.kind === "create" ? definition.name : definition.row.name;

/** Whether two amounts are one, a third written 0.33 being 1/3. */
const sameAmount = (a: number | null, b: number | null) => a === b || (a !== null && b !== null && Math.max(a, b) < 10 && Math.abs(a - b) <= 0.005);

/** The fraction a decimal stands for where a cook would write one, so that 0.3333 is stored, and scaled, as a third. */
function cooksNumber(value: number): number {
  for (const parts of [2, 3, 4, 8]) {
    const nearest = Math.round(value * parts) / parts;
    if (nearest !== value && sameAmount(nearest, value)) return nearest;
  }
  return value;
}

/**
 * The rows with each line as the model put it right, and which of them that
 * changed: what a person should look at first. `bare` is the same lines read
 * against no definitions, so that every word but the amount and unit is there: where
 * the rules had the amount right, the words the definition's name did not use become
 * the note, and nothing can go missing. Where they had it wrong those words
 * are wrong too, and the note is the answer's. A line of no definition is its own
 * text and nothing else. A line the answer left out, or read as the rules
 * did, is untouched. A line that is several ingredients is a row for each, all
 * with its words; `from` is the line each row came of. Pure.
 */
export function settleRows<U extends UnitCandidate, F extends DefinitionCandidate>(
  rows: readonly ReviewRow<U, F>[],
  bare: readonly ReviewRow<U, F>[],
  settled: readonly SettledLine<U, F>[]
): { rows: ReviewRow<U, F>[]; changed: number[]; from: number[] } {
  const byLine = Map.groupBy(settled, (entry) => entry.line);
  const changed: number[] = [];
  const next: ReviewRow<U, F>[] = [];
  const from: number[] = [];
  const read = (row: ReviewRow<U, F>, line: number, said: SettledLine<U, F> | undefined, split: boolean): ReviewRow<U, F> => {
    const words = bare[line];
    if (said === undefined || words === undefined) return row;
    if (said.definition === null) {
      // The rules had no definition either: it stays its own text, and nobody is asked to make one of it.
      if (row.definition.kind !== "none") changed.push(next.length);
      return { ...row, definition: { kind: "none" }, definitionText: "" };
    }
    const unit: ReviewRow<U, F>["unit"] = said.unit === null ? { kind: "none" } : { kind: "existing", row: said.unit };
    // The line's amount and words are all of its ingredients', so one of several is read from its own entry alone.
    const measured =
      !split &&
      sameAmount(said.quantity, row.quantity) &&
      sameAmount(said.quantityMax, row.quantityMax) &&
      (row.unit.kind === "existing" ? row.unit.row.name : null) === (said.unit?.name ?? null);
    if (measured && nameOf(said.definition) === nameOf(row.definition)) return row;
    changed.push(next.length);
    const names =
      said.definition.kind === "existing"
        ? [said.definition.row.name, said.definition.row.pluralName ?? "", ...said.definition.row.aliases]
        : [said.definition.name];
    // The longest spelling the line holds is the one to take out: "spring onions" before "onion".
    const rest = (text: string) => {
      const spelling = [...names].sort((a, b) => b.length - a.length).find((name) => name.trim() !== "" && without(text, name) !== text);
      return leftover(spelling === undefined ? text : without(text, spelling));
    };
    if (measured) return { ...words, definition: said.definition, definitionText: "", note: rest([words.definitionText, words.note].join(", ")) };
    return {
      ...row,
      quantity: said.quantity === null ? null : cooksNumber(said.quantity),
      quantityMax: said.quantityMax === null ? null : cooksNumber(said.quantityMax),
      unit,
      unitText: "",
      definition: said.definition,
      definitionText: "",
      note: said.note ?? row.originalText,
    };
  };
  rows.forEach((row, line) => {
    const entries = byLine.get(line) ?? [undefined];
    for (const said of entries) {
      next.push({ ...read(row, line, said, entries.length > 1), key: String(next.length) });
      from.push(line);
    }
  });
  return { rows: next, changed, from };
}
