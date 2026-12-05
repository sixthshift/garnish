import { getRouteApi } from "@tanstack/react-router";
import { Page } from "../../../components/Page";
import { useLayout } from "../../../lib/useLayout";
import { DesktopEntry } from "../components/desktop/DesktopEntry";
import { alsoCalled, EntryArticle, EntryAside, entriesOf, sectionsToRead } from "../components/EntryArticle";
import { ArticleHeader, Crumbs, Glance, ReadOn } from "../components/Lesson";
import { ReadingBar } from "../components/mobile/ReadingBar";
import { YourRecipes } from "../components/YourRecipes";
import { library, monthOf, placeOf } from "../library";

const route = getRouteApi("/library/$slug");

/**
 * One entry (decisions.md rows 231, 237), read as a lesson: a slim bar that
 * keeps its name and the section being read, its head (what it is and where
 * it stands in its chapter, its name and line, how long it takes), what to
 * know at a glance, then the article set on the page in the reading face,
 * its practice recipes and sources, the household's recipes made with it,
 * and the previous and next in its chapter. One column on a phone, the text
 * held to a book's measure on a tablet; a desktop's is its own design
 * (`DesktopEntry`, decisions.md row 207).
 */
export function LibraryEntryPage() {
  const { slug } = route.useParams();
  // The entry written out in full, loaded with its content file; the loader has already turned an unknown slug away.
  const { entry, foods, recipes } = route.useLoaderData();
  const trail = library.trail(slug);
  const also = alsoCalled(
    entry,
    trail.flatMap((up) => [up.name, ...("aka" in up ? (up.aka ?? []) : [])])
  );
  const related = entriesOf(entry.related);
  const place = placeOf(slug, library);
  const now = monthOf(new Date());
  if (useLayout() === "desktop")
    return <DesktopEntry entry={entry} trail={trail} also={also} now={now} recipes={recipes} foods={foods} place={place} related={related} />;

  return (
    <Page width="focus" className="gap-7">
      <ReadingBar entry={entry} place={place} sections={sectionsToRead(entry.body, (entry.practice?.length ?? 0) > 0)} />
      <div className="mx-auto flex w-full max-w-[40rem] flex-col gap-7">
        <ArticleHeader entry={entry} place={place} also={also} crumbs={trail.length > 0 ? <Crumbs entry={entry} place={place} trail={trail} /> : undefined} />
        <Glance entry={entry} />
        <EntryArticle entry={entry} now={now} number={place?.number} />
        <EntryAside entry={entry} />
        <YourRecipes recipes={recipes} foods={foods} />
        <ReadOn place={place} related={related} />
      </div>
    </Page>
  );
}
