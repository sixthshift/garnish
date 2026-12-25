import { stepLines } from "../form";
import type { IngredientDefinition, Unit } from "../reference";
import { durationsIn } from "./durations";
import type { Ingredient, Part, Recipe, Step } from "./recipe";
import { definitionNames } from "./stepIngredients";

/** Letters and digits: anything else counts as a word boundary. Mirrors stepIngredients.ts's own. */
const WORD = /[\p{L}\p{N}]/u;

function isBoundary(character: string | undefined): boolean {
  return character === undefined || !WORD.test(character);
}

function markConsumed(consumed: boolean[], from: number, to: number): void {
  for (let i = from; i < to; i += 1) consumed[i] = true;
}

function anyConsumed(consumed: boolean[], from: number, to: number): boolean {
  for (let i = from; i < to; i += 1) if (consumed[i]) return true;
  return false;
}

/** The first free, word-bounded span naming `definition` in `text` (case-insensitive), or null. Longest name first. */
function findDefinitionSpan(text: string, definition: IngredientDefinition, consumed: boolean[]): { start: number; end: number } | null {
  const haystack = text.toLowerCase();
  const names = definitionNames(definition).sort((a, b) => b.length - a.length);
  for (const name of names) {
    let from = 0;
    while (from <= haystack.length - name.length) {
      const at = haystack.indexOf(name, from);
      if (at === -1) break;
      const end = at + name.length;
      if (isBoundary(haystack[at - 1]) && isBoundary(haystack[end]) && !anyConsumed(consumed, at, end)) {
        return { start: at, end };
      }
      from = at + 1;
    }
  }
  return null;
}

/** A quantity for Cooklang: plain decimal, never a vulgar fraction glyph. "" for null, 0 or non-finite. */
function cooklangQuantity(quantity: number | null): string {
  if (quantity === null || !Number.isFinite(quantity) || quantity === 0) return "";
  return Number(quantity.toFixed(2)).toString();
}

/** A unit for Cooklang: the abbreviation when the definition would show one, else the singular name. "" for none. */
function cooklangUnit(unit: Unit | null): string {
  if (unit === null) return "";
  if (unit.useAbbreviation && unit.abbreviation.trim() !== "") return unit.abbreviation;
  return unit.name;
}

/**
 * The `{...}` an ingredient contributes: quantity, `%unit`, `=` prefix when fixed. "" when there is nothing to say.
 * A range is written `{5-6%tbsp}`, as cooklang-rs's range extension reads it.
 */
function amountBody(ingredient: Pick<Ingredient, "quantity" | "quantityMax" | "unit" | "fixed">): string {
  const low = cooklangQuantity(ingredient.quantity);
  const high = low === "" ? "" : cooklangQuantity(ingredient.quantityMax);
  const quantity = high === "" || high === low ? low : `${low}-${high}`;
  const unit = cooklangUnit(ingredient.unit);
  if (quantity === "" && unit === "") return "";
  const prefix = ingredient.fixed ? "=" : "";
  const inside = unit === "" ? `${prefix}${quantity}` : `${prefix}${quantity}%${unit}`;
  return `{${inside}}`;
}

/** `@name{quantity%unit}` for a linked ingredient row. Braces are added even when empty for a multi-word name. */
function definitionReference(ingredient: Ingredient, name: string = ingredient.definition!.name.trim()): string {
  const body = amountBody(ingredient);
  const multiWord = /\s/.test(name);
  if (body === "") return multiWord ? `@${name}{}` : `@${name}`;
  return `@${name}${body}`;
}

/** `~{quantity%unit}` for a duration `durationsIn` found, in whichever of hours, minutes or seconds reads as a whole number. */
function timerToken(seconds: number): string {
  if (seconds > 0 && seconds % 3600 === 0) return `~{${seconds / 3600}%hours}`;
  if (seconds > 0 && seconds % 60 === 0) return `~{${seconds / 60}%minutes}`;
  return `~{${seconds}%seconds}`;
}

/**
 * One step's text with its linked ingredients and its durations turned into
 * Cooklang tokens. Pure.
 */
