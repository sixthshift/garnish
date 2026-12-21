import { Card } from "@sixthshift/design-system/card";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Page } from "../../../components/Page";
import { EntryRows } from "../components/EntryRows";
import { isWorkKey, library, WORKS } from "../library";

const route = getRouteApi("/library/sources/$work");

/**
 * A work the library draws on (`docs/development/library-contents.md`, The
 * bibliography): who wrote it, the edition cited, why the library leans on
 * it, and every entry that cites it. One column on a phone and a desktop
 * alike; it is a short page. The loader has already turned an unknown work away.
 */
export function LibraryWorkPage() {
  const { work: key } = route.useParams();
  if (!isWorkKey(key)) return null;
  const work = WORKS[key];
  const citing = library.citing(key);

  return (
    <Page className="gap-6">
      <nav aria-label="Where this is" className="text-sm text-fg-subtle">
        <ol className="flex flex-wrap items-center gap-x-1.5">
          <li>
            <Link to="/library" className="hover:text-fg-normal hover:underline">
              Library
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li>{work.kind === "book" ? "Sources" : "Authorities"}</li>
        </ol>
      </nav>
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl font-semibold tracking-tight text-fg-strong">{work.kind === "book" ? <i>{work.title}</i> : work.title}</h1>
        <p className="text-lg text-fg-subtle">
          {work.author}, {work.edition}
        </p>
      </header>
      <Card variant="elevated" size="lg">
        <p className="text-[1.0625rem] leading-relaxed">{work.about}</p>
      </Card>
      <section aria-labelledby="citing" className="flex flex-col gap-2.5">
        <SectionTitle as="h2" id="citing">
          Drawn on by {citing.length === 1 ? "one entry" : `${citing.length} entries`}
        </SectionTitle>
        {citing.length > 0 ? <EntryRows entries={citing} /> : <p className="text-fg-subtle">No entry cites it yet.</p>}
      </section>
    </Page>
  );
}
