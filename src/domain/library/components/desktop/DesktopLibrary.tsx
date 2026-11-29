import { Card, cardVariants } from "@sixthshift/design-system/card";
import { SearchInput } from "@sixthshift/design-system/search-input";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import { Fragment } from "react";
import { Page } from "../../../../components/Page";
import { type Entry, type FamilyEntry, library, type Month, monthName, SHELF_LABEL, type Shelf } from "../../library";
import { Diagram } from "../diagrams/Diagram";

const link = "underline-offset-[3px] decoration-border-strong hover:underline focus-visible:underline";

/** An entry's name as a link, in the contents' type. */
function EntryLink({ entry, className }: { entry: Entry; className?: string }) {
  return (
    <Link to="/library/$slug" params={{ slug: entry.slug }} className={cn(link, className)}>
      {entry.name}
    </Link>
  );
}

/**
 * Ingredients as a contents page: each outermost family a heading, each
 * family under it a line, its members run on after it ("Beef — Chuck · Rib ·
 * …"), and a lone ingredient a line of its own.
 */
function IngredientsContents() {
  return (
    <div className="flex flex-col gap-6">
      {library.shelf("ingredients").map((top) => (
        <section key={top.slug} className="flex flex-col gap-2.5">
          <h3 className="font-display text-xl font-semibold">
            <EntryLink entry={top} />
          </h3>
          <ul className="flex flex-col gap-2.5">
            {library.children(top.slug).map((child) => {
              const members = library.children(child.slug);
              return (
                <li key={child.slug} className="leading-relaxed">
                  <EntryLink entry={child} className="font-semibold" />
                  {members.length > 0 ? (
                    <>
                      <span className="text-fg-subtle"> — </span>
                      {members.map((member, index) => (
                        <Fragment key={member.slug}>
                          {index > 0 && <span className="text-fg-subtle"> · </span>}
                          <EntryLink entry={member} className="text-fg-subtle hover:text-fg-normal" />
                        </Fragment>
                      ))}
                    </>
                  ) : (
                    <span className="text-fg-subtle"> — {child.summary}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** A shelf of single entries: each name, and its line under it. */
function ShelfContents({ shelf }: { shelf: Shelf }) {
  return (
    <ul className="flex flex-col gap-3.5">
      {library.shelf(shelf).map((entry) => (
        <li key={entry.slug} className="flex flex-col">
          <EntryLink entry={entry} className="font-semibold" />
          <span className="text-sm leading-snug text-fg-subtle">{entry.summary}</span>
        </li>
      ))}
    </ul>
  );
}

/** The family the front of the library features: the first with a drawing. */
function featured(): FamilyEntry | undefined {
  return library.all.find((entry): entry is FamilyEntry => entry.kind === "family" && entry.diagram !== undefined);
}

/**
 * A desktop's library (decisions.md rows 207, 231), laid out as a field
 * guide's front pages: the title and the search, then a plate (a family drawn
 * large, the whole of it a way in) beside this month's season, then the
 * contents, each shelf a column, the glossary run along the foot.
 */
export function DesktopLibrary({ q, onQuery, now }: { q: string; onQuery: (next: string) => void; now: Month }) {
  const found = library.search(q);
  const plate = featured();

  return (
    <Page width="full" className="gap-8">
      <header className="flex items-end justify-between gap-8 border-b border-border-normal pb-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-5xl font-semibold tracking-tight text-fg-strong">Library</h1>
          <p className="text-lg text-fg-subtle">A field guide to what you cook with, and how.</p>
        </div>
        <SearchInput
          value={q}
          onValueChange={onQuery}
          onClear={() => onQuery("")}
          clearLabel="Clear the search"
          placeholder="Search cuts, techniques, terms…"
          aria-label="Search the library"
          className="w-[min(28rem,40%)]"
        />
      </header>

      {q.trim() ? (
        <section aria-label="Found">
          {found.length > 0 ? (
            <Card size="lg">
              <ul className="columns-[20rem] gap-10">
                {found.map((entry) => (
                  <li key={entry.slug} className="mb-4 flex break-inside-avoid flex-col">
                    <EntryLink entry={entry} className="font-semibold" />
                    <span className="text-sm leading-snug text-fg-subtle">{entry.summary}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ) : (
            <p className="text-fg-subtle">Nothing in the library matches “{q.trim()}”.</p>
          )}
        </section>
      ) : (
        <>
          <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(18rem,1fr)] gap-6">
            {plate?.diagram && (
              <Link
                to="/library/$slug"
                params={{ slug: plate.slug }}
                className={cn(cardVariants({ size: "lg", interactive: true }), "group flex flex-col gap-4")}
              >
                <span className="flex items-baseline justify-between gap-4">
                  <span className="font-display text-2xl font-semibold text-fg-strong">{plate.name}</span>
                  <span className="text-sm text-fg-subtle group-hover:text-fg-normal">{library.children(plate.slug).length} cuts →</span>
                </span>
                <Diagram id={plate.diagram} still className="max-h-80" />
                <span className="text-fg-subtle">{plate.summary}</span>
              </Link>
            )}
            <Card size="lg" className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between gap-4">
                <SectionTitle as="h2">In season</SectionTitle>
                <Link to="/library/$slug" params={{ slug: "seasons" }} className={cn(link, "text-sm text-fg-subtle")}>
                  The year →
                </Link>
              </div>
              {/* This month, then the two after it: what is coming as well as what is here. */}
              {[0, 1, 2].map((ahead) => {
                const month = (((now - 1 + ahead) % 12) + 1) as Month;
                const found = library.inSeason(month);
                return (
                  <section key={month} aria-label={monthName(month)} className="flex flex-col gap-1.5">
                    <h3 className={cn("font-display font-semibold text-fg-strong", ahead === 0 ? "text-3xl" : "text-lg")}>
                      {ahead === 0 ? monthName(month) : `Then ${monthName(month)}`}
                    </h3>
                    {found.length > 0 ? (
                      <p className="leading-relaxed">
                        {found.map((entry, index) => (
                          <Fragment key={entry.slug}>
                            {index > 0 && <span className="text-fg-subtle"> · </span>}
                            <EntryLink entry={entry} className={ahead === 0 ? "font-medium" : "text-fg-subtle hover:text-fg-normal"} />
                            {ahead === 0 && <span className="text-sm text-fg-subtle"> {library.trail(entry.slug).at(-1)?.name.toLowerCase()}</span>}
                          </Fragment>
                        ))}
                      </p>
                    ) : (
                      <p className="text-sm text-fg-subtle">Nothing in the library yet.</p>
                    )}
                  </section>
                );
              })}
            </Card>
          </div>

          <Card size="lg" className="flex flex-col gap-8">
            <div className="grid grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-x-12 gap-y-8">
              {(["ingredients", "techniques", "equipment", "reference"] as const).map((shelf) => (
                <section key={shelf} aria-labelledby={`shelf-${shelf}`} className="flex flex-col gap-4">
                  <SectionTitle as="h2" id={`shelf-${shelf}`}>
                    {SHELF_LABEL[shelf]}
                  </SectionTitle>
                  {shelf === "ingredients" ? <IngredientsContents /> : <ShelfContents shelf={shelf} />}
                </section>
              ))}
            </div>
            <section aria-labelledby="shelf-glossary" className="flex flex-col gap-3 border-t border-border-subtle pt-6">
              <SectionTitle as="h2" id="shelf-glossary">
                {SHELF_LABEL.glossary}
              </SectionTitle>
              <p className="leading-loose">
                {[...library.shelf("glossary")]
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((term, index) => (
                    <Fragment key={term.slug}>
                      {index > 0 && <span className="text-fg-subtle"> · </span>}
                      <EntryLink entry={term} />
                    </Fragment>
                  ))}
              </p>
            </section>
          </Card>
        </>
      )}
    </Page>
  );
}
