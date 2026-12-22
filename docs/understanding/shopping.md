# How the shopping list adds up

Why does the list say "6½ cloves garlic" on one line but put the onions on two? The household has one shopping list, and when a recipe asks for something already on it, Garnish adds the amount to the line that's there, as long as the food is the same and the units convert. Each line remembers every dish that asked for it.

## Two recipes on one list

A beef ragù written for 4 is added from its page at 6 servings, then a French onion soup written for 4 is added at 4. Both want onions, garlic, beef stock and olive oil. The amounts below are worked out by hand for a fresh database with Garnish's starter foods, units, aisles and pack sizes; no test runs this pair.

The recipe page's **Add to shopping list** sheet lists every row at the servings the page shows, each ticked, so the cook can untick what's already in the cupboard. A food the list will leave out is marked "in the house". At 6 servings the ragù sends 3 onions, 4½ cloves of garlic, 750 g beef mince, 3 cans of tomatoes, 3 tbsp olive oil, 450 ml beef stock, and salt and pepper. The list is empty, so all seven become new lines and the toast says "7 items added".

The soup then sends 50 g butter, 1 kg onions, 2 cloves of garlic, 1 l beef stock, 1 tbsp olive oil and half a baguette. The toast says "6 items added": three lines topped up and three new. It counts lines touched, not rows sent. The list is now:

```
Fruit & veg
  [ ] 3 onions                            Beef ragù
  [ ] 6½ cloves garlic                    Beef ragù 4½ cloves · French onion soup 2 cloves
  [ ] 1 kg onions                         French onion soup
Bakery
  [ ] 1 baguette                          French onion soup
Butcher
  [ ] 750 g beef mince                    Beef ragù
Dairy & eggs
  [ ] 50 g butter → 1 × 250 g             French onion soup
Pantry
  [ ] 3 cans canned tomatoes              Beef ragù
  [ ] 1.45 l beef stock → 1 × 1 l + 1 × 500 ml
                                          Beef ragù 450 ml · French onion soup 1 l

Assumed in the house: olive oil, salt and pepper
```

## Why are the onions on two lines?

An addition joins a line only when all of these hold:

- It names a food. Text, whether typed into the box or a recipe row Garnish couldn't match to a food, always becomes a line of its own and is never compared with other text.
- It has an amount. "Salt and pepper" has none, so there's nothing to add up.
- The line already there is the same food and isn't ticked.
- The two units are the same, or one converts to the other through the food's own conversions or a unit's standard link. The starter units link kilograms to grams, litres to millilitres, and teaspoons, tablespoons and cups to millilitres.

"3 onions" is a count and "1 kg onions" is a weight. Nothing converts one to the other, so they stay two lines. Cups of flour and grams of flour join only once the food has a conversion in **Settings › Foods**.

The garlic joined because both recipes counted cloves. The stock joined across units: 1 l converts to 1000 ml and lands in the existing line's unit, so the line holds 1450 ml. Each dish keeps its own share in its own words, "450 ml" and "1 l". When two new lines meet in the same batch, the metric unit wins.

A ticked line is in the trolley, so it isn't topped up, with [one exception](#why-arent-olive-oil-and-salt-on-the-list). Garlic added after the first lot was ticked starts a fresh line to buy. A recipe added twice from its page tops everything up twice, because nothing checks for that. A planned week is different, as [below](#what-happens-when-a-whole-week-goes-on-the-list) explains.

A fixed amount, one marked not to scale with servings, still adds up like any other. Three lasagnes that each want 1 tbsp butter for the dish want 3 tbsp.

## Why does the list say 1.45 l and "1 baguette"?

The list stores exact amounts and rounds only what it shows ([Each fact has one home](../design/principles.md)). Two rules change the words:

- A count with no unit is bought whole, so it rounds up. The half baguette is stored as 0.5 and reads "1 baguette", and the soup's share under it still says ½.
- An amount that reaches a thousand of its unit is said in the larger unit, when that unit's standard link is exactly 1000. 1450 ml reads "1.45 l". That's the only step it takes: 750 ml never becomes cups.

