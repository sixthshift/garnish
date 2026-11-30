import { Card } from "@sixthshift/design-system/card";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Markdown } from "../../../components/ui/Markdown";
import { type Entry, type FamilyEntry, type IngredientEntry, isFoodEntry, library, type Month, monthShort, monthsLabel, type TableEntry } from "../library";
import { Diagram, TONE_LABEL, TONE_SWATCH } from "./diagrams/Diagram";
import { EntryChips, EntryRows } from "./EntryRows";
import { SeasonCalendar } from "./SeasonCalendar";

/** One titled run of prose in the article. Nothing to say, nothing drawn. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <SectionTitle as="h2">{title}</SectionTitle>
      {children}
    </section>
  );
}

export function Prose({ title, source }: { title: string; source: string | undefined }) {
  if (!source) return null;
  return (
    <Section title={title}>
      <Markdown source={source} className="leading-relaxed" />
    </Section>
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

function FamilyBody({ entry, drawn }: { entry: FamilyEntry; drawn: boolean }) {
  return (
    <Card size="lg" className="flex flex-col gap-5">
      {drawn && entry.diagram && (
        <figure className="flex flex-col gap-3">
          <Diagram id={entry.diagram} />
          <DiagramKey />
        </figure>
      )}
      <Markdown source={entry.about} className="leading-relaxed" />
    </Card>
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
        <Section key={group.title} title={group.title}>
          <EntryRows entries={entriesOf(group.members)} meta={count} />
        </Section>
      ))}
      {rest.length > 0 && (
        <Section title={entry.groups ? "And more" : "In this family"}>
          <EntryRows entries={rest} meta={count} />
        </Section>
      )}
    </>
  );
}

/**
 * What an entry points to beyond its own text: a family's members, what a
 * technique suits. Under the article on a phone; beside it on a desktop,
 * where each is a column of its own (decisions.md row 207). Nothing to
 * point to, nothing drawn.
 */
export function EntryAside({ entry }: { entry: Entry }) {
  if (entry.kind === "family") return <FamilyMembers entry={entry} />;
  if (entry.kind === "technique" && entry.suits && entry.suits.length > 0)
    return (
      <Section title="Suits">
        <EntryChips entries={entriesOf(entry.suits)} />
      </Section>
    );
  return null;
}

function IngredientBody({ entry, now, drawn }: { entry: IngredientEntry; now: Month; drawn: boolean }) {
  // A cut is drawn on its family's map, marked: where on the animal it sits.
  const drawnOn = drawn ? drawingFor(entry) : undefined;
  return (
    <Card size="lg" className="flex flex-col gap-6">
      {drawnOn?.diagram && (
        <figure className="flex flex-col gap-1">
          <Diagram id={drawnOn.diagram} current={entry.slug} />
          <figcaption className="text-center text-xs text-fg-subtle">
            Where it sits on the{" "}
            <Link to="/library/$slug" params={{ slug: drawnOn.slug }} className="underline underline-offset-2">
              {drawnOn.name.toLowerCase()}
            </Link>
          </figcaption>
        </figure>
      )}
      <Prose title="What it is" source={entry.about} />
      <Prose title="Cooking" source={entry.cooking} />
      <Prose title="Buying" source={entry.buying} />
      {entry.months && entry.months.length > 0 && (
        <Section title="Season">
          <MonthStrip months={entry.months} now={now} />
        </Section>
      )}
      <Substitutes entry={entry} />
    </Card>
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

/**
 * The body of an entry, in its kind's fixed sections, in one card (it is the
 * page's data, design-language rule 1), read top to bottom as an article.
 * What it points to is `EntryAside`. `drawn` false leaves out the family's
 * drawing, for a page that draws it large above.
 */
export function EntryArticle({ entry, now, drawn = true }: { entry: Entry; now: Month; drawn?: boolean }) {
  switch (entry.kind) {
    case "family":
      return <FamilyBody entry={entry} drawn={drawn} />;
    case "ingredient":
      return <IngredientBody entry={entry} now={now} drawn={drawn} />;
    case "technique":
      return (
        <Card size="lg" className="flex flex-col gap-6">
          <Prose title="What it is" source={entry.about} />
          <Prose title="Why it works" source={entry.why} />
          <Prose title="How" source={entry.how} />
          <Prose title="What goes wrong" source={entry.pitfalls} />
        </Card>
      );
    case "equipment":
      return (
        <Card size="lg" className="flex flex-col gap-6">
          <Prose title="What it is" source={entry.about} />
          <Prose title="Good at" source={entry.goodAt} />
          <Prose title="Not so good at" source={entry.badAt} />
          <Prose title="Looking after it" source={entry.care} />
        </Card>
      );
    case "table":
      return (
        <Card size="lg" className="flex flex-col gap-4">
          {entry.about && <Markdown source={entry.about} className="leading-relaxed" />}
          <Table entry={entry} />
          {entry.notes && <Markdown source={entry.notes} className="text-sm leading-relaxed text-fg-subtle" />}
        </Card>
      );
    case "calendar":
      return (
        <>
          {entry.about && <Markdown source={entry.about} className="leading-relaxed" />}
          <SeasonCalendar now={now} />
        </>
      );
    case "term": {
      const see = entry.see ? library.get(entry.see) : undefined;
      return (
        <Card size="lg" className="flex flex-col gap-4">
          <Markdown source={entry.definition} className="leading-relaxed" />
          {see && (
            <p className="text-sm">
              More in{" "}
              <Link to="/library/$slug" params={{ slug: see.slug }} className="font-medium underline underline-offset-2">
                {see.name}
              </Link>
            </p>
          )}
        </Card>
      );
    }
  }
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
