// What an MCP client can do in garnish: one MCP server per request, holding only the tools its token's scopes allow.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import definitions from "../../db/models/ingredientDefinition/repo";
import plan from "../../db/models/plan/repo";
import recipes from "../../db/models/recipe/repo";
import shopping from "../../db/models/shopping/repo";
import tags from "../../db/models/tag/repo";
import units from "../../db/models/unit/repo";
import { isoDate, MEALS, planEntryInputSchema, weekMonday } from "../../domain/plan/plan";
import type { ImportedRecipe, Importer } from "../../domain/recipes/import";
import { singularDefinition } from "../../domain/recipes/ingredient";
import {
  choiceRows,
  type FacetLayer,
  type Recipe,
  type RecipeSummary,
  rowChoices,
  type Step,
  scaledForServings,
  withChoices,
} from "../../domain/recipes/recipe";
import { probablyInCupboard, recipeAdditions, shoppingItemInputSchema, shoppingItemLabel } from "../../domain/shopping/shopping";
import { VERSION } from "../../lib/version";
import type { AiClient } from "../ai/client";
import { cannotStyle, styleInBackground, underWay } from "../ai/houseStyle";
import ai from "../ai/provider";
import { deleteRecipeAndPhotos } from "../core/deleteRecipe";
import { recipeImageRefs, releaseImages } from "../core/imageRefs";
import { importFromUrl } from "../import/fromUrl";
import { importer } from "../import/importer";
import { readSaved } from "../import/readSaved";
import { withRotatedChoices } from "../plan/choices";
import { withDefaultServings } from "../plan/servings";
import { addWeekToShopping } from "../plan/shopping";
import { INSTRUCTIONS } from "./instructions";
import type { Caller } from "./oauth/server";
import type { Scope } from "./oauth/tokens";
import {
  createRecipeSchema,
  documentFromMcp,
  facetLayerInputs,
  facetsInputSchema,
  type McpRecipe,
  parseDocument,
  recipeForMcp,
  updateRecipeSchema,
  type Vocabulary,
} from "./recipeDocument";
import { backupBeforeDelete } from "./safety";

/** A tool's answer: JSON text, which every MCP client shows and every model reads. */
const ok = (value: unknown): CallToolResult => ({ content: [{ type: "text", text: JSON.stringify(value, null, 2) }] });
/** A tool's refusal: a sentence the model can act on. */
const fail = (message: string): CallToolResult => ({ isError: true, content: [{ type: "text", text: message }] });

const vocabulary = (): Vocabulary => ({ units: units.list(), definitions: definitions.list(), tags: tags.list() });

/** What the connector's import and restyles use: the server's importer, and the model that reads and styles. Injected by tests. */
export type McpDeps = { importer: Importer; ai: AiClient };

const serverImport: McpDeps = { importer, ai };

/**
 * A recipe's lines garnish could not tie to a definition, by id and text: what the
 * model is asked to settle with match_ingredients. Pure.
 */
function unmatchedLines(recipe: McpRecipe): { id: string; text: string }[] {
  return recipe.parts.flatMap((part) => part.ingredients.filter((row) => row.ingredient === null).map((row) => ({ id: row.id, text: row.text })));
}

/** The answer's word on an import a model is still reading, and get_recipe's for as long as it is. */
const READING =
  "Garnish is reading the whole recipe now, in the background; it takes a minute or two. Until then its lines are the page's own words and some are tied to no ingredient. Leave it alone and read it with get_recipe once that is done: garnish ties the lines to ingredients, sorts it into parts, says what kind of dish it is and puts it in the house style, checked against the page.";

/** The answer's word on the house style for a new recipe with lines still to settle. */
const SETTLE_FIRST = "Not put in the house style yet: settle the unmatched lines with match_ingredients, and garnish styles it once none is left.";

/**
 * Start garnish's restyle of a recipe without waiting for it, and say so: the
 * answer's word on the house style. A restyle takes minutes, longer than an
 * assistant's call should wait.
 */
