import { Card } from "@sixthshift/design-system/card";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import { Fragment, type ReactNode } from "react";
import { parseIngredient, type UnitCandidate } from "../../recipes/ingredient";
import { DEFAULT_UNITS } from "../../recipes/reference";
import {
  type AnyEntry,
  type Entry,
  isLesson,
  library,
  minutesToRead,
  numberOf,
  type Place,
  type Practice,
  practicesOf,
  SHELF_LABEL,
  shelfOf,
} from "../library";
import { SavePractice } from "./SavePractice";

/** What an entry is, for the line over its name: a lesson, an essay, a table. */
export function kindLabel(entry: AnyEntry): string {
  if (isLesson(entry)) return "Lesson";
  switch (entry.kind) {
    case "essay":
      return "Essay";
    case "technique":
      return "Technique";
    case "equipment":
      return "Equipment";
    case "table":
      return "Table";
    case "calendar":
      return "Calendar";
    case "term":
      return "Term";
    default:
      return "Ingredient";
  }
}

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/** " · ", set quieter than the words it separates. */
export const Dot = () => (
  <span aria-hidden="true" className="mx-1.5 text-fg-subtle/60">
    ·
  </span>
);

/** The line under an entry's lead: how long it takes to read, its recipes to practise, its sources. */
export function readingLine(entry: AnyEntry): string[] {
  return [
    `${minutesToRead(entry)} min read`,
    ...(isLesson(entry) ? [`${plural(practicesOf(entry), "recipe")} to practise`] : []),
    plural(entry.sources.length, "source"),
  ];
}

