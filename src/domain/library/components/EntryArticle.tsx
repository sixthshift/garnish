import { Card } from "@sixthshift/design-system/card";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Markdown } from "../../../components/ui/Markdown";
import { slugify } from "../../../lib/names";
import {
  type Entry,
  type FamilyEntry,
  type IngredientEntry,
  isFoodEntry,
  library,
  type Month,
  monthShort,
  monthsLabel,
  type Practice,
  sectionsOf,
  type TableEntry,
  WORKS,
} from "../library";
import { Diagram, TONE_LABEL, TONE_SWATCH } from "./diagrams/Diagram";
import { EntryChips, EntryRows } from "./EntryRows";
import { SeasonCalendar } from "./SeasonCalendar";

/** A section heading's anchor in an article, so the contents beside it on a desktop can jump to it. */
export const sectionId = (heading: string) => `s-${slugify(heading)}`;

/** A heading in an article: its own sections and the data set among them (Season, Instead). */
function ArticleHeading({ children }: { children: ReactNode }) {
  return <h2 className="font-display text-2xl font-semibold tracking-tight text-fg-strong">{children}</h2>;
}

/** One titled part of an article. Nothing to say, nothing drawn. */
export function Section({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-[calc(var(--top-bar)+1.5rem)] flex-col gap-3">
      <ArticleHeading>{title}</ArticleHeading>
      {children}
    </section>
  );
}

const prose = "gap-4 text-[1.0625rem] leading-relaxed";

/** An article's body: its opening, then each of its sections under its heading. */
export function ArticleBody({ body }: { body: string }) {
  return (
    <div className="flex flex-col gap-8">
      {sectionsOf(body).map((section, index) =>
        section.heading === undefined ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: an article's sections are fixed text; the opening has no heading to key by.
          <Markdown key={index} source={section.text} className={prose} />
        ) : (
          <Section key={section.heading} id={sectionId(section.heading)} title={section.heading}>
            <Markdown source={section.text} className={prose} />
          </Section>
        )
      )}
    </div>
  );
}

/** The heading the practice recipes sit under, and so their anchor beside the article on a desktop. */
export const PRACTICE_HEADING = "Practice";

/** One recipe that works the lesson: what it shows, then what goes in and the steps, as a recipe reads. */
function PracticeRecipe({ practice }: { practice: Practice }) {
  return (
    <article className="flex flex-col gap-4 rounded-xl border border-border-subtle p-4">
      <header className="flex flex-col gap-1">
        <h3 className="font-display text-xl font-semibold tracking-tight text-fg-strong">{practice.name}</h3>
        <p className="text-sm text-fg-subtle">Serves {practice.serves}</p>
      </header>
      <p className="leading-relaxed">{practice.shows}</p>
      <div className="flex flex-col gap-2">
        <h4 className="text-xs font-medium tracking-wide text-fg-subtle uppercase">Ingredients</h4>
        <ul className="flex flex-col gap-1 leading-snug">
          {practice.ingredients.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-2">
        <h4 className="text-xs font-medium tracking-wide text-fg-subtle uppercase">Method</h4>
        <ol className="flex list-decimal flex-col gap-2 pl-5 leading-relaxed">
          {practice.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
    </article>
  );
}

/** The recipes that put a lesson into practice, after its article. None, nothing drawn. */
export function PracticeRecipes({ entry }: { entry: Entry }) {
  if (!entry.practice || entry.practice.length === 0) return null;
  return (
    <Section title={PRACTICE_HEADING} id={sectionId(PRACTICE_HEADING)}>
      <div className="flex flex-col gap-4">
        {entry.practice.map((practice) => (
          <PracticeRecipe key={practice.name} practice={practice} />
        ))}
      </div>
    </Section>
  );
}

/** Where an entry's knowledge comes from: each work cited, and where in it, opening the work's page. */
export function Sources({ entry }: { entry: Entry }) {
  return (
    <section
      id="sources"
      aria-labelledby="sources-title"
      className="flex scroll-mt-[calc(var(--top-bar)+1.5rem)] flex-col gap-2 border-t border-border-subtle pt-5"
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
function FamilyMembers({ entry }: { entry: FamilyEntry }) {
  const members = library.children(entry.slug);
  const grouped = new Set((entry.groups ?? []).flatMap((group) => group.members));
  const rest = members.filter((member) => !grouped.has(member.slug));
  const count = (each: Entry) => {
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
export function EntryAside({ entry }: { entry: Entry }) {
  if (entry.kind === "family") return <FamilyMembers entry={entry} />;
  if (entry.kind === "technique" && entry.suits && entry.suits.length > 0)
    return (
      <section className="flex flex-col gap-2.5">
        <SectionTitle as="h2">Suits</SectionTitle>
        <EntryChips entries={entriesOf(entry.suits)} />
      </section>
    );
  return null;
}

/** The drawing an entry sits on, its family's, with the entry lit; a family's own unlit with its key. */
function Drawing({ entry }: { entry: Entry }) {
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
export function Substitutes({ entry }: { entry: IngredientEntry }) {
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
export function drawingFor(entry: Entry): FamilyEntry | undefined {
  if (entry.kind === "family" && entry.diagram) return entry;
  if (entry.kind !== "ingredient") return undefined;
  return library.trail(entry.slug).findLast((up): up is FamilyEntry => up.kind === "family" && up.diagram !== undefined);
}

export function Table({ entry }: { entry: TableEntry }) {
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

const entriesOf = (slugs: readonly string[] | undefined) => (slugs ?? []).map((slug) => library.get(slug)).filter((each): each is Entry => each !== undefined);

/** What a kind sets among its prose: a cut's season and what will do instead, a table's rows, a term's longer entry. */
function KindData({ entry, now }: { entry: Entry; now: Month }) {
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
          <Table entry={entry} />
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
 * An entry as an article, in one card (it is the page's data,
 * design-language rule 1): its drawing, its body under its own headings,
 * what its kind sets among the prose (a season, what will do instead, a
 * table), and its sources. What it points to is `EntryAside`. `drawn` false
 * leaves the drawing out, for a page that draws it large above.
 */
export function EntryArticle({ entry, now, drawn = true }: { entry: Entry; now: Month; drawn?: boolean }) {
  return (
    <Card size="lg" className="flex flex-col gap-8">
      {drawn && <Drawing entry={entry} />}
      <ArticleBody body={entry.body} />
      <KindData entry={entry} now={now} />
      <PracticeRecipes entry={entry} />
      <Sources entry={entry} />
    </Card>
  );
}

/**
 * The names an entry goes by beyond its own, for the line under its title:
 * "scotch fillet, rib eye, cube roll". A plural of a name already said is
 * not another name, nor is one with its family's name added ("beef shin",
 * "roma tomato"); `families` are the names of the families above it.
 */
export function alsoCalled(entry: Entry, families: readonly string[] = []): string[] {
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
