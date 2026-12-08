import { Card } from "@sixthshift/design-system/card";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import { Fragment } from "react";
import {
  type AnyEntry,
  type Chapter,
  CONTENTS,
  type ContentsItem,
  chapterGroups,
  chapterStats,
  firstToRead,
  isLesson,
  library,
  minutesToRead,
  numberOf,
  PARTS,
  practicesOf,
  readingTime,
} from "../library";
import { Dot } from "./Lesson";

/** The library's title and the line under it, on its front page at either size. */
export const LIBRARY_TITLE = "A cook's education";
export const LIBRARY_LINE =
  "Sixteen chapters, from why food changes when it is heated to what goes in the pot. Read a chapter through as lessons, or look anything up.";

/** Whether the library holds the entry at an address: a written article rather than a planned one. */
export const written = (slug: string) => library.get(slug) !== undefined;

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/** What reading a chapter involves: "13 lessons · 17 recipes · 1 h 35 min", or, with no lessons, its articles for looking up. */
export function chapterLine(chapter: Chapter): string[] {
  const stats = chapterStats(chapter, library);
  if (stats.lessons === 0) return [plural(stats.articles, "article"), "for looking up"];
  return [plural(stats.lessons, "lesson"), plural(stats.recipes, "recipe"), readingTime(stats.minutes)];
}

function Line({ parts, className }: { parts: readonly string[]; className?: string }) {
  return (
    <span className={cn("text-fg-subtle", className)}>
      {parts.map((part, index) => (
        <Fragment key={part}>
          {index > 0 && <Dot />}
          {part}
        </Fragment>
      ))}
    </span>
  );
}

/** The chapter to begin with: chapter 1, read first since everything else leans on it. */
export function BeginHere({ className }: { className?: string }) {
  const first = CONTENTS[0];
  if (!first) return null;
  const stats = chapterStats(first, library);
  return (
    <Link
      to="/library/chapters/$chapter"
      params={{ chapter: first.slug }}
      className={cn(
        "flex flex-col gap-2 rounded-xl border border-border-normal bg-bg-normal p-5 hover:bg-bg-normal-hovered focus-visible:outline-2 focus-visible:outline-border-brand",
        className
      )}
    >
      <span className="text-xs font-medium tracking-wide text-fg-subtle uppercase">Begin here</span>
      <span className="font-display text-xl font-medium text-fg-strong">
        {first.number} · {first.title}
      </span>
      <Line parts={[plural(stats.lessons, "lesson"), readingTime(stats.minutes)]} className="text-sm" />
    </Link>
  );
}

/**
 * The contents' front on a desktop (decisions.md row 237): the chapters as
 * tiles under the parts they fall into, each its number, title and line and
 * what reading it involves, opening onto its page. A chapter with no lessons
 * is for looking up, and sits flat on the page.
 */
