// How each ingredient line reads, as the model says in its reading of the whole recipe (src/server/ai/interpretPrompt.ts):
// its amount, its unit, which definition it is and what else of the line matters. All of that is a question of meaning, so the
// answer is taken as it is given. Code only looks things up: whether every line was answered, whether an answer is about the line it
// says, and whether an ingredient said to be the household's is. What fails that is a fault for the model to put right, never
// the rules' reading in its place. The lines are the page's own, ounces and all: a line of two ingredients is split here, because the model says it is two.

import { z } from "zod";
import { IMPERIAL_AMOUNTS, metricAmount, withMeasures } from "../form";
import { type Choice, type DefinitionCandidate, keptWord, type ReviewRow, type RowAlternative, type UnitCandidate } from "../ingredient";

const strict = <const P extends Record<string, object>>(properties: P) =>
  ({ type: "object", additionalProperties: false, required: Object.keys(properties), properties }) as const;

/** One ingredient's reading, as the answer's schema asks for it. */
export const LINE_JSON_SCHEMA = strict({
  line: { type: "integer" },
  text: { type: "string" },
  amount: { type: "number" },
  amountMax: { type: "number" },
  unit: { type: "string" },
  ingredient: { type: "string" },
  isNew: { type: "boolean" },
  note: { type: "string" },
  alternatives: {
    type: "array",
    items: strict({
      items: {
        type: "array",
        items: strict({ amount: { type: "number" }, unit: { type: "string" }, ingredient: { type: "string" }, isNew: { type: "boolean" } }),
      },
      note: { type: "string" },
    }),
  },
});

/** What a right reading of a line is, box by box. */
export const LINE_RULES: readonly string[] = [
  "- line, text: the author's line it came from, by its number and copied exactly.",
  '- amount, amountMax: how much, as numbers, in total: "2 (12-ounce) bottles beer" is 24 fluid ounce, "1 stick butter" is 4 ounce. amountMax is the top of a range. 0 for none.',
  `- unit: one of the household's units, or ${IMPERIAL_AMOUNTS.join(", ")}. "" for none.`,
  '- ingredient: the household\'s own name where its list has this ingredient, copied exactly, whatever the author calls it. Pick the closest match only if a cook would happily use it here. Otherwise set isNew and give the short name it is sold under. "" for a line that is no ingredient, such as a heading.',
  '- alternatives: what the author says can be used in its place, one entry for each choice, in the line or in the method. Its items are what goes in together instead: "or onion powder" is one item, "or 1 cup milk + 1 tbsp lemon juice" is two. An item\'s amount replaces the whole of the ingredient\'s; give 0 and "" when it is the same amount. When the cook is to choose one of several ("rice, corn chips or tortillas"), the first is the ingredient and the others are its alternatives; things that can go on together, such as toppings, are an ingredient each. Only the author\'s choices, never your own. One too vague to buy ("or other beans") goes in note.',
  '- note: whatever else matters about it here: preparation, size, kind, "optional". An alternative\'s own note is what the author says of that swap, in a few words, and no step says it again.',
];

const nameSchema = { ingredient: z.string(), isNew: z.boolean().default(false) };

/** One ingredient, as the model reads it. */
export const lineAnswerSchema = z.object({
  line: z.number().int(),
  text: z.string(),
  amount: z.number().min(0),
  amountMax: z.number().min(0),
  unit: z.string(),
  ...nameSchema,
  note: z.string(),
  alternatives: z
    .array(z.object({ items: z.array(z.object({ amount: z.number().min(0), unit: z.string(), ...nameSchema })), note: z.string().default("") }))
    .default([]),
});
export type LineAnswer = z.infer<typeof lineAnswerSchema>;
type NamedAnswer = Pick<LineAnswer, "ingredient" | "isNew">;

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

/** The household's ingredient an answer means, or the new one it names; null when it names none. `known` is false for one said to be the household's that is not. Pure. */
function ingredientOf<F extends DefinitionCandidate>({ ingredient, isNew }: NamedAnswer, definitions: readonly F[]) {
  const row = named(ingredient, definitions);
  if (row !== null) return { definition: { kind: "existing", row } as const, known: true };
  const name = spelt(ingredient);
  return { definition: name === "" ? null : ({ kind: "create", name } as const), known: name === "" || isNew };
}

