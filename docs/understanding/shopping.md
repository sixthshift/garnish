# How the shopping list adds up

Why does the list say "6½ cloves garlic" on one line but put the onions on two? The household has one shopping list, and when a recipe asks for something already on it, Garnish adds the amount to the line that's there, as long as the ingredient is the same and the units convert. Each line remembers every dish that asked for it.

## Two recipes on one list

A beef ragù written for 4 is added from its page at 6 servings, then a French onion soup written for 4 is added at 4. Both want onions, garlic, beef stock and olive oil. The amounts below are worked out by hand for a fresh database with Garnish's starter ingredients, units, aisles and pack sizes; no test runs this pair.

The recipe page's **Add to shopping list** sheet lists every row at the servings the page shows, each ticked, so the cook can untick what's already in the cupboard. An ingredient the list will leave out is marked "in the house". At 6 servings the ragù sends 3 onions, 4½ cloves of garlic, 750 g beef mince, 3 cans of tomatoes, 3 tbsp olive oil, 450 ml beef stock, and salt and pepper. The list is empty, so all seven become new lines and the toast says "7 items added".

The soup then sends 50 g butter, 1 kg onions, 2 cloves of garlic, 1 l beef stock, 1 tbsp olive oil and half a baguette. The toast says "6 items added": three lines topped up and three new. It counts lines touched, not rows sent. The list is now:

```
Fruit & veg
  [ ] Onions                  3 + 1 kg
  [ ] Garlic                    1 head
Bakery
  [ ] Baguette                       1
Butcher
  [ ] Beef mince                 750 g
Dairy & eggs
  [ ] Butter                     250 g
Pantry
  [ ] Canned tomatoes           3 cans
  [ ] Beef stock          1 l + 500 ml

Check the cupboard
  2 left off, because you have them     (olive oil, salt and pepper)
```

Each ingredient is one line: its name and what to take off the shelf. Pressing the amount shows who asked and for how much, "Beef ragù 4½ cloves" and "French onion soup 2 cloves" behind the garlic, and the way to take the food off the list.

## Why do the onions say "3 + 1 kg"?

Because Garnish stores them as two lines it can't add up, and shows one ingredient once. An addition joins a stored line only when all of these hold:

- It names an ingredient. Text, whether typed into the box or a recipe row Garnish couldn't match to an ingredient, always becomes a line of its own and is never compared with other text.
- It has an amount. "Salt and pepper" has none, so there's nothing to add up.
- The line already there is the same ingredient and isn't ticked.
- The two units are the same, or one converts to the other through the ingredient's own conversions or a unit's standard link. The starter units link kilograms to grams, litres to millilitres, and teaspoons, tablespoons and cups to millilitres.

"3 onions" is a count and "1 kg onions" is a weight. Nothing converts one to the other, so they stay two stored lines. The page gathers them under one name, and one tick ticks both. Cups of flour and grams of flour join only once the ingredient has a conversion in **Settings › Ingredients**.

The garlic joined because both recipes counted cloves. The stock joined across units: 1 l converts to 1000 ml and lands in the existing line's unit, so the line holds 1450 ml. Each dish keeps its own share in its own words, "450 ml" and "1 l". When two new lines meet in the same batch, the metric unit wins.

A ticked line is in the trolley, so it isn't topped up, with [one exception](#why-arent-olive-oil-and-salt-on-the-list). Garlic added after the first lot was ticked starts a fresh line to buy. A recipe added twice from its page tops everything up twice, because nothing checks for that. A planned week is different, as [below](#what-happens-when-a-whole-week-goes-on-the-list) explains.

A fixed amount, one marked not to scale with servings, still adds up like any other. Three lasagnes that each want 1 tbsp butter for the dish want 3 tbsp.

## Why does the list say "1 head" and "1 l + 500 ml"?

The list stores the exact amount the recipes need and rounds only what it shows ([Each fact has one home](../design/principles.md)). What it shows is what you'd pick up.

An ingredient can have sizes, its **Sold in** field in Settings › Ingredients. Garnish picks the packs that leave least over, then the fewest. Stock comes in 500 ml and 1 l. For 1450 ml, one of each leaves 50 ml over in two packs, and three 500 ml cartons leave the same 50 ml in three. A size can also have a name: ten cloves of garlic are called a head, so 6½ cloves is "1 head" and 24 is "3 heads". Garnish starts with names for about 25 ingredients, and they are rough on purpose. A head has about ten cloves and a bunch of thyme about 25 sprigs, which is near enough to know how many to take.

