// The recipe as a model reads and writes it over MCP, and the conversion to and from garnish's own document.
//
// garnish's document nests every definition, unit and tag as a full row with an id, which is right for the
// editor and wrong for a model: it would have to look up ids it cannot see and copy rows it should not
// touch. So the model writes an ingredient the way a person types one — "200 g spring onions, thinly
// sliced" — and garnish's own parser, the one behind the editor's Parse all, reads it against the
// household's units and definitions. Ids appear only so an edit can say which row it means.
import { z } from "zod";
import { definitionReference, tagsFromNames } from "../../domain/recipes/draft";
import { formatIngredient, keptWord, parseIngredient } from "../../domain/recipes/ingredient";
import {
  COURSES,
  CUISINES,
  DIETS,
  type Facets,
  type Ingredient,
  linksTo,
  MAIN_INGREDIENTS,
  MEAL_TIMES,
  METHODS,
  noFacets,
  type Recipe,
  type RecipeInput,
  recipeInputSchema,
  rowChoices,
  rowsElsewhere,
  SEASONS,
  type Step,
  storedWords,
  suggestLinks,
  WEEK_PARTS,
} from "../../domain/recipes/recipe";
import type { IngredientDefinitionRow, Tag, Unit } from "../../domain/recipes/reference";

/** What the household already has: the parser matches against it, and a write reuses it before making anything. */
export type Vocabulary = { units: readonly Unit[]; definitions: readonly IngredientDefinitionRow[]; tags: readonly Tag[] };

/** A definition name longer than this is a description, not a definition: the line is kept as text instead of becoming one. */
export const MAX_NEW_DEFINITION_WORDS = 4;

// --- What the model sends ------------------------------------------------

const text = z.string().trim();
const minutes = z.number().int().nonnegative().nullable();

const ingredientInput = z.union([
  text.min(1),
  z.object({
    id: z.uuid().optional().describe("Keep an existing ingredient: its id from get_recipe"),
    text: text.min(1),
    ingredient: text
      .min(1)
      .optional()
      .describe(
        'The household ingredient this line is, by a name list_ingredients gives, when the line alone would be read as another ingredient or as a new one: "white peppercorns" for "½ tbsp white peppercorns". Leave it out to let garnish read the line.'
      ),
    noteIds: z
      .array(z.uuid())
      .optional()
      .describe("The recipe's notes this line points the cook to, by their ids from get_recipe; [] for none. Leave it out to keep those it has"),
  }),
]);

const stepInput = z.union([
  text.min(1),
  z.object({
    id: z.uuid().optional().describe("Keep an existing step (and its photo): its id from get_recipe"),
    title: z.string().optional().describe('A short heading naming what the step achieves: "Soften the onions"'),
    text: text.min(1).describe("What to do. For a step that stays as it is, its text word for word as get_recipe gives it, list marks included"),
    summary: z.string().optional().describe("Why, what to expect, or what to do if it goes wrong; not an instruction"),
  }),
]);

export const partInputSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().default("").describe("'' for the recipe's main body; a name like 'Sauce' or 'To serve' for a component"),
  ingredients: z.array(ingredientInput).default([]).describe('One line each, as a person types it: "200 g spring onions, thinly sliced"'),
  steps: z.array(stepInput).default([]),
});

/**
 * Each facet layer as a model gives it: an array of that layer's fixed values, described so the model knows what it chooses
 * between. `search_recipes` filters by the same arrays.
 */