/** An amount in the household's units, a measure it has no unit for put in metric; `unit` null when neither has one. `always` puts every imperial one in metric. Pure. */
function amountIn<U extends UnitCandidate>(amount: number, amountMax: number, unitName: string, units: readonly U[], always = false) {
  const given = { quantity: amount > 0 ? amount : null, quantityMax: amountMax > amount && amount > 0 ? amountMax : null };
  const own = named(unitName, units);
  // A pint has no row here to be in, so it is millilitres from the start.
  const metric = own === null || always ? metricAmount(given.quantity, given.quantityMax, unitName) : null;
  const inMetric = metric === null ? null : named(metric.unit, units);
  const { quantity, quantityMax } = metric !== null && inMetric !== null ? metric : given;
  return {
    quantity: quantity === null ? null : cooksNumber(quantity),
    quantityMax: quantityMax === null ? null : cooksNumber(quantityMax),
    unit: inMetric ?? own,
  };
}

/** What an entry can be made with instead: each swap whose every item names an ingredient, but for one that only says the entry again: its own ingredient, in no other amount and with no note. The same ingredient can be a swap, as 2 small onions are for a large one. Its ounces are metric at once, since a save converts the line's alone. Pure. */
function alternativesOf<U extends UnitCandidate, F extends DefinitionCandidate>(
  { alternatives, amount, unit: measure }: LineAnswer,
  own: Choice<F>,
  { units, definitions }: { units: readonly U[]; definitions: readonly F[] }
): RowAlternative<U, F>[] {
  const same = (a: Choice<F>, b: Choice<F>) =>
    (a.kind === "existing" && b.kind === "existing" && a.row === b.row) || (a.kind === "create" && b.kind === "create" && a.name === b.name);
  const sameAmount = (item: LineAnswer["alternatives"][number]["items"][number]) => item.amount === 0 || (item.amount === amount && item.unit === measure);
  return alternatives.flatMap(({ items, note }) => {
    let said = note.trim();
    const made = items.flatMap((item) => {
      const { definition } = ingredientOf(item, definitions);
      if (definition === null) return [];
      const { quantity, unit } = amountIn(item.amount, 0, item.unit, units, true);
      if (quantity !== null && unit === null) said = keptWord(item.unit, said);
      return [{ quantity, unit: quantity === null ? null : unit, definition }];
    });
    if (made.length === 0 || made.length < items.length) return [];
    if (made.length === 1 && said === "" && same(made[0]!.definition, own) && sameAmount(items[0]!)) return [];
    return [{ note: withMeasures(said), items: made }];
  });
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
        fix: `Give line ${line + 1} its entry among the ingredients, with this line's own words in \`text\`.`,
      });
      add(textRow(text), line, null);
      return;
    }
    for (const entry of own) {
      const { definition } = ingredientOf(entry, definitions);
      for (const name of [entry, ...entry.alternatives.flatMap(({ items }) => items)])
        if (!ingredientOf(name, definitions).known)
          faults.push({
            row: rows.length,
            quote: text,
            problem: `“${name.ingredient.trim()}” is not one of your ingredients.`,
            fix: "Copy the household's ingredient exactly from its list, or set `isNew` when the list does not have it.",
          });
      if (definition === null) {
        add(textRow(text), line, entry);
        continue;
      }
      const { quantity, quantityMax, unit } = amountIn(entry.amount, entry.amountMax, entry.unit, units);
      const alternatives = alternativesOf<U, F>(entry, definition, { units, definitions });
      add(
        {
          ...textRow<U, F>(text),
          quantity,
          quantityMax,
          unit: unit === null ? { kind: "none" } : { kind: "existing", row: unit },
          definition,
          note: unit === null ? keptWord(entry.unit, entry.note.trim()) : entry.note.trim(),
          ...(alternatives.length > 0 && { alternatives }),
        },
        line,
        entry
      );
    }
  });
  return { rows, from, entries, faults };
}