The arrow is a pack count, worked out each time the list is drawn from the sizes a food is sold in (its **Sold in** field in Settings › Foods). Garnish picks the packs that leave least over, then the fewest. Stock comes in 500 ml and 1 l. For 1450 ml, one of each leaves 50 ml over in two packs, and three 500 ml cartons leave the same 50 ml in three. A line gets no arrow when its food has no sizes (the baguette), when no size converts to its unit, or when the arrow would only repeat the line. The tomatoes are sold as "1 can", so "3 cans → 3 cans" is left off. A food assumed to be in the house is not a line, so it has no arrow until it is pulled back.

Because the line keeps the exact need, rounding never affects what merges.

## Why aren't olive oil and salt on the list?

Because Garnish assumes they're in the house. A jar of cumin covers months of recipes, and a list that names it every time a recipe uses it stops being read. So a food can be given a **check-in**: how long after it was last got the list goes on assuming it's there.

A check-in is set on the food, in **Settings › Foods**: 2 weeks, 1 month, 3 months, 6 months or Never. A food with none is listed every time, which is right for fresh food. Garnish starts with a dozen staples set to Never, among them salt, pepper, olive oil, sugar and water ([the full list](../reference/plan-and-shop.md#shopping-list)), and gives a length to the foods where one jar plainly covers many recipes: 6 months for spices, 3 for sauces. The rest have none, including those that could go either way, such as butter, rice and flour. Change any of them in Settings › Foods.

The clock starts when the food is got. Ticking its line off the list is getting it, whether that was in the shop or at home because it was in the cupboard already. Settings › Foods also has **I have this now**, for a cupboard that was full before Garnish knew any dates. The food's row there says where it stands: "check in after 6 months · next 14 June".

Until that date, a recipe that needs the food still sends it to the list, and the list leaves it out. It's named in one line under the list, **Assumed in the house**, with nothing to tick and no place in the count. From that date it arrives as an ordinary line again, with a note: "last bought 7 months ago". That line is the check-in. Nothing asks and nothing notifies. If the jar is still half full, tick the line and the six months start again.

Garnish knows a date and never an amount, so it can't see that the jar is nearly empty. Tapping a name in the assumed line pulls it onto the list as a line to buy, with the amount and the dishes it was for. A food that runs out with no recipe asking for it is typed into the box like anything else.

A food with no check-in that was never ticked is listed as before, so a new check-in hides nothing until the food is next got.

An assumed food joins lines the way an ordinary one doesn't. If an unticked line of the food is on the list, it joins that. Otherwise it joins the food's ticked line, assumed or in the trolley, and if there is neither it starts a new assumed line. That's why the soup's tablespoon of olive oil joined the ragù's assumed one.

**Clear the trolley** removes the assumed lines along with everything ticked, and counts only what was in the trolley. The next recipe that uses olive oil names it under the list again.

### What if a line was ticked by mistake?

Untick it. The food's date goes back to what it was before the tick, so a slip of the thumb doesn't hide the food for six months.

## In what order is the list?

By the food's aisle, in the aisles' order. The starter set has twelve, in the order an Australian supermarket is walked: Fruit & veg, Bakery, Deli, Butcher, Seafood, Dairy & eggs, Pantry, Baking, Spices, International, Drinks, Freezer. Empty aisles are skipped. Lines with no aisle go last under **Other**, which includes every typed line, since typed text has no food. Within an aisle, lines keep the order they were added. Nothing reorders lines by hand.

**Settings › Aisles** reorders and renames aisles, and Settings › Foods moves a food to another aisle. The list reads the aisle through the food each time it's drawn, so a change shows on the existing list at once.

## Who asked for each line?

Each dish under a line is a copy of the recipe's name, with the servings and amount it contributed. A renamed or deleted recipe still reads correctly there. The name links to the recipe while the recipe exists. A line made from a planned meal also names its day, so the same recipe added from its page and from Monday's plan counts as two dishes.

## What happens when a whole week goes on the list?

**Add this week to the shopping list** is on the Plan page and on an empty shopping list. Plan the week does the same when **Add the week to the shopping list** is ticked. For each recipe on the week's plan, Garnish uses the food the entry chose, scales the recipe to the entry's servings, and swaps a sub-recipe row for the child recipe's own ingredients ([how scaling and sub-recipes work](scaling.md)). The result is merged exactly as above. A text entry such as "Dinner at Mum's" or "Leftovers" adds nothing.

Each meal goes on the list once. Garnish stamps a planned entry when its ingredients go on the list and skips it next time. The stamp is on the plan entry, not the list, because the list forgets a meal once its ticked lines are cleared. Pressed again for the same week, the button says "Nothing added: this week's meals were added before" and offers **Add again**, which adds every meal once more. A meal planned since the last press is added on its own, and the toast says how many meals were already on the list.

Continuing the example: in the shop, the cook ticks the onions, the garlic and the butter, then clears the trolley. Three lines leave the trolley, and the two assumed ones go with them. Then the ragù is planned for Monday 14 December at 2 servings, and the week is added. Seven lines are touched:

```
Fruit & veg
  [ ] 1 kg onions                         French onion soup
  [ ] 1 onion                             Beef ragù Mon
  [ ] 1½ cloves garlic                    Beef ragù Mon
Butcher
  [ ] 1 kg beef mince                     Beef ragù 750 g · Beef ragù Mon 250 g
Pantry
  [ ] 4 cans canned tomatoes              Beef ragù 3 cans · Beef ragù Mon 1 can
  [ ] 1.6 l beef stock → 2 × 1 l          Beef ragù 450 ml · French onion soup 1 l · Beef ragù Mon 150 ml
```

The garlic and the counted onion are new lines because the earlier ones were cleared. The baguette line is left out of this view, and so are the olive oil and the salt and pepper, named under the list again.

## What works without a signal?

On the Shopping page, a tick, an untick, a removal or a typed line goes straight to the server when there's a connection. Without one, the change waits in the browser's storage, applied to the list on screen, and the header counts what's waiting. The queue is sent when the Shopping page is open with a connection: when it opens, when the phone comes back online, and when the app regains focus. A typed line waits under an id the phone gave it, so a tick on it before it reaches the server travels inside the same change.

Everything else needs the connection:

- **Clear the trolley** is greyed out offline. It deletes every line ticked on the server at that moment, which a queued change can't name.
- Adding a recipe or a week needs the server, because the merge runs there, reading and writing the list in one go so another device's tick can't land in between.
- A line added from **Plan, add or find** goes straight to the server and doesn't queue.

### What if another phone changed the list first?

Suppose a phone ticks a line that another phone has already removed. With a connection, the server refuses the tick, the page says "That line is no longer on the list" and reloads it. From the queue, the refused change is dropped and the rest are still sent. Garnish keeps a change that failed for a reason that might pass, such as no network or a server error, along with everything behind it, and tries again next time.

### What happens to waiting changes after a restore?

They're dropped, with a notice, because they name lines the restore replaced. [How Garnish runs](../design/runtime.md#what-if-the-household-restored-a-backup-meanwhile) explains how a phone can tell.

## When the list looks wrong

| You see | Why |
|---|---|
| The same food on two lines | The units don't convert (a count and a weight, or cups and grams without a food conversion), one has no amount, or the first line was already ticked. |
| A food under **Other** | The food has no aisle (set one in Settings › Foods), the line was typed, or the recipe row matched no food. |
| No pack arrow | The food has no sizes, no size converts to the line's unit, or the arrow would repeat the line. |
| Everything doubled | The same recipe was added twice from its page. Only a planned week is added once per meal. |
| A food a recipe needs isn't on the list | It has a check-in that hasn't come round: look under the list, in **Assumed in the house**, and tap its name to buy it. |
| A spice is back on the list | Its check-in came round. The line says when it was last bought. Tick it if there's plenty. |
| The assumed line disappeared | Clear the trolley removes assumed lines too. The next recipe that needs them names them again. |
| A dish under a line isn't a link | Its recipe has been deleted. The copied name stays. |

An assistant connected over [MCP](mcp.md) can read, add to, tick and remove from the same list. Its additions go through the same merge. When it adds one recipe, it never swaps a sub-recipe row for the child's ingredients. When it adds a planned week, it does.

Design · [From a recipe to the shopping list](../design/recipes.md) · [Checks for contributors](../development/checks.md#shopping)
