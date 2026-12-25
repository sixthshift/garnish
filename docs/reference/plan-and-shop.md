# Shopping list, meal plan and planner

Tables, rules, defaults, messages and code locations for the shopping list, the meal plan and the planner. The notebook has its own page, [Notebook](notebook.md). Explanations with a worked example are in [How the shopping list adds up](../understanding/shopping.md) and [How Garnish plans a week](../understanding/planning.md).

## Shopping list

One list for the household: no owner, no list table, no list id. Tables `shopping_item` and `shopping_item_source` (`005_shopping.sql`, `025_shopping_source_unit_date.sql`). Document `src/domain/shopping/shopping/`, repository `src/db/models/shopping/repo.ts`, server functions `src/api/rpc/shopping.ts`.

**A line** is an ingredient line (`definition_id`, optional `unit_id` and `quantity`) or a text line (`text`). `position` is append order over the whole list; nothing reorders lines. `ticked` puts it in the trolley. `updated_at` moves with every change.

**A source** (`shopping_item_source`) is one contributing dish, Mealie's `recipeReferences`: `recipe_id` while the recipe exists, the copied `recipe_name` and `part_name`, `servings`, the `quantity` it contributed in `unit_id` (NULL: the line's own unit), and `plan_date` when a plan day asked for it. Sources are deleted with their line. `recipe_id` goes NULL when the recipe is deleted. The live recipe's slug is read for the link, never stored.

**The merge** (`mergeIntoList`, `src/domain/shopping/shopping/merge.ts`, pure), for each addition:

1. No ingredient: a new line of its own text. Text is never compared.
2. No quantity: a new line.
3. Otherwise, into an unticked line of the same ingredient whose unit converts (`convert`: the ingredient's conversions or a unit's standard link), in that line's unit. A fixed amount merges like any other.
4. Else into a new line of the same batch with the same ingredient and a convertible unit. Between two new lines, the metric unit wins.
5. Else a new line.

A ticked line is never merged into, except by an ingredient assumed to be in the house when the merge runs (`assumedAt`): it joins an unticked line of its ingredient if there is one, otherwise its ingredient's ticked line, and otherwise starts a new line that is ticked and `assumed`. The seeded units' standard links join g and kg, ml and l, and tsp, tbsp and cup through ml. A range is bought at its upper bound.

**Where the merge runs.** Always on the server. The repository's `addMerged` reads the list, merges and writes in one transaction. The recipe page's sheet sends additions by ids (`addToShoppingList` in `src/lib/shopping.ts` → `addMergedShoppingItems` → `addMergedInputs`, each ingredient and unit read afresh). The plan and MCP call `addMerged` directly. The answer counts lines touched (new plus topped up, assumed included), not rows sent. `mergeMany` applies several merges in one transaction, skipping a line that has gone.

**How a line reads** (`shoppingAmount`, `shoppingItemLabel` in `groups.ts`, display only):

- A count with no unit rounds up to whole ("0.75 onion" reads "1 onion").
- An amount of 1000 or more steps up one unit, only to a unit whose standard link is exactly 1000 of it ("1500 g" reads "1.5 kg"; 750 ml never becomes cups).
- MCP `get_shopping_list` words lines the same way.

**Packs**: `definition_pack (id, definition_id, quantity, unit_id, name)` (`026_food_pack.sql`, `052_food_pack_name.sql`), one row per size, `unit_id` NULL for "each", `name` what a shop calls it, singular, or empty. Read beside the ingredients (`listDefinitionPacks`), not on the ingredient document. Edited as **Sold in** in Settings › Ingredients. `packsFor` (`packs.ts`, pure) converts each size to the line's unit, drops a size it can't reach, and picks least over, then fewest packs. With the starter sizes, 600 ml of beef stock (500 ml and 1 l) is 1 l, and 1450 ml is 1 l + 500 ml. A named size is counted by its name, "3 heads". Starter sizes: `STARTER_PACKS` in `src/db/seed/packs.ts`, and the named ones, `STARTER_PACK_NAMES` in `src/db/seed/packNames.ts`.

