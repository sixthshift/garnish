import { Link } from "@tanstack/react-router";
import type { DefinitionLink, NamedDefinition } from "../../../../../domain/library/library";
import { useLibrary } from "./useLibrary";

/**
 * The library entry a definition is about, as a link to it, and whether the
 * household linked it by hand. A dash for none.
 */
export function DefinitionLibraryLink({ definition, link }: { definition: NamedDefinition; link: DefinitionLink | undefined }) {
  const library = useLibrary();
  if (!library) return <span className="text-fg-subtle">…</span>;
  const entry = library.entryOf(definition, link);
  if (!entry) return <span>{link ? "Kept out by hand" : "—"}</span>;
  return (
    <span>
      <Link to="/library/$slug" params={{ slug: entry.slug }} className="underline">
        {entry.name}
      </Link>
      {link && <span className="text-fg-subtle"> (linked by hand)</span>}
    </span>
  );
}
