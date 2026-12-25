import { Card } from "@sixthshift/design-system/card";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { RecipeLink } from "../../../components/recipe/RecipeLink";
import { recipeImageUrl } from "../../../lib/images";
import type { RecipeSummary } from "../../recipes/recipe";

/** "Made with gravy beef, chuck steak", or the first few "and 8 more" when a family matches many. Pure. */
export function madeWith(definitions: readonly string[], shown = 4): string {
  if (definitions.length <= shown) return `Made with ${definitions.join(", ")}`;
  return `Made with ${definitions.slice(0, shown).join(", ")} and ${definitions.length - shown} more`;
}

/**
 * The household's recipes made with what the entry is about, found through
 * the definitions it matched (named under the heading, so a wrong match shows).
 * Nothing matched, it says so; not asked (offline, or not a definition), nothing.
 */
export function YourRecipes({ recipes, definitions }: { recipes: readonly RecipeSummary[] | null; definitions: readonly string[] }) {
  if (recipes === null) return null;
  return (
    <section aria-labelledby="your-recipes" className="flex flex-col gap-2.5">
      <div className="flex flex-col gap-0.5">
        <SectionTitle as="h2" id="your-recipes">
          Your recipes
        </SectionTitle>
        {definitions.length > 0 && <p className="text-xs text-fg-subtle">{madeWith(definitions)}</p>}
      </div>
      {recipes.length === 0 ? (
        <p className="text-sm text-fg-subtle">{definitions.length === 0 ? "None of your ingredients match this yet." : "None of your recipes use it yet."}</p>
      ) : (
        <Card variant="elevated" size="xs" className="px-0 py-0">
          <ul className="flex flex-col divide-y divide-border-subtle">
            {recipes.map((recipe) => {
              const image = recipeImageUrl(recipe.image);
              return (
                <li key={recipe.id}>
                  <RecipeLink slug={recipe.slug} className="flex min-h-12 items-center gap-3 px-3 py-2 hover:bg-bg-normal-hovered">
                    {image ? (
                      <img src={image} alt="" className="size-10 shrink-0 rounded-lg object-cover" loading="lazy" />
                    ) : (
                      <span className="size-10 shrink-0 rounded-lg bg-bg-subtle-pressed" aria-hidden="true" />
                    )}
                    <span className="line-clamp-2 min-w-0 font-medium leading-snug">{recipe.name}</span>
                  </RecipeLink>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </section>
  );
}
