import { Card } from "@sixthshift/design-system/card";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Markdown } from "../../../components/ui/Markdown";
import { slugify } from "../../../lib/names";
import { type AnyEntry, type Entry, isFoodEntry, library, type Month, monthShort, monthsLabel, sectionsOf, WORKS } from "../library";
import { Diagram, TONE_LABEL, TONE_SWATCH } from "./diagrams/Diagram";
import { EntryRows } from "./EntryRows";
import { PracticeList } from "./Lesson";
import { SeasonCalendar } from "./SeasonCalendar";

/** One kind of entry, written out or as the index has it. */
type Kind<K extends AnyEntry["kind"]> = Extract<AnyEntry, { kind: K }>;

/** A section heading's anchor in an article, so the contents beside it on a desktop can jump to it. */
export const sectionId = (heading: string) => `s-${slugify(heading)}`;

/**
 * A heading in an article: its own sections and the data set among them
 * (Season, Instead), with its number over it in a numbered entry ("3.13.2"),
 * so a section can be pointed to as a textbook's is.
 */
function ArticleHeading({ children, number }: { children: ReactNode; number?: string }) {
  return (
    <h2 className="flex flex-col gap-1.5 font-display font-semibold tracking-tight text-fg-strong mobile:text-[1.6rem] mobile:leading-tight desktop:text-3xl">
      {number && <span className="font-sans text-xs font-medium tracking-wider text-fg-subtle tabular-nums">{number}</span>}
      {children}
    </h2>
  );
}

/** One titled part of an article. Nothing to say, nothing drawn. */
export function Section({ title, id, number, children }: { title: string; id?: string; number?: string; children: ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-[calc(var(--top-bar)+1.5rem)] flex-col gap-3">
      <ArticleHeading number={number}>{title}</ArticleHeading>
      {children}
    </section>
  );
}

const prose = "reading gap-[1em]";

/**
 * An article's body in the reading face (decisions.md row 237): its
 * opening, its first letter dropped, then each of its sections under its
 * heading, numbered after the entry's own number when it has one.
 */
export function ArticleBody({ body, number }: { body: string; number?: string }) {
  let n = 0;
  return (
    <div className="flex flex-col mobile:gap-9 desktop:gap-11">
      {sectionsOf(body).map((section, index) => {
        if (section.heading === undefined)
          // biome-ignore lint/suspicious/noArrayIndexKey: an article's sections are fixed text; the opening has no heading to key by.
          return <Markdown key={index} source={section.text} className={cn(prose, "reading-opening")} />;
        n += 1;
        return (
          <Section key={section.heading} id={sectionId(section.heading)} title={section.heading} number={number && `${number}.${n}`}>
            <Markdown source={section.text} className={prose} />
          </Section>
        );
      })}
    </div>
  );
}

/** The heading the practice recipes sit under, and so their anchor beside the article on a desktop. */
export const PRACTICE_HEADING = "Practice";

/** An entry's sections as a reading bar or a page's contents lists them: its headings, then its practice. Pure. */
export function sectionsToRead(body: string, practised: boolean): { id: string; label: string }[] {
  const headings = sectionsOf(body).flatMap((section) => (section.heading === undefined ? [] : [section.heading]));
  return [...headings, ...(practised ? [PRACTICE_HEADING] : [])].map((label) => ({ id: sectionId(label), label }));
}

/** The recipes that put a lesson into practice, after its article, under their own numbered heading. None, nothing drawn. */
export function PracticeRecipes({ entry, number }: { entry: Entry; number?: string }) {
  if (!entry.practice || entry.practice.length === 0) return null;
  const sections = sectionsOf(entry.body).filter((section) => section.heading !== undefined).length;
  return (
    <Section title={PRACTICE_HEADING} id={sectionId(PRACTICE_HEADING)} number={number && `${number}.${sections + 1}`}>
      <PracticeList entry={entry} />
    </Section>
  );
}

