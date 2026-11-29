import { Heading } from "@sixthshift/design-system/heading";
import { Lead } from "@sixthshift/design-system/lead";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Fragment } from "react";
import { Page } from "../../../components/Page";
import { useLayout } from "../../../lib/useLayout";
import { DesktopEntry } from "../components/desktop/DesktopEntry";
import { alsoCalled, EntryArticle, EntryAside, entriesOf } from "../components/EntryArticle";
import { EntryChips } from "../components/EntryRows";
import { YourRecipes } from "../components/YourRecipes";
import { library, monthOf, SHELF_LABEL, shelfOf } from "../library";

const route = getRouteApi("/library/$slug");

/**
 * One entry (decisions.md row 231): where it sits (the library, its shelf,
 * the families above it), its name, its line and the other names it goes
 * by, then its kind's sections, the household's recipes made with it, and
 * what to read next. Read density (design-language rule 3), one column on a
 * phone; a desktop's is its own design, a field guide's plate
 * (`DesktopEntry`, decisions.md row 207).
 */
export function LibraryEntryPage() {
  const { slug } = route.useParams();
  const { foods, recipes } = route.useLoaderData();
  // The loader has already turned an unknown slug away.
  const entry = library.get(slug)!;
  const trail = library.trail(slug);
  const also = alsoCalled(
    entry,
    trail.flatMap((up) => [up.name, ...("aka" in up ? (up.aka ?? []) : [])])
  );
  const related = entriesOf(entry.related);
  const now = monthOf(new Date());
  if (useLayout() === "desktop") return <DesktopEntry entry={entry} trail={trail} also={also} now={now} recipes={recipes} foods={foods} />;

  return (
    <Page width="focus" as="article">
      <header className="flex flex-col gap-2">
        <nav aria-label="Where this is" className="text-sm text-fg-subtle">
          <ol className="flex flex-wrap items-center gap-x-1.5">
            <li>
              <Link to="/library" className="hover:text-fg-normal hover:underline">
                Library
              </Link>
            </li>
            {trail.length === 0 ? (
              <li className="flex items-center gap-1.5">
                <span aria-hidden="true">›</span>
                <span>{SHELF_LABEL[shelfOf(entry)]}</span>
              </li>
            ) : (
              trail.map((up) => (
                <Fragment key={up.slug}>
                  <li aria-hidden="true">›</li>
                  <li>
                    <Link to="/library/$slug" params={{ slug: up.slug }} className="hover:text-fg-normal hover:underline">
                      {up.name}
                    </Link>
                  </li>
                </Fragment>
              ))
            )}
          </ol>
        </nav>
        <Heading as="h1">{entry.name}</Heading>
        <Lead>{entry.summary}</Lead>
        {also.length > 0 && <p className="text-sm text-fg-subtle">{`Also called ${also.join(", ")}`}</p>}
      </header>

      <EntryArticle entry={entry} now={now} />
      <EntryAside entry={entry} />
      <YourRecipes recipes={recipes} foods={foods} />
      {related.length > 0 && (
        <section aria-labelledby="related" className="flex flex-col gap-2.5">
          <SectionTitle as="h2" id="related">
            Read next
          </SectionTitle>
          <EntryChips entries={related} />
        </section>
      )}
    </Page>
  );
}
