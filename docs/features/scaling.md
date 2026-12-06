# How a recipe changes size, nests and offers choices

A walkthrough of three things that change what a recipe's ingredient list says without changing the recipe: **scaling** it to a number of servings, **sub-recipes** (a line whose food is made by another recipe), and **alternatives** (what a line can be made with instead, some of which the meal plan chooses between). [reference › Data model](../reference/data-model.md#scaling) is the reference, and [decisions.md](../decisions.md) rows 15, 62, 69, 70, 130, 198, 199, 220, 239, 249 and 250 record why it was built this way. This page explains how it works. How a line is read into an amount, a unit and a food in the first place is [ingredients.md](ingredients.md); how the list merges what arrives is [shopping.md](shopping.md); the recipe page itself is [recipe.md](recipe.md).

Each section describes the idea in plain words first and then points to the code. Every amount shown below was captured by running the real code against a fresh database with the starter foods and the fifteen seeded units, using a lasagne and a ragù made for the purpose (the scratch test was deleted afterwards).

---

## 1. The idea in one paragraph

A recipe is stored once, at the size its author wrote it: "serves 4". Asking for 6 never changes what is stored. Every screen that wants a different size takes the stored recipe and multiplies each amount by 6 ÷ 4 on the spot, skipping the lines marked as fixed ("1 tbsp butter, for the dish") and the lines with no amount ("salt, to taste"). A line whose food is made by another recipe, such as "750 g ragù" when the household has a ragù recipe, stays a single line that links to that recipe, with a hint saying how many servings of it to make. A line can also list what could go in its place ("or 300 g ricotta"), and the ones marked for the plan are what the meal plan rotates through from week to week, so the lasagne is mozzarella one time and ricotta the next. All three are worked out when a page is drawn or a list is built, so a change to either recipe shows everywhere at once.

Everything below is detail on that paragraph.

---

## 2. What is involved

```
                       stored recipe (serves 4)                    nothing below is ever saved
                                │
     plan entry's choices ──▶ withChoices ──▶ the recipe made with ricotta
     (or ?choices= on the page)  │
                                ▼
     servings asked for ───▶ scaledForServings ──▶ every amount × 6/4
     (?servings=, a plan         │                (fixed and empty lines as they are)
      entry, an MCP call)        │
                                ├──▶ the page draws it: fractions or decimals, ranges, "or …" lines
                                │         └── a sub-recipe line: link + "Make 4.5 servings"  ◀── subRecipeScale
                                │
                                └──▶ the shopping sheet / Plan's "Add this week" ──▶ the list's merge
```

| What | In plain words | In the code |
|---|---|---|
| **Servings** | How many people the recipe was written for. The number everything is scaled against. | `recipe.servings`, `recipeServings` in the document |
| **Yield** | How much the recipe makes, as a number and a unit ("1500 g", "24 biscuits"). Scales with the servings. A sub-recipe is sized by it. | `yield_quantity`, `yield_unit_id`, `yield_text`; `recipeYieldQuantity`, `yieldUnit`, `recipeYield` |
| **Scale factor** | The servings asked for divided by the servings stored. | `scaleRecipe` in `src/domain/recipes/recipe/scale.ts` |
| **A range** | "1–2 cups", kept as two numbers. Both ends scale. | `quantity` and `quantityMax` (row 220) |
| **A fixed amount** | An amount that stays the same whatever the size. Typed with a leading `=`, Cooklang's sign. | `fixed` |
| **A sub-recipe** | A food that is made by one of the household's recipes. The link is on the food, so every line using that food links to it. | `food.recipe_id`; `subRecipeScale` and `subRecipeHint` in `subRecipe.ts` (row 70) |
| **An alternative** | "You can use this instead", written under a line. One or more foods, either as a straight swap or "per 1 cup". | `alternative` and `alternative_item` (`030_alternative.sql`); `alternativeText` in `alternatives.ts` (row 199) |
| **A plan pick** | An alternative the meal plan may choose for that line. Always a single food. | `alternative.plan_picks` |
| **A choice** | Which food each line takes for one plan entry. | `meal_plan_entry.choices`; `withChoices`, `rotateChoices` in `choices.ts` (row 198) |
| **Conversions** | "1 cup of cream is 250 ml": what lets a sub-recipe or an alternative relate two different units. | `food_conversion` and `unit.standard_*`; `convert` in `src/domain/recipes/reference/convert.ts` (row 69) |

