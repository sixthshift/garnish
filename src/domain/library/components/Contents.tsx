import { ProgressBar } from "@sixthshift/design-system/progress-bar";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import { type Chapter, CONTENTS, type ContentsItem, chapterGroups, library, writtenCount } from "../library";

const pencil = (
  <svg
    viewBox="0 0 16 16"
    className="size-3.5"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M10.5 2.5l3 3-8 8H2.5v-3z" />
    <path d="M9 4l3 3" />
  </svg>
);
const play = (
  <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <circle cx="8" cy="8" r="6" />
    <path d="M6.6 5.6v4.8L10.4 8z" fill="currentColor" stroke="none" />
  </svg>
);

/** The mark after an article that will be drawn: a pencil, or a play mark when the drawing moves. */
function DrawingMark({ drawing }: { drawing: ContentsItem["drawing"] }) {
  if (!drawing) return null;
  const moving = drawing === "moving";
  return (
    <span className="ml-1.5 inline-flex align-[-2px] text-fg-subtle" title={moving ? "With a moving drawing" : "With a drawing"}>
      {moving ? play : pencil}
      <span className="sr-only">{moving ? " (with a moving drawing)" : " (with a drawing)"}</span>
    </span>
  );
}

/** How a chapter stands: its articles written of all it will hold. */
/** Whether the library holds the entry at an address: a written article rather than a planned one. */
export const written = (slug: string) => library.get(slug) !== undefined;

function Progress({ chapter }: { chapter: Chapter }) {
  return <ProgressBar completed={writtenCount(chapter, written)} total={chapter.items.length} label={`${chapter.title}: articles written`} />;
}

/**
 * The contents' front: the chapters as tiles, each its number, title and
 * line and how much of it is written, opening onto its page. `compact` is a
 * phone's two across, without the line.
 */
export function ChapterTiles({ compact = false }: { compact?: boolean }) {
  return (
    <ol aria-label="Chapters" className={cn("grid gap-4", compact ? "grid-cols-2 gap-2.5" : "grid-cols-[repeat(auto-fill,minmax(15rem,1fr))]")}>
      {CONTENTS.map((chapter) => (
        <li key={chapter.slug}>
          <Link
            to="/library/chapters/$chapter"
            params={{ chapter: chapter.slug }}
            className={cn(
              "flex h-full flex-col gap-2 rounded-xl border border-border-normal bg-bg-normal hover:bg-bg-normal-hovered focus-visible:outline-2 focus-visible:outline-border-brand",
              compact ? "min-h-36 p-3.5" : "min-h-48 p-5"
            )}
          >
            <span className={cn("leading-none font-light text-fg-subtle tabular-nums", compact ? "text-2xl" : "text-3xl")} aria-hidden="true">
              {chapter.number}
            </span>
            <span className={cn("leading-tight font-semibold text-fg-strong", compact ? "text-base" : "text-lg")}>
              <span className="sr-only">Chapter {chapter.number}: </span>
              {chapter.title}
            </span>
            {!compact && <span className="flex-1 text-sm leading-snug text-fg-subtle">{chapter.intro}</span>}
            <Progress chapter={chapter} />
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** What sits under an article's name: a written one's line, a family's members, or nothing yet. */
function underline(each: ContentsItem): string | undefined {
  if (written(each.slug)) {
    if (each.kind === "family")
      return library
        .children(each.slug)
        .map((child) => child.name)
        .join(", ");
    return library.get(each.slug)?.summary;
  }
  return each.members?.join(", ");
}

/**
 * A chapter's articles, grouped by what they are: each written one linked,
 * with its line; each still to come in grey, a family with the members it
 * will hold.
 */
export function ChapterArticles({ chapter }: { chapter: Chapter }) {
  return (
    <div className="flex flex-col gap-8">
      {chapterGroups(chapter).map((group) => (
        <section key={group.title} aria-labelledby={`group-${group.title.toLowerCase()}`} className="flex flex-col gap-3">
          <SectionTitle as="h2" id={`group-${group.title.toLowerCase()}`} className="border-b border-border-subtle pb-1.5">
            {group.title}
          </SectionTitle>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-x-8 gap-y-3">
            {group.items.map((each) => {
              const under = underline(each);
              return (
                <li key={each.name} className="flex flex-col">
                  <span>
                    {written(each.slug) ? (
                      <Link
                        to="/library/$slug"
                        params={{ slug: each.slug }}
                        className="font-medium text-fg-strong underline-offset-[3px] hover:underline focus-visible:underline"
                      >
                        {each.name}
                      </Link>
                    ) : (
                      <span className="text-fg-subtle">
                        {each.name}
                        <span className="sr-only"> (to come)</span>
                      </span>
                    )}
                    <DrawingMark drawing={each.drawing} />
                  </span>
                  {under && <span className="text-sm leading-snug text-fg-subtle">{under}</span>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
