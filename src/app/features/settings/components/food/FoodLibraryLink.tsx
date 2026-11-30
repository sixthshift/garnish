import { Link } from "@tanstack/react-router";
import type { FoodLink, NamedFood } from "../../../../../domain/library/library";
import { useLibrary } from "./useLibrary";

/**
 * The library entry a food is about, as a link to it, and whether the
 * household linked it by hand (decisions.md row 233). A dash for none.
 */
export function FoodLibraryLink({ food, link }: { food: NamedFood; link: FoodLink | undefined }) {
  const library = useLibrary();
  if (!library) return <span className="text-fg-subtle">…</span>;
  const entry = library.entryOf(food, link);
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