An ingredient with no size its amount can reach is rounded up: 93 g of parmesan reads "100 g", 0.88 kg of chicken wings "900 g", and half a baguette "1". Six cups of rice still reads "6 cups", because nothing says what a cup of rice weighs until the ingredient has a conversion.

Because the line keeps the exact need, rounding never affects what merges, and the amounts behind a line are the recipes' own.

## What are Aisle, Meal and Day?

Three ways to read the same list, each in cards.

- **Aisle** is for walking the shop: what to pick up next.
- **Meal** is what each dinner still needs, with that dinner's own share. An ingredient two dinners share is under both, and ticking it in one ticks it in both.
- **Day** is what's needed soon. Each ingredient is once, under the first day it's needed, with all of it. Garlic wanted tonight and on Saturday is under Today.

### Can a dinner come off the list?

Yes, from its card in Meal: **Take this meal off the list**. Its share comes off every line, and an ingredient only it wanted goes. What's already in the trolley stays, since it's bought. The dinner is then named at the end of Meal, to press if it should go back on, until you leave the page. The plan isn't changed.

When a dinner's day has passed and something of its is still to buy, the page offers to take all such dinners off. It asks rather than doing it, because a dinner that has passed may only have moved.

## Why aren't olive oil and salt on the list?

Because Garnish assumes they're in the house. A jar of cumin covers months of recipes, and a list that names it every time a recipe uses it stops being read. So an ingredient can be given a **check-in**: how long after it was last got the list goes on assuming it's there.

