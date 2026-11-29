import { Card } from "@sixthshift/design-system/card";
import { SearchInput } from "@sixthshift/design-system/search-input";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { Link } from "@tanstack/react-router";
import { Page } from "../../../../components/Page";
import { type Entry, library } from "../../library";

const link = "underline-offset-[3px] decoration-border-strong hover:underline focus-visible:underline";

/**
 * Every entry under the letter it starts with, the letters in order. A name
 * that starts with a digit ("00 flour") is filed under "#", first. Pure.
 */
export function byLetter(entries: readonly Entry[]): [string, Entry[]][] {
  const letters = new Map<string, Entry[]>();
  const sorted = [...entries].sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true, sensitivity: "base" }));
  for (const entry of sorted) {
    const first = entry.name.normalize("NFKD").charAt(0).toUpperCase();
    const letter = /[A-Z]/.test(first) ? first : "#";
    letters.set(letter, [...(letters.get(letter) ?? []), entry]);
  }
  return [...letters].sort(([a], [b]) => (a === "#" ? -1 : b === "#" ? 1 : a.localeCompare(b)));
}

const anchor = (letter: string) => `letter-${letter === "#" ? "0" : letter.toLowerCase()}`;

/**
 * A desktop's library (decisions.md rows 207, 231), for now its index: every
 * entry, A to Z, as the index at the back of a book, with the letters to jump
 * by and a search over it. A family is set bold, since it opens onto more.
 * The front page the library will have is still being found
 * (`docs/mockups/library.html`); this is what stands until then.
 */
export function DesktopLibrary({ q, onQuery }: { q: string; onQuery: (next: string) => void }) {
  const found = q.trim() ? library.search(q) : null;
  const letters = byLetter(library.all);

  return (
    <Page width="full" className="gap-8">
      <header className="flex flex-col items-center gap-4 pt-6 text-center">
        <SectionTitle as="p">The library</SectionTitle>
        <h1 className="font-display text-5xl font-semibold tracking-tight text-fg-strong">Everything, A to Z</h1>
        <SearchInput
          value={q}
          onValueChange={onQuery}
          onClear={() => onQuery("")}
          clearLabel="Clear the search"
          placeholder={`Search ${library.all.length} entries…`}
          aria-label="Search the library"
          className="w-[min(36rem,100%)]"
        />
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

      {found !== null ? (
        <section aria-label="Found">
          {found.length > 0 ? (
            <Card size="lg">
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
      ) : (
        <Card size="lg" className="columns-[15rem] gap-10 px-10 py-8">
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
