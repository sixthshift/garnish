import { Card } from "@sixthshift/design-system/card";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import { Fragment } from "react";
import { Page } from "../../../../components/Page";
import { RecipeLink } from "../../../../components/recipe/RecipeLink";
import { recipeImageUrl } from "../../../../lib/images";
import type { RecipeSummary } from "../../../recipes/recipe";
import { type Entry, type Month, SHELF_LABEL, sectionsOf, shelfOf } from "../../library";
import { Diagram } from "../diagrams/Diagram";
import { DiagramKey, drawingFor, EntryArticle, EntryAside, entriesOf, PRACTICE_HEADING } from "../EntryArticle";
import { EntryRows } from "../EntryRows";
import { madeWith } from "../YourRecipes";
import { OnThisPage } from "./OnThisPage";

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
 * One entry on a desktop (decisions.md rows 207, 231, 232): a standard
 * article, its sections read top to bottom at a reading width, with a column
 * beside it that stays in view while it is read: the article's own contents,
 * what a technique suits, what to read next. The two sit together in the
 * middle of the page, the name and its line over the article, so the page is
 * balanced at any width rather than set against its left edge. A family's
 * drawing spans both, above; its members follow its text; the household's
 * recipes run under both. The seasons, a calendar, take the whole width.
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
  const related = entriesOf(entry.related);
  const family = entry.kind === "family";
  const headings = [
    ...sectionsOf(entry.body).flatMap((section) => (section.heading === undefined ? [] : [section.heading])),
    ...((entry.practice?.length ?? 0) > 0 ? [PRACTICE_HEADING] : []),
  ];
  const suits = entry.kind === "technique" && (entry.suits?.length ?? 0) > 0;
  const wide = entry.kind === "calendar";
  const rail = !wide && (headings.length >= 2 || suits || related.length > 0);

  return (
    <Page width="full" as="article" className="items-center">
      <div
        className={cn(
          "grid w-full items-start gap-x-12 gap-y-8",
          rail ? "max-w-[66rem] grid-cols-[minmax(0,1fr)_16rem]" : wide ? "max-w-none" : "max-w-[46rem]"
        )}
      >
        <header className="col-span-full flex flex-col gap-3">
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
          <h1 className="font-display text-5xl font-semibold tracking-tight text-fg-strong">{entry.name}</h1>
          <p className="max-w-[46rem] text-xl leading-snug text-fg-subtle">{entry.summary}</p>
          {also.length > 0 && (
            <p className="max-w-[46rem] text-sm text-fg-subtle">
              <span className="font-medium text-fg-normal">Also called</span> {also.join(", ")}
            </p>
          )}
        </header>

        {plate?.diagram && (
          <Card size="lg" className="col-span-full flex flex-col items-center gap-3">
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

        <div className="flex min-w-0 flex-col gap-6">
          <EntryArticle entry={entry} now={now} drawn={false} />
          {family && <EntryAside entry={entry} />}
        </div>

        {rail && (
          <aside
            aria-label="Beside it"
            className="sticky top-[calc(var(--top-bar)+1.5rem)] flex max-h-[calc(100dvh-var(--top-bar)-3rem)] flex-col gap-8 overflow-y-auto"
          >
            <OnThisPage headings={headings} />
            {!family && <EntryAside entry={entry} />}
            {related.length > 0 && (
              <section aria-labelledby="related" className="flex flex-col gap-2.5">
                <SectionTitle as="h2" id="related">
                  Read next
                </SectionTitle>
                <EntryRows entries={related} />
              </section>
            )}
          </aside>
        )}

        {recipes !== null && (
          <div className="col-span-full">
            <RecipeTiles recipes={recipes} foods={foods} />
          </div>
        )}
      </div>
    </Page>
  );
}