function startStyling({ id, parts }: Pick<Recipe, "id" | "parts">, ai: AiClient): string {
  const refused = cannotStyle(ai, { parts });
  if (refused !== null) return `Not put in the house style: ${refused}`;
  if (styleInBackground(id, ai) === "running") return "Garnish is already putting it in the house style.";
  return "Garnish is putting it in the house style now, in the background; it takes a minute or two. The author's version is kept, and the recipe's Style page goes back to it. If the rewrite would lose anything the recipe says, it is kept as it is.";
}

/**
 * Whether an edit left a recipe that was in the form with a step in words that
 * was not there before: one it reworded, or one it added. A step already in
 * words, because the household wants it so or a cook rewrote it, is not a
 * reason to fill the form again. Pure.
 */
function putInWords(before: Recipe, after: Recipe): boolean {
  const steps = (recipe: Recipe) => recipe.parts.flatMap((part) => part.steps);
  const words = (step: Step) => JSON.stringify([step.id, step.text, step.summary]);
  if (steps(before).every((step) => step.actions === null)) return false;
  const already = new Set(steps(before).flatMap((step) => (step.actions === null ? [words(step)] : [])));
  return steps(after).some((step) => step.actions === null && step.text.trim() !== "" && !already.has(words(step)));
}

/** Start filling an edited recipe's form again, and say so: the answer's word on what became of the assistant's wording. */
function startRefilling(id: string, ai: AiClient): string {
  if (!ai.configured()) return "Not put in the house style again: garnish has no model set up, so the steps you changed stay in your words.";
  styleInBackground(id, ai, { edited: true });
  return "Garnish is putting the recipe in the house style again now, in the background; it takes a minute or two. Until then each step you changed reads in your words, and if the rewrite would lose anything the recipe now says, it is left as you saved it.";
}

/**
 * The answer's word on the house style after a write to `after`, or null when
 * there is nothing to say: a recipe put in words, or changed while it was being
 * filled, is filled again, and one still being styled says so, since that
 * carries on over the write.
 */
function styleAfter(before: Recipe, after: Recipe, ai: AiClient): string | null {
  const now = underWay(after.id);
  if (now === "refilling" || putInWords(before, after)) return startRefilling(after.id, ai);
  return now === null ? null : startStyling(after, ai);
}

/**
 * The choices `names` make: each name matched, ignoring case, to an option of
 * one of the recipe's lines (the definitions get_recipe lists as its options, or the
 * line's own definition), and the names that match no line. The model writes names,
 * never the ids behind them.
 */
function choicesByName(doc: Recipe, names: readonly string[]): { choices: Record<string, string>; unmatched: string[] } {
  const choices: Record<string, string> = {};
  const unmatched: string[] = [];
  const same = (a: string, b: string | null) => b !== null && a.toLocaleLowerCase("en-AU") === b.toLocaleLowerCase("en-AU");
  for (const name of names) {
    let found = false;
    for (const row of choiceRows(doc)) {
      const option = rowChoices(row).find((item) => same(name, item.definition.name) || same(name, item.definition.pluralName));
      if (option === undefined) continue;
      choices[row.id] = option.definition.id;
      found = true;
    }
    if (!found) unmatched.push(name);
  }
  return { choices, unmatched };
}

/** A recipe by id or slug, whichever the model has. */
const findRecipe = (key: string) => recipes.getById(key) ?? recipes.get(key);

const summary = (row: RecipeSummary) => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  tags: row.tags.map((tag) => tag.name),
  totalMinutes: row.totalTime,
  rating: row.rating,
  favourite: row.favourite,
  facets: row.facets,
  lastMade: row.lastMade,
});

/** `search_recipes`' filter per facet layer: the write's arrays, optional, read as "any of these". */
const facetFilters = Object.fromEntries(
  Object.entries(facetLayerInputs).map(([layer, schema]) => [layer, schema.optional().describe(`Any of these. ${schema.description}`)])
) as { [L in keyof typeof facetLayerInputs]: z.ZodOptional<(typeof facetLayerInputs)[L]> };

