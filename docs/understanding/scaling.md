# Scaling, sub-recipes and choices

A recipe is stored once, at the size its author wrote it. Asking for 6 servings of a recipe that serves 4 never changes what is stored. Every screen that wants another size takes the stored recipe and multiplies each amount by 6 ÷ 4 as it draws the page. Lines marked as fixed and lines with no amount are left alone. Two other things are worked out the same way, at the moment a page is drawn or a list is built:

- A sub-recipe line, such as "750 g ragù" when the household has a ragù recipe, links to that recipe with a hint saying how many servings of it to make.
- An alternative says what a line can be made with instead. The meal plan rotates through the ones marked for it, so the lasagne is mozzarella one week and ricotta the next.

The scaled amounts and the hint are worked out each time and never stored, so an edit to either recipe shows everywhere at once. What a plan entry stores is which alternative it chose, never the amounts that choice makes.

## One lasagne

The household has two recipes. The ragù serves 6 and makes 1500 g. **Make this an ingredient** in its ⋯ menu has created an ingredient called "ragù" that points back at it. The lasagne serves 4 and uses that ingredient:

```
Lasagne, serves 4, as stored
  750 g ragù
  250 g lasagne sheets
  250 g mozzarella
      or 300 g ricotta                           [the plan picks]
      or cheddar, at the line's amount           [the plan picks]
  300 ml pure cream
      or ¾ cup milk and 60 g butter per 1 cup    for a sauce, not for whipping
  1–2 cups parmesan, grated
  1 tbsp butter, for the dish                    [fixed]
```

The bracketed words on the right are labels for this page, not part of the recipe: *[the plan picks]* marks an alternative the meal plan may choose, and *[fixed]* a line marked as fixed. The words beside the cream substitute, *for a sauce, not for whipping*, are the substitute's own note, saying when it works.

The mozzarella line has two alternatives the plan picks between. Ricotta has its own amount, and cheddar has none, so it takes the line's. The cream line has an ordinary substitute that the plan never chooses, written against a basis: so much milk and butter per cup of cream. The parmesan is a range, and the butter for the dish is fixed.

On the recipe page at its own size, the substitute is worked out at the line's amount. 300 ml of cream is 1.2 cups, because the cup's standard link says 1 cup is 250 ml. The substitute asks for ¾ cup milk and 60 g butter per cup of cream, so the milk is ¾ × 1.2 = 0.9 cup and the butter 60 × 1.2 = 72 g. A cup shows fractions, and the nearest is ⅞, so the page shows "or ⅞ cup milk and 72 g butter".

## What changes when I ask for 6?

Pressing **+** twice beside **Serves** puts `?servings=6` in the address. The page already holds the stored lasagne, so it multiplies in the browser and repaints without asking the server. The factor is 6 ÷ 4 = 1.5:

```
Lasagne, serves 6
  1125 g ragù
      Make 4.5 servings
  375 g lasagne sheets
  375 g mozzarella
      or 450 g ricotta
      or 375 g cheddar
  450 ml pure cream
      or 1⅓ cups milk and 108 g butter
  1½–3 cups parmesan, grated
  1 tbsp butter, for the dish                    fixed
```

- Ordinary amounts multiply, and a range moves at both ends. Scaled amounts are marked so it's clear they aren't the author's numbers.
- The fixed butter stays at 1 tbsp.
- The ricotta's own 300 g scales to 450 g. The cheddar follows the line to 375 g.
- The per-cup substitute isn't multiplied by the factor. It's worked out again from the line's new amount: 450 ml is 1.8 cups, so the milk is ¾ × 1.8 = 1.35 cups, shown as 1⅓, and the butter 60 × 1.8 = 108 g.
- The ragù hint follows too. The line needs 1125 g. The ragù makes 1500 g in 6 servings, so 1125 ÷ 1500 × 6 = 4.5 servings. The link opens the ragù at `?servings=4.5`, already the right size.

The server scales by the same rules, so a recipe asked for at a size from the server matches the page. That is how the shopping sheet fetches a sub-recipe at the right size.

The control steps in whole servings and never goes below 1: from 4.5, **+** goes to 5 and **−** to 4. Any positive number can be typed instead. **Reset** returns to the stored size. A recipe stored with 0 servings has nothing to divide by, so it shows "Servings not set" and is never scaled.

## How does the plan choose a cheese?

When the lasagne is added to the plan, the new entry gets a choice for every line with plan picks. The rule is: the ingredient this recipe's earlier entries used least, then on a tie the one used longest ago, then the first listed. The line's own ingredient counts as the first option. Planned three times in a row:

```
1st entry   mozzarella   no history, so everything ties and the line's own ingredient wins
2nd entry   ricotta      mozzarella used once, ricotta and cheddar never; ricotta is listed first
3rd entry   cheddar      mozzarella and ricotta used once each, cheddar never
```

The entry stores its choice as the ingredient line it applies to and the ingredient chosen for it. An entry on the line's own ingredient just reads "Lasagne". The others read "Lasagne · ricotta" and so on. **Choose…** in the entry's menu changes it by hand.

Opening the ricotta entry opens the recipe with both its servings and its choice in the address. The page **applies the choice first, then scales**, because a choice's amount is written at the recipe's own size. The ricotta takes the line's place at 450 g. Mozzarella becomes one of the line's alternatives, so the page still says what the dish could have been. The cheddar keeps the amount it had on the original line, 375 g, rather than following the ricotta. The steps don't change: they say "the cheese" or "the mozzarella" as the author wrote them.

An ordinary edit of the recipe keeps each line's id, so a choice survives it ([What survives an edit?](recipe.md#what-survives-an-edit)). Deleting the line, or an ingredient that is no longer one of its plan picks, leaves the choice naming nothing, and the entry quietly falls back to the line's own ingredient.

## What goes on the shopping list?

From the recipe page, **Add to shopping list** opens a sheet with every line already chosen and scaled. Under the ragù line is **Add ragù's ingredients instead**. Pressing it fetches the ragù at the 4.5 servings the hint gave and lists the ragù's own lines in place of "1125 g ragù", because a week is shopped to cook it and 1125 g of ragù isn't on a shelf.

From the plan, **Add this week to the shopping list** does the same on the server for every entry: the recipe made with the entry's choices, scaled to the entry's servings, each sub-recipe line swapped for the child's own lines at the servings its amount asks for. Each lasagne buys its own cheese, so the rotation reaches the shop.

Both take the upper end of a range, so the parmesan is bought at 3 cups and the household doesn't run short. Fixed lines aren't scaled, but they still merge with the same ingredient from another recipe. How the list merges what arrives, and how it words an amount for buying, is [The shopping list](shopping.md).

## Why is there no hint, or no amount?

| What you see | Why |
|---|---|
| A sub-recipe link with no "Make N servings" | Nothing relates the line's unit to the child's yield unit, the line has no amount, or the child has no yield or no servings. "3 cups ragù" against a ragù that yields grams has no hint until the ingredient "ragù" has a conversion such as 1 cup = 250 g. The link stays either way. |
| A substitute reads "… per 1 cup" instead of an amount | The line's unit can't be put in the substitute's basis unit. A line in grams against a basis in cups needs a conversion on the line's ingredient. |
| "0.75 onion" or "93.75 ml red wine" on the page | The page never rounds to a kitchen quantity. A count with no unit, and a unit set to decimals, show decimals. Only the shopping list rounds for buying. |
| A planned entry shows the line's own ingredient although a choice was made | The line was deleted or replaced, or the chosen ingredient is no longer one of its plan picks. |
| The child opens at "4.5 servings" | Sub-recipe servings are exact. The link carries them to two decimal places. |

Units relate through an ingredient's own conversions first, then through the units' standard links, such as 1 kg = 1000 g. Volumes and weights relate only through an ingredient's conversions. [Ingredients, units, aisles and tags](vocabulary.md#how-does-garnish-convert-between-units) explains how a conversion is found.

## What it won't do

- One level of sub-recipe. The ragù is expanded into its lines, but if the ragù used a stock recipe, the stock would arrive as a line of stock. Nothing recurses, so nothing guards against a recipe that uses itself.
- The parent never folds the child in. The ragù's lines and steps don't appear on the lasagne's page. The link opens the ragù's own page.
- Steps, times, temperatures and notes don't scale. Choosing ricotta changes the ingredient line, not the steps that mention mozzarella.
- A plan pick is one ingredient. "Milk and lemon juice for buttermilk" can be an alternative, but not one the plan chooses.
- Scaling is linear. Doubling a recipe doubles the salt and the baking powder too. A leading `=` on a line is how to say otherwise ([Ingredient lines](ingredients.md)).

The cooking assistant sees the recipe as the cook does: tonight's changes, then the choices, then the servings. The MCP connector's `add_to_shopping_list` scales and takes choices by ingredient name but doesn't expand sub-recipes, so a sub-recipe is bought as its ingredient. `add_plan_to_shopping_list` is the app's week button, sub-recipes expanded.

[Checks for contributors](../development/checks.md#scaling)