export const facetLayerInputs = {
  course: z
    .array(z.enum(COURSES))
    .describe(
      "What it is in a meal: main, soup, salad, side, starter, dessert, baking, snack, drink, or a building block made to go into or onto another dish (sauce for sauces and dressings, condiment for chutneys and preserves, spice-mix for rubs and marinades, stock for stocks and bases, dough for doughs and pastry)"
    ),
  meal: z.array(z.enum(MEAL_TIMES)).describe("When in the day it suits"),
  week: z
    .array(z.enum(WEEK_PARTS))
    .describe(
      "Which part of the week the household cooks it in: weeknight for one that fits a weeknight's time, weekend for one worth a weekend's; it can be both. The household sets it"
    ),
  cuisine: z.array(z.enum(CUISINES)).describe("Where it is from, broadly"),
  diet: z.array(z.enum(DIETS)).describe("Who can eat it, as written"),
  mainIngredient: z.array(z.enum(MAIN_INGREDIENTS)).describe("What is at its heart: the protein, or what a meatless dish is built on"),
  method: z.array(z.enum(METHODS)).describe("How it is cooked"),
  season: z.array(z.enum(SEASONS)).describe("When it is best; none said is any time of year"),
};

/** Facets as a write sends them: only the layers sent change, and a layer sent as [] is cleared. */
export const facetsInputSchema = z.object(facetLayerInputs).partial();

const noteInput = z.object({ id: z.uuid().optional(), title: z.string().default(""), text: text.min(1) });

/** A recipe's fields as the model sets them. Every one is optional on an update, where what is left out stays as it is. */
export const recipeFieldsSchema = {
  name: text.min(1).describe("The recipe's name"),
  description: z.string().describe("One or two sentences"),
  servings: z.number().nonnegative().describe("How many it serves; 0 when it is not a serving count"),
  yield: z.string().describe("What it makes, when servings does not say it: '24 biscuits'"),
  prepMinutes: minutes,
  cookMinutes: minutes,
  sourceUrl: z.string().nullable().describe("Where the recipe came from"),
  tags: z.array(text.min(1)).describe("Tag names; existing tags are reused"),
  favourite: z.boolean(),
  facets: facetsInputSchema.describe(
    "What the recipe is, layer by layer, each a list of fixed values. Only the layers you send change; send a layer as [] to clear it"
  ),
  rating: z.number().min(0).max(5).nullable(),
  parts: z.array(partInputSchema).min(1).describe("At least one; the first is usually the unnamed main body"),
  notes: z.array(noteInput).describe("The recipe's notes, in order"),
};

export const createRecipeSchema = z.object(recipeFieldsSchema).partial().required({ name: true, parts: true });
export const updateRecipeSchema = z.object(recipeFieldsSchema).partial();

// --- What the model reads ------------------------------------------------

/** The recipe as `get_recipe` answers it. */
export type McpRecipe = {
  id: string;
  slug: string;
  name: string;
  description: string;
  servings: number;
  yield: string;
  prepMinutes: number | null;
  cookMinutes: number | null;
  sourceUrl: string | null;
  tags: string[];
  favourite: boolean;
  facets: Facets;
  rating: number | null;
  lastMade: string | null;
  /** The special gear it needs, and how it keeps. Read only: neither is a field a write takes, so a write leaves both as they are. */
  equipment: string[];
  keeping: string[];
  parts: {
    id: string;
    name: string;
    /** `noteIds`, here and on a step: the recipe's notes it points the cook to. `options`: the definitions the line can be made with instead, by name, when it has any the plan picks between; add_to_shopping_list's `choose` takes them. */
    ingredients: { id: string; text: string; ingredient: string | null; options?: string[]; noteIds?: string[] }[];
    steps: { id: string; title: string; text: string; summary: string; uses: string[]; noteIds?: string[]; hasPhoto: boolean }[];
  }[];
  notes: { id: string; title: string; text: string }[];
};