/** Library › 3 · Heat and its methods › Beef: the chapter an entry is read in, then the families above it. */
export function Crumbs({ entry, place, trail }: { entry: AnyEntry; place?: Place; trail: readonly AnyEntry[] }) {
  const link = "hover:text-fg-normal hover:underline";
  return (
    <nav aria-label="Where this is" className="text-sm text-fg-subtle">
      <ol className="flex flex-wrap items-center gap-x-1.5">
        <li>
          <Link to="/library" className={link}>
            Library
          </Link>
        </li>
        {place ? (
          <>
            <li aria-hidden="true">›</li>
            <li>
              <Link to="/library/chapters/$chapter" params={{ chapter: place.chapter.slug }} className={link}>
                {place.chapter.number} · {place.chapter.title}
              </Link>
            </li>
          </>
        ) : (
          <>
            <li aria-hidden="true">›</li>
            <li>{SHELF_LABEL[shelfOf(entry)]}</li>
          </>
        )}
        {trail.map((up) => (
          <Fragment key={up.slug}>
            <li aria-hidden="true">›</li>
            <li>
              <Link to="/library/$slug" params={{ slug: up.slug }} className={link}>
                {up.name}
              </Link>
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}

/**
 * An entry's head: what it is and where it stands ("Lesson 3.13 · Heat and
 * its methods"), its name, its line as a standfirst in the reading face,
 * then how long it takes and what it holds, and the other names it goes by.
 * `crumbs` over it on a desktop; a phone's reading bar says where instead.
 */
export function ArticleHeader({ entry, place, also, crumbs }: { entry: AnyEntry; place?: Place; also: readonly string[]; crumbs?: ReactNode }) {
  const label = place?.number ? `${kindLabel(entry)} ${place.number}` : kindLabel(entry);
  return (
    <header className="flex flex-col gap-3">
      {crumbs}
      <p className="text-xs font-medium tracking-wide text-fg-subtle uppercase">
        {label}
        {place && (
          <>
            <Dot />
            {place.chapter.title}
          </>
        )}
      </p>
      <h1 className="font-semibold text-fg-strong mobile:text-[2.5rem] mobile:leading-[1.05] desktop:text-6xl desktop:leading-none">{entry.name}</h1>
      <p className="max-w-[34em] font-reading text-fg-mid italic mobile:text-lg mobile:leading-snug desktop:text-[1.4rem] desktop:leading-normal">
        {entry.summary}
      </p>
      <p className="text-sm text-fg-subtle">
        {readingLine(entry).map((part, index) => (
          <Fragment key={part}>
            {index > 0 && <Dot />}
            {part}
          </Fragment>
        ))}
      </p>
      {also.length > 0 && (
        <p className="text-sm text-fg-subtle">
          <span className="font-medium text-fg-normal">Also called</span> {also.join(", ")}
        </p>
      )}
    </header>
  );
}

/** What a technique suits, by the animal or family each sits under: "Beef: chuck, shin · Lamb: shoulder". Pure over the catalogue. */
export function suitsByFamily(slugs: readonly string[]): { family: string; entries: AnyEntry[] }[] {
  const groups: { family: string; entries: AnyEntry[] }[] = [];
  for (const slug of slugs) {
    const entry = library.get(slug);
    if (!entry) continue;
    const family = library.trail(slug).at(-1)?.name ?? "";
    const group = groups.find((each) => each.family === family);
    if (group) group.entries.push(entry);
    else groups.push({ family, entries: [entry] });
  }
  return groups;
}

/** Whether an entry has anything to show at a glance: what it suits, or figures of its own. */
export const hasGlance = (entry: AnyEntry) => (entry.kind === "technique" && (entry.suits?.length ?? 0) > 0) || (entry.glance?.length ?? 0) > 0;

/**
 * The figures a reader comes back for: what a
 * technique suits, named with its animal so two shoulders are told apart,
 * then the entry's own glance rows. Nothing to show, nothing drawn.
 */
export function Glance({ entry, className }: { entry: AnyEntry; className?: string }) {
  if (!hasGlance(entry)) return null;
  const suits = entry.kind === "technique" ? suitsByFamily(entry.suits ?? []) : [];
  const rows = entry.glance ?? [];
  const term = "border-t border-border-subtle py-2 text-fg-subtle";
  const value = "border-t border-border-subtle py-2 text-fg-strong";
  return (
    <Card variant="elevated" size="sm" className={cn("flex flex-col gap-2 px-5 py-4", className)}>
      <SectionTitle as="h2">At a glance</SectionTitle>
      <dl className="grid grid-cols-[5.5rem_minmax(0,1fr)] text-sm leading-snug">
        {suits.length > 0 && (
          <>
            <dt className={term}>Suits</dt>
            <dd className={value}>
              {suits.map((group) => (
                <span key={group.family} className="block">
                  {group.family && `${group.family}: `}
                  {group.entries.map((each, index) => (
                    <Fragment key={each.slug}>
                      {index > 0 && ", "}
                      <Link
                        to="/library/$slug"
                        params={{ slug: each.slug }}
                        className="underline decoration-border-normal underline-offset-[3px] hover:decoration-fg-subtle"
                      >
                        {each.name.toLowerCase()}
                      </Link>
                    </Fragment>
                  ))}
                </span>
              ))}
            </dd>
          </>
        )}
        {rows.map((row) => (
          <Fragment key={row.label}>
            <dt className={term}>{row.label}</dt>
            <dd className={value}>{row.value}</dd>
          </Fragment>
        ))}
      </dl>
    </Card>
  );
}

/**
 * The units a lesson's lines are read against: the ones garnish seeds, and
 * the counts the lessons write that a household adds for itself (a sprig, a
 * stick, a bulb), which the parser takes as units once the definition after them is
 * known.
 */
const LESSON_UNITS: readonly UnitCandidate[] = [
  ...DEFAULT_UNITS,
  ...["sprig", "stick", "bulb"].map((name) => ({ name, pluralName: `${name}s`, abbreviation: name })),
].map((unit) => ({ name: unit.name, pluralName: unit.pluralName ?? null, abbreviation: unit.abbreviation ?? "" }));

/**
 * An ingredient line as its amount and the rest, for the column of amounts,
 * read by the same parser a saved recipe's lines are: "1.5 kg beef shin,
 * cut…" is ["1.5 kg", "beef shin", "cut…"]; a line with no amount ("salt, to
 * taste") has none. Pure.
 */
export function splitIngredient(line: string): { amount: string; definition: string; preparation?: string } {
  const parsed = parseIngredient(line, { units: LESSON_UNITS, definitions: [] });
  const text = parsed.originalText;
  const preparation = parsed.note === "" ? undefined : parsed.note;
  // All amount and unit ("2 cloves", the spice): the word in the unit's place is the definition.
  if (parsed.definitionText === "" && parsed.unitText !== "") {
    return { amount: text.slice(0, text.lastIndexOf(parsed.unitText)).trim(), definition: parsed.unitText, preparation };
  }
  const at = parsed.definitionText === "" ? -1 : text.indexOf(parsed.definitionText);
  // "2 cloves of garlic": the "of" joins the unit to the definition and is neither.
  const amount =
    at > 0
      ? text
          .slice(0, at)
          .trim()
          .replace(/\s+of$/i, "")
      : "";
  return { amount, definition: parsed.definitionText, preparation };
}

/** One recipe that works the lesson: what it shows, then its ingredients beside its method on a wide screen, under it on a narrow one. */
function PracticeRecipe({ slug, practice, index, of }: { slug: string; practice: Practice; index: number; of: number }) {
  const label = "text-xs font-medium tracking-wide text-fg-subtle uppercase";
  return (
    <Card variant="elevated" size="lg" className="flex flex-col gap-0 overflow-hidden p-0" aria-label={practice.name}>
      <div className="flex flex-col gap-1.5 border-b border-border-subtle px-6 pt-5 pb-4 mobile:px-5">
        <span className={label}>
          Practice {index + 1} of {of}
        </span>
        <h3 className="font-display font-semibold text-fg-strong mobile:text-2xl desktop:text-[1.75rem] desktop:leading-tight">{practice.name}</h3>
        <span className="text-sm text-fg-subtle">
          Serves {practice.serves}
          <Dot />
          {plural(practice.ingredients.length, "ingredient")}
          <Dot />
          {plural(practice.steps.length, "step")}
        </span>
        <p className="mt-1.5 border-l-2 border-border-strong pl-3.5 font-reading text-[1.0625rem] leading-relaxed text-fg-mid italic">{practice.shows}</p>
        <div className="mt-2.5">
          <SavePractice slug={slug} index={index} name={practice.name} />
        </div>
      </div>
      <div className="grid mobile:grid-cols-1 mobile:sm:grid-cols-[14rem_minmax(0,1fr)] desktop:grid-cols-[16.5rem_minmax(0,1fr)]">
        <div className="flex flex-col gap-2 bg-bg-subtle px-6 pt-4 pb-5 mobile:border-b mobile:border-border-subtle mobile:px-5 mobile:sm:border-r mobile:sm:border-b-0 desktop:border-r desktop:border-border-subtle">
          <h4 className={label}>Ingredients</h4>
          <table className="w-full border-collapse text-[0.9375rem] leading-snug">
            <tbody>
              {practice.ingredients.map((line) => {
                const { amount, definition, preparation } = splitIngredient(line);
                return (
                  <tr key={line} className="border-b border-border-subtle last:border-b-0">
                    <td className="w-[4.75rem] py-1.5 pr-2.5 align-top font-medium whitespace-nowrap text-fg-strong tabular-nums">{amount}</td>
                    <td className="py-1.5 align-top">
                      {definition}
                      {preparation && <span className="text-fg-subtle">, {preparation}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-2 px-6 pt-4 pb-5 mobile:px-5">
          <h4 className={label}>Method</h4>
          <ol className="flex flex-col gap-3 text-[0.96875rem] leading-relaxed">
            {practice.steps.map((step, n) => (
              <li key={step} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-2.5">
                <span
                  className="grid size-6 place-items-center rounded-full bg-bg-subtle-pressed text-xs font-semibold text-fg-subtle tabular-nums"
                  aria-hidden="true"
                >
                  {n + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Card>
  );
}

/** The recipes that put a lesson into practice, after its article, each on its own surface. */
export function PracticeList({ entry }: { entry: Entry }) {
  const practice = entry.practice ?? [];
  return (
    <div className="flex flex-col gap-5">
      {practice.map((each, index) => (
        <PracticeRecipe key={each.name} slug={entry.slug} practice={each} index={index} of={practice.length} />
      ))}
    </div>
  );
}

function PagerLink({ entry, place, direction }: { entry: AnyEntry; place: Place; direction: "previous" | "next" }) {
  const number = numberOf(place.chapter, entry.slug);
  return (
    // A step to the next lesson is sideways, not deeper: it replaces the card, so Back goes up to where the reading began.
    <Link
      to="/library/$slug"
      params={{ slug: entry.slug }}
      replace
      className={cn(
        "flex flex-col gap-1 rounded-xl border border-border-normal bg-bg-normal px-5 py-4 hover:bg-bg-normal-hovered focus-visible:outline-2 focus-visible:outline-border-brand",
        direction === "next" && "text-right mobile:sm:col-start-2 desktop:col-start-2"
      )}
    >
      <span className="text-xs text-fg-subtle">{direction === "next" ? "Next ›" : "‹ Previous"}</span>
      <span className="font-display text-lg leading-snug font-semibold text-fg-strong">
        {number && <span className="mr-1.5 font-normal text-fg-subtle tabular-nums">{number}</span>}
        {entry.name}
      </span>
    </Link>
  );
}

/** The end of an entry: the previous and next in its chapter, then what else to read. Reading through is the point of a lesson. */
export function ReadOn({ place, related }: { place?: Place; related: readonly AnyEntry[] }) {
  const either = new Set([place?.previous?.slug, place?.next?.slug]);
  const also = related.filter((each) => !either.has(each.slug));
  if (!place?.previous && !place?.next && also.length === 0) return null;
  return (
    <nav aria-label="Read on" className="flex flex-col gap-5">
      {(place?.previous || place?.next) && (
        <div className="grid gap-3 mobile:sm:grid-cols-2 desktop:grid-cols-2">
          {place.previous && <PagerLink entry={place.previous} place={place} direction="previous" />}
          {place.next && <PagerLink entry={place.next} place={place} direction="next" />}
        </div>
      )}
      {also.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="mr-1 text-fg-subtle">Also</span>
          {also.map((each) => (
            <Link
              key={each.slug}
              to="/library/$slug"
              params={{ slug: each.slug }}
              className="rounded-full border border-border-normal bg-bg-normal px-3 py-1 hover:bg-bg-normal-hovered"
            >
              {each.name}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
