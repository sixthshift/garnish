# From a recipe to the shopping list

A pie can have a filling and a pastry. A heading printed above a few ingredient lines looks fine on a page, but it can't tell the editor which steps travel with the pastry. Garnish gives each part its own ingredients and steps. An ordinary recipe has one unnamed part, so it needs no extra heading and the editor needs only one way to store steps.

Everywhere else Garnish follows Mealie's tables ([Borrow before inventing](principles.md)). Inside a recipe it doesn't. Mealie marks a heading with a flag on an ingredient line, which owns no steps, and parts can't be added to stored recipes later without rebuilding every one, so they were there from the start.

A cook might prepare everything before starting either part. A step can therefore refer to an ingredient anywhere in the same recipe. Moving a step changes where it's read. It needn't change which ingredient it uses.

## When the pastry has a recipe of its own

The household can buy pastry today and write down how to make it tomorrow. The food carries the link to the pastry recipe, so nobody has to edit every pie that uses it. A substitution, on the other hand, belongs to a particular ingredient line. An alternative that works in a pie needn't work everywhere else.

One level covers the recipes the household cooks. The pie follows edits to its pastry. That keeps corrections in one place at the cost of being unable to reproduce an older pie from the parent alone. [Scaling and choices](../understanding/scaling.md) follows the quantities through both recipes.

## Reading an ingredient line

A line becomes a food, an amount and a unit by rules, and every rule runs on every line from every site. A rule written for one site's habit can misread someone else's recipe. A cosmetic flaw costs little by comparison: the note is only shown, it takes a second to edit, and the line as typed is kept beside it. So a new rule has to fix a pattern that gives the wrong amount, unit or food on real lines. The slash amount (`250g / 8oz green beans`) met that bar because it stopped the food being found on lines from many sites. A stray comma at the start of a note doesn't. [Ingredient parsing](../development/checks.md#ingredient-parsing) has the benchmark that measures it.

## When the plan chooses the cheese

A lasagne can take mozzarella one week and ricotta the next. The alternatives belong to the ingredient line, because ricotta suits this lasagne and not every dish that uses mozzarella. The choice belongs to the plan entry, because variety across a week is decided there and the shopping list has to buy what was chosen.

The entry keeps its choices as a small JSON value, line to food, rather than as rows pointing at the lines. Saving a recipe deletes its lines and writes them again under the same ids. A row that pointed at a line would be deleted with it on every save, while a value that names the id still finds the line afterwards. A choice naming a line that has gone is ignored, and the entry falls back to the line's own food.

## The house style as statements

The house style is a list of single sentences so each one can be switched off, reordered or tried alone. The seeded guide has one statement per theme. A finer list proved too granular, and the models followed one sentence on a theme as well as three.

No statement says what must be kept. That job belongs to a fixed line above every house style, which the household can't switch off or reword, and to the check that runs on every rewrite. The household can change its voice freely without being able to weaken what a rewrite must keep ([A recipe keeps what its author said](principles.md)).

The pass has to read well on whichever model the household picks. When every model got a rewrite wrong in the same way, the prompt and the statements were at fault, so switching to a bigger model isn't a fix. A change to a statement or the prompt is tried on two models first ([Trying the AI on real recipes](../development/local.md#trying-the-ai-on-real-recipes)).

## What the shop actually needs

Two dishes each need 150 g of butter. The shop sells 250 g blocks. Rounding each dish first gives a total of 500 g. It happens to buy the right number of blocks, but it loses the fact that another dish could use 200 g without buying a third. Garnish keeps each contribution and rounds the combined amount only for display. A fixed quantity skips serving adjustments. It still contributes once per dish.

Whether quantities can be added sometimes depends on the food. A cup of flour and a cup of sugar have different weights, so the conversion belongs to the food. Without a known conversion the list keeps separate lines. The [shopping walkthrough](../understanding/shopping.md) covers the cases where the units don't agree.

A planned dinner remembers that its ingredients went onto the list. A shopping line is a poor place to remember this because it can combine several dinners and disappear when someone clears the trolley. Two nights serving the same pie are two purchases, while pressing **Add this week** twice should buy each dinner once.

The page is written from the shop's side. Its first design was the recipes' account of themselves, each line followed by every dish that wanted it, and with two weeks planned one line of garlic was a paragraph. In the shop the question is what to pick up next, so a line is a food and an amount to take off the shelf, and the account is one press behind it. The other questions have a slice each: what this dinner still needs, and what can wait.

A food can have a picture, for knowing galangal from ginger at the shelf. It sits behind the amount, not on the row, so the list stays quick to read. The starter pictures come from one AI-generated set, chosen because they look alike and are free to use, and each was looked at beside its food. A food with no right picture has none: a wrong one is worse than a gap. They are ordinary files in the household's own folder, like a recipe's photo, so there is one way to store, replace and back up a picture. The cost is about 6 MB in every backup.

A list that names the cumin every time a recipe uses it stops being read, so a food can have a check-in: after it is got, the list assumes it is in the house for a length the household chose, then lists it again. Mealie stops at an on-hand flag, which is the same idea with one length, forever. Garnish adds the lengths because a jar of spice does run out, and a flag that never lapses leaves the household to remember when.

A check-in is a date and a length, never an amount. Counting what each recipe takes from a pack was turned down: "oil for frying", "salt to taste" and cooking off-recipe make the count drift within weeks, after which the household looks in the cupboard anyway. The household never has to account for the 200 g left in a pack. A length is wrong when the household cooks in phases, and the cost was accepted: a food that returns early costs one tick, and a food that runs out early is the case the household notices without help.

A food whose check-in has come round waits in one card, Check the cupboard, with when it was last bought. It first came back as an ordinary line among the shopping, and there it read as the old clutter: seventeen jars spread over six aisles, each to be ticked at home. Together they are one look in the cupboard and one press. The rule for when stays a date and a length. A count of recipes cooked that tuned itself was more accurate and harder to predict, and it was dropped for a rule the household can read off the food's row.

What the list leaves out is still stored as a line, with its amount and its dishes, and counted at the foot of the cupboard card. The household can pull it back whole, and the list stays a record of what the recipes asked for.