---

## 3. One lasagne, end to end

The household has two recipes. The **ragù** serves 6 and makes 1500 g. "Make this a food" in its action menu has created a food called *Ragù* that points back at it. The **lasagne** serves 4 and uses that food:

```
Lasagne, serves 4 (as stored)
  750 g Ragù
  250 g lasagne sheets
  250 g mozzarella
      or 300 g ricotta  [plan picks]
      or 250 g cheddar  [plan picks]
  300 ml pure cream
      or ⅞ cup milk and 72 g butter · for a sauce, not for whipping
  1–2 cups parmesan, grated
  1 tbsp butter, for the dish  [fixed]
```

The mozzarella line has two alternatives the plan picks between: ricotta at its own amount (300 g), and cheddar with no amount of its own, so it takes the line's. The cream line has an ordinary alternative, a substitute written as "¾ cup milk and 60 g butter per 1 cup", which the plan never chooses and which the page works out at the line's amount (step 5). The parmesan is a range and the butter is fixed.

### Step 1: the sub-recipe link and its hint

When the lasagne's page loads, it asks the server once for the recipes its foods are made by (`subRecipesOf`), which returns only what is needed to link to and size each one:

```json
[{ "name": "Ragù", "slug": "ragu", "recipeServings": 6, "recipeYieldQuantity": 1500, "yieldUnit": "gram" }]
```

The ragù line then draws "Ragù" as a link, with a quiet hint under it. The arithmetic is `subRecipeScale`: put the line's amount in the child's yield unit, then read off how many servings of the child make that much.

```
750 g needed ÷ 1500 g made per batch × 6 servings per batch = 3 servings
→ "Make 3 servings"
```

The link opens the ragù's page at `?servings=3`, so the ragù the cook sees is already the right size.

### Step 2: scaling to 6

Pressing **+** on the servings control twice (or typing 6 into its popover) puts `?servings=6` in the address. The page already holds the stored lasagne, so it multiplies in the browser with `scaledForServings` and repaints without asking the server (row 62). The factor is 6 ÷ 4 = 1.5:

```
Lasagne, serves 6
  1125 g Ragù
      Make 4.5 servings
  375 g lasagne sheets
  375 g mozzarella
      or 450 g ricotta  [plan picks]
      or 375 g cheddar  [plan picks]
  450 ml pure cream
      or 1⅓ cups milk and 108 g butter · for a sauce, not for whipping
  1½–3 cups parmesan, grated
  1 tbsp butter, for the dish  [fixed]
```

Each line behaves as described in section 1:

- **Ordinary amounts** multiply: 250 g becomes 375 g. The page marks scaled amounts in the brand colour, so it is obvious the numbers are not the author's.
- **The range** moves at both ends: 1–2 cups becomes 1½–3 cups.
- **The fixed butter** is unchanged, and the page labels it "fixed".
- **The straight-swap alternatives** scale with their line: the ricotta's own 300 g becomes 450 g, and the cheddar, which has no amount of its own, follows the line's 375 g.
- **The per-cup alternative** is not multiplied by the factor. It is worked out from the line's amount instead (step 5), so it follows the cream from 300 ml to 450 ml by itself.
- **The ragù hint** follows: the line now needs 1125 g, so 1125 ÷ 1500 × 6 = 4.5 servings, and the link opens the ragù at `?servings=4.5`.

The server can produce exactly the same document: `getRecipe({ slug: "lasagne", servings: 6 })` calls the same `scaleRecipe`. Comparing the two in the capture gave byte-identical JSON, which is the point of having one pure function on both sides.

### Step 3: the plan chooses a cheese

The lasagne goes on the plan three times in one week, each at 6 servings. Each new entry gets a choice for every line that has plan picks (`rotateChoices`, called by `withRotatedChoices` in `src/server/plan/choices.ts`). The rule is "the food this recipe's earlier entries have used least; on a tie, the one used longest ago; then the first listed". The line's own food counts as the first option:

```
Mon 7 Dec   Lasagne              (no history: everything ties, so the line's own food, mozzarella)
Thu 10 Dec  Lasagne · ricotta    (mozzarella used once, ricotta and cheddar never: ricotta is listed first)
Sat 12 Dec  Lasagne · cheddar    (mozzarella and ricotta used once each, cheddar never)
```