export function cooklangStepText(step: Pick<Step, "text" | "ingredientIds">, ingredients: ReadonlyMap<string, Ingredient>): string {
  const text = step.text;
  const consumed = new Array<boolean>(text.length).fill(false);
  const spans: Array<{ start: number; end: number; replacement: string }> = [];
  const appended: string[] = [];

  for (const id of step.ingredientIds) {
    const ingredient = ingredients.get(id);
    if (!ingredient || ingredient.definition === null) continue;
    const reference = definitionReference(ingredient);
    const span = findDefinitionSpan(text, ingredient.definition, consumed);
    if (span) {
      spans.push({ ...span, replacement: reference });
      markConsumed(consumed, span.start, span.end);
    } else {
      appended.push(reference);
    }
  }

  for (const duration of durationsIn(text)) {
    // A range ("12 to 15 minutes") stays as its words: a timer holds one time, and either bound alone would lose the other.
    if (duration.upperSeconds !== undefined) continue;
    if (anyConsumed(consumed, duration.start, duration.end)) continue;
    spans.push({ start: duration.start, end: duration.end, replacement: timerToken(duration.seconds) });
    markConsumed(consumed, duration.start, duration.end);
  }

  spans.sort((a, b) => a.start - b.start);
  let result = "";
  let cursor = 0;
  for (const span of spans) {
    result += text.slice(cursor, span.start) + span.replacement;
    cursor = span.end;
  }
  result += text.slice(cursor);

  return [result, ...appended].join(" ").trim();
}

/** `text` as Cooklang note lines: each line behind `> `. Pure. */
function noteLines(text: string): string {
  return text
    .trim()
    .split("\n")
    .map((line) => `> ${line.trim()}`.trimEnd())
    .join("\n");
}