**What the page draws** (`entries.ts`, pure). `shoppingState` puts every line in one place, gathered by ingredient into entries:

| Place | Lines |
|---|---|
| To buy | Unticked, except those probably in the cupboard |
| Check the cupboard | Unticked, not `wanted`, and the ingredient has a length (`probablyInCupboard`). Never is not a length |
| Left off | `assumed` |
| In the trolley | Ticked and not `assumed`, latest first |

An entry's amount (`entryAmount`) is its packs, or the amount rounded up: g and ml to the next 10 under 100 and the next 50 above, a count to a whole. Lines that come to the same named size are added before rounding, and amounts that don't add up are joined with "+". Behind the amount are the dishes that asked (`entryMeals`), each a link while the recipe exists, and **Remove from the list**. The same recipe from its page and from a plan day is two dishes.

**Slices.** Aisle (`byAisle`): the ingredient's `aisle` in `aisle.position` order, no aisle and typed lines last under Other. Meal (`byMeal`): each dish with its own share, by day, then Not for a meal. Day (`byDay`): each entry once under its first plan day, days gone first as "For meals that have passed", no day last as "Any time". The page opens on Aisle. Starter aisles, in order: `STARTER_AISLES` in `src/db/seed/definitions.ts`.

**Taking meals off** (`takeOffMeals`). By `mealKey`, the recipe and its plan day. Each line to buy or left off loses that dish's sources and their share of the amount (`quantityWithout`; unchanged when the share has no way to the line's unit), and goes when no source is left. A line in the trolley only loses the sources. What came off is returned as additions, which **Taken off** sends back through the merge. The plan entry keeps its added stamp. The page offers it for every dish whose day is before the device's today with a line still to get.

**Check-ins.** `ingredient_definition.check_in` and `ingredient_definition.last_got_at`, set in Settings › Ingredients and nowhere else (`CheckInField`), logic in `src/domain/recipes/reference/checkIn.ts`.

| Check-in | Stored | The list assumes the ingredient is in the house |
|---|---|---|
| No check-in | NULL | never: it is listed whenever a recipe needs it |
| 2 weeks | `2w` | for 14 days after it was last got |
| 1 month, 3 months, 6 months | `1m`, `3m`, `6m` | for that many calendar months, in UTC, held to the month's last day (31 August and six months is 28 February) |
| Never | `never` | always |

An ingredient with a length and no `last_got_at` is not assumed: the clock starts at its first tick. `last_got_at` is set by a tick on a line of the ingredient (`shopping.tick`, once a line), and by **I have this now**. An untick restores the date from the line's `got_before` once no other line of the ingredient holds one. **I have all of these** (`shopping.have`) sets it for every line in the cupboard, and leaves them off. Removing a ticked line and clearing the trolley leave the date alone. Either a tick or an untick ends a line's `assumed`, and an untick makes it `wanted`: one to buy, not one to check the cupboard for. **I'm out** is an untick.

A line to buy, behind its amount, or in the cupboard, whose ingredient has a length and a date says "last bought today", "yesterday", "N days ago" (under 14 days), "N weeks ago" (under 61 days) or "N months ago" (`lastBoughtNote`). **Clear the trolley** deletes assumed lines with the ticked ones and its count leaves them out.

Starter ingredients set to Never (`onHand: true` in `src/db/seed/definitions.ts`): water, salt, black pepper, white pepper, salt and pepper, white sugar, caster sugar, olive oil, extra virgin olive oil, vegetable oil, canola oil, ice. About 150 more start with a length, set by `src/db/seed/checkIns.ts`: 6 months for spices, dried herbs, vinegars, stock cubes and small baking things such as baking powder and vanilla extract; 3 months for sauces, mustards, jams, brown and icing sugar; 1 month for oats, couscous, quinoa and mayonnaise. Every other ingredient starts with none.

**Typed lines** (the box, MCP `lines`) are stored as text, never parsed.

**Reference changes.** Deleting an ingredient turns each of its lines into text in the words it read as ("250 g plain flour"). Merging ingredients moves lines to the ingredient kept. Merging units moves lines and their sources to the unit kept.

