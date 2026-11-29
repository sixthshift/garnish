import { Card } from "@sixthshift/design-system/card";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import { Fragment, type ReactNode } from "react";
import { Page } from "../../../../components/Page";
import { RecipeLink } from "../../../../components/recipe/RecipeLink";
import { recipeImageUrl } from "../../../../lib/images";
import type { RecipeSummary } from "../../../recipes/recipe";
import { type Entry, type FamilyEntry, library, type Month, SHELF_LABEL, shelfOf } from "../../library";
import { Diagram } from "../diagrams/Diagram";
import { DiagramKey, drawingFor, EntryArticle, entriesOf, MonthStrip, Prose, Section, Substitutes } from "../EntryArticle";
import { EntryChips } from "../EntryRows";
import { madeWith } from "../YourRecipes";

/** A family's group as a column: its title, each member's name and line. */
function MemberColumn({ title, members }: { title: string; members: readonly Entry[] }) {
  return (
    <Section title={title}>
      <ul className="flex flex-col gap-3">
        {members.map((member) => (
          <li key={member.slug} className="flex flex-col">
            <Link to="/library/$slug" params={{ slug: member.slug }} className="font-semibold underline-offset-[3px] hover:underline">
              {member.name}
            </Link>
            <span className="text-sm leading-snug text-fg-subtle">{member.summary}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function familyColumns(entry: FamilyEntry): ReactNode[] {
  const grouped = new Set((entry.groups ?? []).flatMap((group) => group.members));
  const rest = library.children(entry.slug).filter((member) => !grouped.has(member.slug));
  return [
    <Prose key="about" title="About" source={entry.about} />,
    ...(entry.groups ?? []).map((group) => <MemberColumn key={group.title} title={group.title} members={entriesOf(group.members)} />),
    rest.length > 0 && <MemberColumn key="rest" title={entry.groups ? "And more" : "In this family"} members={rest} />,
  ];
}

/** The entry's sections as columns, for the kinds that read as several short runs; null for the ones read whole. */
function columns(entry: Entry, now: Month): ReactNode[] | null {
  switch (entry.kind) {
    case "family":
      return familyColumns(entry);
    case "ingredient":
      return [
        <Prose key="about" title="What it is" source={entry.about} />,
        <Prose key="cooking" title="Cooking" source={entry.cooking} />,
        <Prose key="buying" title="Buying" source={entry.buying} />,
        (entry.months?.length || entry.substitutes?.length) && (
          <div key="more" className="flex flex-col gap-6">
            {entry.months && entry.months.length > 0 && (
              <Section title="Season">
                <MonthStrip months={entry.months} now={now} />
              </Section>
            )}
            <Substitutes entry={entry} />
          </div>
        ),
      ];
    case "technique":
      return [
        <Prose key="about" title="What it is" source={entry.about} />,
        <Prose key="why" title="Why it works" source={entry.why} />,
        <Prose key="how" title="How" source={entry.how} />,
        <div key="wrong" className="flex flex-col gap-6">
          <Prose title="What goes wrong" source={entry.pitfalls} />
          {entry.suits && entry.suits.length > 0 && (
            <Section title="Suits">
              <EntryChips entries={entriesOf(entry.suits)} />
            </Section>
          )}
        </div>,
      ];
    case "equipment":
      return [
        <Prose key="about" title="What it is" source={entry.about} />,
        <Prose key="good" title="Good at" source={entry.goodAt} />,
        <Prose key="bad" title="Not so good at" source={entry.badAt} />,
        <Prose key="care" title="Looking after it" source={entry.care} />,
      ];
    default:
      return null;
  }
}

/** The household's recipes made with it, as photo tiles. */
function RecipeTiles({ recipes, foods }: { recipes: readonly RecipeSummary[]; foods: readonly string[] }) {
  return (
    <section aria-labelledby="your-recipes" className="flex flex-col gap-3">
      <div className="flex items-baseline gap-3">
        <SectionTitle as="h2" id="your-recipes">
          Your recipes
        </SectionTitle>
        {foods.length > 0 && <span className="text-sm text-fg-subtle">{madeWith(foods)}</span>}
      </div>
      {recipes.length === 0 ? (
        <p className="text-fg-subtle">{foods.length === 0 ? "None of your foods match this yet." : "None of your recipes use it yet."}</p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-4">
          {recipes.map((recipe) => {
            const image = recipeImageUrl(recipe.image);
            return (
              <li key={recipe.id}>
                <RecipeLink slug={recipe.slug} className="group flex flex-col gap-2">
                  {image ? (
                    <img src={image} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover transition-opacity group-hover:opacity-90" />
                  ) : (
                    <span className="aspect-[4/3] w-full rounded-xl bg-bg-subtle-pressed" aria-hidden="true" />
                  )}
                  <span className="line-clamp-2 font-medium leading-snug group-hover:underline">{recipe.name}</span>
                </RecipeLink>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/**
 * One entry on a desktop (decisions.md rows 207, 231), as a field guide's
 * plate: the name set large, the family's drawing across the page with the
 * entry lit on it, then its sections side by side as columns, the
 * household's recipes as photos, and what to read next. A table, a term and
 * the seasons are read whole, as the phone has them.
 */
export function DesktopEntry({
  entry,
  trail,
  also,
  now,
  recipes,
  foods,
}: {
  entry: Entry;
  trail: readonly Entry[];
  also: readonly string[];
  now: Month;
  recipes: readonly RecipeSummary[] | null;
  foods: readonly string[];
}) {
  const plate = drawingFor(entry);
  const cols = columns(entry, now)?.filter(Boolean);
  const related = entriesOf(entry.related);

  return (
    <Page width="full" as="article" className="gap-8">
      <header className="flex flex-col gap-3 border-b border-border-normal pb-6">
        <nav aria-label="Where this is" className="text-sm text-fg-subtle">
          <ol className="flex flex-wrap items-center gap-x-1.5">
            <li>
              <Link to="/library" className="hover:text-fg-normal hover:underline">
                Library
              </Link>
            </li>
            {(trail.length === 0 ? [null] : trail).map((up) => (
              <Fragment key={up?.slug ?? "shelf"}>
                <li aria-hidden="true">›</li>
                <li>
                  {up ? (
                    <Link to="/library/$slug" params={{ slug: up.slug }} className="hover:text-fg-normal hover:underline">
                      {up.name}
                    </Link>
                  ) : (
                    SHELF_LABEL[shelfOf(entry)]
                  )}
                </li>
              </Fragment>
            ))}
          </ol>
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <div className="flex max-w-[60ch] flex-col gap-2">
            <h1 className="font-display text-5xl font-semibold tracking-tight text-fg-strong">{entry.name}</h1>
            <p className="text-xl leading-snug text-fg-subtle">{entry.summary}</p>
          </div>
          {also.length > 0 && (
            <div className="flex max-w-[40rem] flex-col items-end gap-1.5">
              <span className="text-xs tracking-wide text-fg-subtle uppercase">Also called</span>
              <ul className="flex flex-wrap justify-end gap-1.5">
                {also.map((name) => (
                  <li key={name} className="rounded-full bg-bg-subtle-pressed px-2.5 py-0.5 text-sm">
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </header>

      {plate?.diagram && (
        <Card size="lg" className="flex flex-col items-center gap-3">
          <figure className="flex w-full flex-col items-center gap-3">
            <Diagram id={plate.diagram} current={entry.slug === plate.slug ? undefined : entry.slug} className="max-h-[26rem]" />
            <figcaption className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
              <DiagramKey />
              {entry.slug !== plate.slug && (
                <span className="text-xs text-fg-subtle">
                  Lit on the{" "}
                  <Link to="/library/$slug" params={{ slug: plate.slug }} className="underline underline-offset-2">
                    {plate.name.toLowerCase()}
                  </Link>
                </span>
              )}
            </figcaption>
          </figure>
        </Card>
      )}

      {cols ? (
        <Card size="lg">
          <div className={cn("grid gap-x-12 gap-y-8", "grid-cols-[repeat(auto-fit,minmax(17rem,1fr))]")}>
            {cols.map((column, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: the columns are fixed per kind and keyed inside; the index only places them.
              <div key={index} className="min-w-0">
                {column}
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <div className={cn("flex flex-col gap-6", entry.kind !== "calendar" && "max-w-4xl")}>
          <EntryArticle entry={entry} now={now} />
        </div>
      )}

      {recipes !== null && <RecipeTiles recipes={recipes} foods={foods} />}

      {related.length > 0 && (
        <section aria-labelledby="related" className="flex flex-col gap-3">
          <SectionTitle as="h2" id="related">
            Read next
          </SectionTitle>
          <EntryChips entries={related} />
        </section>
      )}
    </Page>
  );
}
