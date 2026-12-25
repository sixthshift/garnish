# Foods, units, aisles and tags

A recipe's `3 spring onions, sliced` points at the household's own food called spring onion, and keeps the line as typed beside it. So renaming a food changes how every recipe using it reads. Merging two foods moves every recipe line and shopping line from one to the other, and keeps the merged-away name as another name of the food that stays, so the next recipe that uses it is read correctly. Throughout, the household's own names win: nothing Garnish adds later overwrites a name the household chose.

Garnish keeps four lists that belong to the household rather than to any one recipe: foods, units, aisles in the order the household walks the shop, and tags. They are edited in **Settings › Foods**, **Units**, **Aisles** and **Tags**.

## What does a food hold?

A food is the thing itself, as the household calls it: "spring onion", "plain flour". Beside its name it holds:

- its plural and its other names (aliases), such as "scallion" for spring onion. An alias is matched exactly, so a countable alias lists both numbers: "green onion" and "green onions".
- its aisle on the shopping list
- its check-in, if it has one: how long after it was last got the shopping list goes on assuming it is in the house ([How the shopping list adds up](shopping.md#why-arent-olive-oil-and-salt-on-the-list))
- the recipe that makes it, if any, which turns a line using it into a sub-recipe link ([Scaling, sub-recipes and choices](scaling.md))
- its conversions, measuring facts about this food only, such as "1 cup of plain flour is 125 g"
- the sizes it is sold in, which the shopping list rounds a line up to
- a library link, the household's correction when the library matches the food to the wrong article

A unit has a name, plural and abbreviation, whether to show it abbreviated, whether amounts show as fractions (½) or decimals (0.5), whether it is a portion that keeps the food singular ("2 slices lemon"), and its standard link, what one of it is in another unit ("1 kg is 1000 g").

Names of foods, units, aisles and tags are unique ignoring case. Names are trimmed on the way in, and an empty one is refused.

## One name, two foods

In New South Wales, spring onions are often sold as "green shallots". The starter `spring onion` answers to "green onion", "scallion" and a few other names, but not to "green shallot".

### An import makes a second food

With no model set up, the household asks an assistant to import a pork san choy bow through the MCP connector's `import_recipe`, which saves with nobody reviewing it. The page lists `1 bunch green shallots, thinly sliced`. The parser finds the unit "bunch", but no food starts with "green shallots". The line reads plainly enough for a save nobody reviews to make a food of it ([how that is decided](ingredients.md#what-if-a-word-isnt-a-unit-or-a-food)), so the import makes "green shallot", plural "green shallots". The import's answer tells the assistant it made a new food. The new food has no other names and no aisle.

The same recipe opened on the import screen with no model would have stopped at **Check** with **Add**, **Pick** and **Keep as text**, and picking "spring onion" there would have avoided the new food. Check doesn't remember the pick, though: picking a food for a line teaches Garnish nothing about the next recipe. Adding the name to the food does, as below.

Whether the line has a unit makes the difference. `4 green shallots, cut into batons` has an amount but no unit, and "green shallots" isn't a food, so the parser drops the first word and tries again ([the backtrack](ingredients.md#what-if-a-word-isnt-a-unit-or-a-food)). "shallots" is a starter food, so the line is read as shallot: no new food, but the wrong one. An unattended save puts "green" in the note and says nothing. Check asks whether "green" is a unit, which is the only hint that something went wrong. With `1 bunch` in front, there's no backtrack and the words become a new food.

### The household notices

- On the shopping list, the san choy bow's line sits under **Other**, after the aisles, because the new food has no aisle.
- Adding a fried rice that uses "3 spring onions" puts a second onion line on the list, because the list merges lines by food and these are two foods.
- In Settings › Foods, both rows show a recipe using them.

### Merge

**Merge into…** in the food's menu (or **Merge** on a desktop) asks which food to merge into: "green shallot will be deleted. Every ingredient and shopping line using it will point at the food you pick below instead, and its name will read as that food from now on." The household picks spring onion. Garnish then makes four changes together:

1. points every ingredient line and shopping line of "green shallot" at "spring onion"
2. points every alternative that offered green shallot at spring onion, and removes any that would now offer spring onion as an alternative to itself
3. deletes "green shallot", which takes its conversions, pack sizes and library link with it
4. adds the words it answered to, "green shallot" and "green shallots", to spring onion's other names, skipping any spring onion already had

If any step fails, none of it happens. The san choy bow still keeps its typed line, `1 bunch green shallots, thinly sliced`, but the recipe page now shows `1 bunch spring onions, thinly sliced`, because the line is written out from the food's own name. The shopping line reads the same way.

### The next import reads the name

Because the merge kept the old name, the next recipe that says "green shallots" is read as spring onion, with or without a unit: `4 green shallots, cut into batons` now matches the alias directly and needs no backtrack. A merge cleans up what already happened and teaches the name for next time.

To teach a name before it arrives, add it as another name of the food by hand: the chips on a phone's food sheet, the **Also called** cell on a desktop, or **Aliases** in the full editor. Add both numbers. The new names also count when the editor suggests which ingredients a step uses, and when the library matches a food to its article.

## Renaming and deleting

Renaming a food changes the food itself, and every recipe that uses it follows. A slaw's `2 tbsp whole-egg mayonnaise` was read as mayonnaise with the note "whole-egg", shown as `2 tbsp mayonnaise, whole-egg`. Rename the food to "whole-egg mayonnaise" and the line would say the words twice: `2 tbsp whole-egg mayonnaise, whole-egg`. So a rename also looks at the first clause of each line's note, up to the first comma. When every word of that clause is in the new name and wasn't in the old one, the clause is removed, and the slaw reads `2 tbsp whole-egg mayonnaise`. A note of "whole-egg, chilled" keeps "chilled". Nothing past the first comma is checked, so a note such as "chilled, whole-egg" keeps its repeated word.

Renaming onto a name another food already has is refused: "A food called kewpie mayonnaise already exists — merge them instead?" From the full editor, the merge then opens with that food offered first. Renaming a tag onto a taken name offers the same merge.

Deleting a food first lists the recipes that use it: "they will keep the ingredient without a food." Those lines become text-only lines that show as typed and no longer scale or merge. A shopping line of the food becomes plain text of the words it showed, so it isn't left blank.

Deleting a unit leaves the lines that used it without a unit, with the typed text still stored. Merging units repoints everything that used the one merged away, including recipe yields, conversions, pack sizes and other units' standard links. It drops only what would double up.

Settings › Units has no **Add**. A new unit arrives only through a recipe, when a person accepts one in the editor or on an import's Check. A save nobody reviews never makes one: `2 large onions, diced` is saved as `2 onions, large, diced`.

## What are the parts of a step called?

Foods and units are the household's words. The words on a method are Garnish's, and they mean the same thing on every recipe:

| Word | What it means |
|---|---|
| **House style** | The one way Garnish prints a method: a line for each thing done, with the heat, the cue and the time in the same order every time. It is built in, and there is nothing to set. |
| **Restyle** | Putting a recipe in the house style. A model does it, Garnish checks it, and you choose whether to save it. |
| **Label** | The short heading of a step, "Sear the beef". |
| **Line** | One thing the cook does, in a step in the house style. In the code it is an action. |
| **Warning** | A note about what not to do, or what to do to stay safe. It has a line of its own with a mark. |
| **Note** | Anything else worth knowing about a line: a tip, why, what to expect, what to do if it goes wrong, what to use instead, another way, or how to store it. It sits under its line. |
| **Supporting line** | The same kind of thing for a step in words, in one place at the foot of the step. |
| **Start ahead** | The banner above the method, from the longest wait of an hour or more that you can walk away from. |
| **You'll need** | Special gear a kitchen might not have. The editor calls the list **Equipment**. |
| **Keeping** | After the last step: how it stores, how long it keeps, how it reheats and how much it makes. |

[House style and restyle](restyle.md) shows them on one recipe.

## How does Garnish convert between units?

Some questions need two units related: does "1 cup flour" merge with "300 g flour" on the shopping list, how many servings of a sub-recipe make "3 cups", how much milk replaces a cup of cream. To answer, Garnish builds a small map for that one food from its own conversions, both ways, plus the standard links of the two units in question, then looks for the shortest route. With "1 cup = 125 g" on plain flour:

| Asked | Answer |
|---|---|
| 2 cups plain flour in g | 250 |
| 300 g plain flour in cups | 2.4, the conversion read backwards |
| 2 cups caster sugar in g | none: the sugar has no conversion of its own |
| 2 cups plain flour in kg | 0.25: cups to grams by the flour, grams to kilograms by the kilogram's link |
| 1 tbsp caster sugar in tsp | 4: both spoons are linked to millilitres |
| 1 tbsp plain flour in g | none |

Why does the last one fail, when the flour knows what a cup weighs? The map for that question holds the flour's conversion (1 cup = 125 g) and the standard links of the two units asked about, tablespoon and gram. The tablespoon's link says 1 tbsp = 20 ml. To reach the flour's cup from millilitres, the map would need the cup's own link (1 cup = 250 ml), but the cup isn't one of the two units asked about, so its link isn't on the map. There's no route from tablespoons to grams, and no answer. A cup of flour and a cup of sugar weigh different amounts, which is why weight and volume are related only through a food's own conversions. The seeded units' standard links are listed in [reference › Seeded units](../reference/data-model.md#seeded-units), and Settings › Units' **Standard** field sets or clears one.

## Aisles and tags

The **Aisles** tab is a drag list. Dropping an aisle saves the whole new order, and the shopping list groups lines by their food's aisle in that order, with foods that have no aisle under **Other** at the end. The tab has **Rename** and **Delete** but no **Add**: a new aisle is made by typing it in a food's **Aisle** field, and it goes at the end. Deleting an aisle leaves its foods with no aisle.

**Tags** follow one naming rule wherever they come in: spaces collapsed, a leading `#` dropped, and the first letter capitalised, so "#one  pot" and "One Pot" are both the tag "One pot". An import never makes a tag. A page's keywords aren't tags, and with a model an import sets only those of the household's own tags that the recipe's words support. Tags are made when a recipe is saved with them from the editor. Merging tags gives every recipe with the old tag the kept one and deletes the old one.

## Where do the starter lists come from?

Every database is given the seeded units and a ready-made list of Australian foods in twelve aisles, drawn from the ingredient lines of recipes on Australian and British sites. Names are what the Australian shelf says, aliases carry the US and UK words, and a compound such as "lemon juice" is a food of its own, so the parser, which takes the longest match, doesn't read it as a lemon.

The seed runs every time the server opens its database, but each batch of seeded data is applied once per database and recorded by name. A food the household merged away or a unit it deleted doesn't come back the next morning. A batch is also careful with what is already there: a starter food is skipped when an existing food already answers to its name, and a correction applies only to a food still as the seed left it. A later change to the starter lists is a new batch, never an edit to an old one.

After that, every way in finds before it makes. A recipe save looks a food up by id and then by name. An import, the connector and the cooking review look a word up by name, plural and alias before creating anything, and "Make this a food" finds an existing food named after the recipe. A recipe write never changes an existing food, unit or aisle. It only points at one. What each caller does with a word it can't find is in [How Garnish reads an ingredient line](ingredients.md#what-if-a-word-isnt-a-unit-or-a-food).

A backup carries the four lists and everything hanging off a food. It doesn't carry the record of which seed batches the database has had, so a restore keeps the current database's record and the starter foods aren't applied again over a restored household ([reference › Backup](../reference/backup.md)).

[Checks for contributors](../development/checks.md#household-vocabulary)
