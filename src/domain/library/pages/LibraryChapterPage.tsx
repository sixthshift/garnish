import { Card } from "@sixthshift/design-system/card";
import { ProgressBar } from "@sixthshift/design-system/progress-bar";
import { cn } from "@sixthshift/design-system/utils";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Page } from "../../../components/Page";
import { useLayout } from "../../../lib/useLayout";
import { ChapterArticles, written } from "../components/Contents";
import { CONTENTS, chapterOf, writtenCount } from "../library";

const route = getRouteApi("/library/chapters/$chapter");

const back = (
  <svg
    viewBox="0 0 16 16"
    className="size-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M10 3.5 5.5 8l4.5 4.5" />
  </svg>
);

/**
 * One chapter of the library's contents (`docs/library-contents.md`): its
 * number, title and line, how much of it is written, then its articles by
 * what they are. On a desktop the chapter stands in a column of its own,
 * with the other chapters to step to under it; on a phone it heads the page.
 * The loader has already turned an unknown chapter away.
 */
export function LibraryChapterPage() {
  const { chapter: slug } = route.useParams();
  const desktop = useLayout() === "desktop";
  const chapter = chapterOf(slug);
  if (!chapter) return null;

  const head = (
    <div className="flex flex-col gap-3">
      <span className={cn("leading-none font-light text-fg-subtle tabular-nums", desktop ? "text-6xl" : "text-4xl")} aria-hidden="true">
        {chapter.number}
      </span>
      <h1 className={cn("font-semibold tracking-tight text-fg-strong", desktop ? "text-4xl" : "text-3xl")}>
        <span className="sr-only">Chapter {chapter.number}: </span>
        {chapter.title}
      </h1>
      <p className="leading-snug text-fg-subtle">{chapter.intro}</p>
      <ProgressBar completed={writtenCount(chapter, written)} total={chapter.items.length} label="Articles written" />
    </div>
  );

  const toContents = (
    <Link to="/library" className="inline-flex items-center gap-1 self-start text-sm text-fg-subtle hover:text-fg-normal hover:underline">
      {back}
      Contents
    </Link>
  );

  if (!desktop)
    return (
      <Page>
        {toContents}
        {head}
        <Card size="lg">
          <ChapterArticles chapter={chapter} />
        </Card>
      </Page>
    );

  return (
    <Page width="full" className="gap-6">
      {toContents}
      <div className="grid grid-cols-[18rem_minmax(0,1fr)] items-start gap-12">
        <aside aria-label="Chapter" className="sticky top-[calc(var(--top-bar)+1.5rem)] flex flex-col gap-8">
          {head}
          <nav aria-label="Chapters">
            <ol className="flex flex-col text-sm">
              {CONTENTS.map((each) => (
                <li key={each.slug}>
                  <Link
                    to="/library/chapters/$chapter"
                    params={{ chapter: each.slug }}
                    aria-current={each.slug === chapter.slug ? "page" : undefined}
                    className={cn(
                      "flex gap-2 py-1 hover:underline",
                      each.slug === chapter.slug ? "font-semibold text-fg-strong" : "text-fg-subtle hover:text-fg-normal"
                    )}
                  >
                    <span className="w-5 tabular-nums">{each.number}</span>
                    {each.title}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
        <Card size="lg" className="px-8 py-7">
          <ChapterArticles chapter={chapter} />
        </Card>
      </div>
    </Page>
  );
}
