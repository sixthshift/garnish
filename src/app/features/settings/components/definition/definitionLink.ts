import type { AnyEntry, Catalogue, DefinitionLink, NamedDefinition } from "../../../../../domain/library/library";

/** What the household says of a definition and the library: an entry, none, or nothing, when its names decide. */
export type LinkChoice = { by: "entry"; entry: string } | { by: "none" } | { by: "names" };

/** The household's link for a definition as a choice. Pure. */
export function choiceOf(link: DefinitionLink | undefined): LinkChoice {
  if (link === undefined) return { by: "names" };
  return link.entry === null ? { by: "none" } : { by: "entry", entry: link.entry };
}

/**
 * The choice worth keeping: a link that says only what the definition's names
 * already say is no link, so the definition follows its names if they change.
 * Picking the entry its names find, or none for a definition no name finds, is
 * "names". Pure.
 */
export function settled(choice: LinkChoice, byNames: AnyEntry | null): LinkChoice {
  if (choice.by === "entry" && choice.entry === byNames?.slug) return { by: "names" };
  if (choice.by === "none" && byNames === null) return { by: "names" };
  return choice;
}

/** Two choices say the same. Pure. */
export function sameChoice(a: LinkChoice, b: LinkChoice): boolean {
  return a.by === b.by && (a.by !== "entry" || (b.by === "entry" && a.entry === b.entry));
}

/** An entry as a picker names it: its own name, with its family's after when it has one ("Rump · Lamb"). */
export function entryLabel(library: Catalogue, entry: AnyEntry): string {
  const family = library.trail(entry.slug).at(-1);
  return family ? `${entry.name} · ${family.name}` : entry.name;
}

/** The entry a choice comes to for this definition. Pure. */
export function entryOfChoice(library: Catalogue, definition: NamedDefinition, choice: LinkChoice): AnyEntry | null {
  if (choice.by === "names") return library.entryOf(definition);
  if (choice.by === "none") return null;
  return library.entryOf(definition, { definitionId: definition.id, entry: choice.entry });
}