A check-in is set on the ingredient, in **Settings › Ingredients**: 2 weeks, 1 month, 3 months, 6 months or Never. An ingredient with none is listed every time, which is right for fresh ingredient. Garnish starts with a dozen staples set to Never, among them salt, pepper, olive oil, sugar and water ([the full list](../reference/plan-and-shop.md#shopping-list)), and gives a length to the ingredients where one jar plainly covers many recipes: 6 months for spices, 3 for sauces. The rest have none, including those that could go either way, such as butter, rice and flour. Change any of them in Settings › Ingredients.

The clock starts when the ingredient is got. Ticking its line off the list is getting it, whether that was in the shop or at home because it was in the cupboard already. Settings › Ingredients also has **I have this now**, for a cupboard that was full before Garnish knew any dates. The ingredient's row there says where it stands: "check in after 6 months · next 14 June".

Until that date, a recipe that needs the ingredient still sends it to the list, and the list leaves it out. It's counted in the last line of **Check the cupboard**, "2 left off, because you have them", which opens to name them.

From that date, or while an ingredient has a length and no date yet, a recipe that needs it puts it in **Check the cupboard**, with when it was last bought. That's the check-in: a look before the shop, not a line among the shopping. **I'm out** makes it a line to buy, in its aisle. **I have all of these** says the rest are there, which starts their clocks again and leaves them off. Nothing notifies.

Garnish knows a date and never an amount, so it can't see that the jar is nearly empty. **I'm out** is beside the ingredients that were left off too, and brings one back with its amount and the dishes it was for. An ingredient that runs out with no recipe asking for it is typed into the box like anything else.

An assumed ingredient joins lines the way an ordinary one doesn't. If an unticked line of the ingredient is on the list, it joins that. Otherwise it joins the ingredient's ticked line, assumed or in the trolley, and if there is neither it starts a new assumed line. That's why the soup's tablespoon of olive oil joined the ragù's assumed one.

**Clear the trolley** removes the assumed lines along with everything ticked, and counts only what was in the trolley. The next recipe that uses olive oil leaves it off again.

### What if a line was ticked by mistake?

Untick it. The ingredient's date goes back to what it was before the tick, so a slip of the thumb doesn't hide the ingredient for six months.

## In what order is the list?

By the ingredient's aisle, in the aisles' order. The starter set has twelve, in the order an Australian supermarket is walked: Fruit & veg, Bakery, Deli, Butcher, Seafood, Dairy & eggs, Pantry, Baking, Spices, International, Drinks, Freezer. Empty aisles are skipped. Lines with no aisle go last under **Other**, which includes every typed line, since typed text has no ingredient. Within an aisle, lines keep the order they were added. Nothing reorders lines by hand.

**Settings › Aisles** reorders and renames aisles, and Settings › Ingredients moves an ingredient to another aisle. The list reads the aisle through the ingredient each time it's drawn, so a change shows on the existing list at once.

## Who asked for each line?

Press a line's amount. Each dish there is a copy of the recipe's name, with the amount it asked for, as the recipe says it. A sliver of a whole thing, a stock's eighth of a carrot, reads "a little". A renamed or deleted recipe still reads correctly there. The name links to the recipe while the recipe exists. A line made from a planned meal also names its day, so the same recipe added from its page and from Monday's plan counts as two dishes.

## What happens when a whole week goes on the list?

**Add this week to the shopping list** is on the Plan page and on an empty shopping list. Plan the week does the same when **Add the week to the shopping list** is ticked. For each recipe on the week's plan, Garnish uses the ingredient the entry chose, scales the recipe to the entry's servings, and swaps a sub-recipe row for the child recipe's own ingredients ([how scaling and sub-recipes work](scaling.md)). The result is merged exactly as above. A text entry such as "Dinner at Mum's" or "Leftovers" adds nothing.

Each meal goes on the list once. Garnish stamps a planned entry when its ingredients go on the list and skips it next time. The stamp is on the plan entry, not the list, because the list forgets a meal once its ticked lines are cleared. Pressed again for the same week, the button says "Nothing added: this week's meals were added before" and offers **Add again**, which adds every meal once more. A meal planned since the last press is added on its own, and the toast says how many meals were already on the list.

Continuing the example: in the shop, the cook ticks the onions, the garlic and the butter, then clears the trolley. Three lines leave the trolley, and the two assumed ones go with them. Then the ragù is planned for Monday 14 December at 2 servings, and the week is added. Seven lines are touched:

```
Fruit & veg
  [ ] Onions                  1 kg + 1
  [ ] Garlic                    1 head
Butcher
  [ ] Beef mince                  1 kg
Pantry
  [ ] Canned tomatoes           4 cans
  [ ] Beef stock               2 × 1 l
```

The garlic and the counted onion are new lines because the earlier ones were cleared. The baguette line is left out of this view, and so are the olive oil and the salt and pepper, left off again.

## What works without a signal?

On the Shopping page, a tick, an untick, a removal or a typed line goes straight to the server when there's a connection. Without one, the change waits in the browser's storage, applied to the list on screen, and the header counts what's waiting. The queue is sent when the Shopping page is open with a connection: when it opens, when the phone comes back online, and when the app regains focus. A typed line waits under an id the phone gave it, so a tick on it before it reaches the server travels inside the same change.

Everything else needs the connection:

- **Clear the trolley** is greyed out offline. It deletes every line ticked on the server at that moment, which a queued change can't name.
- Taking a meal off the list and **I have all of these** change many lines at once, so they wait too. **I'm out** queues.
- Adding a recipe or a week needs the server, because the merge runs there, reading and writing the list in one go so another device's tick can't land in between.
- A line added from **Plan, add or find** goes straight to the server and doesn't queue.

### What if another phone changed the list first?

Suppose a phone ticks a line that another phone has already removed. With a connection, the server refuses the tick, the page says "That line is no longer on the list" and reloads it. From the queue, the refused change is dropped and the rest are still sent. Garnish keeps a change that failed for a reason that might pass, such as no network or a server error, along with everything behind it, and tries again next time.

### What happens to waiting changes after a restore?

They're dropped, with a notice, because they name lines the restore replaced. [How Garnish runs](../design/runtime.md#what-if-the-household-restored-a-backup-meanwhile) explains how a phone can tell.

## When the list looks wrong

| You see | Why |
|---|---|
| An ingredient says "3 + 1 kg" | The amounts don't convert (a count and a weight, or cups and grams without an ingredient conversion). One tick ticks both. |
| An ingredient is in the trolley and on the list | More was asked for after it was ticked. |
| An ingredient under **Other** | The ingredient has no aisle (set one in Settings › Ingredients), the line was typed, or the recipe row matched no ingredient. |
| An amount in cups, or no pack size | The ingredient has no size its amount can reach. Set one in **Sold in**, in Settings › Ingredients, and give it a name to be told that instead. |
| Everything doubled | The same recipe was added twice from its page. Only a planned week is added once per meal. |
| An ingredient a recipe needs isn't on the list | It has a check-in. Look in **Check the cupboard**, and in the line there that says how many were left off, and press **I'm out** to buy it. |
| A spice is back in Check the cupboard | Its check-in came round. It says when it was last bought. |
| The ingredients left off disappeared | Clear the trolley removes them too. The next recipe that needs them leaves them off again. |
| A dish under a line isn't a link | Its recipe has been deleted. The copied name stays. |

An assistant connected over [MCP](mcp.md) can read, add to, tick and remove from the same list. Its additions go through the same merge. When it adds one recipe, it never swaps a sub-recipe row for the child's ingredients. When it adds a planned week, it does.

Design · [From a recipe to the shopping list](../design/recipes.md) · [Checks for contributors](../development/checks.md#shopping)