/** Where an entry's knowledge comes from: each work cited, and where in it, opening the work's page. */
export function Sources({ entry }: { entry: AnyEntry }) {
  return (
    <section
      id="sources"
      aria-labelledby="sources-title"
      className="flex scroll-mt-[calc(var(--top-bar)+1.5rem)] flex-col gap-2 border-t border-border-normal pt-5"
    >
      <SectionTitle as="h2" id="sources-title">
        Sources
      </SectionTitle>
      <ul className="flex flex-col gap-1.5 text-sm leading-snug text-fg-subtle">
        {entry.sources.map((source) => {
          const work = WORKS[source.work];
          return (
            <li key={source.work}>
              {work.author},{" "}
              <Link to="/library/sources/$work" params={{ work: source.work }} className="italic text-fg-normal underline-offset-2 hover:underline">
                {work.title}
              </Link>{" "}
              ({work.edition}){source.where ? `, ${source.where}` : ""}.
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** The cut map's key: which shade means which way of cooking. */
export function DiagramKey() {
  return (
    <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-fg-subtle">
      {(["fast", "roast", "slow"] as const).map((tone) => (
        <li key={tone} className="flex items-center gap-1.5">
          <span className={cn("size-3 rounded-sm border border-border-subtle", TONE_SWATCH[tone])} aria-hidden="true" />
          {TONE_LABEL[tone]}
        </li>
      ))}
    </ul>
  );
}

/** The twelve months as a strip, the entry's lit: when it is at its best, at a glance. */
export function MonthStrip({ months, now }: { months: readonly Month[]; now: Month }) {
  return (
    <div className="flex flex-col gap-1.5">
      <ol className="grid grid-cols-12 gap-0.5" aria-hidden="true">
        {([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const).map((month) => (
          <li
            key={month}
            className={cn(
              "flex h-7 items-center justify-center rounded text-[0.625rem] font-medium",
              months.includes(month) ? "bg-bg-subtle-pressed text-fg-normal" : "text-fg-subtle",
              month === now && "ring-1 ring-border-strong"
            )}
          >
            {monthShort(month).slice(0, 1)}
          </li>
        ))}
      </ol>
      <p className="text-sm">Best {monthsLabel(months)}.</p>
    </div>
  );
}

/** A family's members, in its groups and then the rest. */
function FamilyMembers({ entry }: { entry: Kind<"family"> }) {
  const members = library.children(entry.slug);
  const grouped = new Set((entry.groups ?? []).flatMap((group) => group.members));
  const rest = members.filter((member) => !grouped.has(member.slug));
  const count = (each: AnyEntry) => {
    const n = library.children(each.slug).length;
    return n > 0 ? `${n}` : undefined;
  };
  return (
    <>
      {(entry.groups ?? []).map((group) => (
        <section key={group.title} className="flex flex-col gap-2.5">
          <SectionTitle as="h2">{group.title}</SectionTitle>
          <EntryRows entries={entriesOf(group.members)} meta={count} />
        </section>
      ))}
      {rest.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <SectionTitle as="h2">{entry.groups ? "And more" : "In this family"}</SectionTitle>
          <EntryRows entries={rest} meta={count} />
        </section>
      )}
    </>
  );
}

/**
 * What an entry points to beyond its own text: a family's members, what a
 * technique suits. Under the article on a phone; on a desktop a family's
 * members are under it too, and what a technique suits beside it. Nothing to
 * point to, nothing drawn.
 */
export function EntryAside({ entry }: { entry: AnyEntry }) {
  if (entry.kind === "family") return <FamilyMembers entry={entry} />;
  return null;
}

/** The drawing an entry sits on, its family's, with the entry lit; a family's own unlit with its key. */
function Drawing({ entry }: { entry: AnyEntry }) {
  const plate = drawingFor(entry);
  if (!plate?.diagram) return null;
  if (plate.slug === entry.slug)
    return (
      <figure className="flex flex-col gap-3">
        <Diagram id={plate.diagram} />
        <DiagramKey />
      </figure>
    );
  return (
    <figure className="flex flex-col gap-1">
      <Diagram id={plate.diagram} current={entry.slug} />
      <figcaption className="text-center text-xs text-fg-subtle">
        Where it sits on the{" "}
        <Link to="/library/$slug" params={{ slug: plate.slug }} className="underline underline-offset-2">
          {plate.name.toLowerCase()}
        </Link>
      </figcaption>
    </figure>
  );
}

/** What will do instead, each linked where the library has it. Nothing listed, nothing drawn. */
export function Substitutes({ entry }: { entry: Kind<"ingredient"> }) {
  if (!entry.substitutes || entry.substitutes.length === 0) return null;
  return (
    <Section title="Instead">
      <ul className="flex flex-col gap-1.5">
        {entry.substitutes.map((substitute) => (
          <li key={substitute.name} className="leading-relaxed">
            {substitute.slug ? (
              <Link to="/library/$slug" params={{ slug: substitute.slug }} className="font-medium underline underline-offset-2">
                {substitute.name}
              </Link>
            ) : (
              <span className="font-medium">{substitute.name}</span>
            )}
            {substitute.note && <span className="text-fg-subtle">: {substitute.note.charAt(0).toLowerCase() + substitute.note.slice(1)}</span>}
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** The family whose drawing an entry sits on: its own for a family, the nearest above it with one for an ingredient. */
export function drawingFor(entry: AnyEntry): Kind<"family"> | undefined {
  if (entry.kind === "family" && entry.diagram) return entry;
  if (entry.kind !== "ingredient") return undefined;
  return library.trail(entry.slug).findLast((up) => up.kind === "family" && up.diagram !== undefined) as Kind<"family"> | undefined;
}

export function Table({ entry }: { entry: Kind<"table"> }) {
  return (
    <div className="min-w-0 overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-border-normal text-left">
            {entry.columns.map((column) => (
              <th key={column} scope="col" className="py-2 pr-4 font-semibold whitespace-nowrap last:pr-0">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {entry.rows.map((row) => (
            <tr key={row[0]} className="border-b border-border-subtle last:border-b-0">
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={entry.columns[index]} scope="row" className="py-2 pr-4 text-left font-medium whitespace-nowrap">
                    {cell}
                  </th>
                ) : (
                  <td key={entry.columns[index]} className="py-2 pr-4 tabular-nums last:pr-0">
                    {cell}
                  </td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const entriesOf = (slugs: readonly string[] | undefined) => (slugs ?? []).map((slug) => library.get(slug)).filter((each) => each !== undefined);

/** What a kind sets among its prose: a cut's season and what will do instead, a table's rows, a term's longer entry. */
function KindData({ entry, now }: { entry: AnyEntry; now: Month }) {
  switch (entry.kind) {
    case "ingredient":
      return (
        <>
          {entry.months && entry.months.length > 0 && (
            <Section title="Season">
              <MonthStrip months={entry.months} now={now} />
            </Section>
          )}
          <Substitutes entry={entry} />
        </>
      );
    case "table":
      return (
        <>
          <Card variant="elevated" size="lg">
            <Table entry={entry} />
          </Card>
          {entry.notes && <Markdown source={entry.notes} className="gap-3 text-sm leading-relaxed text-fg-subtle" />}
        </>
      );
    case "calendar":
      return <SeasonCalendar now={now} />;
    case "term": {
      const see = entry.see ? library.get(entry.see) : undefined;
      if (!see) return null;
      return (
        <p>
          More in{" "}
          <Link to="/library/$slug" params={{ slug: see.slug }} className="font-medium underline underline-offset-2">
            {see.name}
          </Link>
          .
        </p>
      );
    }
    default:
      return null;
  }
}

/**
 * An entry as an article (decisions.md row 237): set on the page itself, as
 * a book's text is, not in a card; what is data among it (its drawing, a
 * table's rows, a recipe) on a surface of its own. Its drawing, its body
 * under its numbered headings, what its kind sets among the prose (a
 * season, what will do instead, a table), its practice recipes, and its
 * sources. What it points to is `EntryAside`. `drawn` false leaves the
 * drawing out, for a page that draws it large above.
 */
export function EntryArticle({ entry, now, drawn = true, number }: { entry: Entry; now: Month; drawn?: boolean; number?: string }) {
  return (
    <article className="flex min-w-0 flex-col mobile:gap-9 desktop:gap-11">
      {drawn && drawingFor(entry) && (
        <Card variant="elevated" size="lg">
          <Drawing entry={entry} />
        </Card>
      )}
      <ArticleBody body={entry.body} number={number} />
      <KindData entry={entry} now={now} />
      <PracticeRecipes entry={entry} number={number} />
      <Sources entry={entry} />
    </article>
  );
}

/**
 * The names an entry goes by beyond its own, for the line under its title:
 * "scotch fillet, rib eye, cube roll". A plural of a name already said is
 * not another name, nor is one with its family's name added ("beef shin",
 * "roma tomato"); `families` are the names of the families above it.
 */
export function alsoCalled(entry: AnyEntry, families: readonly string[] = []): string[] {
  if (!isFoodEntry(entry)) return [];
  const singular = (name: string) => name.replace(/(oes|es|s)$/, (end) => (end === "oes" ? "o" : ""));
  const words = (name: string) => name.toLowerCase().split(/\s+/).map(singular);
  const family = new Set(families.flatMap(words));
  // A name's own words, the family's taken out: "beef osso buco" is "osso buco".
  const key = (name: string) => {
    const own = words(name).filter((word) => !family.has(word));
    return (own.length > 0 ? own : words(name)).join(" ");
  };
  const seen = new Set<string>([key(entry.name)]);
  return (entry.aka ?? []).filter((aka) => {
    const k = key(aka);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export { entriesOf };
