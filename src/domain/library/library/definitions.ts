/** What a food needs to be matched: its id, the household's name for it and the other names it answers to. */
export type NamedDefinition = { id: string; name: string; pluralName: string | null; aliases: readonly string[] };

/**
 * The household's correction of a match: this food is
 * about that entry, or, with `entry` null, about nothing in the library. A
 * food with no link is matched by its names.
 */
export type DefinitionLink = { definitionId: string; entry: string | null };
