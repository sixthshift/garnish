// How each ingredient line reads, as the model says in its reading of the whole recipe (src/server/ai/interpretPrompt.ts):
// its amount, its unit, which definition it is and what else of the line matters. All of that is a question of meaning, so the
// answer is taken as it is given. Code only looks things up: whether every line was answered, whether an answer is about the line it
// says, and whether an ingredient said to be the household's is. What fails that is a fault for the model to put right, never
// the rules' reading in its place. The lines are the page's own, ounces and all: a line of two ingredients is split here, because the model says it is two.

import { z } from "zod";
import { IMPERIAL_AMOUNTS, metricAmount } from "../form";
import { type DefinitionCandidate, keptWord, type ReviewRow, type UnitCandidate } from "../ingredient";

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
  '- `newIngredient`: only when the household has no such ingredient, and then `ingredient` is "". The name a cook here would look for it by in a shop, in English, lower case, singular and short, with no amount, unit, size, brand, state or preparation: "rock sugar", "instant noodle".',
  '- Leave both empty for a line that is not one ingredient to buy: a heading, an instruction, or two ingredients at once that the list does not have together ("salt and pepper").',
  '- A line that is two or more ingredients, each with an amount of its own, needs an entry for each, all with the same `line` and `text`, in the line\'s order: "1 large egg + 1 egg yolk" is one egg and one egg yolk, and "1/2 tsp EACH thyme and oregano" is 0.5 teaspoon thyme and 0.5 teaspoon oregano. One ingredient given in two amounts for two uses needs two entries as well, so that each can go where it is used: "1/2 cup sugar plus 2 tbsp for the topping" is 0.5 cup sugar and 2 tablespoon sugar. Each entry\'s `note` is what the line says of that one, and of all of them.',
  '- `note`: what else the line says that matters to a cook of this recipe, said plainly: how it is prepared, its size, its kind ("crushed" of a can of tomatoes), what it can be swapped for, the weight of each when the amount is a count. The method helps you judge. Leave out what tells the cook nothing: a pointer to a note ("Note 1"), the same amount in another system, the ingredient under another of its names. Never the amount, unit or ingredient again. "" when there is nothing.',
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

/** One entry of the answer: a reading, and the number the form calls its ingredient by. */
export type ReadEntry = LineAnswer & { id: number };

/** What a lookup found wrong with an entry, or with a line that has none: for the model to put right, and for the household when it did not. */
export type LineFault = { row: number; quote: string; problem: string; fix: string };

/** A word without a plain plural's ending or a last e, so that "tomatoes" is "tomato" and "olives" is "olive". Pure. */
function stem(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  return word.replace(/(?<!s)s$/u, "").replace(/e$/u, "");
}

