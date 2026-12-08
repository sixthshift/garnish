import { Card } from "@sixthshift/design-system/card";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { RecipeLink } from "../../../components/recipe/RecipeLink";
import { recipeImageUrl } from "../../../lib/images";
import type { RecipeSummary } from "../../recipes/recipe";

/** "Made with gravy beef, chuck steak", or the first few "and 8 more" when a family matches many. Pure. */
export function madeWith(foods: readonly string[], shown = 4): string {
  if (foods.length <= shown) return `Made with ${foods.join(", ")}`;
  return `Made with ${foods.slice(0, shown).join(", ")} and ${foods.length - shown} more`;
}

/**
 * The household's recipes made with what the entry is about, found through
 * the foods it matched (named under the heading, so a wrong match shows).
 * Nothing matched, it says so; not asked (offline, or not a food), nothing.
 */
export function YourRecipes({ recipes, foods }: { recipes: readonly RecipeSummary[] | null; foods: readonly string[] }) {
  if (recipes === null) return null;
  return (
    <section aria-labelledby="your-recipes" className="flex flex-col gap-2.5">
      <div className="flex flex-col gap-0.5">
        <SectionTitle as="h2" id="your-recipes">
          Your recipes
        </SectionTitle>
        {foods.length > 0 && <p className="text-xs text-fg-subtle">{madeWith(foods)}</p>}
      </div>
      {recipes.length === 0 ? (
        <p className="text-sm text-fg-subtle">{foods.length === 0 ? "None of your foods match this yet." : "None of your recipes use it yet."}</p>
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
