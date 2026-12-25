import type { IngredientDefinition, Tag, Unit } from "../../domain/recipes/reference";
import { slugify } from "../../lib/names";
import { correctedStarterDefinitions } from "../seed/definitionPlurals";
import { STARTER_AISLES } from "../seed/definitions";
import { DEFAULT_UNITS } from "../seed/units";

/**
 * How dev data names the reference rows its recipes use. Units, aisles and
 * definitions are the seed's, never dev's own: a dev recipe refers to them by name,
 * the recipe repository links that name to the row the seed made, and a name
 * the seed does not have throws here rather than quietly creating a definition or
 * a unit no real database would have. Tags are the exception, because tags
 * are a household's own and the seed has none.
 */

// The repository resolves a reference by name when this id is not found, so
// the documents carry no real ids of their own and never keep this one.
export const NEW = "00000000-0000-4000-8000-000000000000";

const definitions = new Map(correctedStarterDefinitions().map((definition) => [definition.name, definition]));

/** A reference to the seeded unit of this name. Throws for a name the seed does not have. */
export function unitRef(name: string): Unit {
  const known = DEFAULT_UNITS.find((unit) => unit.name === name);
  if (known === undefined) throw new Error(`"${name}" is not a seeded unit`);
  return {
    id: NEW,
    name,
    pluralName: known.pluralName ?? null,
    abbreviation: known.abbreviation ?? "",
    useAbbreviation: known.useAbbreviation ?? false,
    fraction: known.fraction ?? true,
    portion: known.portion ?? false,
    standardQuantity: null,
    standardUnitId: null,
  };
}

/** A reference to the seeded definition of this name, in its seeded aisle. Throws for a name the seed does not have. */
export function definitionRef(name: string): IngredientDefinition {
  const known = definitions.get(name);
  if (known === undefined) throw new Error(`"${name}" is not a seeded ingredient`);
  return {
    id: NEW,
    name,
    pluralName: known.plural ?? null,
    aliases: [],
    aisle: { id: NEW, name: known.aisle, position: STARTER_AISLES.indexOf(known.aisle) },
    recipeId: null,
    checkIn: known.onHand ? "never" : null,
    lastGotAt: null,
    image: null,
    conversions: [],
  };
}

/** A reference to a tag of this name, made if the database has none. */
export function tagRef(name: string): Tag {
  return { id: NEW, name, slug: slugify(name) };
}