The entry stores its choice as a small JSON object, ingredient id to food id:

```json
{ "5cf0e6c5-…": "4a769cf8-…" }     // the mozzarella line → ricotta
```

An entry on the line's own food reads plain "Lasagne", because `chosen` lists only the lines that moved off their own food. The entry's menu has **Choose…** to change the choice by hand.

### Step 4: opening the planned entry

From the plan or Tonight, the entry opens the recipe page with both its servings and its choice in the address: `?servings=6&choices={"5cf0e6c5-…":"4a769cf8-…"}`. The page first makes the recipe with the choice (`withChoices`), then scales it. The order matters: a choice's amount is written at the recipe's own size, so it has to be swapped in before multiplying.

```
Lasagne with ricotta, serves 6
  1125 g Ragù
  375 g lasagne sheets
  450 g ricotta
      or 375 g mozzarella  [plan picks]
      or 375 g cheddar  [plan picks]
  450 ml pure cream
  …
```

The ricotta takes the line's place at its own amount (300 g at 4, 450 g at 6). The mozzarella becomes one of the line's alternatives, so the page still says what the dish could have been. The cheddar, which has no amount of its own, keeps the amount it had on the line as written, 250 g, scaled to 375 g: `chooseOption` fixes the other alternatives at the original line's amount before the line changes food, so choosing 300 g of ricotta does not make the cheddar 300 g too. The steps do not change: they say "the cheese" or "the mozzarella" as written (row 198).

### Step 5: the per-cup substitute

The cream line's substitute is "¾ cup milk and 60 g butter per 1 cup". To say how much milk replaces 450 ml of cream, garnish has to know how many cups 450 ml is. The seeded cup carries a standard link, 1 cup is 250 ml (row 239), so a fresh database can: cream has no conversions of its own, and the unit's link is the fallback.

```
serves 4 (300 ml cream = 1.2 cups):  or ⅞ cup milk and 72 g butter
serves 6 (450 ml cream = 1.8 cups):  or 1⅓ cups milk and 108 g butter
```

