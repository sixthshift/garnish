import { cn } from "@sixthshift/design-system/utils";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Page } from "../../../components/Page";
import { useLayout } from "../../../lib/useLayout";
import { ChapterArticles, ChapterOpener } from "../components/Contents";
import { CONTENTS, chapterOf } from "../library";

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

/** The chapter either side of this one on a phone, to step through the book. */
function either(number: number, direction: "previous" | "next") {
  const chapter = CONTENTS.find((each) => each.number === number);
  if (!chapter) return <span />;
  return (
    // Sideways to the next chapter: the card is replaced (row 273).
    <Link to="/library/chapters/$chapter" params={{ chapter: chapter.slug }} replace className="hover:text-fg-normal hover:underline">
      {direction === "previous" ? `‹ ${chapter.number} · ${chapter.title}` : `${chapter.number} · ${chapter.title} ›`}
    </Link>
  );
}

/**
 * One chapter of the library's contents (`docs/library-contents.md`,
 * decisions.md row 237): its opener (number, title and line, what reading
 * it involves, where to start), then its articles in the order they are
 * read, numbered, each marked a lesson or what kind of reference it is. On a desktop the chapter stands in a column of its own,
 * with the other chapters to step to under it; on a phone it heads the page.
 * The loader has already turned an unknown chapter away.
 */
export function LibraryChapterPage() {
  const { chapter: slug } = route.useParams();
  const desktop = useLayout() === "desktop";
  const chapter = chapterOf(slug);
  if (!chapter) return null;

  const head = <ChapterOpener chapter={chapter} desktop={desktop} />;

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
        <ChapterArticles chapter={chapter} />
        <nav aria-label="Chapters either side" className="flex justify-between gap-4 text-sm text-fg-subtle">
          {either(chapter.number - 1, "previous")}
          {either(chapter.number + 1, "next")}
        </nav>
      </Page>
    );

  return (
    <Page width="full" className="gap-6">
      {toContents}
      <div className="grid grid-cols-[18rem_minmax(0,1fr)] items-start gap-10 desktop:xl:grid-cols-[21rem_minmax(0,1fr)] desktop:xl:gap-14">
        <aside aria-label="Chapter" className="sticky top-[calc(var(--top-bar)+1.5rem)] flex flex-col gap-8">
          {head}
          <nav aria-label="Chapters" className="border-t border-border-subtle pt-4">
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
        <ChapterArticles chapter={chapter} />
      </div>
    </Page>
  );
}