/** Whether `copy` is a copy of `line`: the same words, whatever their case, accents, spacing, marks and plurals, "½" being 1/2. Pure. */
function isCopy(copy: string, line: string): boolean {
  const words = (text: string) => {
    const plain = text
      .replace(/\p{No}/gu, " $&")
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase();
    return (plain.match(/[\p{L}\p{N}'’-]+/gu) ?? []).map(stem).join(" ");
  };
  return words(copy) === words(line);
}

const spelt = (name: string) => name.trim().toLocaleLowerCase("en-AU").replace(/\s+/g, " ");

/** The household's row a name means: its own name or plural before another's other name, as the parser and the connector choose. Pure. */
function named<R extends { name: string; pluralName?: string | null; aliases?: readonly string[] }>(name: string, rows: readonly R[]): R | null {
  const wanted = spelt(name);
  if (wanted === "") return null;
  const is = (other: string | null | undefined) => other != null && spelt(other) === wanted;
  return rows.find((row) => is(row.name) || is(row.pluralName)) ?? rows.find((row) => row.aliases?.some(is)) ?? null;
}

/** The fraction a decimal stands for where a cook would write one, so that 0.3333 is stored, and scaled, as a third. */
function cooksNumber(value: number): number {
  if (value >= 10) return value;
  for (const parts of [2, 3, 4, 8]) {
    const nearest = Math.round(value * parts) / parts;
    if (nearest !== value && Math.abs(nearest - value) <= 0.005) return nearest;
  }
  return value;
}

/** The author's line as a row that is only its own text: one that names no ingredient, or that nothing was said of. Pure. */
function textRow<U, F>(originalText: string): Omit<ReviewRow<U, F>, "key"> {
  const none = { kind: "none" } as const;
  return { originalText, quantity: null, quantityMax: null, fixed: false, note: "", unitText: "", definitionText: "", unit: none, definition: none };
}

/** The household's ingredient an entry means, or the new one it names; null when it names none. `known` is false for one said to be the household's that is not. Pure. */
function ingredientOf<F extends DefinitionCandidate>({ ingredient, newIngredient }: LineAnswer, definitions: readonly F[]) {
  const row = named(ingredient, definitions) ?? named(newIngredient, definitions);
  if (row !== null) return { definition: { kind: "existing", row } as const, known: true };
  const name = spelt(newIngredient) || spelt(ingredient);
  return { definition: name === "" ? null : ({ kind: "create", name } as const), known: spelt(ingredient) === "" || spelt(newIngredient) !== "" };
}

/**
 * The recipe's rows as the answer reads its lines: a row an entry, in the
 * lines' order, with the household's own definition and unit where it has them. A
 * measure no row can hold is put in metric then and there, and a unit the household lacks leads
 * the note, so that no word is lost. `from` is the line each row came of, and
 * `entries` the entry, null for a line that has none.
 *
 * `faults` is what a lookup can say is wrong, and nothing about meaning: a line
 * left out, an entry over words that are not its line's (a slip in the
 * numbering would put an ingredient on its neighbour), and one naming as the
 * household's an ingredient it does not have. A line with no entry of its own
 * is its own text until the model puts that right. Pure.
 */
export function readLines<U extends UnitCandidate, F extends DefinitionCandidate, E extends ReadEntry>(
  answers: readonly E[],
  lines: readonly string[],
  { units, definitions }: { units: readonly U[]; definitions: readonly F[] }
): { rows: ReviewRow<U, F>[]; from: number[]; entries: (E | null)[]; faults: LineFault[] } {
  const rows: ReviewRow<U, F>[] = [];
  const from: number[] = [];
  const entries: (E | null)[] = [];
  const faults: LineFault[] = [];
  const add = (row: Omit<ReviewRow<U, F>, "key">, line: number, entry: E | null) => {
    rows.push({ ...row, key: String(rows.length) });
    from.push(line);
    entries.push(entry);
  };
  lines.forEach((raw, line) => {
    const text = raw.trim();
    const said = answers.filter((entry) => entry.line === line + 1);
    // The same entry given twice is one ingredient.
    const own = said.filter((entry, i) => isCopy(entry.text, text) && said.findIndex(({ id }) => id === entry.id) === i);
    if (own.length === 0) {
      const slipped = said.length > 0;
      faults.push({
        row: rows.length,
        quote: text,
        problem: slipped ? "This line was read as another one." : "This line was not read.",
        fix: `Give line ${line + 1} its entry in \`ingredients\`, with this line's own words in \`text\`.`,
      });
      add(textRow(text), line, null);
      return;
    }
    for (const entry of own) {
      const { definition, known } = ingredientOf(entry, definitions);
      if (!known)
        faults.push({
          row: rows.length,
          quote: text,
          problem: `“${entry.ingredient.trim()}” is not one of your ingredients.`,
          fix: "Copy the household's ingredient exactly from its list, or name it in `newIngredient` when the list does not have it.",
        });
      if (definition === null) {
        add(textRow(text), line, entry);
        continue;
      }
      const given = {
        quantity: entry.amount > 0 ? entry.amount : null,
        quantityMax: entry.amountMax > entry.amount && entry.amount > 0 ? entry.amountMax : null,
      };
      const own = named(entry.unit, units);
      // A pint has no row here to be in, so it is millilitres from the start.
      const metric = own === null ? metricAmount(given.quantity, given.quantityMax, entry.unit) : null;
      const inMetric = metric === null ? null : named(metric.unit, units);
      const { quantity, quantityMax } = metric !== null && inMetric !== null ? metric : given;
      const unit = own ?? inMetric;
      add(
        {
          ...textRow<U, F>(text),
          quantity: quantity === null ? null : cooksNumber(quantity),
          quantityMax: quantityMax === null ? null : cooksNumber(quantityMax),
          unit: unit === null ? { kind: "none" } : { kind: "existing", row: unit },
          definition,
          note: unit === null ? keptWord(entry.unit, entry.note.trim()) : entry.note.trim(),
        },
        line,
        entry
      );
    }
  });
  return { rows, from, entries, faults };
}
