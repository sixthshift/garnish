import { Card } from "@sixthshift/design-system/card";
import { SearchInput } from "@sixthshift/design-system/search-input";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { ToggleGroup } from "@sixthshift/design-system/toggle-group";
import { Link } from "@tanstack/react-router";
import { Fragment } from "react";
import { Page } from "../../../../components/Page";
import { type AnyEntry, library, monthName, monthOf } from "../../library";
import { BeginHere, ChapterTiles, LIBRARY_LINE, LIBRARY_TITLE } from "../Contents";

const link = "underline-offset-[3px] decoration-border-strong hover:underline focus-visible:underline";

/**
 * Every entry under the letter it starts with, the letters in order. A name
 * that starts with a digit ("00 flour") is filed under "#", first. Pure.
 */
export function byLetter(entries: readonly AnyEntry[]): [string, AnyEntry[]][] {
  const letters = new Map<string, AnyEntry[]>();
  const sorted = [...entries].sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true, sensitivity: "base" }));
  for (const entry of sorted) {
    const first = entry.name.normalize("NFKD").charAt(0).toUpperCase();
    const letter = /[A-Z]/.test(first) ? first : "#";
    letters.set(letter, [...(letters.get(letter) ?? []), entry]);
  }
  return [...letters].sort(([a], [b]) => (a === "#" ? -1 : b === "#" ? 1 : a.localeCompare(b)));
}

const anchor = (letter: string) => `letter-${letter === "#" ? "0" : letter.toLowerCase()}`;

export type LibraryView = "contents" | "az";

const views = [
  { value: "contents", label: "Contents" },
  { value: "az", label: "A to Z" },
] as const;

/**
 * A desktop's library (decisions.md rows 207, 231), for now its index, read
 * two ways: the contents, the chapters as tiles that open onto their pages,
 * as a textbook's; or every entry A to Z, as the index at the
 * back of a book, with the letters to jump by. A search over both. A family
 * is set bold, since it opens onto more. The front page the library will
 * have is still being found (`docs/mockups/library.html`); this is what
 * stands until then.
 */
export function DesktopLibrary({
  q,
  onQuery,
  view,
  onView,
}: {
  q: string;
  onQuery: (next: string) => void;
  view: LibraryView;
  onView: (next: LibraryView) => void;
}) {
  const found = q.trim() ? library.search(q) : null;
  const letters = byLetter(library.all);
  const now = monthOf(new Date());
  const seasonal = library.inSeason(now);
  const search = (
    <SearchInput
      value={q}
      onValueChange={onQuery}
      onClear={() => onQuery("")}
      clearLabel="Clear the search"
      placeholder={`Search ${library.all.length} entries…`}
      aria-label="Search the library"
      className={view === "az" ? "w-[min(36rem,100%)]" : "w-full"}
    />
  );
  const toggle = (
    <ToggleGroup
      type="single"
      appearance="segmented"
      variant="outline"
      size="sm"
      aria-label="Read the library by"
      options={views}
      value={view}
      onValueChange={(next: string) => next && onView(next === "az" ? "az" : "contents")}
    />
  );

  return (
    <Page width="full" className="mx-auto max-w-[75rem] gap-8 desktop:px-10">
      {view === "az" ? (
        <header className="flex flex-col items-center gap-4 pt-6 text-center">
          <SectionTitle as="p">The library</SectionTitle>
          <h1 className="font-display text-5xl font-semibold tracking-tight text-fg-strong">Everything, A to Z</h1>
          {search}
          {found === null && toggle}
          {found === null && (
            <nav aria-label="Letters">
              <ul className="flex flex-wrap justify-center gap-1.5">
                {letters.map(([letter]) => (
                  <li key={letter}>
                    <a
                      href={`#${anchor(letter)}`}
                      className="grid size-8 place-items-center rounded-full border border-border-normal bg-bg-normal text-sm font-semibold hover:bg-bg-normal-hovered"
                    >
                      {letter}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </header>
      ) : (
        <header className="grid grid-cols-[minmax(0,1fr)_20rem] items-end gap-8 pt-6 desktop:xl:grid-cols-[minmax(0,1fr)_23.75rem] desktop:xl:gap-12">
          <div className="flex flex-col gap-3">
            <SectionTitle as="p">The library</SectionTitle>
            <h1 className="font-display text-[3.5rem] leading-none font-semibold tracking-tight text-fg-strong">{LIBRARY_TITLE}</h1>
            <p className="max-w-[34em] font-reading text-lg leading-normal text-fg-mid">{LIBRARY_LINE}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <div className="min-w-60 flex-1">{search}</div>
              {found === null && toggle}
            </div>
          </div>
          <BeginHere />
        </header>
      )}

      {found !== null ? (
        <section aria-label="Found">
          {found.length > 0 ? (
            <Card variant="elevated" size="lg">
              <ul className="columns-[20rem] gap-10">
                {found.map((entry) => (
                  <li key={entry.slug} className="mb-4 flex break-inside-avoid flex-col">
                    <Link to="/library/$slug" params={{ slug: entry.slug }} className={`font-semibold ${link}`}>
                      {entry.name}
                    </Link>
                    <span className="text-sm leading-snug text-fg-subtle">{entry.summary}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ) : (
            <p className="text-center text-fg-subtle">Nothing in the library matches “{q.trim()}”.</p>
          )}
        </section>
      ) : view === "contents" ? (
        <>
          {seasonal.length > 0 && (
            <section aria-labelledby="in-season" className="flex items-baseline gap-4 border-y border-border-normal py-3.5 text-sm">
              <h2 id="in-season" className="shrink-0 text-xs font-medium tracking-wide whitespace-nowrap text-fg-subtle uppercase">
                In season in {monthName(now)}
              </h2>
              <p className="flex-1 leading-relaxed text-fg-mid">
                {seasonal.map((entry, index) => (
                  <Fragment key={entry.slug}>
                    {index > 0 && ", "}
                    <Link
                      to="/library/$slug"
                      params={{ slug: entry.slug }}
                      className="underline decoration-border-normal underline-offset-[3px] hover:decoration-fg-subtle"
                    >
                      {entry.name}
                    </Link>
                  </Fragment>
                ))}
              </p>
              <Link to="/library/$slug" params={{ slug: "seasons" }} className="shrink-0 font-medium text-fg-normal hover:underline">
                The year →
              </Link>
            </section>
          )}
          <ChapterTiles />
        </>
      ) : (
        <Card variant="elevated" size="lg" className="columns-[15rem] gap-10 px-10 py-8">
          {letters.map(([letter, entries]) => (
            <section key={letter} id={anchor(letter)} aria-label={letter} className="mb-6 break-inside-avoid scroll-mt-[calc(var(--top-bar)+1rem)]">
              <h2 className="mb-2 border-b border-border-subtle font-display text-2xl font-semibold text-fg-strong">{letter}</h2>
              <ul className="flex flex-col">
                {entries.map((entry) => (
                  <li key={entry.slug} className="py-0.5">
                    <Link to="/library/$slug" params={{ slug: entry.slug }} className={`${entry.kind === "family" ? "font-semibold" : ""} ${link}`}>
                      {entry.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </Card>
      )}
    </Page>
  );
}