This is `alternativeAt` in `alternatives.ts`: the items are multiplied by (the line's amount in the basis unit) ÷ (the basis). The ⅞ is 0.9 cups rounded to the nearest fraction a cup is shown in (section 7). Where nothing relates the two units (a line in grams against a basis in cups, with no conversion on the food), the page shows the substitute as written, with its basis: "… per 1 cup".

### Step 6: to the shopping list, from the page

The cook presses **Add to shopping list** on the ricotta lasagne at 6. The sheet lists every line already scaled and chosen, each ticked. Under the ragù line is **Add Ragù's ingredients instead**. Pressing it fetches the ragù from the server at the servings the hint gave, `getRecipe({ slug: "ragu", servings: 4.5 })`:

```
Ragù, serves 4.5 (yield 1125 g)
  375 g beef mince
  0.75 onion, finely diced
  1½ cloves garlic
  ¾ can canned tomatoes
  93.75 ml red wine
  ¾–1½ tsp dried oregano
  1 bay leaf  [fixed]
```

The sheet then builds the additions (`additionsForWithSubRecipes` in `src/domain/shopping/shopping/additions.ts`). Each line goes in with **the upper end of a range**, so the oregano is bought at 1½ tsp and the parmesan at 3 cups and the household does not run short (row 220). Each is stamped with where it came from and at what size ("Ragù, serves 4.5"; "Lasagne, serves 6"):

```
from Ragù @4.5:    375 g beef mince · 0.75 onion · 1.5 clove garlic · 0.75 can canned tomatoes
                   93.75 ml red wine · 1.5 tsp dried oregano · 1 bay leaf (fixed)
from Lasagne @6:   375 g lasagne sheet · 450 g ricotta · 450 ml pure cream · 3 cup parmesan
                   1 tbsp butter (fixed)
```

The list already held "500 g beef mince", "2 onions" and "1 kg ricotta". The merge (`mergeIntoList`, explained in [shopping.md](shopping.md)) touched twelve lines:

```
500 g beef mince  + 375 g   → 875 g beef mince
2 onions          + 0.75    → 2.75 onions        reads "3 onions"
1 kg ricotta      + 450 g   → 1.45 kg ricotta
everything else               a new line each
```

The ricotta merged because the seeded kilogram is 1000 grams, and the 450 g landed in the line's own unit. The onions are stored as 2.75 and read "3 onions", since a count is bought whole (row 250). The bay leaf and the butter for the dish are fixed, which stops them scaling but not merging; here nothing else wanted them, so each is a line of its own.

### Step 7: to the shopping list, from the plan

Plan's **Add this week to the shopping list** (`addPlanWeekToShopping` in `src/api/rpc/plan.ts`, `addWeekToShopping` in `src/server/plan/shopping.ts`) does the same work on the server for every entry: the recipe made with the entry's choices, then scaled to the entry's servings, then every sub-recipe row swapped for the child's own ingredients at the servings its amount asks for (row 249), then merged. On an empty list the three lasagnes touched fourteen lines, as the list reads them:

```
1.13 kg beef mince        ← Mon 7 Dec 375 g · Thu 10 Dec 375 g · Sat 12 Dec 375 g   (1125 g stored)
3 onions                  ← 0.75 each                                                (2.25 stored)
4½ cloves garlic
2¼ cans canned tomatoes
281.25 ml red wine
4½ tsp dried oregano
3 bay leaves              ← fixed, one a ragù, summed
1.13 kg lasagne sheets
375 g mozzarella          ← Mon only
1.35 l pure cream
9 cups parmesan
3 tbsp butter             ← fixed, one tablespoon a lasagne, summed
450 g ricotta             ← Thu only
375 g cheddar             ← Sat only
```

Each entry bought its own cheese, so the rotation reaches the shop. The ragù arrives as what goes into it, 4.5 servings' worth a lasagne, because a week is shopped to cook it and "1125 g ragù" is not on a shelf. A row whose amount cannot be related to the child's yield stays one line, bought as its food. The fixed butter and bay leaves merge into one line each, as Cooklang's list sums them (row 250). Each entry is stamped as on the list, so pressing the button again adds nothing unless **Add again** is pressed (see [shopping.md](shopping.md#adding-a-week-from-the-plan)).

---

## 4. The variations

### Scaling down and to odd sizes

The control steps in whole servings and never below 1 (`nextServings`): from 4.5, **+** goes to 5 and **−** to 4. Any positive number can be typed into its popover. At 5 the lasagne reads "937.5 g Ragù" and "1¼–2½ cups parmesan"; at 3 it reads "562.5 g Ragù" and "¾–1½ cups parmesan". **Reset** removes `?servings=` and returns to the stored size.

### A recipe with no servings

A recipe stored with 0 servings has nothing to divide by. The page shows "Servings not set" in place of the control, `scaledForServings` returns the document unchanged, and `getRecipe` with `servings` returns it as stored rather than failing. A sub-recipe with no servings or no yield gets the link and no hint.

### A sub-recipe line in a different unit

The hint needs the line's amount in the child's yield unit. "3 cups ragù" against a ragù that yields grams has no hint, because nothing relates cups of ragù to grams. Recording "1 cup = 250 g" on the food Ragù gives 750 g, and the hint returns: "Make 3 servings". A line in kilograms against a yield in grams does get its hint, through the seeded kilogram's link to 1000 g. The link stays either way, because knowing where the ragù comes from is most of its value (row 70).

Two lines with no unit relate to each other ("2 pastry cases" against "makes 4"); a line with a unit against a yield with none relates to nothing.

### A range on a sub-recipe line

A ranged line, "1–2 cups stock" made by a stock recipe, is sized at its upper end, as the shopping list buys it.

### The child changes

The hint is computed every time the page loads, never stored. Changing the ragù's yield from 1500 g to 2000 g turned the lasagne's hint (at 4 servings) from "Make 3 servings" to "Make 2.25 servings" with no change to the lasagne. That is what "a parent follows its child live" means (row 130).

### A choice that names nothing

A choice whose food is not one of the line's plan picks, or whose ingredient id no longer exists, is ignored and the line keeps its own food. An ordinary edit keeps each line's id (the save deletes the rows and re-inserts them under the ids the editor sends back), so a planned choice survives it. Deleting the line, or replacing it with a new one, leaves the choice naming nothing, and the entry falls back to the line's own food. Choosing a food that is no longer a plan pick for the line does the same.

### The cooking assistant and the MCP connector

The cooking assistant sees the recipe the way the cook does: tonight's changes, then the choices, then the servings (`src/api/rpc/cookingAssistant.ts`). The MCP connector's `add_to_shopping_list` scales to the servings it is given and takes `choose`, the options to make the recipe with by food name (from `get_recipe`'s `options`; a name that is no line's option is refused). It does not expand sub-recipes, so a sub-recipe is bought as its food; a recipe with no servings recorded is added as written, with a note saying so. Its `add_to_meal_plan` applies the rotation and the recipe's own servings, as the app's plan does, and `add_plan_to_shopping_list` is the app's week button, sub-recipes expanded.

---

## 5. What is stored and what is computed

| Thing | Stored? | Where |
|---|---|---|
| The recipe's servings and yield | Yes | `recipe.servings`, `yield_quantity`, `yield_unit_id`, `yield_text` |
| Each line's amount, upper bound and fixed flag | Yes, at the recipe's own size | `ingredient.quantity`, `quantity_max`, `fixed` |
| A food's recipe | Yes | `food.recipe_id` |
| A line's alternatives | Yes, at the recipe's own size | `alternative`, `alternative_item` |
| Conversions | Yes | `food_conversion`, `unit.standard_quantity` / `standard_unit_id` |
| A plan entry's servings and choices | Yes | `meal_plan_entry.servings`, `meal_plan_entry.choices` (JSON) |
| A cooking session's servings and choices | Yes, while cooking | `cook_session` |
| Scaled amounts | **Never** | Computed per screen (row 15) |
| A sub-recipe's servings | **Never** | Computed by `subRecipeScale` (row 70) |
| An alternative at the line's amount | **Never** | Computed by `alternativeAt` |
| The recipe made with a choice | **Never** | Computed by `withChoices` |
| What went on the shopping list | Yes, once added | `shopping_item` and its sources, which keep the servings each was added at |
| Which plan entries went on the list | Yes | `meal_plan_entry.added_to_list_at`, so a week adds each entry once |

Choices are JSON rather than a table because a recipe save deletes and re-inserts the recipe's rows, so a foreign key from a choices table into them would be wiped by every save, even though the rows come back under the same ids (row 199). The cost is the one in section 4: a choice can outlive the row it named, and is then ignored.

---

## 6. What can go wrong

| Symptom | Why |
|---|---|
| A sub-recipe line has a link but no "Make N servings" | The line's unit and the child's yield unit cannot be related, the line has no amount, or the child has no yield or no servings. Add a conversion on the food, or a yield on the child. |
| A per-cup substitute reads "… per 1 cup" instead of an amount | The line's unit cannot be put in the substitute's basis unit. Add a conversion on the line's food. |
| The same food appears twice on the shopping list | The two amounts are in units nothing relates (cups and grams with no food conversion), one has no amount, or the first line was ticked. |
| "0.75 onion", "93.75 ml red wine" on the page | A count with no unit, and a unit set to decimals, are shown as decimals rather than rounded or fractioned (section 7). The shopping list rounds the onion up to 1. |
| A planned entry shows the line's own food although a choice was made | The line was deleted or replaced since, or the chosen food is no longer one of its plan picks; the choice no longer applies. |
| The child is fetched at "4.5 servings" | Sub-recipe servings are exact, not rounded to whole servings; the link carries them to two decimal places. |

---

## 7. How amounts are displayed

Amounts are stored as decimal numbers (row 16), and every scaled amount is a decimal too. Turning one into text is `formatQuantity` and `formatAmount` in `src/domain/recipes/ingredient/format.ts`, and the unit decides how:

- **A unit with fractions on** (teaspoon, tablespoon, cup, pinch, piece, slice, clove, can and bunch, as seeded) is shown as a whole number and a fraction glyph: 1.5 → "1½", 0.75 → "¾". The fraction snaps to the nearest of eighteen glyphs, from ⅒ to ⅞, or to the whole number when that is closer, so 0.9 shows as "⅞" and 2.96 as "3". An amount too small for any glyph falls back to decimals rather than showing nothing.
- **A unit with fractions off** (gram, kilogram, millilitre, litre, ounce, pound) and **a line with no unit at all** are shown as decimals to two places with trailing zeros dropped: "937.5", "93.75", "0.75".
- **A range** is "low–high" with an en dash, and collapses to one number when both ends read the same once rounded.
- **Plurals** follow the amount, a range's upper end deciding: "1 onion", "2.75 onions", "1–2 limes".

Nothing on the recipe page rounds to a sensible kitchen quantity: 93.75 ml stays 93.75 ml, and a gram amount past 1000 is not restated in kilograms. Scaling never changes a line's unit. The shopping list alone words an amount for buying (`shoppingAmount`, row 250): a count with no unit rounds up to a whole one, and 1000 or more of a unit steps up to the unit whose standard link is exactly 1000 of it (1125 g reads 1.13 kg). Rounding happens only on the way to the screen; the next step always multiplies the exact number. Whether a unit shows fractions is a switch per unit in Settings › Units.

---

## 8. Limits

- **One level of sub-recipe.** The shopping sheet and a planned week expand the ragù into its ingredients, but if the ragù itself used a stock recipe, the stock would arrive as a line of stock, not as bones and vegetables. Nothing recurses, so nothing guards against a recipe that uses itself (row 130).
- **The parent never folds the child in.** The ragù's lines and steps do not appear on the lasagne's page; the link opens the ragù's own page (row 70).
- **Unit-to-unit conversions are the metric ones.** The seeded units link kilograms, ounces and pounds to grams, and litres, teaspoons, tablespoons (20 ml, Australian) and cups (250 ml) to millilitres; Settings › Units' Standard field sets or clears one. A volume and a weight are related only by a food's own conversions (Settings › Foods).
- **Steps do not change with a choice.** Choosing ricotta changes the ingredient line only (row 198).
- **A plan pick is one food.** "Milk and lemon juice for buttermilk" can be an alternative, but not one the plan chooses.
- **Times and temperatures never scale**, nor does anything written in a step's text or a line's note.
- **Scaling is linear.** Doubling a recipe doubles every non-fixed amount, salt and baking powder included. The `=` mark is the household's way to say otherwise for a line.

---

## 9. Map of the code

```
src/domain/recipes/recipe/
  scale.ts              scaleRecipe, scaledForServings, nextServings: the one scaling function
  subRecipe.ts          subRecipeScale, subRecipeHint, subRecipeMap
  alternatives.ts       alternativeAt, alternativeText: an alternative at the line's amount
  choices.ts            withChoices, chooseOption, rotateChoices, choiceRows, choiceNames
  mergeIngredients.ts   the page's "One list" view: same food and unit summed across parts
  recipe.ts             the zod schema: quantity, quantityMax, fixed, alternatives
src/domain/recipes/reference/convert.ts   convert: a food's conversions, then a unit's standard link
src/domain/recipes/ingredient/format.ts   formatQuantity, formatRange, formatAmount: fractions and decimals

src/domain/recipes/routes/recipeIndex.ts  ?servings= and ?choices= on the recipe page
src/domain/recipes/pages/RecipePage.tsx    withChoices, then scaledForServings, in the browser
src/domain/recipes/components/recipe/
  ScaleControl.tsx      − / chip / + / Reset
  IngredientRow.tsx     the scaled amount, "fixed", the "or …" lines, the sub-recipe link and hint

src/api/rpc/recipes.ts      getRecipe({ slug, servings }), subRecipesOf
src/api/rpc/plan.ts         addPlanEntry (with rotation), addPlanWeekToShopping
src/server/plan/choices.ts  withRotatedChoices: a new entry's choices
src/server/plan/servings.ts withDefaultServings: a new entry's servings, the recipe's own unless given
src/server/plan/shopping.ts addWeekToShopping: the week, each entry once, sub-recipes expanded

src/components/shopping/AddToShoppingSheetContent.tsx   the sheet; fetches a child at its servings
src/domain/shopping/shopping/additions.ts, subRecipe.ts  additions, the upper bound, the sub-recipe swap
src/domain/shopping/shopping/merge.ts                    mergeIntoList
src/domain/shopping/shopping/groups.ts                   shoppingAmount: how the list words an amount
src/domain/plan/plan/week.ts                             planWeekAdditions

src/domain/recipes/reference/units.ts      DEFAULT_UNITS, with their standard links
src/db/migrations/030_alternative.sql, 036_ingredient_quantity_max.sql, 039_unit_standard_links.sql
```

The tests that pin this down are `test/domain/recipes/recipe/scale.test.ts`, `subRecipe.test.ts`, `choices.test.ts` and `test/domain/shopping/shopping/shopping.test.ts`, with `test/api/rpc/plan.test.ts` for the week's route and `e2e/alternatives.spec.ts` for alternatives in the browser.