**Offline queue.** What the list queues and what it doesn't, the storage keys, when the queue is sent (from the Shopping page only), which failures keep or drop a change, and what a restore does to it are in [PWA › The queues](pwa.md#the-queues).

**Messages.**

| When | Message |
|---|---|
| A recipe added | "N items added" |
| A week added | "N items added", or "N items added; N meals were already on the list" |
| A week added again | "Nothing added: this week's meals were added before", with **Add again** (`again: true`) |
| A week with nothing to buy | "Nothing planned this week needs buying" |
| A tick, remove or typed line that failed online and was queued | "Saved for when you're back online" (one made offline is queued without a message) |
| A tick or remove on a line another device removed | "That line is no longer on the list" (the list is re-read) |
| Clear the trolley | Confirm "Clear N ticked items?" / "They come off the list for good.", then "N items cleared" |

**MCP** (`src/server/mcp/tools.ts`): `get_shopping_list`, `add_to_shopping_list`, `add_plan_to_shopping_list`, `tick_shopping_item`, `remove_shopping_item`. `add_to_shopping_list` adds a recipe at the servings asked for through the same merge, takes `choose` (ingredient names from `get_recipe`'s `options`; an unknown one is refused), never expands a sub-recipe, and adds a recipe with no servings as written, with a note.

## Notebook

Moved to its own page: [Notebook](notebook.md).

## Meal plan

One plan for the household: no owner, no plan table. **The day is the unit**: a day holds its entries in `position` order, and an entry may name a meal (breakfast, lunch or dinner) but usually doesn't. Table `meal_plan_entry` (`007_plan.sql`; `meal` from `012_planner.sql`; `added_to_list_at` from `041_plan_entry_added_to_list.sql`; `choices` from `029_ingredient_option.sql`). Document `src/domain/plan/plan/`, repository `src/db/models/plan/repo.ts`, server functions `src/api/rpc/plan.ts`.

| Column | |
|---|---|
| `date` | `YYYY-MM-DD`, checked by GLOB. Weeks start on Monday. |
| `position` | Order within the day, not unique. A move rewrites the day's rows in one transaction. |
| `recipe_id` | `ON DELETE SET NULL`: a deleted recipe's entry stays on its day as text. |
| `text` | A plain line ("Dinner at Mum's"), or the recipe's name copied when the entry was added. An entry with neither is refused. |
| `meal` | NULL by default. A label, not a slot: nothing is drawn for an empty lunch. Mealie's `side` is not adopted. |
| `servings` | Every add path (`addPlanEntry`, `replacePlanEntry`, `applyPlanProposal`, MCP `add_to_meal_plan`) runs `withDefaultServings` (`src/server/plan/servings.ts`): the recipe's own unless given, NULL only when the recipe has none. Changed with **Servings…** (`ServingsSheet`). |
| `choices` | A line's id → the id of the ingredient chosen for it, JSON. Every add path runs `withRotatedChoices` (`src/server/plan/choices.ts`): the option least used by the recipe's earlier entries, the row's own ingredient on a tie; entries in one write count each other. The read-only `chosen` (ingredient names of non-default picks) and `choosable` come with it. |
| `added_to_list_at` | When the entry's ingredients went on the shopping list. NULL until then. A replaced entry (Swap on Home) is a new row with none. |

- `week(monday)` answers seven `PlanDay`s, Monday first, empty days included. It nests `recipe` with id, slug, name and image only; a deleted recipe reads back as `recipe: null`. Writes send `recipeId`. Dates are string arithmetic in UTC (`addDays`, `mondayOf`, `weekDates`, `groupByDay`); only `todayIso` reads the local clock.
- `listPlanWeek` and `addPlanWeekToShopping` take the Monday as given and don't normalise it. The routes and MCP `get_meal_plan` normalise with `weekMonday`.
- `replace(id, input)` puts a new entry in the old one's day and position in one transaction (Home's Swap). `addMany` writes in one transaction.
- **Adding a week to the list**: `addPlanWeekToShopping` (`addWeekToShopping` in `src/server/plan/shopping.ts`, shared with MCP `add_plan_to_shopping_list`) adds each recipe entry once. An entry with `added_to_list_at` is skipped unless `again: true`, and every entry added is stamped. Each recipe is made with its choices, scaled to the entry's servings, and its sub-recipes expanded at the servings the row's amount asks for (`subRecipeScale`; one line when the amount can't be related to the child's yield). Sources get `partName = dayLabel(date)` ("Mon 7 Dec") and `planDate`. Text entries add nothing. Answers `{ added, meals, skipped }`: lines touched, entries added, entries skipped.
- **MCP**: `get_meal_plan`, `add_to_meal_plan`, `add_plan_to_shopping_list`, `remove_from_meal_plan`. None runs the planner.

