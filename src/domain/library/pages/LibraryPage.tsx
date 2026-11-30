import { SearchInput } from "@sixthshift/design-system/search-input";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Page, PageHeader } from "../../../components/Page";
import { useLayout } from "../../../lib/useLayout";
import { ChapterTiles } from "../components/Contents";
import { DesktopLibrary, type LibraryView } from "../components/desktop/DesktopLibrary";
import { EntryChips, EntryRows } from "../components/EntryRows";
import { type Entry, library, monthName, monthOf, SHELF_LABEL, SHELVES } from "../library";

const route = getRouteApi("/library/");

/** How many entries sit under a family, for its row. */
const memberCount = (entry: Entry) => {
  const n = library.descendants(entry.slug).length;
  return n > 0 ? `${n}` : undefined;
};

/**
 * The library (decisions.md row 231): a search across every entry, what is
 * in season this month, the contents' chapters, then the shelves. On a phone the shelves are lists
 * of rows, Ingredients its outermost families; a desktop's is its own
 * design, for now the index, every entry A to Z (`DesktopLibrary`, row 207).
 * Everything ships with the page, so it reads offline as well as on.
 */
export function LibraryPage() {
  const { q = "", view } = route.useSearch();
  const navigate = route.useNavigate();
  const setQuery = (next: string) => void navigate({ search: (prev) => ({ ...prev, q: next || undefined }), replace: true });
  const setView = (next: LibraryView) => void navigate({ search: (prev) => ({ ...prev, view: next === "az" ? "az" : undefined }), replace: true });
  const now = monthOf(new Date());
  const desktop = useLayout() === "desktop";
  if (desktop) return <DesktopLibrary q={q} onQuery={setQuery} view={view ?? "contents"} onView={setView} />;

  const found = library.search(q);
  const seasonal = library.inSeason(now);
  return (
    <Page>
      <PageHeader title="Library" />
      <SearchInput
        value={q}
        onValueChange={setQuery}
        onClear={() => setQuery("")}
        clearLabel="Clear the search"
        placeholder="Search cuts, techniques, terms…"
        aria-label="Search the library"
      />
      {q.trim() ? (
        <section aria-label="Found" className="flex flex-col gap-2.5">
          {found.length > 0 ? <EntryRows entries={found} /> : <p className="text-sm text-fg-subtle">Nothing in the library matches “{q.trim()}”.</p>}
        </section>
      ) : (
        <>
          {seasonal.length > 0 && (
            <section aria-labelledby="in-season" className="flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <SectionTitle as="h2" id="in-season">
                  In season in {monthName(now)}
                </SectionTitle>
                <Link to="/library/$slug" params={{ slug: "seasons" }} className="text-sm text-fg-subtle underline underline-offset-2">
                  The year
                </Link>
              </div>
              <EntryChips entries={seasonal} />
            </section>
          )}
          <section aria-labelledby="contents" className="flex flex-col gap-2.5">
            <SectionTitle as="h2" id="contents">
              Contents
            </SectionTitle>
            <ChapterTiles compact />
          </section>
          {SHELVES.map((shelf) => {
            const entries = library.shelf(shelf);
            if (entries.length === 0) return null;
            return (
              <section key={shelf} aria-labelledby={`shelf-${shelf}`} className="flex flex-col gap-2.5">
                <SectionTitle as="h2" id={`shelf-${shelf}`}>
                  {SHELF_LABEL[shelf]}
                </SectionTitle>
                <EntryRows entries={entries} meta={shelf === "ingredients" ? memberCount : undefined} />
              </section>
            );
          })}
        </>
      )}
    </Page>
  );
}
