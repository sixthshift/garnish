import { Card } from "@sixthshift/design-system/card";
import { Link } from "@tanstack/react-router";
import type { AnyEntry } from "../library";

const chevron = (
  <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-fg-subtle" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="m6 3.5 4.5 4.5L6 12.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Entries as rows in one card, each its name and its one line, opening the
 * entry. `meta` adds a note at the row's end (how many a family holds).
 */
export function EntryRows({ entries, meta }: { entries: readonly AnyEntry[]; meta?: (entry: AnyEntry) => string | undefined }) {
  if (entries.length === 0) return null;
  return (
    <Card variant="elevated" size="xs" className="px-0 py-0">
      <ul className="flex flex-col divide-y divide-border-subtle">
        {entries.map((entry) => {
          const note = meta?.(entry);
          return (
            <li key={entry.slug}>
              <Link
                to="/library/$slug"
                params={{ slug: entry.slug }}
                className="flex min-h-12 items-center gap-3 px-4 py-2.5 hover:bg-bg-normal-hovered focus-visible:outline-2 focus-visible:outline-border-brand focus-visible:-outline-offset-2"
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-medium leading-snug">{entry.name}</span>
                  <span className="line-clamp-2 text-sm text-fg-subtle">{entry.summary}</span>
                </span>
                {note && <span className="shrink-0 text-xs text-fg-subtle">{note}</span>}
                {chevron}
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/** Entries as a row of chips that wrap: related reading, what a technique suits. */
export function EntryChips({ entries, row = false }: { entries: readonly AnyEntry[]; row?: boolean }) {
  if (entries.length === 0) return null;
  return (
    <ul className={row ? "-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" : "flex flex-wrap gap-2"}>
      {entries.map((entry) => (
        <li key={entry.slug}>
          <Link
            to="/library/$slug"
            params={{ slug: entry.slug }}
            className="inline-flex h-9 items-center whitespace-nowrap rounded-full border border-border-normal bg-bg-normal px-3 font-medium text-sm text-fg-normal transition-colors hover:bg-bg-normal-hovered focus-visible:outline-2 focus-visible:outline-border-brand focus-visible:outline-offset-2"
          >
            {entry.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