## Planner

The week is planned by the household's rules, with no model. The chooser is `src/domain/plan/planner/` (pure: `choose.ts`, `rule.ts`, `week.ts`, `history.ts`, rules in `rules/`). The rules' table is `plan_rule` (`043_plan_rule.sql`, types widened by `046_plan_rule_more_rules.sql`) behind `src/db/models/planner/repo.ts`. What the chooser reads is `src/server/plan/planInput.ts`. Server functions are in `src/api/rpc/planner.ts`. Settings › Planner is `src/app/features/settings/components/tabs/PlannerTab.tsx`.

### Rules

A rule answers *this recipe on this night, given the rest of the week*. A **must** rule allows or breaks. A **score** rule gives points. A household's must rule carries a penalty, its `params.points`: taken off the total on each night that breaks it, or once times `MustVerdict.times` for a rule about the whole week (nights short, recipes over). *Once a week* is the one absolute rule: weeks are compared on how often they break it before any points (`compareMust`, `choose.ts`). It gives way only when the library has too few distinct dinners for the open nights, and the breakdown then reads **Gave way**. *Not two weeks running* is a penalty rule like the rest.

| Name in Settings | `type` | Kind | Default | Settings |
|---|---|---|---|---|
| Once a week | `once` | absolute: always on, compared before points, no row | — | A recipe once a week, chosen or already standing. Reason "Already on this week". |
| Your week | `template` | penalty | −2000 a night | The template (below). Off: every night planned, any recipe on any night. |
| Not two weeks running | `recent` | penalty | −800 a night | `weeks` (1), `favourites` let back sooner (off). Counts back from the Monday. |
| Not two nights running | `running` | penalty | −500 a night | `layers` (main ingredient). Sunday's dinner sits beside the next Monday. |
| At most so often | `cap` | penalty, per limit | each cuisine at most twice, −500 a night over | `params.limits`, up to 20, each `{layer, values, max, points, enabled}` and its own rule `cap:<i>`. `values` empty: each value on its own. Values named: counted together. `max` 0 only with values ("no bbq"). |
| New recipes | `new` | penalty, week | at most 2, −500 a recipe over | `max` |
| Vegetarian nights | `vegetarian` | penalty, week | off; at least 2, −500 a night short | `nights`. Vegan counts. |
| Bring back what is due | `overdue` | points | 100 when due | Rhythm settings (below). |
| In season | `season` | points | +25 | Southern Hemisphere: summer is December to February. |
| Favourites and high ratings | `liked` | points | favourite +50; rated 4 or more, not a favourite, +25 | |
| Shared fresh ingredient | `shared` | points | +25, once however many nights share it | Ingredients from `FRESH_AISLES` (Fruit & veg, Dairy & eggs, Deli, Bakery). An ingredient in more than a quarter of the library (`COMMON_FOOD_SHARE`) counts for nothing, and so does the same recipe on another night. |
| Rated two or less | `disliked` | points | −100 | Rated 1 or 2. |
| Cook extra before leftovers | `leftovers` | points | +100 | The night before a night off with **A leftovers night** on, a recipe whose servings reach `servings` (6). Read only while the template is on. |

