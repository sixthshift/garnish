import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { onPlainClick, useBackStack } from "../../../../lib/useBackStack";
import type { AnyEntry, Place } from "../../library";
import { useCurrentSection } from "../useCurrentSection";

/** How far down the page the reader is, 0 to 1. */
function useReadThrough(): number {
  const [through, setThrough] = useState(0);
  useEffect(() => {
    const measure = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      setThrough(room > 0 ? Math.min(1, Math.max(0, window.scrollY / room)) : 0);
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);
  return through;
}

/**
 * A phone's bar over an article as it is read (decisions.md row 237): back
 * to its chapter, the entry's name and the section being read, and a line
 * along its foot for how far through it is. Slim, so the text keeps the
 * screen; it stays at the top as the page scrolls.
 */
export function ReadingBar({ entry, place, sections }: { entry: AnyEntry; place?: Place; sections: readonly { id: string; label: string }[] }) {
  const current = useCurrentSection(sections.map((each) => each.id));
  const through = useReadThrough();
  // Up to the chapter or the library (row 273): back to it when it is the card below.
  const { returnTo } = useBackStack();
  const label = sections.find((each) => each.id === current)?.label;
  return (
    <div className="sticky top-0 z-10 -mx-4 -mt-4 mb-1 flex items-center gap-3 border-b border-border-subtle bg-bg-normal/95 px-4 py-2.5 text-sm backdrop-blur">
      {place ? (
        <Link
          to="/library/chapters/$chapter"
          params={{ chapter: place.chapter.slug }}
          className="shrink-0 text-fg-subtle"
          aria-label={`Back to chapter ${place.chapter.number}, ${place.chapter.title}`}
          onClick={onPlainClick(() => void returnTo({ to: "/library/chapters/$chapter", params: { chapter: place.chapter.slug } }))}
        >
          ‹ {place.chapter.number}
        </Link>
      ) : (
        <Link to="/library" className="shrink-0 text-fg-subtle" onClick={onPlainClick(() => void returnTo({ to: "/library" }))}>
          ‹ Library
        </Link>
      )}
      <p className="min-w-0 flex-1 truncate text-center">
        <span className="font-medium text-fg-strong">{entry.name}</span>
        {label && <span className="text-fg-subtle"> · {label}</span>}
      </p>
      <span className="w-6 shrink-0" aria-hidden="true" />
      <span className="absolute bottom-[-1px] left-0 h-0.5 bg-fg-subtle" style={{ width: `${Math.round(through * 100)}%` }} aria-hidden="true" />
    </div>
  );
}