/** garnish's document as the model reads it. Pure. */
export function recipeForMcp(doc: Recipe): McpRecipe {
  return {
    id: doc.id,
    slug: doc.slug,
    name: doc.name,
    description: doc.description,
    servings: doc.recipeServings,
    yield: doc.recipeYield,
    prepMinutes: doc.prepTime,
    cookMinutes: doc.performTime,
    sourceUrl: doc.sourceUrl,
    tags: doc.tags.map((tag) => tag.name),
    favourite: doc.favourite,
    facets: doc.facets,
    rating: doc.rating,
    lastMade: doc.lastMade,
    equipment: doc.equipment,
    keeping: doc.keeping,
    parts: doc.parts.map((part) => ({
      id: part.id,
      name: part.name,
      ingredients: part.ingredients.map((ingredient) => {
        const options =
          ingredient.definition === null
            ? []
            : rowChoices(ingredient)
                .slice(1)
                .map((item) => item.definition.name);
        return {
          id: ingredient.id,
          text: formatIngredient(ingredient),
          ingredient: ingredient.definition?.name ?? null,
          ...(options.length > 0 && { options }),
          ...(ingredient.noteIds && { noteIds: ingredient.noteIds }),
        };
      }),
      steps: part.steps.map((step) => ({
        id: step.id,
        title: step.title,
        text: step.text,
        summary: step.summary,
        uses: step.ingredientIds,
        ...linksTo(
          step.actions?.flatMap((action) => action.noteIds ?? []),
          Boolean
        ),
        hasPhoto: step.image !== null,
      })),
    })),
    notes: doc.notes.map((note) => ({ id: note.id, title: note.title, text: note.text })),
  };
}

// --- The model's input to garnish's document --------------------------------

/** What a write made along the way, for the tool's answer: so the model, and through it the person, can see it. */
export type WriteReport = {
  /** Definitions the write added to the household's list. */
  createdIngredients: string[];
  /** Lines kept as plain text, with no definition: no definition matched and the rest was too long to be one. */
  textOnly: string[];
};

/**
 * The model's recipe as garnish's write document, over `current` when it is an
 * edit. A field left out keeps `current`'s value; `parts`, when given,
 * replaces every part. An ingredient or step that names an id from `current`
 * and has not changed keeps its row whole — its definition, its links, its photo,
 * its form — and anything new or changed is parsed afresh. A step sent without
 * its id is known by its words, so leaving an id out costs an unchanged step
 * nothing; so is an ingredient line, or by its definition where its part has one line
 * of it (`matchedRows`). New definitions are made only for a
 * short unmatched name (MAX_NEW_DEFINITION_WORDS); a longer one stays a text line.
 * Steps with no links get them from `suggestLinks`, as an import's do; one in
 * the form keeps the links its actions made, and one that lost some with a line
 * gone from the recipe gets what its words say of the lines that are new.
 * `facets` merges by layer: a layer sent replaces that layer, one left out
 * keeps `current`'s (none on a create). Pure
 * apart from the random ids it gives new rows.
 */
