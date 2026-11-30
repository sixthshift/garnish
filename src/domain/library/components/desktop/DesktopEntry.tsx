import { Card } from "@sixthshift/design-system/card";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import { Fragment } from "react";
import { Page } from "../../../../components/Page";
import { RecipeLink } from "../../../../components/recipe/RecipeLink";
import { recipeImageUrl } from "../../../../lib/images";
import type { RecipeSummary } from "../../../recipes/recipe";
import { type Entry, type Month, SHELF_LABEL, shelfOf } from "../../library";
import { Diagram } from "../diagrams/Diagram";
import { DiagramKey, drawingFor, EntryArticle, EntryAside, entriesOf } from "../EntryArticle";
import { EntryChips } from "../EntryRows";
import { madeWith } from "../YourRecipes";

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
 * One entry on a desktop (decisions.md rows 207, 231): the name set large,
 * the family's drawing across the page with the entry lit on it, then the
 * entry as a standard article, read top to bottom at a reading width (a
 * family's members under its text), with what it points to (what a
 * technique suits, what to read next) in a column beside it, and the household's recipes as photos
 * under both. The seasons, a calendar, take the page's width.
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
  // A family's members are its substance, read under its text; what a technique suits is a pointer, beside it.
  const family = entry.kind === "family";
  const pointsOn = (entry.kind === "technique" && (entry.suits?.length ?? 0) > 0) || related.length > 0;
  const wide = entry.kind === "calendar";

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

      <div className={cn("grid items-start gap-10", pointsOn && !wide && "grid-cols-[minmax(0,46rem)_minmax(15rem,22rem)]")}>
        <div className={cn("flex min-w-0 flex-col gap-6", !wide && "max-w-[46rem]")}>
          <EntryArticle entry={entry} now={now} drawn={false} />
          {family && <EntryAside entry={entry} />}
        </div>
        {pointsOn && (
          <aside aria-label="Beside it" className="flex flex-col gap-6">
            {!family && <EntryAside entry={entry} />}
            {related.length > 0 && (
              <section aria-labelledby="related" className="flex flex-col gap-2">
                <SectionTitle as="h2" id="related">
                  Read next
                </SectionTitle>
                <EntryChips entries={related} />
              </section>
            )}
          </aside>
        )}
      </div>

      {recipes !== null && <RecipeTiles recipes={recipes} foods={foods} />}
    </Page>
  );
}
