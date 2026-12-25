import { Card } from "@sixthshift/design-system/card";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { cn } from "@sixthshift/design-system/utils";
import { Link } from "@tanstack/react-router";
import { Page } from "../../../../components/Page";
import { RecipeLink } from "../../../../components/recipe/RecipeLink";
import { recipeImageUrl } from "../../../../lib/images";
import type { RecipeSummary } from "../../../recipes/recipe";
import type { AnyEntry, Entry, Month, Place } from "../../library";
import { Diagram } from "../diagrams/Diagram";
import { DiagramKey, drawingFor, EntryArticle, EntryAside, sectionsToRead } from "../EntryArticle";
import { ArticleHeader, Crumbs, Glance, hasGlance, ReadOn } from "../Lesson";
import { madeWith } from "../YourRecipes";
import { OnThisPage } from "./OnThisPage";

/** The household's recipes made with it, as photo tiles. */
function RecipeTiles({ recipes, definitions }: { recipes: readonly RecipeSummary[]; definitions: readonly string[] }) {
  return (
    <section aria-labelledby="your-recipes" className="flex flex-col gap-3">
      <div className="flex items-baseline gap-3">
        <SectionTitle as="h2" id="your-recipes">
          Your recipes
        </SectionTitle>
        {definitions.length > 0 && <span className="text-sm text-fg-subtle">{madeWith(definitions)}</span>}
      </div>
      {recipes.length === 0 ? (
        <p className="text-fg-subtle">{definitions.length === 0 ? "None of your ingredients match this yet." : "None of your recipes use it yet."}</p>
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
 * One entry on a desktop: an article
 * set on the page at a book's measure in the reading face, with a column
 * beside it that stays in view while it is read, what to know at a glance
 * over the article's own contents. The two sit together in the middle of the
 * page, the entry's head over them, so the page is balanced at any width; on
 * a narrower desktop the column and the gap give way first, so the text
 * keeps its width. A family's drawing spans both, above; its members follow
 * its text; the household's recipes run under both, and the previous and
 * next in its chapter close it. The seasons, a calendar, take the whole width.
 */
export function DesktopEntry({
  entry,
  trail,
  also,
  now,
  recipes,
  definitions,
  place,
  related,
}: {
  entry: Entry;
  trail: readonly AnyEntry[];
  also: readonly string[];
  now: Month;
  recipes: readonly RecipeSummary[] | null;
  definitions: readonly string[];
  place?: Place;
  related: readonly AnyEntry[];
}) {
  const plate = drawingFor(entry);
  const family = entry.kind === "family";
  const sections = sectionsToRead(entry.body, (entry.practice?.length ?? 0) > 0);
  const wide = entry.kind === "calendar";
  const rail = !wide && (sections.length >= 2 || hasGlance(entry));

  return (
    <Page width="full" as="div" className="items-center">
      <div
        className={cn(
          "grid w-full items-start gap-y-9",
          rail
            ? "max-w-[66rem] grid-cols-[minmax(0,42.5rem)_minmax(15rem,17rem)] justify-center gap-x-10 desktop:xl:grid-cols-[minmax(0,42.5rem)_18.75rem] desktop:xl:gap-x-[4.5rem]"
            : wide
              ? "max-w-none"
              : "max-w-[42.5rem]"
        )}
      >
        <div className="col-span-full max-w-[56rem]">
          <ArticleHeader entry={entry} place={place} also={also} crumbs={<Crumbs entry={entry} place={place} trail={trail} />} />
        </div>

        {plate?.diagram && (
          <Card variant="elevated" size="lg" className="col-span-full flex flex-col items-center gap-3">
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

        <div className="flex min-w-0 flex-col gap-11">
          <EntryArticle entry={entry} now={now} drawn={false} number={place?.number} />
          {family && <EntryAside entry={entry} />}
          {!rail && <ReadOn place={place} related={related} />}
        </div>

        {rail && (
          <aside
            aria-label="Beside it"
            className="sticky top-[calc(var(--top-bar)+1.5rem)] flex max-h-[calc(100dvh-var(--top-bar)-3rem)] flex-col gap-7 overflow-y-auto"
          >
            <Glance entry={entry} />
            <OnThisPage headings={sections.map((each) => each.label)} />
          </aside>
        )}

        {recipes !== null && (
          <div className="col-span-full">
            <RecipeTiles recipes={recipes} definitions={definitions} />
          </div>
        )}
        {rail && (
          <div className="min-w-0">
            <ReadOn place={place} related={related} />
          </div>
        )}
      </div>
    </Page>
  );
}
