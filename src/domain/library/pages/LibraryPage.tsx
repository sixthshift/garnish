import { SearchInput } from "@sixthshift/design-system/search-input";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Page, PageHeader } from "../../../components/Page";
import { useLayout } from "../../../lib/useLayout";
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
 * in season this month, then the shelves, Ingredients as its outermost
 * families and the others as their entries. Everything ships with the page,
 * so it reads offline as well as on. A desktop's takes the width (decisions.md
 * row 207): the search beside the title, the shelves side by side, as many as
 * the width holds.
 */
export function LibraryPage() {
  const { q = "" } = route.useSearch();
  const navigate = route.useNavigate();
  const setQuery = (next: string) => void navigate({ search: { q: next || undefined }, replace: true });
  const now = monthOf(new Date());
  const found = library.search(q);
  const seasonal = library.inSeason(now);
  const desktop = useLayout() === "desktop";

  return (
    <Page width={desktop ? "full" : "page"}>
      <div className="flex flex-col gap-6 desktop:flex-row desktop:items-center desktop:gap-8">
        <PageHeader title="Library" />
        <SearchInput
          value={q}
          onValueChange={setQuery}
          onClear={() => setQuery("")}
          clearLabel="Clear the search"
          placeholder="Search cuts, techniques, terms…"
          aria-label="Search the library"
          className="desktop:w-[min(32rem,100%)]"
        />
      </div>
      {q.trim() ? (
        <section aria-label="Found" className="flex flex-col gap-2.5">
          {found.length > 0 ? (
            <div className="desktop:max-w-3xl">
              <EntryRows entries={found} />
            </div>
          ) : (
            <p className="text-sm text-fg-subtle">Nothing in the library matches “{q.trim()}”.</p>
          )}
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
          {/* On a desktop the shelves run as newspaper columns, about 20rem each, so a long one does not leave a hole beside it. */}
          <div className="flex flex-col gap-6 desktop:block desktop:columns-[20rem] desktop:gap-6">
            {SHELVES.map((shelf) => {
              const entries = library.shelf(shelf);
              if (entries.length === 0) return null;
              return (
                <section key={shelf} aria-labelledby={`shelf-${shelf}`} className="flex break-inside-avoid flex-col gap-2.5 desktop:mb-6">
                  <SectionTitle as="h2" id={`shelf-${shelf}`}>
                    {SHELF_LABEL[shelf]}
                  </SectionTitle>
                  <EntryRows entries={entries} meta={shelf === "ingredients" ? memberCount : undefined} />
                </section>
              );
            })}
          </div>
        </>
      )}
    </Page>
  );
}
