import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import { Fragment } from "react";
import { type Chapter, CONTENTS, type ContentsItem, library, writtenCount } from "../library";

const link = "underline-offset-[3px] decoration-border-strong hover:underline focus-visible:underline";

/** The mark after an article that will be drawn: a pencil, or a play mark when the drawing moves. */
function DrawingMark({ drawing }: { drawing: ContentsItem["drawing"] }) {
  if (!drawing) return null;
  return (
    <span className="ml-1.5 text-xs text-fg-subtle" title={drawing === "moving" ? "With a moving drawing" : "With a drawing"}>
      <span aria-hidden="true">{drawing === "moving" ? "▶" : "✎"}</span>
      <span className="sr-only">{drawing === "moving" ? "(with a moving drawing)" : "(with a drawing)"}</span>
    </span>
  );
}

/** An article's name: a link when it is written, muted when it is still to come. */
function Article({ each }: { each: ContentsItem }) {
  if (each.slug === undefined)
    return (
      <span className="text-fg-subtle">
        {each.name}
        <span className="sr-only"> (to come)</span>
      </span>
    );
  return (
    <Link to="/library/$slug" params={{ slug: each.slug }} className={cn("font-medium text-fg-strong", link)}>
      {each.name}
    </Link>
  );
}

/** What a family holds: its children when written, the members it will have when not. */
function members(each: ContentsItem): string[] {
  if (each.slug !== undefined) return library.children(each.slug).map((child) => child.name);
  return [...(each.members ?? [])];
}

function ChapterSection({ chapter }: { chapter: Chapter }) {
  const articles = chapter.items.filter((each) => each.kind !== "term");
  const terms = chapter.items.filter((each) => each.kind === "term");
  const total = chapter.items.length;
  const done = writtenCount(chapter);
  return (
    <section aria-labelledby={`chapter-${chapter.slug}`} className="mb-8 flex break-inside-avoid flex-col gap-2">
      <div className="flex items-baseline gap-3 border-b border-border-subtle pb-1">
        <span className="font-display text-2xl text-fg-subtle tabular-nums" aria-hidden="true">
          {chapter.number}
        </span>
        <h2 id={`chapter-${chapter.slug}`} className="flex-1 font-display text-2xl font-semibold text-fg-strong">
          <span className="sr-only">Chapter {chapter.number}: </span>
          {chapter.title}
        </h2>
        <span className="text-xs text-fg-subtle tabular-nums">
          {done} of {total}
        </span>
      </div>
      <p className="text-sm leading-snug text-fg-subtle">{chapter.intro}</p>
      <ul className="flex flex-col gap-0.5">
        {articles.map((each) => {
          const held = each.kind === "family" ? members(each) : [];
          return (
            <li key={each.name} className="py-0.5">
              <Article each={each} />
              <DrawingMark drawing={each.drawing} />
              {held.length > 0 && <span className="block text-xs leading-snug text-fg-subtle">{held.join(", ")}</span>}
            </li>
          );
        })}
      </ul>
      {terms.length > 0 && (
        <p className="text-sm leading-snug">
          <span className="text-xs tracking-wide text-fg-subtle uppercase">Terms </span>
          {terms.map((each, index) => (
            <Fragment key={each.name}>
              {index > 0 && <span className="text-fg-subtle">, </span>}
              <Article each={each} />
            </Fragment>
          ))}
        </p>
      )}
    </section>
  );
}

/**
 * The library's table of contents (`docs/library-contents.md`): its
 * chapters in order, each article linked when written and muted while it is
 * still to come, so what the library will hold is seen beside what it does.
 */
export function Contents({ className }: { className?: string }) {
  const total = CONTENTS.reduce((sum, chapter) => sum + chapter.items.length, 0);
  const done = CONTENTS.reduce((sum, chapter) => sum + writtenCount(chapter), 0);
  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <p className="text-sm text-fg-subtle">
        {done} of {total} articles written. The rest are listed in grey until they are.
      </p>
      <div className="columns-[22rem] gap-12">
        {CONTENTS.map((chapter) => (
          <ChapterSection key={chapter.slug} chapter={chapter} />
        ))}
      </div>
    </div>
  );
}