export function documentFromMcp(
  input: z.output<typeof updateRecipeSchema>,
  vocabulary: Vocabulary,
  current: Recipe | null
): { doc: RecipeInput; report: WriteReport } {
  const report: WriteReport = { createdIngredients: [], textOnly: [] };
  /** New definitions by lower-cased name, so two lines of one new definition make one definition. */
  const made = new Map<string, ReturnType<typeof definitionReference>>();
  const currentIngredients = new Map(current?.parts.flatMap((part) => part.ingredients.map((row) => [row.id, row] as const)) ?? []);
  const currentSteps = new Map(current?.parts.flatMap((part) => part.steps.map((row) => [row.id, row] as const)) ?? []);

  /** The steps of `current` this write has already placed: those it names by id, then each found by its words. */
  const placedSteps = new Set(input.parts?.flatMap((part) => part.steps.flatMap((entry) => (typeof entry === "string" || !entry.id ? [] : [entry.id]))));

  /** The step of `current` that `entry` is: the one it names, else the first still unplaced that says the same. */
  function stepBefore(entry: { id?: string; text: string }): Step | undefined {
    const named = entry.id === undefined ? undefined : currentSteps.get(entry.id);
    if (named) return named;
    const same = [...currentSteps.values()].find((step) => !placedSteps.has(step.id) && step.text === entry.text);
    if (same) placedSteps.add(same.id);
    return same;
  }

  type SentPart = z.output<typeof partInputSchema>;
  type SentLine = SentPart["ingredients"][number];
  const lineOf = (entry: SentLine) => (typeof entry === "string" ? entry : entry.text);

  /**
   * The row of `current` each line sent without an id is: the one that reads
   * the same, in its own part before another's, else the only one of its definition
   * in its part, where the part is sent only one more line of that definition. A
   * row's id is what the steps' links and the actions' uses name, so a line
   * known again keeps them all.
   */
  function matchedRows(sent: readonly SentPart[]): Map<SentLine[], (Ingredient | undefined)[]> {
    const named = (entry: SentLine) => typeof entry !== "string" && entry.id !== undefined && currentIngredients.has(entry.id);
    const placed = new Set(sent.flatMap((part) => part.ingredients.flatMap((entry) => (named(entry) ? [(entry as { id: string }).id] : []))));
    const fold = (name: string) => name.trim().toLowerCase();
    const parts = sent.map((part) => ({
      lines: part.ingredients,
      rows: part.ingredients.map((): Ingredient | undefined => undefined),
      own: (current?.parts.find((p) => p.id === part.id) ?? current?.parts.find((p) => fold(p.name) === fold(part.name)))?.ingredients ?? [],
    }));
    const claim = (find: (line: SentLine, part: (typeof parts)[number]) => Ingredient | undefined) => {
      for (const part of parts)
        part.lines.forEach((entry, i) => {
          if (named(entry) || part.rows[i] !== undefined) return;
          const row = find(entry, part);
          if (row === undefined) return;
          placed.add(row.id);
          part.rows[i] = row;
        });
    };
    const reads = (rows: Iterable<Ingredient>, entry: SentLine) => [...rows].find((row) => !placed.has(row.id) && formatIngredient(row) === lineOf(entry));
    claim((entry, { own }) => reads(own, entry));
    claim((entry) => reads(currentIngredients.values(), entry));
    const definitionOf = (entry: SentLine) =>
      typeof entry !== "string" && entry.ingredient !== undefined
        ? namedDefinition(entry.ingredient).id
        : parseIngredient(lineOf(entry), vocabulary).definition?.id;
    claim((entry, { own, lines, rows }) => {
      const definition = definitionOf(entry);
      if (definition === undefined) return undefined;
      const left = own.filter((row) => !placed.has(row.id) && row.definition?.id === definition);
      const asked = lines.filter((line, i) => !named(line) && rows[i] === undefined && definitionOf(line) === definition);
      return left.length === 1 && asked.length === 1 ? left[0] : undefined;
    });
    return new Map(parts.map((part) => [part.lines, part.rows]));
  }

  function ingredientFrom(entry: SentLine, match: Ingredient | undefined): Ingredient {
    const line = lineOf(entry);
    const named = typeof entry === "string" || entry.ingredient === undefined ? null : namedDefinition(entry.ingredient);
    const keep = (typeof entry === "string" || !entry.id ? undefined : currentIngredients.get(entry.id)) ?? match;
    const noteIds = (typeof entry === "string" ? undefined : entry.noteIds) ?? keep?.noteIds;
    if (keep && formatIngredient(keep) === line && (named === null || keep.definition?.id === named.id))
      return noteIds === keep.noteIds ? keep : { ...keep, noteIds };

    const parsed = named === null ? parseIngredient(line, vocabulary) : readAs(line, named);
    const id = keep?.id ?? crypto.randomUUID();
    // A rewritten line keeps its alternatives: they belong to the line, not to its words.
    const base = {
      id,
      quantity: parsed.quantity,
      quantityMax: parsed.quantityMax,
      unit: parsed.unit,
      // A word read as a unit the household lacks ("large", "packet") stays on the line.
      note: parsed.unit === null ? keptWord(parsed.unitText, parsed.note) : parsed.note,
      originalText: line,
      fixed: parsed.fixed,
      alternatives: keep?.alternatives ?? [],
      noteIds,
    };
    if (parsed.definition) return { ...base, definition: definitionReference(parsed.definition) };

    const name = parsed.definitionText.trim();
    const words = name.split(/\s+/).filter(Boolean).length;
    if (words === 0 || words > MAX_NEW_DEFINITION_WORDS) {
      report.textOnly.push(line);
      return { ...base, quantity: null, quantityMax: null, unit: null, note: "", definition: null };
    }
    const key = name.toLowerCase();
    let definition = made.get(key);
    if (!definition) {
      definition = definitionReference({ name });
      made.set(key, definition);
      report.createdIngredients.push(name);
    }
    return { ...base, definition };
  }

  /** The household definition a line names outright, by its name, plural or another name. Throws when the household has none by that name. */
  function namedDefinition(name: string): IngredientDefinitionRow {
    const wanted = name.trim().toLowerCase();
    const is = (known: string | null) => (known ?? "").trim().toLowerCase() === wanted;
    // A definition's own name before another definition's alias: "white peppercorns" may also be listed under black.
    const found =
      vocabulary.definitions.find((definition) => is(definition.name) || is(definition.pluralName)) ??
      vocabulary.definitions.find((definition) => definition.aliases.some(is));
    if (!found)
      throw new Error(`"${name}" is not one of the household's ingredients. list_ingredients gives them; leave ingredient out to let garnish read the line.`);
    return found;
  }

  /**
   * A line read with its definition given: the amount and
   * unit as garnish reads them, the named definition, and every word the reading
   * gave to another definition kept in the note, so nothing of the line is lost.
   */
  function readAs(line: string, definition: IngredientDefinitionRow): ReturnType<typeof parseIngredient<Unit, IngredientDefinitionRow>> {
    const read = parseIngredient(line, vocabulary);
    if (read.definition?.id === definition.id) return read;
    const own = parseIngredient(line, { units: vocabulary.units, definitions: [definition] });
    if (own.definition?.id === definition.id) return own;
    // The line never names the definition: the words garnish would have read as one stay in the note.
    return { ...own, definition, definitionText: "", note: [own.definitionText, own.note].filter((part) => part.trim() !== "").join(", ") };
  }

  /**
   * The parts sent, every line read before any step: a step may link a row of
   * any part, so a kept link is kept while its row is
   * anywhere in the recipe, and the matcher looks at the step's own part
   * first and then the rest.
   */
  function partsFrom(sent: readonly SentPart[]) {
    const matched = matchedRows(sent);
    const lines = sent.map((part) => part.ingredients.map((entry, i) => ingredientFrom(entry, matched.get(part.ingredients)?.[i])));
    const kept = new Set(lines.flat().map((row) => row.id));
    return sent.map((part, index) =>
      partFrom(
        part,
        lines[index]!,
        kept,
        rowsElsewhere(
          lines.map((ingredients) => ({ ingredients })),
          index
        )
      )
    );
  }

  function partFrom(part: SentPart, ingredients: Ingredient[], kept: ReadonlySet<string>, elsewhere: Ingredient[]) {
    const steps = part.steps.map((entry) => {
      const fields = typeof entry === "string" ? { text: entry } : entry;
      const before = stepBefore(fields);
      const unchanged = before !== undefined && before.text === fields.text;
      return {
        id: before?.id ?? crypto.randomUUID(),
        title: "title" in fields && fields.title !== undefined ? fields.title : (before?.title ?? ""),
        text: fields.text,
        summary: "summary" in fields && fields.summary !== undefined ? fields.summary : (before?.summary ?? ""),
        ingredientIds: unchanged ? before.ingredientIds.filter((id) => kept.has(id)) : [],
        image: before?.image ?? null,
        // Kept or dropped by the save, which compares them with the words sent (`storedWords`).
        actions: before?.actions ?? null,
      };
    });
    const linked = suggestLinks({ ingredients, steps }, elsewhere);
    const read = suggestLinks({ ingredients, steps: steps.map((step) => ({ ...step, ingredientIds: [] })) }, elsewhere);
    /** A step in the form as its links now stand: the ones it kept, and, if a line it had is gone, the new lines its words name, or any line if it kept none. */
    const relinked = (step: (typeof steps)[number], i: number) => {
      const lost = (currentSteps.get(step.id)?.ingredientIds ?? []).some((id) => !kept.has(id));
      if (!lost) return step;
      const found = read[i]!.ingredientIds.filter((id) => step.ingredientIds.length === 0 || !currentIngredients.has(id));
      return { ...step, ingredientIds: [...new Set([...step.ingredientIds, ...found])] };
    };
    return {
      id: part.id && current?.parts.some((p) => p.id === part.id) ? part.id : undefined,
      name: part.name.trim(),
      ingredients,
      steps: steps.map((step, i) => (storedWords(step).actions ? relinked(step, i) : linked[i]!)),
    };
  }

  const pick = <K extends keyof typeof input, T>(key: K, fallback: T): NonNullable<(typeof input)[K]> | T =>
    input[key] !== undefined ? input[key]! : fallback;

  const doc: RecipeInput = {
    name: pick("name", current?.name ?? ""),
    description: pick("description", current?.description ?? ""),
    image: current?.image ?? null,
    rating: input.rating !== undefined ? (input.rating === 0 ? null : input.rating) : (current?.rating ?? null),
    lastMade: current?.lastMade ?? null,
    recipeServings: pick("servings", current?.recipeServings ?? 0),
    recipeYieldQuantity: current?.recipeYieldQuantity ?? 0,
    yieldUnit: current?.yieldUnit ?? null,
    recipeYield: pick("yield", current?.recipeYield ?? ""),
    prepTime: input.prepMinutes !== undefined ? input.prepMinutes : (current?.prepTime ?? null),
    performTime: input.cookMinutes !== undefined ? input.cookMinutes : (current?.performTime ?? null),
    sourceUrl: input.sourceUrl !== undefined ? input.sourceUrl : (current?.sourceUrl ?? null),
    favourite: pick("favourite", current?.favourite ?? false),
    facets: facetsFrom(input.facets, current?.facets ?? noFacets()),
    equipment: current?.equipment ?? [],
    keeping: current?.keeping ?? [],
    tags: input.tags !== undefined ? tagsFromNames(input.tags, vocabulary.tags) : (current?.tags ?? []),
    notes: input.notes !== undefined ? notesFrom(input.notes, current?.notes ?? []) : (current?.notes ?? []),
    parts: input.parts !== undefined ? partsFrom(input.parts) : (current?.parts ?? []),
  };
  return { doc, report };
}

