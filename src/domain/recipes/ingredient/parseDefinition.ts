import type { IngredientDefinition } from "../reference";

/** The definition fields matching needs. A full `Definition` row satisfies it. */
export type DefinitionCandidate = Pick<IngredientDefinition, "name" | "pluralName" | "aliases">;

/**
 * What a line's definition and note parse to. `definitionText` is whatever of the head
 * no matched definition accounts for — the whole head on a miss, empty on a full
 * match, or the leftover words in between. `note` joins any parenthetical
 * asides with the comma tail, in the order they appeared in the line.
 */
export type ParsedDefinition<F extends DefinitionCandidate> = {
  definition: F | null;
  definitionText: string;
  note: string;
};

/**
 * The definition and note of a line: `{ definition, definitionText, note }`. Tries every definition's
 * name, pluralName and each alias (case-insensitive) as a prefix of the
 * comma-and-parenthetical-stripped head, and keeps the longest match found.
 * No match leaves `definition` null and `definitionText` as the whole head.
 */
export function parseDefinition<F extends DefinitionCandidate>(rest: string, definitions: readonly F[]): ParsedDefinition<F> {
  const { stripped, asides } = extractParentheticals(rest);

  const commaAt = stripped.indexOf(",");
  const headPart = commaAt === -1 ? stripped : stripped.slice(0, commaAt);
  const tailPart = commaAt === -1 ? "" : stripped.slice(commaAt + 1);
  const head = headPart.trim().replace(/\s+/g, " ");
  const tail = tailPart.trim();

  let best: { length: number; definition: F } | null = null;
  for (const definition of definitions) {
    for (const candidate of [definition.name, definition.pluralName, ...definition.aliases]) {
      if (candidate === null || candidate.trim() === "") continue;
      const length = matchLength(head, candidate);
      if (length !== null && (best === null || length > best.length)) best = { length, definition };
    }
  }

  const definition = best?.definition ?? null;
  const definitionText = best === null ? head : head.slice(best.length).trim();
  // A matched definition keeps every word the line gave it:
  // the qualifiers an alias carries ("ripe tomatoes", "lime wedges") and the
  // words after the match ("Thai basil leaves", "chilli sauce or sriracha")
  // lead the note, since the line is shown by the definition's own name.
  const kept = best === null ? [] : [qualifiers(head.slice(0, best.length), best.definition), definitionText];
  const note = [...kept, ...asides, tail].filter((part) => part !== "").join(", ");

  return { definition, definitionText, note };
}

/** The words of a definition's name and plural, lower-cased. */
function nameWords(definition: DefinitionCandidate): Set<string> {
  return new Set(
    [definition.name, definition.pluralName ?? ""]
      .join(" ")
      .toLowerCase()
      .split(/\s+/)
      .filter((word) => word !== "")
  );
}

/**
 * The words a matched span adds to the definition's own name, in the line's own
 * spelling: "ripe" from "ripe tomatoes", "wedges" from "lime wedges". Only
 * when the span holds the whole name (or plural) and more, so an alias that
 * is a synonym ("scallions", "baking soda", "Shaoxing wine") adds nothing:
 * it means the definition, not a kind of it. Pure.
 */
function qualifiers(span: string, definition: DefinitionCandidate): string {
  const words = span
    .trim()
    .split(/\s+/)
    .filter((word) => word !== "");
  const lower = new Set(words.map((word) => word.toLowerCase()));
  const holdsName = [definition.name, definition.pluralName ?? ""].some((name) => {
    const parts = name
      .toLowerCase()
      .split(/\s+/)
      .filter((word) => word !== "");
    return parts.length > 0 && parts.every((word) => lower.has(word));
  });
  if (!holdsName) return "";
  const own = nameWords(definition);
  return words.filter((word) => !own.has(word.toLowerCase())).join(" ");
}

/**
 * Lifts every parenthetical aside out of `text` (in the order they appear),
 * leaving `stripped` with each `(...)` removed. An empty or whitespace-only
 * aside — "()" — is dropped rather than joined into the note as blank text.
 * Nested brackets are lifted innermost first until none are left, so a note
 * a recipe plugin wrapped in brackets the author had already typed —
 * "raw peanuts ((shelled))" — is one aside, not a definition named "raw peanuts ( )".
 * A bracket that is never closed takes the rest of the line as its aside.
 */
function extractParentheticals(text: string): { stripped: string; asides: string[] } {
  const asides: string[] = [];
  let stripped = text;
  let previous: string;
  do {
    previous = stripped;
    stripped = stripped.replace(/\(([^()]*)\)/g, (_match, inner: string) => {
      const trimmed = inner.trim();
      if (trimmed !== "") asides.push(trimmed);
      return " ";
    });
  } while (stripped !== previous);
  const open = stripped.indexOf("(");
  if (open !== -1) {
    const rest = stripped
      .slice(open + 1)
      .replace(/[()]/g, " ")
      .trim();
    if (rest !== "") asides.push(rest);
    stripped = stripped.slice(0, open);
  }
  return { stripped: stripped.replace(/\)/g, " "), asides };
}

/**
 * How many characters at the start of `text` `candidate` spans, honouring a
 * word boundary at the end of the match and matching a multi-word candidate
 * across any run of whitespace. Null when `candidate` isn't a prefix.
 */
function matchLength(text: string, candidate: string): number | null {
  const words = candidate.trim().split(/\s+/).map(escapeRegExp).join("\\s+");
  const pattern = new RegExp(`^(?:${words})(?=$|[^\\p{L}\\p{N}])`, "iu");
  const match = pattern.exec(text);
  return match === null ? null : match[0].length;
}

/** Escapes regex-significant characters so a literal string can sit inside a pattern. */
function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