const READ = { readOnlyHint: true, openWorldHint: false } as const;
const WRITE = { readOnlyHint: false, destructiveHint: false, openWorldHint: false } as const;
/** A write that reaches outside garnish: it fetches the page it is given. */
const IMPORT = { ...WRITE, openWorldHint: true } as const;
const DESTROY = { readOnlyHint: false, destructiveHint: true, openWorldHint: false } as const;

/** Errors a write can raise, as a sentence: zod's, the repository's, anything. */
const reason = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/**
 * garnish's MCP server for one caller: the instructions, and the tools the
 * caller's scopes allow. Built per request: the endpoint is stateless, so
 * nothing outlives the request but the database.
 */
export function buildMcpServer(caller: Pick<Caller, "scopes">, deps: McpDeps = serverImport): McpServer {
  const server = new McpServer({ name: "garnish", version: VERSION }, { instructions: INSTRUCTIONS });
  const can = (scope: Scope) => caller.scopes.includes(scope);

  if (can("read")) {
    server.registerTool(
      "search_recipes",
      {
        title: "Search recipes",
        description:
          "Find recipes by name, tag, favourite or facet. Each facet filter (course, meal, week, cuisine, diet, mainIngredient, method, season) takes any of its values; filters given together must all hold, so course ['main'] with diet ['vegetarian'] is a vegetarian main. A recipe with nothing said on a layer is not found by that layer's filter. With nothing given, every recipe, newest first. Answers summaries; read one with get_recipe.",
        inputSchema: {
          query: z.string().optional().describe("Part of the recipe's name"),
          tags: z.array(z.string()).optional().describe("Tag names; a recipe needs any of them"),
          favourite: z.boolean().optional().describe("Only favourites"),
          ...facetFilters,
          sort: z.enum(["name", "updated", "lastMade", "rating", "created"]).optional(),
        },
        annotations: READ,
      },
      async ({ query, tags: tagNames, favourite, sort, ...facets }) => {
        const known = tags.list();
        const slugs = (tagNames ?? []).flatMap((name) => known.filter((tag) => tag.name.toLowerCase() === name.trim().toLowerCase()).map((tag) => tag.slug));
        if (tagNames && tagNames.length > 0 && slugs.length === 0)
          return ok({ recipes: [], note: "No tag has that name. list_tags gives the household's tags." });
        const rows = recipes.query({ by: "filter", q: query, tags: slugs.length > 0 ? slugs : undefined, favourite, facets, sort });
        return ok({ recipes: rows.map(summary) });
      }
    );

    server.registerTool(
      "get_recipe",
      {
        title: "Read a recipe",
        description:
          "One recipe whole: its parts, each ingredient line with the household's ingredient it was matched to, its steps with the ingredient ids they use, its notes (an ingredient or a step may point at some, by noteIds), the special gear it needs (equipment) and how it keeps (keeping: storing, reheating, making ahead, how much it makes). A step garnish has put in the house style reads as a list, one action a line, a warning in bold; garnish takes the gear and the keeping out of the steps when it does that, so look for them in those two lists. Both are for reading: a write cannot set them.",
        inputSchema: { recipe: z.string().describe("The recipe's id or slug, from search_recipes") },
        annotations: READ,
      },
      async ({ recipe }) => {
        const doc = findRecipe(recipe);
        const reading = doc !== null && underWay(doc.id) === "reading";
        return doc
          ? ok({ ...recipeForMcp(doc), ...(reading && { reading: READING }) })
          : fail(`No recipe has the id or slug "${recipe}". Use search_recipes to find it.`);
      }
    );

    server.registerTool(
      "list_ingredients",
      {
        title: "List ingredients",
        description:
          "The household's ingredients, with their plurals and other names. Check here before writing a recipe, so its lines use names garnish already knows.",
        inputSchema: { query: z.string().optional().describe("Part of the ingredient's name; leave out for every ingredient") },
        annotations: READ,
      },
      async ({ query }) => {
        const needle = query?.trim().toLowerCase() ?? "";
        const rows = definitions
          .list()
          .filter(
            (definition) =>
              needle === "" || [definition.name, definition.pluralName ?? "", ...definition.aliases].some((name) => name.toLowerCase().includes(needle))
          );
        return ok({ ingredients: rows.map((definition) => ({ name: definition.name, plural: definition.pluralName, otherNames: definition.aliases })) });
      }
    );

    server.registerTool(
      "list_units",
      { title: "List units", description: "The household's units of measure, with abbreviations.", inputSchema: {}, annotations: READ },
      async () => ok({ units: units.list().map((unit) => ({ name: unit.name, plural: unit.pluralName, abbreviation: unit.abbreviation })) })
    );

    server.registerTool("list_tags", { title: "List tags", description: "The household's recipe tags.", inputSchema: {}, annotations: READ }, async () =>
      ok({ tags: tags.list().map((tag) => tag.name) })
    );

    server.registerTool(
      "get_shopping_list",
      {
        title: "Read the shopping list",
        description:
          "Every line on the shopping list, ticked or not. A line with assumed: true is not to buy: the household is assumed to have the ingredient already. A line with maybe_in_cupboard: true is probably in the house too; ask before counting it as something to buy.",
        inputSchema: {},
        annotations: READ,
      },
      async () => {
        const known = units.list();
        return ok({
          items: shopping.list().map((item) => ({
            id: item.id,
            text: shoppingItemLabel(item, known),
            ticked: item.ticked,
            assumed: item.assumed,
            maybe_in_cupboard: probablyInCupboard(item),
          })),
        });
      }
    );

    server.registerTool(
      "get_meal_plan",
      {
        title: "Read the meal plan",
        description: "The seven days of a week, Monday first, with each day's entries.",
        inputSchema: { week: isoDate.optional().describe("Any date in the week, YYYY-MM-DD; this week when left out") },
        annotations: READ,
      },
      async ({ week }) => {
        const days = plan.week(weekMonday(week));
        return ok({
          days: days.map((day) => ({
            date: day.date,
            entries: day.entries.map((entry) => ({
              id: entry.id,
              recipe: entry.recipe?.name ?? null,
              recipeId: entry.recipe?.id ?? null,
              text: entry.text,
              meal: entry.meal,
              servings: entry.servings,
            })),
          })),
        });
      }
    );
  }

  if (can("write")) {
    server.registerTool(
      "create_recipe",
      {
        title: "Create a recipe",
        description:
          "Add a new recipe. Ingredients are lines as a person types them; garnish parses them against its ingredients and units. Answers the stored recipe and any ingredients it had to create. When every line matched an ingredient, garnish then puts the recipe in the house style itself, in the background, keeping what you wrote as the version to go back to; when some did not, the answer lists them as unmatched: settle them with match_ingredients, and garnish styles it then.",
        inputSchema: createRecipeSchema.shape,
        annotations: WRITE,
      },
      async (input) => {
        try {
          const { doc, report } = documentFromMcp(input, vocabulary(), null);
          const stored = recipes.create(parseDocument(doc));
          const answer = recipeForMcp(stored);
          // A recipe with no steps has no method to put in the form.
          if (answer.parts.every((part) => part.steps.length === 0)) return ok({ recipe: answer, ...report });
          const unmatched = unmatchedLines(answer);
          return ok({
            recipe: answer,
            ...report,
            ...(unmatched.length > 0 ? { unmatched, style: SETTLE_FIRST } : { style: startStyling(stored, deps.ai) }),
          });
        } catch (error) {
          return fail(`The recipe was not saved: ${reason(error)}`);
        }
      }
    );

    server.registerTool(
      "import_recipe",
      {
        title: "Import a recipe from a web page",
        description:
          "Read the recipe on a web page and save it, as garnish's own import does. The answer comes at once, with the recipe in the page's own words and its picture. Garnish's model, when one is set up, then reads the whole of it in the background, a minute or two: it ties the lines to the household's ingredients, sorts the recipe into parts, sets its facets (every layer but week) and those of the household's tags its words say, puts it in the house style, and checks all of that against the page. Until it has finished leave the recipe alone: what you change then is kept, and garnish's reading of the lines is dropped for it. Facets sent here are kept over the model's, layer by layer. Use it rather than create_recipe for any recipe that is on a page. With no model set up, the lines are matched by garnish's rules, and the answer lists as unmatched those it could not tie to an ingredient, to settle with match_ingredients. A recipe already imported from the same address is not saved twice; its id is answered instead.",
        inputSchema: {
          url: z.string().trim().min(1).describe("The recipe page's address, http or https"),
          facets: facetsInputSchema
            .optional()
            .describe(
              "What the recipe is, by the layers whose answer is plain from the page; never week. Each layer sent replaces garnish's own reading of it"
            ),
        },
        annotations: IMPORT,
      },
      async ({ url, facets }) => {
        let imported: Recipe;
        let answer: Record<string, unknown>;
        let toRead: ImportedRecipe | null;
        try {
          const result = await importFromUrl(url, { importer: deps.importer, modelAvailable: deps.ai.configured() });
          if (result.status === "duplicate")
            return ok({ alreadyHere: { id: result.existing.id, slug: result.existing.slug, name: result.existing.name }, note: "Not saved again." });
          if (result.status === "no-recipe")
            return fail(
              `The page "${result.name}" has no recipe data garnish can read. If you can read the recipe on it, write it with create_recipe, with sourceUrl set to the page.`
            );
          ({ recipe: imported, toRead } = result);
          answer = {
            ...(toRead === null && { createdIngredients: result.definitionsCreated }),
            ...(result.unitsCreated.length > 0 && { createdUnits: result.unitsCreated }),
            readBy: result.readBy === "ai" ? "the page's words, by garnish's model" : "the page's own recipe data",
            ...(!result.imageKept && { image: "The page's picture could not be kept." }),
          };
        } catch (error) {
          return fail(
            `The recipe was not imported: ${reason(error)} If you can read the recipe on the page, write it with create_recipe, with sourceUrl set to the page.`
          );
        }
        if (facets !== undefined) {
          const { doc } = documentFromMcp({ facets }, vocabulary(), imported);
          imported = recipes.ref(imported.id).replace(parseDocument(doc)) ?? imported;
        }
        const shown = recipeForMcp(imported);
        if (toRead !== null) {
          const found = toRead;
          const given = Object.keys(facets ?? {}) as FacetLayer[];
          styleInBackground(imported.id, deps.ai, { read: () => readSaved(imported.id, found, { ai: deps.ai, given }) });
          return ok({ recipe: shown, ...answer, reading: READING });
        }
        const unmatched = unmatchedLines(shown);
        return ok({ recipe: shown, ...answer, ...(unmatched.length > 0 && { unmatched }), style: startStyling(imported, deps.ai) });
      }
    );

    server.registerTool(
      "match_ingredients",
      {
        title: "Say which ingredient a recipe's line is",
        description:
          "Tie a recipe's ingredient lines to the household's ingredients, by the line's id from get_recipe or an answer's unmatched list and the ingredient's name as list_ingredients gives it. Only the lines named change; their words stay as they are. An ingredient the household does not have is made only when newIngredient is true, and only for an ingredient in its own right, never a size, cut or preparation. Answers the recipe and the lines still unmatched.",
        inputSchema: {
          recipe: z.string().describe("The recipe's id or slug"),
          lines: z
            .array(
              z.object({
                id: z.string().describe("The ingredient line's id"),
                ingredient: z.string().trim().min(1).describe("The household's name for the ingredient"),
                newIngredient: z.boolean().optional().describe("Make the ingredient when the household has none by that name"),
              })
            )
            .min(1),
        },
        annotations: { ...WRITE, idempotentHint: true },
      },
      async ({ recipe: key, lines }) => {
        const current = findRecipe(key);
        if (!current) return fail(`No recipe has the id or slug "${key}". Use search_recipes to find it.`);
        if (underWay(current.id) === "reading")
          return fail(
            "Garnish is still reading this recipe and will tie its lines to ingredients itself, in a minute or two. Read it with get_recipe once that is done."
          );
        const shown = recipeForMcp(current);
        const ids = new Set(shown.parts.flatMap((part) => part.ingredients.map((row) => row.id)));
        const stray = lines.filter((line) => !ids.has(line.id)).map((line) => line.id);
        if (stray.length > 0) return fail(`The recipe has no ingredient line with the id ${stray.map((id) => `"${id}"`).join(", ")}. Read it with get_recipe.`);
        const createdIngredients: string[] = [];
        try {
          const base = vocabulary();
          const known = { ...base, definitions: [...base.definitions] };
          const is = (name: string) => (other: string | null) => other !== null && other.toLocaleLowerCase("en-AU") === name.toLocaleLowerCase("en-AU");
          for (const line of lines) {
            const here = known.definitions.some(
              (definition) => is(line.ingredient)(definition.name) || is(line.ingredient)(definition.pluralName) || definition.aliases.some(is(line.ingredient))
            );
            if (here) continue;
            if (!line.newIngredient)
              return fail(
                `"${line.ingredient}" is not one of the household's ingredients. list_ingredients gives them; send newIngredient: true only for an ingredient in its own right.`
              );
            const named = singularDefinition(line.ingredient.toLocaleLowerCase("en-AU"));
            const made = definitions.findOrCreate(named.name, named.pluralName);
            createdIngredients.push(made.name);
            known.definitions.push(made);
          }
          const wanted = new Map(lines.map((line) => [line.id, line.ingredient]));
          const parts = shown.parts.map((part) => ({
            id: part.id,
            name: part.name,
            ingredients: part.ingredients.map((row) => ({ id: row.id, text: row.text, ...(wanted.has(row.id) && { ingredient: wanted.get(row.id)! }) })),
            steps: part.steps.map((step) => ({ id: step.id, title: step.title, text: step.text, summary: step.summary })),
          }));
          const { doc } = documentFromMcp({ parts }, known, current);
          const stored = recipes.ref(current.id).replace(parseDocument(doc));
          if (!stored) return fail("The recipe was deleted while it was being changed.");
          const answer = recipeForMcp(stored);
          const unmatched = unmatchedLines(answer);
          // The last unmatched line of a recipe not yet styled finishes the import: garnish styles it.
          const finishes = unmatched.length === 0 && recipes.ref(stored.id).authorParts() === null;
          const style = styleAfter(current, stored, deps.ai) ?? (finishes ? startStyling(stored, deps.ai) : null);
          return ok({ recipe: answer, createdIngredients, unmatched, ...(style !== null && { style }) });
        } catch (error) {
          return fail(`The lines were not changed: ${reason(error)}`);
        }
      }
    );

    server.registerTool(
      "style_recipe",
      {
        title: "Put a recipe in the house style",
        description:
          "Put a recipe in the household's house style with garnish's own model and prompt, as the recipe's Style page does. It runs in the background and the answer comes at once; the rewrite is saved a minute or two later if garnish's check finds nothing lost or changed, with the author's version kept to go back to. An import is styled by itself when garnish has read it, and a recipe you create once its lines are matched, and a recipe already in the house style is styled again by itself when you change a step's words; use this for one left with lines that name no ingredient, or for a recipe already here. Never rewrite the steps yourself to put them in the style.",
        inputSchema: { recipe: z.string().describe("The recipe's id or slug") },
        annotations: { ...WRITE, openWorldHint: true },
      },
      async ({ recipe: key }) => {
        const current = findRecipe(key);
        if (!current) return fail(`No recipe has the id or slug "${key}". Use search_recipes to find it.`);
        const refused = cannotStyle(deps.ai, current);
        if (refused !== null) return fail(`Not put in the house style: ${refused}`);
        return ok({ recipe: { id: current.id, slug: current.slug, name: current.name }, style: startStyling(current, deps.ai) });
      }
    );

    server.registerTool(
      "update_recipe",
      {
        title: "Change a recipe",
        description:
          "Change an existing recipe. Only the fields sent change, and within facets only the layers sent. Sending parts replaces every part, so read the recipe with get_recipe first and send the whole list back, keeping the ids of ingredients and steps that stay, and the text and summary of each step you are not changing exactly as they were read. A step you change is saved in your words; if garnish had put the recipe in the house style, it does so again in the background, checked against the recipe with your change in it.",
        inputSchema: { id: z.string().describe("The recipe's id or slug"), ...updateRecipeSchema.shape },
        annotations: { ...WRITE, idempotentHint: true },
      },
      async ({ id, ...input }) => {
        const current = findRecipe(id);
        if (!current) return fail(`No recipe has the id or slug "${id}". Use search_recipes to find it.`);
        try {
          const { doc, report } = documentFromMcp(input, vocabulary(), current);
          // No expected version: an assistant's edit is an adjustment made along the
          // way, built over the recipe as it stands, and the latest one stands. Parts
          // sent replace every part, so they can undo an app edit made since get_recipe.
          const stored = recipes.ref(current.id).replace(parseDocument(doc));
          if (!stored) return fail("The recipe was deleted while it was being changed.");
          releaseImages(recipeImageRefs(current));
          const style = styleAfter(current, stored, deps.ai);
          return ok({ recipe: recipeForMcp(stored), ...report, ...(style !== null && { style }) });
        } catch (error) {
          return fail(`The recipe was not changed: ${reason(error)}`);
        }
      }
    );

    server.registerTool(
      "add_to_shopping_list",
      {
        title: "Add to the shopping list",
        description:
          "Add a recipe's ingredients at a number of servings (merged with lines already on the list, as the app's own button does), plain lines, or both. A line with options (get_recipe lists them) is bought as its own ingredient unless `choose` names one of its options.",
        inputSchema: {
          recipe: z.string().optional().describe("A recipe's id or slug"),
          servings: z.number().positive().optional().describe("Servings to shop for; the recipe's own when left out"),
          choose: z
            .array(z.string().trim().min(1))
            .optional()
            .describe('Options to make the recipe with, by ingredient name, from its lines\' options in get_recipe: ["ricotta"]'),
          lines: z.array(z.string().trim().min(1)).optional().describe('Plain lines: "dishwasher tablets"'),
        },
        annotations: WRITE,
      },
      async ({ recipe, servings, choose, lines }) => {
        if (recipe === undefined && !lines?.length) return fail("Send a recipe, some lines, or both.");
        let added = 0;
        const notes: string[] = [];
        if (recipe !== undefined) {
          const doc = findRecipe(recipe);
          if (!doc) return fail(`No recipe has the id or slug "${recipe}".`);
          const { choices, unmatched } = choicesByName(doc, choose ?? []);
          if (unmatched.length > 0) return fail(`"${unmatched.join('", "')}" is not an option of any line of ${doc.name}. Read its options with get_recipe.`);
          const chosen = withChoices(doc, choices);
          // A recipe with no servings recorded cannot be scaled: it goes on as written, and the answer says so rather than labelling it with servings it is not at.
          const scalable = doc.recipeServings > 0;
          if (!scalable && servings !== undefined)
            notes.push(`${doc.name} has no servings recorded, so its ingredients were added as written, not scaled to ${servings}.`);
          const shopFor = scalable ? (servings ?? doc.recipeServings) : null;
          const made = scalable ? scaledForServings(chosen, servings) : chosen;
          added += shopping.addMerged(recipeAdditions(made, (partName) => ({ recipeId: doc.id, recipeName: doc.name, partName, servings: shopFor })));
        }
        if (lines && lines.length > 0) {
          shopping.addMany(lines.map((text) => shoppingItemInputSchema.parse({ text })));
          added += lines.length;
        }
        return ok({ added, ...(notes.length > 0 && { note: notes.join(" ") }) });
      }
    );

    server.registerTool(
      "add_plan_to_shopping_list",
      {
        title: "Add a planned week to the shopping list",
        description:
          "Put a week of the meal plan on the shopping list, as the app's own button does: every recipe entry's ingredients at its servings, with the options the plan chose and any sub-recipe's own ingredients, merged with lines already there. Text entries add nothing. A meal already added is skipped unless `again` is true.",
        inputSchema: {
          week: isoDate.optional().describe("Any date in the week, YYYY-MM-DD; this week when left out"),
          again: z.boolean().default(false).describe("Add every meal, including ones already added to the list"),
        },
        annotations: WRITE,
      },
      async ({ week, again }) => {
        const result = addWeekToShopping(weekMonday(week), { again });
        const note =
          result.skipped > 0
            ? `${result.skipped} ${result.skipped === 1 ? "meal was" : "meals were"} added to the list before and left out; send again: true to add ${result.skipped === 1 ? "it" : "them"} once more.`
            : null;
        return ok({ ...result, ...(note !== null && { note }) });
      }
    );

    server.registerTool(
      "tick_shopping_item",
      {
        title: "Tick a shopping line",
        description: "Tick a line off the shopping list, or untick it.",
        inputSchema: { id: z.string().describe("The line's id, from get_shopping_list"), ticked: z.boolean().default(true) },
        annotations: { ...WRITE, idempotentHint: true },
      },
      async ({ id, ticked }) => {
        const item = shopping.tick(id, ticked);
        return item ? ok({ id: item.id, text: shoppingItemLabel(item, units.list()), ticked: item.ticked }) : fail(`No shopping line has the id "${id}".`);
      }
    );

    server.registerTool(
      "add_to_meal_plan",
      {
        title: "Add to the meal plan",
        description: "Put a recipe, or a line of text such as 'Leftovers', on a day of the meal plan.",
        inputSchema: {
          date: isoDate.describe("YYYY-MM-DD"),
          recipe: z.string().optional().describe("A recipe's id or slug"),
          text: z.string().optional().describe("The entry's text when there is no recipe"),
          meal: z.enum(MEALS).optional(),
          servings: z.number().positive().optional().describe("Servings to cook; the recipe's own when left out"),
        },
        annotations: WRITE,
      },
      async ({ date, recipe, text, meal, servings }) => {
        const doc = recipe === undefined ? null : findRecipe(recipe);
        if (recipe !== undefined && !doc) return fail(`No recipe has the id or slug "${recipe}".`);
        const parsed = planEntryInputSchema.safeParse({
          date,
          recipeId: doc?.id ?? null,
          text: doc ? doc.name : (text ?? ""),
          meal: meal ?? null,
          servings: servings ?? null,
        });
        if (!parsed.success) return fail("Send a recipe or some text for the entry.");
        const entry = plan.add(withDefaultServings(withRotatedChoices([parsed.data]))[0]!);
        return ok({ id: entry.id, date: entry.date, recipe: entry.recipe?.name ?? null, text: entry.text, meal: entry.meal, servings: entry.servings });
      }
    );
  }

  if (can("delete")) {
    server.registerTool(
      "delete_recipe",
      {
        title: "Delete a recipe",
        description:
          "Delete a recipe for good. Confirm with the person first. garnish takes a backup of the household just before, which Settings › Backup can restore.",
        inputSchema: { id: z.string().describe("The recipe's id or slug") },
        annotations: DESTROY,
      },
      async ({ id }) => {
        const doc = findRecipe(id);
        if (!doc) return fail(`No recipe has the id or slug "${id}".`);
        const backup = await backupBeforeDelete();
        const deleted = deleteRecipeAndPhotos(doc.id);
        if (!deleted) return fail("The recipe disappeared while making the backup.");
        return ok({ deleted: deleted.name, backup: backup ?? "covered by the backup taken in the last ten minutes" });
      }
    );

    server.registerTool(
      "remove_shopping_item",
      {
        title: "Remove a shopping line",
        description: "Take a line off the shopping list.",
        inputSchema: { id: z.string().describe("The line's id, from get_shopping_list") },
        annotations: DESTROY,
      },
      async ({ id }) => (shopping.remove(id) ? ok({ removed: id }) : fail(`No shopping line has the id "${id}".`))
    );

    server.registerTool(
      "remove_from_meal_plan",
      {
        title: "Remove a meal plan entry",
        description: "Take an entry off the meal plan.",
        inputSchema: { id: z.string().describe("The entry's id, from get_meal_plan") },
        annotations: DESTROY,
      },
      async ({ id }) => (plan.remove(id) ? ok({ removed: id }) : fail(`No meal plan entry has the id "${id}".`))
    );
  }

  return server;
}