- The defaults above are the `DEFAULT_*` constants in each rule's file under `src/domain/plan/planner/rules/` (`template.ts`, `recent.ts`, `variety.ts`, `counts.ts`, `overdue.ts`, `liked.ts`, `leftovers.ts`), gathered with each rule's switch and position in `DEFAULT_PLAN_RULES` (`rules/index.ts`). Re-check a value there before relying on it.
- Points are whole numbers. A penalty is −2000 to 0 (`penaltySchema`), an extra 0 to 2000 (`pointsSchema`); `MAX_POINTS` is 2000 (`rules/penalty.ts`). Typed with their sign in `PointsField`, saved on Enter or leaving the field.
- One row per type: `plan_rule (type, position, params, enabled, updated_at)`. A type with no row is its default (`DEFAULT_PLAN_RULES`). A row that no longer reads falls back to its default settings, keeping its switch and position (`rulesWithDefaults`). Rows from older releases (a positive `penalty`, a single limit, a night off without the leftovers switch) are upgraded on read. An update must send a type's settings whole. `position` orders the list on screen only.
- Each rule's name is `RULE_NAMES`, a limit's its own line (`ruleNameIn`). `describeRule` says a rule as a sentence.

### Template

Seven days, each planned or a night off. A night off has an optional line written on the plan and a **leftovers** switch. A planned day asks for `weeknight`, `weekend` or `any`, optionally facet values, and optionally `maxMinutes`. `DEFAULT_TEMPLATE`: Monday to Thursday weeknights 45 minutes or less, Friday a weeknight with no limit, Saturday and Sunday weekend. A recipe that hasn't said its week passes either. A recipe with no time passes any limit. A facet a day asks for must be said.

### Overdue

`overduePoints(due) = round(4 × (due ≤ 1 ? due : 1 + ln due)) × 25`, where `due` is the days from last eaten to the week's Monday over the rhythm in days.

| Rhythms gone | 0.5 | 1 | 1.5 | 2 | 3 | 5 | 10 | 20 | 50 |
|---|---|---|---|---|---|---|---|---|---|
| Points | 50 | 100 | 150 | 175 | 200 | 250 | 325 | 400 | 500 |

