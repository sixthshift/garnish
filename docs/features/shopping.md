# How the shopping list works

A walkthrough of garnish's shopping list for someone who has to read, run or change it: how a recipe's ingredients become lines, how two recipes that both want onions end up on one line, how the list is laid out in the order you walk the shop, and how lines are ticked and cleared. [reference › Shopping list](../reference/plan-and-shop.md#shopping-list) is the reference, and [decisions.md](../decisions.md) rows 13, 67, 175, 183, 184, 187, 208, 244, 249 and 250 record why it was built this way. This page explains how it works.

Two neighbours cover what this page leaves out. How a tick is sent to the server, and how it waits in a queue when the shop has no signal, is followed end to end in [runtime.md](runtime.md) (sections 4 and 5). How amounts are scaled, and how a sub-recipe line can be swapped for the sub-recipe's own ingredients on the way to the list, is in [scaling.md](scaling.md) (steps 6 and 7).

Each section describes the idea in plain words first and then points to the code. The lists shown below were captured from a real run against a fresh database with the starter foods, units, aisles and pack sizes, with ids left out.

---

## 1. The idea in one paragraph

The household has one shopping list, with no owner. Lines get onto it in three ways: from a recipe's page ("Add to shopping list", at the servings the page shows), from the meal plan ("Add this week to the shopping list"), or typed into the box at the top. When a recipe asks for something already on the list, in the same unit or one garnish knows how to convert (grams and kilograms, millilitres and litres), the amount is **added to the existing line** instead of making a second one, and the line remembers every recipe that asked for it. The list is drawn grouped by **aisle**, in the order the household walks its supermarket, and a line whose food is sold in fixed sizes says how many packs to take ("50 g butter → 1 × 250 g"). Staples the household always has, such as olive oil and salt, arrive already ticked so they are visible without being bought. Ticking a line puts it "in the trolley"; **Clear the trolley** deletes every ticked line.

Everything below is detail on that paragraph.

---

## 2. What is involved

```
  Recipe page                     Plan page / empty list            The box at the top
  "Add to shopping list"          "Add this week…"                  "dishwasher tablets"
        │                                │                                  │
        ▼                                ▼                                  │
  the sheet: tick/untick rows      the server builds every            typed text, not parsed
  (src/components/shopping/)       entry's rows at its servings        │
        │                          (planWeekAdditions)                │
        ▼                                ▼                                  │
  additions: amount, unit, food, where it came from                         │
        │                                │                                  │
        ▼                                ▼                                  ▼
  mergeIntoList(current list, additions)  ──▶  "top up these lines" + "append these lines"
        │   always on the server, read and         │                       │
        │   written in one transaction             ▼                       ▼
        └──────────────────────────────────▶  shopping_item  +  shopping_item_source (SQLite)
                                                   │
                                                   ▼
            the list page: grouped by aisle, packs worked out, dishes named under each line
            phone: one column, meal chips, trolley bar        desktop: aisles in columns, trolley, meals key
```

| In plain words | In the code |
|---|---|
| **A line**: one thing to buy. Either a food with an amount ("6½ cloves garlic") or a line of free text ("dishwasher tablets"). | `shopping_item`, `ShoppingItem` in `src/domain/shopping/shopping/schema.ts` |
| **A source**: one record of who asked for a line. "Beef ragù, serves 6, 4½ cloves". A line has one per recipe that contributed to it. | `shopping_item_source`; the line's `sources` |
| **An addition**: one ingredient on its way to the list, already scaled, with its source attached. Not stored; it is the input to the merge. | `ShoppingAddition` in `merge.ts` |
| **The merge**: deciding, for each addition, whether to top up a line already there or start a new one. | `mergeIntoList` in `src/domain/shopping/shopping/merge.ts` |
| **The add sheet**: the dialog on the recipe page listing every row, each ticked, to untick what you already have. | `src/components/shopping/AddToShoppingSheet*.tsx` |
| **An aisle**: a section of the shop. Each food may belong to one; aisles have a walking order. | `aisle (id, name, position)`, `food.aisle_id` |
| **Pack sizes**: the sizes a food is sold in (butter in 250 g and 500 g). Used only when drawing a line. | `food_pack`, `packsFor` in `packs.ts` |
| **On hand**: a food the household always has. It arrives on the list already ticked. | `food.skip_shopping` (shown as "On hand" in Settings › Foods) |
| **The trolley**: where ticked lines go. On a phone a bar at the foot that opens a sheet; on a desktop a column beside the aisles. | `TrolleySheet.tsx` (phone), `ShoppingStoreWalk.tsx` (desktop) |

There is no list table and no list id anywhere. Mealie has many lists because it has many users and groups; garnish has one household and no logins, so a list id would be a column that only ever held one value (row 67).

---

## 3. Two recipes, end to end

The case: a **Beef ragù** (written for 4) added at **6 servings**, then a **French onion soup** (written for 4) added at 4. Both want onions, garlic, beef stock and olive oil.

The two recipes, as the ingredient reader matched them against the starter foods (food, unit, aisle; "on hand" marked):

```
Beef ragù (serves 4)                                  French onion soup (serves 4)
  2 brown onions, finely chopped   onion, —, Fruit & veg      50 g butter                      butter, gram, Dairy & eggs
  3 cloves garlic, crushed         garlic, clove, Fruit & veg 1 kg brown onions, thinly sliced onion, kilogram, Fruit & veg
  500 g beef mince                 beef mince, gram, Butcher  2 cloves garlic, crushed         garlic, clove, Fruit & veg
  2 cans canned tomatoes           canned tomatoes, can, Pantry 1 l beef stock                 beef stock, litre, Pantry
  2 tbsp olive oil                 olive oil, tbsp, Pantry  (on hand)  1 tbsp olive oil        olive oil, tbsp, Pantry (on hand)
  300 ml beef stock                beef stock, ml, Pantry     ½ baguette                       baguette, —, Bakery
  salt and pepper                  salt and pepper, —, Spices (on hand)
```

### Step 1: the sheet, at 6 servings

On the ragù's page the cook sets the servings to 6 and presses **Add to shopping list**. The sheet opens titled "Add Beef ragù (serves 6)" and lists every row the page shows, already scaled, each ticked. Olive oil and salt and pepper carry a small "on hand" mark. Unticking a row leaves it out. A row with no food and no text is never listed, since there would be nothing to write (`buyable` in `additions.ts`).

The sheet does not scale anything itself. It is handed the recipe exactly as the page shows it, and the page got that from the server (`getRecipe` with `servings: 6`). How scaling works is [scaling.md](scaling.md).

Pressing **Add** turns the ticked rows into additions (`additionsFor`, or `additionsForWithSubRecipes` when a sub-recipe row has been swapped for its ingredients). Each one is stamped with its source: the recipe's id and name, the part's name, and the servings it was added at. A range ("1–2 limes") is bought at its upper end (row 220). These are the seven additions, as captured:

```
3 onion                 servings=6
4.5 clove garlic        servings=6
750 g beef mince        servings=6
3 can canned tomatoes   servings=6
3 tbsp olive oil        servings=6
450 ml beef stock       servings=6
(no amount) salt and pepper  servings=6
```

### Step 2: the merge, the first time

The browser sends the additions to the server in one request, naming each food and unit by id (`addToShoppingList` in `src/lib/shopping.ts`, calling `addMergedShoppingItems`). The server reads the list, runs the merge and writes the result in one transaction (`addMerged` in the repository), so a tick or an add from another device cannot land between the read and the write. The list is empty, so nothing can be topped up and all seven become new lines. Olive oil and salt and pepper are on hand, so they are written already ticked. The toast says **"7 items added"**.

The list, as the aisle view groups it (ticked lines are shown here under Ticked; on screen they are in the trolley):

```
[Fruit & veg]
  [ ] 3 onions                              Beef ragù
  [ ] 4½ cloves garlic                      Beef ragù
[Butcher]
  [ ] 750 g beef mince                      Beef ragù
[Pantry]
  [ ] 3 cans canned tomatoes                Beef ragù
  [ ] 450 ml beef stock → 1 × 500 ml        Beef ragù
[Ticked]
  [x] 3 tbsp olive oil                      Beef ragù
  [x] salt and pepper                       Beef ragù
```

### Step 3: the soup, and what merges

The soup is added at its own 4 servings. This time the list has lines in it, and the merge returns two kinds of work:

```
merges (top up an existing line):
  garlic line      → 6.5    source: French onion soup, 2 cloves, serves 4
  beef stock line  → 1450   source: French onion soup, 1 l, serves 4
  olive oil line   → 4      source: French onion soup, 1 tbsp, serves 4
additions (new lines):
  50 g butter, 1 kg onion, 0.5 baguette
```

The toast says **"6 items added"**: it counts lines touched (three new, three topped up), not rows sent.

The rule the merge applies to each addition (`mergeIntoList`):

1. **No food** (a typed line, or a recipe row the reader found no food in): always a new line of its own text. Text is never compared.
2. **No amount** ("salt, to taste"): always a new line, since there is nothing to add up. A **fixed amount** (Cooklang's `=`, one that does not scale with the servings) merges like any other: three lasagnes that each want "1 tbsp butter, for the dish" want 3 tbsp, as Cooklang's own list sums them (row 250).
3. Otherwise, look for an **unticked line of the same food in a compatible unit**. Compatible means the same unit, or two units that one of the food's own conversions or a unit's standard link connects ("1 l is 1000 ml"). If found, add the amount to it, converted into **that line's** unit, and append the source.
4. If not, and the same batch already made a new line for this food in a compatible unit, add to that.
5. Otherwise start a new line.

Ticked lines are skipped in step 3: something already in the trolley is not topped up, so a second recipe's garlic after the first lot was bought becomes a fresh line to buy. The exception is an **on-hand food**, which looks for an unticked line first, then joins its ticked line, and only then starts a new ticked one (row 175). That is why the soup's tablespoon of olive oil joined the ragù's ticked line.

**Beef stock** merged across units: the seeded litre carries a standard link to 1000 ml (row 239; so do the kilogram, teaspoon, tablespoon, cup, ounce and pound), so "1 l" was added to the 450 ml line as 1000 ml. The two sources keep their own units (450 ml and 1 l).

Two things did **not** merge, and each is the rule doing what it says:

- **Onions.** "3 onions" is a count with no unit; "1 kg onions" is a weight. No conversion relates them, so they are two lines.
- **Salt and pepper** had nothing to merge with.

Where two units are convertible, the merged amount lands in the unit of the line already on the list, because a merge only changes a line's quantity, never its unit: the stock line holds 1450 ml. Between two brand-new lines in one batch, the metric one wins: one recipe asking for "1 l" then "250 ml" of stock gives a line of 1250 ml.

How a line *reads* is worked out as it is drawn (`shoppingAmount` in `groups.ts`), and two rules change the words without changing what is stored (row 250). A count with no unit is bought whole, so it rounds up: the half baguette reads "1 baguette". An amount that reaches a thousand of its unit is said in the unit a thousand of it make, when that unit's standard link is exactly 1000: 1450 ml reads "1.45 l". That is the only step it takes, so 750 ml never becomes cups.

The list after the soup:

```
[Fruit & veg]
  [ ] 3 onions                              Beef ragù
  [ ] 6½ cloves garlic                      Beef ragù 4½ cloves · French onion soup 2 cloves
  [ ] 1 kg onions                           French onion soup
[Bakery]
  [ ] 1 baguette                            French onion soup
[Butcher]
  [ ] 750 g beef mince                      Beef ragù
[Dairy & eggs]
  [ ] 50 g butter → 1 × 250 g               French onion soup
[Pantry]
  [ ] 3 cans canned tomatoes                Beef ragù
  [ ] 1.45 l beef stock → 1 × 1 l + 1 × 500 ml   Beef ragù 450 ml · French onion soup 1 l
[Ticked]
  [x] 4 tbsp olive oil                      Beef ragù 3 tbsp · French onion soup 1 tbsp
  [x] salt and pepper                       Beef ragù
```

The garlic line's sources, as stored:

```json
[{"recipeName":"Beef ragù","partName":"","servings":6,"quantity":4.5,"unit":"clove","planDate":null},
 {"recipeName":"French onion soup","partName":"","servings":4,"quantity":2,"unit":"clove","planDate":null}]
```

The line itself holds only the total, 6.5. Each source holds what it contributed and in which unit, which is how the row can say "Beef ragù 4½ cloves · French onion soup 2 cloves". The recipe's name is a **copy**, not a link, so the row still reads correctly after the recipe is renamed or deleted; `recipe_id` is kept only as a live link and is set to null when the recipe goes (row 67).

### Step 4: the aisles

Each line's group is its food's aisle. The starter set puts some 750 foods into twelve aisles, numbered in the order an Australian supermarket is walked: Fruit & veg, Bakery, Deli, Butcher, Seafood, Dairy & eggs, Pantry, Baking, Spices, International, Drinks, Freezer (row 121). The list draws the aisles in that order (`groupByAisle` in `groups.ts`), skips empty ones, and puts lines with no aisle last under **Other**. Every typed line goes to Other, since typed text has no food and so no aisle. Within an aisle, lines keep the order they were added.

The order and the aisles are the household's to change: Settings › Aisles reorders and renames them, and Settings › Foods moves a food to another aisle. The list reads the food's aisle each time it is drawn, so a change shows on the existing list at once.

### Step 5: packs

"50 g butter → 1 × 250 g" is worked out while drawing, never stored (row 184). The starter pack sizes give about forty common foods their usual Australian sizes; butter has 250 g and 500 g. `packsFor` converts each size into the line's unit, drops any size it cannot convert, and picks the combination that leaves the least over, then the fewest packs. The line itself keeps the exact 50 g, so merging is never affected by rounding.

Three lines in this case show the edges:

- **"3 cans canned tomatoes"** has no arrow. Tinned tomatoes are sold as "1 can" or "400 g"; the 400 g size cannot be converted to cans, so the only size is one can, and "3 cans → 3 cans" would only repeat the line, so the arrow is left off (`packsRepeatNeed`).
- **"1.45 l beef stock → 1 × 1 l + 1 × 500 ml"**. Stock is sold in 500 ml and 1 l; the litre reaches the line's millilitres through its standard link, and three 500 ml cartons would leave the same 50 ml over in more packs. Later in the run, the week's plan topped this line up to 1600 ml and it became "1.6 l beef stock → 2 × 1 l".
- **The olive oil** has no arrow because an on-hand food is not being bought.

A food with no sizes gets no arrow: the half baguette is stored as 0.5 and only reads "1 baguette" because a count is rounded up as it is drawn. Giving baguettes a size (the food's "Sold in" field in Settings › Foods) would add an arrow.

### Step 6: ticking

In the shop the cook ticks the onions (3), the garlic and the butter. On a phone that is a tap on the line, a tap on its box, or a swipe right; on a desktop a click, after which the line slides out of its aisle into the trolley column. A tick is one small write (`tickShoppingItem`, which sets `ticked` and `updated_at`) and is the one kind of write that queues when there is no signal; [runtime.md](runtime.md) follows it through. Then a typed line, "dishwasher tablets", is added from the box at the top.

```
[Fruit & veg]
  [ ] 1 kg onions                           French onion soup
[Bakery]
  [ ] 1 baguette                            French onion soup
[Butcher]
  [ ] 750 g beef mince                      Beef ragù
[Pantry]
  [ ] 3 cans canned tomatoes                Beef ragù
  [ ] 1.45 l beef stock → 1 × 1 l + 1 × 500 ml   Beef ragù 450 ml · French onion soup 1 l
[Other]
  [ ] dishwasher tablets
[Ticked]
  [x] 3 onions                              Beef ragù
  [x] 6½ cloves garlic                      Beef ragù 4½ cloves · French onion soup 2 cloves
  [x] 4 tbsp olive oil                      Beef ragù 3 tbsp · French onion soup 1 tbsp
  [x] salt and pepper                       Beef ragù
  [x] 50 g butter → 1 × 250 g               French onion soup
```

The phone's progress line reads "5 of 11" and the trolley bar "5 in the trolley". Unticking (tapping a line in the trolley) moves it back to its aisle.

### Step 7: clear the trolley

**Clear the trolley** asks first ("Clear 5 ticked items?", "They come off the list for good."), then deletes every ticked line and its sources in one statement (`clearTickedShoppingItems`, which answered `{ removed: 5 }`). The toast says "5 items cleared". The on-hand lines go too: they were ticked, so they count as in the trolley, and the next recipe that uses olive oil puts a fresh ticked line back.

Clearing is refused offline, unlike ticking, because it deletes rows the offline queue cannot name one by one (row 104).

---

## 4. The variations

### Adding a week from the plan

**Add this week to the shopping list** (on the plan page, and on the empty list) asks the server to do the whole job (`addPlanWeekToShopping` in `src/api/rpc/plan.ts`, which calls `addWeekToShopping` in `src/server/plan/shopping.ts`). For every recipe entry in the week it loads the recipe, applies the alternatives the plan chose for it, scales it to the entry's servings, swaps any sub-recipe row for the child's own ingredients at the servings the row's amount asks for, and builds its additions. It then runs the same merge (`addMerged`). A text entry ("Fish and chips out") adds nothing: it is not something to buy.

Each meal goes on the list **once** (row 249). An entry added is stamped (`meal_plan_entry.added_to_list_at`), and pressing the button again skips it, so a week added twice does not buy everything twice; the stamp is on the entry rather than the list because the list forgets, once its ticked lines are cleared. When every meal was added before, the toast says "Nothing added: this week's meals were added before" and offers **Add again**, which sends `again: true` and adds them all once more.

Each source is stamped differently from the recipe page's: the part name is the day ("Mon 7 Dec") and `plan_date` is that day's date. Continuing the case, the ragù planned for Monday 7 December at 2 servings, plus "Fish and chips out" on Wednesday, gave `{ added: 7, meals: 1, skipped: 0 }` and lines such as:

```
  [ ] 1 kg beef mince                       Beef ragù 750 g · Beef ragù Mon 250 g
  [ ] 4 cans canned tomatoes                Beef ragù 3 cans · Beef ragù Mon 1 can
  [ ] 1.6 l beef stock → 2 × 1 l            Beef ragù 450 ml · French onion soup 1 l · Beef ragù Mon 150 ml
  [ ] 1½ cloves garlic                      Beef ragù Mon
```

The same recipe added from its page and from Monday's plan counts as **two dishes**, so the row names both, each with its share. The garlic is a new line because the earlier garlic line had been cleared. The mince line holds 1000 g and reads "1 kg". Nothing was added for the fish and chips. Pressing the button a second time answered `{ added: 0, meals: 0, skipped: 1 }`. How the week is planned is [planning.md](planning.md).

### A typed line

Text typed into the box is stored exactly as typed, with no food, no amount and no aisle. "2 l milk" typed by hand is not read as two litres of milk: it lands under Other, gets no pack size, and never merges with the milk a recipe adds. Typed lines can be added offline; they wait in the same queue as ticks ([runtime.md](runtime.md), decisions.md row 104).

### On-hand foods

The starter foods mark water, salt, black and white pepper, "salt and pepper", white and caster sugar, olive, extra virgin olive, vegetable and canola oil, and ice as on hand. Nothing is kept off the list: an on-hand food is listed, ticked, so the household can untick it the week it runs out (row 175 reversed the earlier rule, which dropped them silently). Settings › Foods has an **On hand** tick box for any food.

### A sub-recipe row

On the recipe page's sheet, a row whose food is made by another recipe ("1 cup ragù") offers "Add Ragù's ingredients instead", which fetches the child at the right servings and sends its rows in place of the one row. That is [scaling.md](scaling.md), step 6. A planned week always makes that swap ([scaling.md](scaling.md), step 7).

### The two layouts

The data and the rules are the same; only the page differs, chosen by width (`useLayout`, rows 206 to 208).

- **Phone** (`src/domain/shopping/components/mobile/ShoppingList.tsx`): progress at the top, the add box, a row of **meal chips** (one per dish, with its photo and how many of its lines are left) that narrow the list to one dish for this visit, then the aisles in one column with each aisle's name held at the top while you scroll through it. Rows are large. A swipe right puts a line in the trolley; a swipe left uncovers a red Delete. Ticked lines leave the aisles for the **trolley bar** at the foot, which opens a sheet listing them, with Clear the trolley at its foot.
- **Desktop** (`src/domain/shopping/components/desktop/ShoppingStoreWalk.tsx`): the aisles flow into newspaper columns across the width, a **trolley column** beside them (a chip above the aisles below about 85rem), and a **meals key** on the right: hovering a dish lights its lines across every aisle, and clicking keeps them lit. Removing a line is a trash icon that shows on the hovered row.

Both draw each line with `ShoppingRow.tsx`: the box, the text (which also ticks), the pack arrow, and under it the dishes it is for, each a link to its recipe while the recipe exists (row 187). There used to be a separate "Meals" view of the list (row 182); the chips and the key replaced it.

### Removing one line

The trash icon (mouse) deletes the line and its sources at once, with no confirmation; on a touch screen the swipe left uncovers Delete and a second press removes it. A remove queues offline like a tick.

### Another device got there first

Two phones in the same shop, or a laptop at home, can both change the list. Three cases are handled:

- **A tick on a line already removed.** Online, the server answers not-found; the page says "That line is no longer on the list" and re-reads the list rather than queuing the tick. From the offline queue, the same refusal drops that one entry and the rest are still sent (`isPermanentRefusal` in `src/lib/outbox.ts`: not-found, or any 4xx but 408 and 429). A network failure or a 5xx is kept and tried again.
- **A restore.** A restore replaces every line, so a queue made before it names lines that no longer exist. The restore bumps a counter in the database (`restore_generation`); the list's loader and each flush read it (`shoppingGeneration`), and the device keeps the number its queue was made under in `localStorage` (`garnish.outbox.generation`). When they differ the queue is dropped, not replayed, and the page says "The list was restored from a backup, so the changes waiting on this device were dropped" (row 244).
- **Settings changes to foods and units.** Merging two foods moves the merged food's lines to the one kept; merging two units moves the lines and their sources; deleting a food turns its lines into plain text in the words they read as ("250 g plain flour"), so a line is never left blank.

### The MCP connector

An assistant connected over MCP can read the list (`get_shopping_list`, which answers each line as id, text and ticked, the text worded as the list draws it), add to it (`add_to_shopping_list`), add a planned week (`add_plan_to_shopping_list`, the app's own button: each meal once, `again` to repeat), tick a line (`tick_shopping_item`) and remove one (`remove_shopping_item`). Adding a recipe goes through the same server-side merge, at the servings asked for; `choose` names the options to make it with, by food name, and a sub-recipe is not expanded. A recipe with no servings recorded is added as written, with a note saying so. Plain lines are appended as typed text. How the connector works is [mcp.md](mcp.md).

---

## 5. What is kept where

| Thing | Where | Notes |
|---|---|---|
| Lines | `shopping_item` (`005_shopping.sql`) | `position` (append order), `food_id`, `unit_id`, `quantity`, `text`, `ticked`, timestamps. A deleted food turns its lines into text; a deleted unit leaves the reference null; a merge moves them. |
| Who asked for each line | `shopping_item_source` (`005`, plus `025_shopping_source_unit_date.sql` for `unit_id` and `plan_date`) | Copied recipe and part names, servings, the amount and unit contributed, the plan day. Deleted with their line. |
| Aisles and their order | `aisle (id, name, position)`, `food.aisle_id` | Read through the food every time the list is drawn. |
| Pack sizes | `food_pack` (`026_food_pack.sql`) | Read beside the list (`listFoodPacks`), not part of the food document. |
| On hand | `food.skip_shopping` | Seeded, and set in Settings › Foods (`022_on_hand_staples.sql` flagged the staples on older databases). |
| The pack arrow, the dishes under a line, each dish's share, the grouping | Nowhere | Worked out on every draw from the lines, their sources and the foods. |
| Ticks, removes and typed lines made offline | The browser's `localStorage` | Until they are sent; see [runtime.md](runtime.md). Beside them, `garnish.outbox.generation`, the restore generation they were made under. |
| Which planned meals are on the list | `meal_plan_entry.added_to_list_at` | Stamped when the week is added; in a backup. |
| How many restores there have been | `restore_generation` (`040_restore_generation.sql`) | One row; not in a backup. |
| The chosen meal chip or pinned dish | React state only | Forgotten when the page is left; the list opens on All. |

The lines, their sources, the aisles, the pack sizes and the on-hand flags are all in a backup ([reference › Backup](../reference/backup.md)).

---

## 6. What can go wrong

| You see | Why |
|---|---|
| The same food on two lines | The two amounts are in units nothing relates (a count and a weight; cups and grams without a food conversion), one of them has no amount, or the first line was already ticked when the second arrived. |
| A food under **Other** | The food has no aisle (set one in Settings › Foods), or the line was typed, or the recipe row matched no food. |
| No pack arrow | The food has no sizes, none of its sizes converts to the line's unit, the arrow would only repeat the line, or the food is on hand. |
| "1 baguette" when the recipe wanted half | A count with no unit is rounded up as it is drawn; the line still holds 0.5, and the dish's share under it says so. |
| "1450 ml" in the recipe, "1.45 l" on the list | An amount of 1000 or more steps up to the unit a thousand of it make, when that unit's standard link is exactly 1000. |
| Everything doubled | The same recipe was added twice from its page. Nothing checks for that; each add tops the lines up again. A week is different: each meal goes on once. |
| "Nothing added: this week's meals were added before" | The week was added already, and probably shopped and cleared. **Add again** adds it once more. |
| "That line is no longer on the list" | Another device removed or cleared it before the tick or remove arrived. The list is re-read. |
| "The changes waiting on this device were dropped" | The list was restored from a backup while this device had ticks queued; they named lines the restore replaced. |
| Olive oil disappeared | Clear the trolley deletes on-hand lines too, since they are ticked. |
| Clear the trolley greyed out | There is no connection; clearing is never queued. |
| A dish under a line is not a link | Its recipe has been deleted; the copied name is kept. |

---

## 7. Limits

- **One list.** There is no second list for another shop and no per-person list (row 67).
- **No reordering of lines.** A line's `position` is set when it is appended and nothing changes it; the order you see is aisle order, then the order lines were added.
- **No reading of typed lines.** A typed line is never matched to a food.
- **Only metric steps between units.** The seeded units link kilograms to grams, litres to millilitres, and teaspoons, tablespoons and cups to millilitres (Settings › Units, Standard), so those merge. Cups of flour and grams of flour need a food conversion (Settings › Foods).
- **Display rounding is light.** Counts round up and a thousand steps to the next unit; nothing else is rounded to a kitchen quantity.
- **The pack arrow does not know what is left over.** It says what to take, not what you will have spare; nothing tracks the pantry ([intent.md](../intent.md), row 184).
- **Sub-recipes** are expanded one level: from the recipe page's sheet when asked, always from a planned week, never from MCP `add_to_shopping_list`.

---

## 8. Map of the code

```
src/domain/shopping/shopping/        the list's logic, no React
  schema.ts                          a line and its sources, and the write shapes (zod)
  additions.ts                       a recipe's rows as additions; which rows can be bought
  subRecipe.ts                       recipeAdditions, the range's upper bound, the sub-recipe swap
  merge.ts                           mergeIntoList: the merge rule, unit compatibility, on hand
  groups.ts                          groupByAisle, mealsOf (the dishes under a line), shoppingMeals (chips, key),
                                     shoppingAmount and shoppingItemLabel (how a line reads)
  packs.ts                           packsFor, packsLabel, packsRepeatNeed, sizesByFood

src/db/models/shopping/schema.ts, repo.ts   the two tables; list, addMany, mergeInto, mergeMany, addMerged, addMergedInputs, tick, remove, clearTicked
src/db/models/backup/schema.ts, repo.ts     restore_generation and generation()
src/db/models/aisle/                        aisles and their order
src/db/migrations/005_shopping.sql, 022_on_hand_staples.sql, 025_shopping_source_unit_date.sql, 026_food_pack.sql,
  040_restore_generation.sql, 041_plan_entry_added_to_list.sql
src/db/seed/foods.ts, packs.ts              starter aisles, foods (with on hand) and pack sizes

src/api/rpc/shopping.ts              list, add, addMergedShoppingItems, merge, tick, remove, clear ticked, shoppingGeneration
src/api/rpc/plan.ts                  addPlanWeekToShopping
src/server/plan/shopping.ts          addWeekToShopping: the week, once per entry, sub-recipes expanded
src/lib/shopping.ts                  addToShoppingList: one press of the sheet's Add; addedMessage, weekAddedMessage
src/lib/outbox.ts, useOutbox.ts      the offline queue, isPermanentRefusal, the restore generation
src/server/mcp/tools.ts              the five shopping tools

src/components/shopping/             the add sheet and its button (used by the recipe page), the empty list
src/domain/shopping/routes/shopping.ts    /shopping: loads the lines, the pack sizes, the units and the restore generation
src/domain/shopping/pages/ShoppingPage.tsx   the writes, and which of them queue offline
src/domain/shopping/components/
  ShoppingListView.tsx               chooses the phone's or the desktop's list
  ShoppingRow.tsx                    one line: tick, text, packs, dishes, remove, swipes
  AddItemForm.tsx, ClearTickedDialog.tsx
  mobile/ShoppingList.tsx, MealChips.tsx, TrolleySheet.tsx
  desktop/ShoppingStoreWalk.tsx
```

The tests that pin this down are `test/domain/shopping/shopping/shopping.test.ts` and `packs.test.ts` (the merge, grouping and packs), `test/db/shopping.test.ts` (the repository), `test/lib/shopping.test.ts` (one press of Add), `test/api/rpc/plan.test.ts` (the week), the component tests under `test/domain/shopping/components/`, and `e2e/phone-shopping.spec.ts` and `e2e/desktop-shopping.spec.ts` in a browser.