/** A name Cooklang can hold after `@`: none of its own marks, one line. "" when nothing is left. */
function cooklangName(text: string): string {
  return text
    .replace(/[@#~{}\n]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * What a step says to do, and what else it says. A step in the form says its
 * actions, as sentences rather than a list, and then its warnings and notes a
 * line each, a warning named as one since the format has no mark for it.
 */
function cooklangWords(step: Step): { text: string; summary: string } {
  if (!step.actions) return step;
  const lines = stepLines(step.actions).map((line) => ({ ...line, text: line.text.replaceAll("**", "") }));
  const said = lines.filter((line) => line.kind === "action").map((line) => line.text);
  const notes = lines.flatMap((line) => (line.kind === "action" ? [] : [line.kind === "warning" ? `Warning: ${line.text}` : line.text]));
  return { text: said.join(" "), summary: notes.join("\n") };
}

/**
 * One step: its title before its text (`Soften the onions: Heat the oil…`),
 * since Cooklang has no step title, and its summary after it as a note.
 */
function cooklangStep(step: Step, ingredients: ReadonlyMap<string, Ingredient>): string {
  const words = cooklangWords(step);
  const text = cooklangStepText({ text: words.text, ingredientIds: step.ingredientIds }, ingredients);
  const title = step.title.trim();
  const line = title === "" ? text : text === "" ? title : `${title}: ${text}`;
  const summary = words.summary.trim();
  if (summary === "") return line;
  return line === "" ? noteLines(summary) : `${line}\n\n${noteLines(summary)}`;
}

/**
 * The rows of `part` no step brings in as an `@` reference (linked by none,
 * or with no definition to name), as references on a line of their own, so the
 * file's ingredient list still has every row. "" when there are none.
 */
function unreferencedLine(part: Part, linked: ReadonlySet<string>): string {
  return part.ingredients
    .filter((ingredient) => !linked.has(ingredient.id) || ingredient.definition === null)
    .map((ingredient) => {
      const name = cooklangName(ingredient.definition?.name ?? (ingredient.originalText || ingredient.note));
      return name === "" ? "" : definitionReference(ingredient, name);
    })
    .filter((reference) => reference !== "")
    .join(" ");
}

/**
 * A named part as `== Name ==` followed by its steps; the unnamed part is just
 * its steps. Empty when the part has no steps and no rows to list. `ingredients` is the whole
 * recipe's rows, since a step may link another part's.
 */
function cooklangPart(part: Part, ingredients: ReadonlyMap<string, Ingredient>, linked: ReadonlySet<string>): string {
  const stepLines = part.steps.map((step) => cooklangStep(step, ingredients)).filter((line) => line !== "");
  const lines = [unreferencedLine(part, linked), ...stepLines].filter((line) => line !== "");
  if (lines.length === 0) return "";
  const body = lines.join("\n\n");
  const name = part.name.trim();
  return name === "" ? body : `== ${name} ==\n\n${body}`;
}

/** Metadata lines: title, description, servings, times, source, tags. Only the ones the recipe has. */
function cooklangMetadata(recipe: Pick<Recipe, "name" | "description" | "recipeServings" | "prepTime" | "performTime" | "sourceUrl" | "tags">): string[] {
  const lines: string[] = [];
  const name = recipe.name.trim();
  if (name !== "") lines.push(`>> title: ${name}`);
  const description = recipe.description.replace(/\s+/g, " ").trim();
  if (description !== "") lines.push(`>> description: ${description}`);
  if (recipe.recipeServings > 0) lines.push(`>> servings: ${cooklangQuantity(recipe.recipeServings)}`);
  if (recipe.prepTime) lines.push(`>> prep time: ${recipe.prepTime} minutes`);
  if (recipe.performTime) lines.push(`>> cook time: ${recipe.performTime} minutes`);
  if (recipe.sourceUrl !== null && recipe.sourceUrl.trim() !== "") lines.push(`>> source: ${recipe.sourceUrl.trim()}`);
  if (recipe.tags.length > 0) lines.push(`>> tags: ${recipe.tags.map((tag) => tag.name).join(", ")}`);
  return lines;
}

/** The special gear as cookware on a line of its own, `#Dutch oven{}`: no step says which of them it uses. "" when there is none. */
function cooklangEquipment(equipment: readonly string[]): string {
  return equipment
    .map((item) => cooklangName(item).replace(/^an? /i, ""))
    .filter((name) => name !== "")
    .map((name) => `#${name}{}`)
    .join(" ");
}

/** How it keeps, a note a line: `> Keeping: Three days in the fridge.` "" when nothing is said. */
function cooklangKeeping(keeping: readonly string[]): string {
  const said = keeping.filter((line) => line.trim() !== "").map((line) => `Keeping: ${line.trim()}`);
  return said.length === 0 ? "" : noteLines(said.join("\n"));
}

/** The recipe's notes as Cooklang notes at the foot: `> Title: text`. "" when it has none. */
function cooklangNotes(recipe: Pick<Recipe, "notes">): string {
  return recipe.notes
    .map((note) => {
      const title = note.title.trim();
      const text = note.text.trim();
      return noteLines(title === "" ? text : text === "" ? title : `${title}: ${text}`);
    })
    .filter((note) => note !== "> " && note !== ">")
    .join("\n\n");
}

/**
 * A recipe as a `.cook` file: the metadata block, the special gear, each part
 * in order, how it keeps, then the notes. Export only: garnish never reads the format back. Pure.
 * Ends with a trailing newline, as a text file does.
 */
export function toCooklang(recipe: Recipe): string {
  const metadata = cooklangMetadata(recipe).join("\n");
  const ingredients = new Map(recipe.parts.flatMap((part) => part.ingredients.map((ingredient) => [ingredient.id, ingredient] as const)));
  const linked = new Set(recipe.parts.flatMap((part) => part.steps.flatMap((step) => step.ingredientIds)));
  const body = recipe.parts
    .map((part) => cooklangPart(part, ingredients, linked))
    .filter((section) => section !== "")
    .join("\n\n");
  return `${[metadata, cooklangEquipment(recipe.equipment), body, cooklangKeeping(recipe.keeping), cooklangNotes(recipe)].filter((section) => section !== "").join("\n\n")}\n`;
}