- The rhythm is the shortest matching `rhythms` entry (a facet value and weeks, "fish every week"), else `weeks`, else auto (`autoWeeks`: dinners over the template's planned nights a week, never under 1). Halved for a favourite when `favouritesTwice` (on), never under a week. The reason text rounds it to whole weeks.
- A recipe never made counts from the day it was added (`recipe.created_at`) on `newWeeks` (2).

### The week

- **Open nights** (`openNights`): from today on, no dinner yet (an entry naming dinner or no meal is the day's dinner), and not a night the template takes off. Only dinner is planned. Recipes are first narrowed to what can be a dinner on its own (`slotPool`: a main, a soup, a salad, or no course said).
- **Standing**: this week's dinners and the week before's.
- **Eaten** (`eatenFrom`): a recipe entry on a day before the later of today and the week's Monday, and every logged cook (Made this). A cook on the same day as its entry is counted once. A year is read (`HISTORY_DAYS`, 365). A recipe's `last_made` covers anything older.
- **Comparing weeks** (`compareWeeks`): fewer breaks of *Once a week*, then the higher total, penalties taken off, then a seal hashed from the Monday and the recipes.
- **The search** (`chooseWeek`): the fussiest night first; each night's recipes best first; a partial week that can't beat those kept is dropped; a penalty is taken off as soon as it's incurred. Capped at `DEFAULT_BUDGET` (300,000 steps). `complete` says whether the first week is proven the best. `weeks: n` keeps the next best, each a different set of recipes.
- `swapChoices` ranks every other recipe for one night with the rest held. `judgeWeek` judges a week as the household left it. `nightChoices` lists every recipe for a night (`NightChoice { recipeId, current, total, elsewhere, breaks }`), those breaking *Once a week* least first, then by the night's points with penalties included.

### Plan the week

- Server functions: `planTheWeek`, `judgePlanWeek`, `swapPlanNight`, `listNightChoices`, `applyPlanProposal`. Route `/plan/fill` (`src/domain/plan/routes/fill.ts`), page `PlanFillPage.tsx`, components `src/domain/plan/components/fill/`.
- **Reasons** come as `PlanReasonView { rule, name, text, tier, broken, points }`. A row shows up to two kept reasons (`reasonLine`) and what broke with its cost ("−800 · Had it 4 days ago", `brokenLine`).
- **Breakdown** (`breakdown`, `NightBreakdown`): broken rules first, then kept must rules, then points, most first. A broken household rule comes from the chooser with `tier: "score"` and its penalty as `points`, so it shows its cost ("−800") and the total includes it: Friday's fish in the worked example totals 50 − 800 = −750, the same figure **Compare all** gives. A line with no points reads **Kept**, or **Gave way** when broken; only *Once a week* can be broken with no points. A phone's sheet (`fill/mobile/NightSheet.tsx`, with Swap); a desktop's panel (`fill/desktop/NightPanel.tsx`), showing the first night until another is chosen.
- **Next best** and **Compare all N** (`NextBest`, `NightCompare`): the first recipe that fits (on no other night, breaking nothing); the full list, the current one marked "On the plan", one on another night marked "On Mon". **Only ones that fit** (on by default) hides those on another night or breaking a rule.
- **Writing** (`applyPlanProposal`): reads every recipe first, then writes the dinners at the run's head count and the template's nights off as dinner lines in one transaction, and removes the week's suggestion. "How many are eating" is kept on the device under `garnish.planner.servings` (default 4).
- Messages: "No recipe can be a dinner yet: a main, a soup or a salad.", "Every night already has something on it.", "Nothing else fits that night", "Couldn't plan the week".

### Planning on its own

Tables (`047_plan_auto.sql`, `048_plan_auto_minute.sql`), neither in a backup:

- `plan_auto`, one row: `enabled` (off), `weekday` 1–7 from Monday (6, Saturday), `hour` (9), `minute` (0), `time_zone` (UTC until saved; the saving device's zone), `last_monday`. A restore keeps it.
- `plan_suggestion`: `monday`, `nights` `[{date, recipeId}]`, `lines` `[{date, text}]`. A restore empties it (`clear` in `src/db/models/backup/repo.ts`; `test/server/backup/backup.test.ts`).

| Piece | Where |
|---|---|
| Schedule, pure: `nextRun`, `previousRun` (on the zone's own clock), `mondayAfter`, `dueWeek` (the week after the last set time, unless planned already or begun) | `src/domain/plan/planner/auto.ts` |
| Clock: `createAutoPlanner` (`arm` runs what is due, then sets one timer for the next run; `planNow(today)` replaces) | `src/server/plan/autoPlan.ts`; instance `autoPlanner.ts`, armed at startup and on every `updateAutoPlan` |
| Notification: title "Next week is planned", body "N dinners suggested by your rules. Have a look before you shop.", tag `planned:<monday>`, opens `/plan/fill?week=<monday>` | `plannedPush`, `plannedNotification` in `src/sw/push.ts` |
| Server functions | `getAutoPlan`, `updateAutoPlan`, `planNextWeekNow`, `getPlanSuggestion` (nights still open and still in the library), `dismissPlanSuggestion` |
| Settings panel **Plan automatically**: **Plan next week on its own**, **Day**, **Time** (5-minute steps), **Plan now** | `src/app/features/settings/components/planner/AutoPlanPanel.tsx` |

A run drops suggestions whose week has begun, marks the week planned, plans it, and keeps and notifies only when there is a dinner. `planTheWeek` puts a suggestion first (`suggested: true`), the rules' other weeks after it. Home shows "Next week is suggested" with **Review**. The Plan page shows "Suggested: …" on each empty night to come, and **Review the suggestion (N)** in place of **Plan the week**.

### Simulator

`bun run plan:simulate [--weeks 12] [--start <monday>] [--backup <file.zip> | --synthetic <size>] [--rules <file.json>] [--budget <steps>]` (`src/server/plan/simulateCli.ts`, `simulate`, `simulationLines`). It plans week after week over the database (read only), a backup or a made-up library, each planned week taken as eaten, and prints the measures of a run. Nothing is written.