export function ChapterTiles() {
  return (
    <div className="flex flex-col gap-8">
      {PARTS.map((part) => (
        <section key={part.title} aria-labelledby={`part-${part.chapters[0]}`} className="flex flex-col gap-3">
          <SectionTitle as="h2" id={`part-${part.chapters[0]}`}>
            {part.title}
          </SectionTitle>
          <ol className="grid grid-cols-3 gap-3.5 desktop:xl:grid-cols-4">
            {part.chapters.map((number) => {
              const chapter = CONTENTS.find((each) => each.number === number);
              if (!chapter) return null;
              const reference = chapterStats(chapter, library).lessons === 0;
              return (
                <li key={chapter.slug}>
                  <Link
                    to="/library/chapters/$chapter"
                    params={{ chapter: chapter.slug }}
                    className={cn(
                      "flex h-full min-h-48 flex-col gap-1.5 rounded-xl border border-border-normal p-5 focus-visible:outline-2 focus-visible:outline-border-brand",
                      reference ? "hover:bg-bg-subtle-hovered" : "bg-bg-normal shadow-xs hover:bg-bg-normal-hovered"
                    )}
                  >
                    <span className="font-display text-4xl leading-none font-light text-fg-subtle/70 tabular-nums" aria-hidden="true">
                      {chapter.number}
                    </span>
                    <span className="mt-1.5 font-display text-xl leading-tight font-semibold text-fg-strong">
                      <span className="sr-only">Chapter {chapter.number}: </span>
                      {chapter.title}
                    </span>
                    <span className="flex-1 text-sm leading-snug text-fg-subtle">{chapter.intro}</span>
                    <Line parts={chapterLine(chapter)} className="border-t border-border-subtle pt-2.5 text-xs" />
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}

/** The contents on a phone: the parts, each a list of its chapters as numbered rows with their line and what reading them involves. */
export function ChapterList() {
  return (
    <div className="flex flex-col gap-6">
      {PARTS.map((part) => (
        <section key={part.title} aria-labelledby={`part-${part.chapters[0]}`} className="flex flex-col gap-2.5">
          <SectionTitle as="h2" id={`part-${part.chapters[0]}`}>
            {part.title}
          </SectionTitle>
          <Card variant="elevated" size="xs" className="px-0 py-0">
            <ol className="flex flex-col divide-y divide-border-subtle">
              {part.chapters.map((number) => {
                const chapter = CONTENTS.find((each) => each.number === number);
                if (!chapter) return null;
                return (
                  <li key={chapter.slug}>
                    <Link
                      to="/library/chapters/$chapter"
                      params={{ chapter: chapter.slug }}
                      className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-2.5 gap-y-1 px-4 py-3.5 hover:bg-bg-normal-hovered"
                    >
                      <span className="row-span-3 font-display text-2xl leading-tight font-light text-fg-subtle/70 tabular-nums" aria-hidden="true">
                        {chapter.number}
                      </span>
                      <span className="font-display text-lg leading-snug font-semibold text-fg-strong">
                        <span className="sr-only">Chapter {chapter.number}: </span>
                        {chapter.title}
                      </span>
                      <span className="text-sm leading-snug text-fg-subtle">{chapter.intro}</span>
                      <Line parts={chapterLine(chapter)} className="text-xs" />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </Card>
        </section>
      ))}
    </div>
  );
}

/** What an entry is, for its row in a chapter: a lesson with its recipes, or what kind of reference it is. */
function KindBadge({ entry }: { entry: AnyEntry }) {
  if (isLesson(entry))
    return (
      <span className="rounded-full bg-bg-subtle-pressed px-2 py-0.5 text-xs font-medium whitespace-nowrap text-fg-strong">
        Lesson · {plural(practicesOf(entry), "recipe")}
      </span>
    );
  const label: Partial<Record<AnyEntry["kind"], string>> = { essay: "Essay", table: "Table", calendar: "Calendar", equipment: "Equipment", family: "Family" };
  return (
    <span className="rounded-full border border-border-subtle px-2 py-0.5 text-xs whitespace-nowrap text-fg-subtle">{label[entry.kind] ?? "Reference"}</span>
  );
}

/** One article in a chapter, a numbered row: its name, what it is and how long it takes, its line under it. */
function ChapterRow({ chapter, item }: { chapter: Chapter; item: ContentsItem }) {
  const entry = library.get(item.slug);
  const number = numberOf(chapter, item.slug);
  const under = entry
    ? entry.kind === "family"
      ? library
          .children(entry.slug)
          .map((child) => child.name)
          .join(", ")
      : entry.summary
    : item.members?.join(", ");
  const inner = (
    <>
      <span className="pt-0.5 text-sm text-fg-subtle tabular-nums">{number}</span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className={cn("font-display text-xl leading-snug", entry ? "font-medium text-fg-strong" : "text-fg-subtle")}>
            {item.name}
            {!entry && <span className="sr-only"> (to come)</span>}
          </span>
          {entry && (
            <span className="flex items-center gap-2 mobile:basis-full desktop:ml-auto">
              <KindBadge entry={entry} />
              <span className="text-xs text-fg-subtle">{minutesToRead(entry)} min</span>
            </span>
          )}
        </span>
        {under && <span className="max-w-[46em] text-sm leading-snug text-fg-subtle">{under}</span>}
      </span>
    </>
  );
  const row = "grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3 px-5 py-4 mobile:px-4 mobile:grid-cols-[2.25rem_minmax(0,1fr)]";
  return (
    <li>
      {entry ? (
        <Link to="/library/$slug" params={{ slug: item.slug }} className={cn(row, "hover:bg-bg-normal-hovered")}>
          {inner}
        </Link>
      ) : (
        <div className={row}>{inner}</div>
      )}
    </li>
  );
}

/**
 * A chapter's articles in the order they are read (decisions.md row 237):
 * grouped by what they are, each numbered (3.1, 3.2…) and marked a lesson
 * or what kind of reference it is, with the minutes it takes; its terms
 * last, a glossary of each with its meaning.
 */
export function ChapterArticles({ chapter }: { chapter: Chapter }) {
  return (
    <div className="flex flex-col gap-8">
      {chapterGroups(chapter).map((group) => (
        <section key={group.title} aria-labelledby={`group-${group.title.toLowerCase()}`} className="flex flex-col gap-2.5">
          <SectionTitle as="h2" id={`group-${group.title.toLowerCase()}`}>
            {group.title}
          </SectionTitle>
          {group.title === "Terms" ? (
            <Card variant="elevated" size="xs" className="px-5 py-1.5">
              <dl className="grid gap-x-8 mobile:grid-cols-1 mobile:sm:grid-cols-2 desktop:grid-cols-2">
                {group.items.map((item) => {
                  const entry = library.get(item.slug);
                  return (
                    <div key={item.slug} className="border-b border-border-subtle py-2.5 text-sm leading-snug last:border-b-0">
                      <dt className="inline font-semibold text-fg-strong">
                        {entry ? (
                          <Link to="/library/$slug" params={{ slug: item.slug }} className="underline-offset-[3px] hover:underline">
                            {item.name}
                          </Link>
                        ) : (
                          item.name
                        )}
                      </dt>{" "}
                      <dd className="inline text-fg-subtle">{entry?.summary}</dd>
                    </div>
                  );
                })}
              </dl>
            </Card>
          ) : (
            <Card variant="elevated" size="xs" className="px-0 py-0">
              <ol className="flex flex-col divide-y divide-border-subtle">
                {group.items.map((item) => (
                  <ChapterRow key={item.slug} chapter={chapter} item={item} />
                ))}
              </ol>
            </Card>
          )}
        </section>
      ))}
    </div>
  );
}

/**
 * A chapter's opener, as a textbook's: its numeral large, its title, its
 * line in the reading face, what reading it involves, and where to start,
 * the page's one action.
 */
export function ChapterOpener({ chapter, desktop }: { chapter: Chapter; desktop: boolean }) {
  const stats = chapterStats(chapter, library);
  const first = firstToRead(chapter, library);
  return (
    <div className="flex flex-col gap-3.5">
      <span className={cn("font-display leading-[0.9] font-light text-fg-subtle/70 tabular-nums", desktop ? "text-8xl" : "text-6xl")} aria-hidden="true">
        {chapter.number}
      </span>
      <h1 className={cn("font-semibold tracking-tight text-fg-strong", desktop ? "text-[2.75rem]/[1.05]" : "text-[2.1rem]/[1.1]")}>
        <span className="sr-only">Chapter {chapter.number}: </span>
        {chapter.title}
      </h1>
      <p className={cn("font-reading leading-normal text-fg-mid", desktop ? "text-lg" : "text-[1.0625rem]")}>{chapter.intro}</p>
      <Line
        parts={
          stats.lessons > 0
            ? [plural(stats.lessons, "lesson"), `${plural(stats.recipes, "recipe")} to practise`, `about ${readingTime(stats.minutes)} reading`]
            : [plural(stats.articles, "article"), "for looking up"]
        }
        className="text-sm"
      />
      {first && (
        <Link
          to="/library/$slug"
          params={{ slug: first.slug }}
          className="mt-1 inline-flex h-10 items-center gap-2 self-start rounded-md bg-bg-brand px-4 text-sm font-medium text-fg-on-brand hover:bg-bg-brand-hovered focus-visible:ring-2 focus-visible:ring-border-brand focus-visible:ring-offset-2"
        >
          Start with {first.name} →
        </Link>
      )}
    </div>
  );
}