/** The notes a write leaves. One sent without its id is known by its title or its words, so that what points at it still does. Pure. */
function notesFrom(sent: readonly z.output<typeof noteInput>[], current: Recipe["notes"]): NonNullable<RecipeInput["notes"]> {
  const free = new Map(current.map((note) => [note.id, note]));
  for (const { id } of sent) if (id !== undefined) free.delete(id);
  return sent.map(({ id, title, text }) => {
    const same = id === undefined ? [...free.values()].find((note) => note.text === text || (title.trim() !== "" && note.title === title)) : undefined;
    if (same) free.delete(same.id);
    return { id: id ?? same?.id, title, text };
  });
}

/** The facets a write leaves: each layer sent replaces that layer of `current`, each left out keeps it. Pure. */
export function facetsFrom(given: z.output<typeof facetsInputSchema> | undefined, current: Facets): Facets {
  const next = { ...current };
  for (const [layer, values] of Object.entries(given ?? {})) if (values !== undefined) (next as Record<string, unknown>)[layer] = values;
  return next;
}

/** `documentFromMcp`'s document checked by the same schema the editor's saves are. Throws a readable error. */
export function parseDocument(doc: RecipeInput) {
  const parsed = recipeInputSchema.safeParse(doc);
  if (!parsed.success) throw new Error(parsed.error.issues.map((issue) => `${issue.path.join(".") || "recipe"}: ${issue.message}`).join("; "));
  return parsed.data;
}
