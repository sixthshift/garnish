# How the meal plan and the planner work

A walkthrough of how a week gets planned in garnish, for someone who has to read, run or change it: what the plan holds, how Plan the week fills a week by the household's own rules, how those rules choose, and how a planned week becomes a shopping list. [reference › Meal plan and Planner](../reference/plan-and-shop.md#meal-plan) is the reference, and [decisions.md](../decisions.md) rows 71, 100, 192, 198, 209, 219, 249, 251, 264 and 265 record why it was built this way. What happens on the list once a week reaches it is in [shopping.md](shopping.md).

Each section describes the idea in plain words first and then points to the code. The planner's examples below were captured from a real run of the planner's own functions (`planWeek`, `swapPlannedNight`, `judgePlannedWeek`, `readiness`) over a small library built for the purpose, and the simulator's from a real run of `bun run plan:simulate`. Long ids and long outputs are cut short, and the cuts are marked.

---

## 1. The idea in one paragraph

The household plans its dinners a week at a time, usually at the weekend for the week ahead. The **plan** is a calendar of days. Each day holds a few **entries**, and an entry is either a recipe ("Beef ragu") or a line of text ("Dinner at Mum's"). Filling a week by hand is seven searches, so garnish has **Plan the week**: one screen that offers a whole week of dinners, which the household changes and then adds in one press. The offer comes from **rules the household sets** in Settings › Planner, and from what it has said about its recipes: what kind of night each day is (the **template**: "Friday is fish", "Thursday is leftovers"), what must not happen ("not two weeks running", "no beef two nights running"), and how often it wants each dish, so that what is most **overdue** comes back first. There is no model in it: the same recipes, plan and rules always give the same week, and every night says why it got its recipe. Once the week is in the plan, one more press puts every planned recipe's ingredients on the shopping list, each line remembering which day asked for it, and each meal going on only once.

Everything below is detail on that paragraph.

---

## 2. What is involved

```
 Settings › Planner                         The recipe page
 the template (a day at a time),            each recipe's facets: course, week
 the rules and their points, what is due,  (weeknight / weekend), cuisine, diet,
 the extras' points                         main ingredient, season; time; favourite
        │                                                │
        ▼                                                ▼
 ┌─────────────────────────────────────────────────────────────────────────────┐
 │ Plan the week  (/plan/fill)                                                  │
 │  planTheWeek: the server reads the library, a year of plan and cooks, and    │
 │  the rules, and the chooser returns the best week and the next best          │
 │  The week ─▶ Ready ─▶ "Add N to the plan"                                    │
 │  Swap (swapPlanNight) · Night off (judgePlanWeek) · Next best week           │
 └───────────────────────────────────┬─────────────────────────────────────────┘
                                     │ applyPlanProposal (one transaction)
                                     ▼
 ┌───────────────────────────┐    ┌──────────────────────────┐    ┌─────────────────────┐
 │ The plan                  │───▶│ The week page (/plan)    │    │ Home: tonight, this │
 │ meal_plan_entry: one row  │    │ add, move, remove, swipe │    │ week, next week     │
 │ per entry, by date        │───▶│ "Add this week to the    │    └─────────────────────┘
 └───────────────────────────┘    │  shopping list"          │
          ▲                       └────────────┬─────────────┘
          │ get / add / remove                 ▼
   MCP connector tools              The shopping list (shopping.md)
```

| What | In plain words | In the code |
|---|---|---|
| **The plan** | One calendar for the household. No owner, no named plans, just entries on days. | `meal_plan_entry` (`007_plan.sql`, `012_planner.sql`); repository `src/db/models/plan/repo.ts`; document `src/domain/plan/plan/` |
| **An entry** | One thing on one day: a recipe, or a line of text. It may say which meal it is and how many it serves. | `planEntrySchema` in `src/domain/plan/plan/schema.ts` |
| **A week** | Seven days, Monday first, empty days included. Every screen reads the plan a week at a time. | `plan.week(monday)`, `listPlanWeek` (`src/api/rpc/plan.ts`) |
| **The week page** | The plan you look at and edit by hand. On a phone, a scrolling list of days; on a desktop, a board of this week and next beside a shelf of recipes. | `/plan`, `src/domain/plan/components/week/` (`mobile/PlanPhone.tsx`, `desktop/PlanBoard.tsx`) |
| **Plan the week** | The two-step screen that fills a week's open nights. | `/plan/fill`, `src/domain/plan/pages/PlanFillPage.tsx`, `src/domain/plan/components/fill/` (`WeekStep.tsx`, `ReadyStep.tsx`, `fill.ts`) |
| **The rules** | What the household has said a good week is: twelve kinds, each on or off with its own settings and its points. | `plan_rule` (`043_plan_rule.sql`), `src/db/models/planner/`, `src/domain/plan/planner/rules/`, Settings › Planner (`src/app/features/settings/components/tabs/PlannerTab.tsx`) |
| **The template** | What each day of the week is: a weeknight or weekend night, maybe one kind of dish, maybe a time limit; or a night off with a line to write. | `rules/template.ts` |
| **The chooser** | The part that picks the week: it tries whole weeks and keeps the best by the rules. It knows nothing about fish or beef; the rules do. | `src/domain/plan/planner/choose.ts` (`chooseWeek`, `judgeWeek`, `swapChoices`), `week.ts` (`planWeek`, `judgePlannedWeek`, `swapPlannedNight`) |
| **What was eaten** | The plan's past dinners, and every Made this. | `history.ts` (`eatenFrom`) |
| **The server's half** | Reads the library, the plan and the cook log, and runs the chooser. | `planInputFrom` (`src/server/plan/planInput.ts`); `planTheWeek`, `judgePlanWeek`, `swapPlanNight`, `applyPlanProposal` (`src/api/rpc/planner.ts`) |
| **The simulator** | The rules run week after week over a library, to see whether they plan well before trusting them. | `bun run plan:simulate`, `src/server/plan/simulateCli.ts`, `simulate.ts` |
| **Facets** | What the household has said each recipe is. Planning reads course, week, cuisine, diet, main ingredient and season. | `recipe_facet`, `src/domain/recipes/recipe/facets.ts` (rows 209, 219) |
| **Choices** | For a recipe with interchangeable foods (chicken or beef strips in a stir-fry), which one this entry uses. | `meal_plan_entry.choices`, `withRotatedChoices` (`src/server/plan/choices.ts`, row 198) |

### What an entry is

An entry is one row in `meal_plan_entry`. The fields that matter, in plain words:

- **The day**, a calendar date written `YYYY-MM-DD`. Weeks start on Monday, as an Australian calendar and Mealie do. Dates are worked out as text in UTC (`addDays`, `mondayOf` in `src/domain/plan/plan/dates.ts`), so the server and the kitchen agree on which day a date names. Only "today" is read from the local clock (`todayIso`), because in Melbourne the UTC date is still yesterday until 10 or 11 in the morning; Plan the week sends that `today` to the server with every request.
- **The recipe or the text.** A recipe entry also copies the recipe's name into its text. If the recipe is later deleted, the entry stays on its day and reads as that name (`recipe_id` is set to null rather than the row being deleted). An entry with neither is refused.
- **The meal**, optional: breakfast, lunch or dinner. Most entries name none. The meal is a label, not a slot: the page never draws an empty lunch, and the order within a day is `position` alone (row 100). Plan the week always writes `dinner`.
- **Servings.** Plan the week fills it in with "How many are eating"; an entry added any other way gets the recipe's own servings unless it says otherwise (`withDefaultServings` in `src/server/plan/servings.ts`, row 251), so it can be stepped up or down from there with the entry menu's **Servings…** (`ServingsSheet`). It stays empty only for a recipe with no servings recorded, or an older entry, which then cooks at the recipe's own.
- **On the list**: when the entry's ingredients went on the shopping list (`added_to_list_at`), empty until they have (step ⑧).
- **Choices**: which food each interchangeable line uses (step ⑨).

The exact columns, checks and indexes are in [reference › Meal plan](../reference/plan-and-shop.md#meal-plan).

---

## 3. How the rules choose

### Two kinds of rule

Every rule answers one question: *this recipe on this night, with the rest of the week as it is: what do you say?* Every answer is points, and the week with the most wins (rows 266 and 267).

- **A rule broken costs its points.** "Friday asks for fish." "Not beef the night after beef." "Nothing we had last week." Each has a penalty taken off the total for every night that breaks it, or once for a rule about the whole week times how far it is broken (one vegetarian night short, one new recipe over). The penalties are large: *Your week* 2000, *not two weeks running* 800, the others 500. Overdue gives a dish exactly due 100 and one long missed about 500, so a rule is broken only where nothing that keeps it scores higher. Points are whole numbers on that scale, stored and typed with their sign: a broken rule's from −2000 to 0, an extra's from 0 to 2000.
- **Points for what the household wants.** The big one is **how overdue** a recipe is; the **extras** add a little for a dish in season, a favourite, or a bunch of coriander another night also needs.

Two weeks are compared on their total; then a fixed hash of the week's Monday and its recipes settles a tie (`compareWeeks` in `choose.ts`). How much a rule matters is its penalty, set beside it in Settings › Planner, not a place in an order: a household that wants "a cuisine at most twice" to bend makes it −100, and one that wants it never broken makes it −2000. Every rule has a switch, *Your week* and *Bring back what is due* among them: with the week off, every night is planned and any recipe goes on any night; with what is due off, nothing comes round on its own.

The extras are small on purpose: a favourite is worth +50, in season +25, a high rating +25, a shared fresh food +25, against overdue's 100 for a dish exactly due and 200 or 300 for one long missed. They tip the balance between dishes about as due, and never keep a well-liked dish ahead of one long forgotten. The household sets each in Settings › Planner › Points.

Before every household rule there is one that is always on and has no penalty, so no number of points outweighs it: **a recipe once a week** (`rules/once.ts`). Leftovers are a night off in the template, not a repeat. The chooser still knows such absolute rules, compared before the total, the lowest placed breaking first; this is the only one.

### The template

The template is the household's normal week, one line a day: planned or a night off; if a night off, an optional line to write ("Leftovers"); if planned, a weeknight or a weekend night, optionally one kind of dish ("Friday asks for fish or seafood"), and optionally a time limit. A fresh database starts with Monday to Thursday as weeknights under 45 minutes, Friday a weeknight with no limit, and the weekend for weekend recipes (`DEFAULT_TEMPLATE`).

What a recipe has not said is treated kindly where it can be. A recipe marked for neither weeknight nor weekend goes on either; one with no time recorded passes any time limit. A day that asks for a facet is the exception: a recipe must say it, or every unmarked recipe would count as Friday's fish (`templateRule`).

### What is due

How overdue a recipe is: the days since it was last eaten, counted to the week's Monday, over how often the household wants it (its **rhythm**). A dish wanted every two weeks and last eaten three weeks ago is 1.5 rhythms gone, 150 points; one eaten last week is half a rhythm, 50, too soon. Past one rhythm it grows more slowly (1 + ln), so a dish two years gone comes back first without counting for twenty dinners, and it moves in steps of 25, so 1.49 and 1.52 rhythms are the same 150 and the extras get a say (`overduePoints` in `rules/overdue.ts`).

The rhythm is, in order: the shortest rhythm the household gave a kind the recipe is ("fish every week", set under **A rhythm by kind**); else the household's own default if it set one; else **auto**, the library divided by the dinners planned a week, so a sixteen-recipe library comes round every two or three weeks and a hundred and fifty every twenty-one. Favourites come round twice as often. A recipe never made is counted from the day it was added, and is due two weeks after, so a new recipe comes up soon whatever the size of the library (`rhythmOf`, `autoWeeks`).

### What counts as eaten

The plan is the main evidence. A recipe planned on a day before the week being planned counts as eaten; planning on a Sunday, tonight's dinner counts too, since it will have been eaten by Monday. A **Made this** confirms a planned dinner or adds one that was never planned. Nothing depends on anyone pressing Made this (`eatenFrom` in `history.ts`; the cut-off is in `snapshotFor`, `week.ts`). The planner reads a year back (`HISTORY_DAYS`), and a recipe's last logged cook covers anything older.

### Finding the week

The chooser fills the **fussiest night first**, the one the fewest recipes may go on, so Friday's only fish is not spent on Monday. On each night it tries recipes best first against the nights already placed, and it drops any half-planned week that cannot beat the best weeks found so far. It keeps the best few weeks, each a different set of recipes, for **Next best week**.

Its effort is capped (`DEFAULT_BUDGET`, about a third of a second at most). On a small library it proves the week the best. On a larger one it often runs out first, and the week is the best it found, which may be a step below a week more effort would find (in a review's probe, half the weeks of a 40-dinner library, by a quarter to one point). A rule broken is taken off as soon as it is, so a week that breaks one is dropped early unless it can still win. The page says which when a rule is broken. Either way the same inputs give the same week.

### A rule broken

When the best week breaks a rule, it says so, with what it cost. A rule about one night ("−800 · Had it 4 days ago") is said under that night. A rule about the whole week ("−500 · One recipe not made yet over the 2 your rules take", "−1000 · 2 vegetarian nights short of the 2 your rules ask for") is said once, under the week (`scope: "week"` on the rule), and costs its penalty as many times as it is short or over (`times` on the verdict).

### The rules

| Rule | Kind | What it does | Default |
|---|---|---|---|
| Your week | points when broken | The template, above. | −2000 a night |
| Not two weeks running | points when broken | Nothing eaten in the week before the Monday, the whole week; favourites not let back sooner unless said. | −800 a night |
| Not two nights running | points when broken | No main ingredient (or other layers chosen) on two nights side by side, Sunday's beside the next Monday. | −500 a night |
| At most so often | points when broken, a limit each | A list of limits, each its own rule with its own points and switch (`cap:0`, `cap:1` by place): of a kind, each value on its own ("each cuisine at most twice") or the values ticked counted together ("beef or lamb at most twice"), or none at all once something is ticked ("no bbq"). As many as the household adds in Settings, up to 20. | each cuisine at most twice, −500 a night over |
| New recipes | points when broken, week | At most two recipes never made a week, so a big import does not fill a month. | −500 a recipe over |
| Vegetarian nights | points when broken, week | At least two vegetarian (or vegan) nights. | off; −500 a night short |
| Bring back what is due | points | How overdue, above. | +100 when due |
| In season | points | A recipe said for this season, Southern Hemisphere. | +25 |
| Favourites and high ratings | points | A favourite; or, not a favourite, rated four and over. | +50; +25 |
| Shared fresh food | points | Shares a food from Fruit & veg, Dairy & eggs, Deli or Bakery with another night, once however many. A food in more than a quarter of the library (onion, garlic) counts for nothing. | +25 |
| Rated two or less | points | A recipe rated one or two stars; it comes back less often, never barred. | −100 |
| Cook extra before leftovers | points | The night before a leftovers night (a night off in Your week with its *A leftovers night* switch on; a night off stored before the switch is one when its line says leftovers), a recipe that serves at least six (as written; one that doesn't say gets nothing), so there is enough for the next night. | +100 |

Each rule is a small function in `src/domain/plan/planner/rules/`; their defaults are `DEFAULT_PLAN_RULES` and how each reads as a sentence is `describeRule`. A rule with no row in `plan_rule` is its default, so nothing is seeded, and a row whose settings no longer read falls back to its default rather than failing the week (`rulesWithDefaults`).

### Settings › Planner

The page is laid out as the questions a household asks of the planner, and every change saves at once (`PlannerTab.tsx`):

- **Your week**: a tile a day, Monday to Sunday, each saying what kind of night it is and what it asks ("Weeknight · Under 45 min", "Fish or Seafood", "Night off · Leftovers"); pressing one opens the day's sheet (`WeekStrip`, `dayChip`). Seven across on a desktop, four then three on a phone.
- **Plan automatically**: on or off, the day and the hour next week is planned on its own, and *Plan now* (`AutoPlanPanel`; [Planning on its own](#planning-on-its-own)).
- **Rules**: every rule in one list, each with what it is worth: its points when broken, a negative whole number typed with its minus ("-500"; `PointsField`, saved on Enter or leaving the field, a positive one going back), its Edit where it has settings, and a switch on every rule, then *Bring back what is due* (0 to 500) and the extras' points, typed the same way as positive numbers. Nothing is drawn beside a field: the sign is the number's own (row 268). No order to set: a rule's points say how much it matters.
- **How what is due is worked out**: the default rhythm, the rhythms by kind, each added in its own sheet (`RhythmSheet`), when a new recipe is due, and favourites twice as often.
- **What the planner can see**: the counts of `readiness`, at the foot since it is a check rather than a setting; those the recipe list can show (marked weeknight, marked weekend, never made) link to them.

---

## 4. One week, end to end

Today is Sunday 13 December 2026. The household opens Plan the week for the week of Monday 14 to Sunday 20 December.

### ① The starting point

The library has ten recipes. The server lets only dinners through to the planner, by course (row 209's test: a main, a soup, a salad, or one whose course nobody has said), so the salsa verde, a sauce, never reaches it (`planRecipes`). The nine that do:

| Recipe | Week | Other facets | Time | Last made | Added |
|---|---|---|---|---|---|
| Chicken stir-fry ★ | weeknight | chinese, chicken | 25 | 2 Nov | Mar |
| Beef tacos | weeknight | latin-american, beef | 30 | 30 Nov | Feb |
| Red lentil dal | weeknight | indian, vegetarian, legumes | 40 | 20 Oct | Jan |
| Lemon fish with greens | weeknight | fish | 20 | never | 20 Nov |
| Pumpkin soup | weeknight | soup, vegetarian, vegetables | 45 | 12 Oct | Apr |
| Beef ragu | weeknight, weekend | italian, beef | 180 | 4 Oct | Jan |
| Pork san choy bow | weeknight | chinese, pork | 25 | never | 28 Nov |
| Slow-roast lamb shoulder | weekend | greek, lamb | 300 | 20 Sep | Feb |
| Mushroom risotto | *(none)* | italian, vegetarian | 50 | never | 1 Oct |

★ a favourite. Last week's plan had tacos on Tuesday 8 (and Made this pressed), "Dinner at Mum's" on Wednesday 9, the lemon fish on Thursday 10 (cooked, nobody pressed Made this) and the lamb on Saturday 12. Next week already has "Dinner at Mum's" on Wednesday 16.

The household has changed two days of its template: **Thursday is a night off, "Leftovers"**, and **Friday asks for fish or seafood**.

What Settings › Planner's **What the planner can see** shows for this library (`readiness`):

```json
{ "dinners": 9, "weeknight": 7, "weekend": 2, "unmarked": 1,
  "noMainIngredient": 1, "noTime": 0, "neverMade": 3, "autoWeeks": 1.5 }
```

Nine dinners over six planned nights a week: on the auto rhythm each comes round about every one and a half weeks, and the reasons below round that to two.

### ② The open nights

The route (`src/domain/plan/routes/fill.ts`) loads the week as it stands, every recipe, and `planTheWeek` with the Monday and the kitchen's today. With no `?week=` it plans next week. On the server, `planInputFrom` reads the recipes, the plan from a year back to the week's Sunday, the cook log and the rules, and `planWeek` works out the open nights: a day from today on with no dinner yet, that the template does not take off (`openNights`). An entry that names no meal ("Dinner at Mum's") is that day's dinner.

```
open:       2026-12-14, 2026-12-15, 2026-12-18, 2026-12-19, 2026-12-20
nights off: [{ "date": "2026-12-17", "text": "Leftovers" }]
proven:     true
```

Wednesday has Mum's; Thursday is the template's night off and will be written as a "Leftovers" line. Plan the week never touches a day that already has its dinner (row 192).

### ③ The week the rules chose

The best week, with every reason each rule gave and its points (as `planWeek` returned it):

```
Mon 14  Red lentil dal            Last had 7 weeks ago, wanted every 2 weeks (275)
Tue 15  Chicken stir-fry          Last had 6 weeks ago, wanted every week (275) | A favourite (50)
Fri 18  Lemon fish with greens    Friday is fish or seafood | BROKEN Had it 4 days ago (−800) | Last had 4 days ago, wanted every 2 weeks (50)
Sat 19  Mushroom risotto          Not made yet, added 10 weeks ago (275)
Sun 20  Beef ragu                 Last had 10 weeks ago, wanted every 2 weeks (300)
broken: [{ "rule": "recent", "date": "2026-12-18", "reason": "Had it 4 days ago" }]
```

Things to notice:

- **Friday broke a rule, and said which, and what it cost.** The only fish recipe was eaten on Thursday 10, so Friday can keep "Friday asks for fish" or "not two weeks running", not both. Breaking *Your week* costs 2000 and *not two weeks running* 800, so the fish stays and pays 800. The page shows it under Friday as "−800 · Had it 4 days ago". With *Your week* at −1000 instead, the chicken stir-fry's 325 points against the fish's 50 would make up the difference, and Friday would be stir-fry: how much each rule matters is its penalty.
- **The fish counted as eaten without Made this.** It was planned on a day gone by.
- **The stir-fry's rhythm is "every week"** because it is a favourite: twice as often as the library's one and a half weeks. It also took the favourite's 50.
- **The weekend.** The lamb, the one weekend-only recipe, was eaten last Saturday; the ragu, too long for a weeknight under 45 minutes, takes Sunday, and the risotto, marked for neither, Saturday.
- **The tacos are out** (eaten last week), and so are the soup and the san choy bow: the week has five nights, and the five above scored highest.

On the page each night shows its kept reasons, must first, at most two ("Friday is fish or seafood · Last had 4 days ago, wanted every 2 weeks"), and anything broken on a line of its own (`reasonLine`, `brokenLine` in `components/fill/fill.ts`). Over the week: "Planned by your rules. Swap any you don't fancy.", with **your rules** linking to Settings › Planner.

Pressing the row (anywhere but the recipe's name, which opens the recipe, and its buttons) opens the night's **breakdown**: one plain list of every rule that said something about the night, with its points, and the total. A rule broken shows what it cost; one kept that gives no points says Kept. On a phone it is a sheet from the bottom with Swap at the foot; on a desktop it is a panel beside the list, showing the first night until another is chosen, so the household can step through the week with it open. Friday's reads:

```
Fri · Lemon fish with greens
Not two weeks running     Had it 4 days ago                          −800
Your week                 Friday is fish or seafood                  Kept
Bring back what is due    Last had 4 days ago, wanted every 2 weeks  +50
Total                                                                −750
```

What was broken comes first, since that is what the household looks for, then the rules kept, then the points, most first. The total is the same number the chooser adds up for the week. The points are the ones `planWeek` returned above: the server sends each reason's rule and points (`PlanReasonView`), and `breakdown` in `fill.ts` lists and totals them, with the rules' names from `RULE_NAMES` (the same as Settings › Planner's). Nothing is worked out again on the page.

At the card's foot, the **next best**: the first recipe after the one there that fits the night as the week stands ("Next best: Teriyaki Salmon with Sesame Greens"), and **Compare all 17**, which opens **how they stack up** in its own modal, so the card stays short however big the library grows. The modal lists every recipe for that night with the other nights held (`nightChoices` in `week.ts`, through `listNightChoices`, asked for when a night is shown and again whenever the week changes): those that keep the rules first, by their **points** on that night, the same total the night's card shows; then those that break one. The recipe there now is marked "On the plan" and always shown. **Only ones that fit**, on at first, hides a recipe another night has ("On Tue", which sinks to the foot, since the planner puts a recipe on one night only) and one that would break a rule here (which says which, in the rules' words: "pork two nights running"); a search box narrows by name. The modal is centred and never taller than the screen as it is seen (`90dvh`, so a phone's toolbars count), and only the list scrolls: the search, the switch and the Points heading stay put above it. Pressing a recipe puts it on the night, closes the modal and judges the week again, so the household can pick straight from the list rather than pressing Swap until it comes round.

A shared food adds to both nights that share it, so the week's total can favour a dish by 25 more than its own points show; the list orders by the points it shows, and the chooser's week by the whole total. They differ only in that 25.

Tuesday's, captured from the development database with Only ones that fit off:

```
                                                               Points
Lamb Souvlaki with Tzatziki           On the plan                350
Teriyaki Salmon with Sesame Greens                               275
Shakshuka                                                        225
Crispy Fish Tacos with Pickled Onion                             225
Mapo Tofu                             pork two nights running   −250
Slow-Cooked Beef Ragu                 Marked weekend, and
                                      Tuesday is a weeknight   −1675
Minestrone                            Takes 70 minutes; Tuesday
                                      asks for under 45        −1675
```

The souvlaki keeps every rule and has the most points. The mapo tofu is more due than the shakshuka (250 to its 225) but pork two nights running costs it 500; the ragu and the minestrone are more due again, but break Tuesday's own asks, at 2000.

### ④ Next best week

The server sent the next best weeks too, each a different set of recipes (the same recipes on other nights is not another week). **Next best week** steps through them without asking the server again:

```
best:    Mon Red lentil dal · Tue Chicken stir-fry · Fri Lemon fish · Sat Mushroom risotto · Sun Beef ragu    425
second:  Mon Pumpkin soup · Tue Chicken stir-fry · Fri Lemon fish · Sat Beef ragu · Sun Mushroom risotto    425
third:   Mon Pumpkin soup · Tue Red lentil dal · Fri Lemon fish · Sat Beef ragu · Sun Mushroom risotto      375
```

The first two have the same total, Friday's −800 in each; the hash put the dal's week first. The third is 50 down, having no favourite in it.

### ⑤ The household changes it

- **Swap Tuesday.** `swapPlanNight` holds the other nights as they are and gives Tuesday its next best recipe, skipping the one it had:

  ```
  Tue 15  Pumpkin soup              Last had 9 weeks ago, wanted every 2 weeks (275)
  ```

  **Swap again** skips the stir-fry and the soup both (the page keeps the list of what it has offered on each night):

  ```
  Mon 14  Red lentil dal            Last had 7 weeks ago, wanted every 2 weeks (275) | Shares the coriander with Pork san choy bow (25)
  Tue 15  Pork san choy bow         Not made yet, added 2 weeks ago (125) | Shares the coriander with Red lentil dal (25)
  ```

  The san choy bow and the dal both use coriander, so both nights now show it: the other half of the bunch gets used. The onion they also share counts for nothing, being in every recipe here. When Swap has offered everything, it starts again from the best (`swapPlannedNight`).
- **Night off Tuesday.** The night is emptied and the week is judged again without it (`judgePlanWeek`), so each remaining night's reasons and anything broken are current. Pressing it again asks Swap for Tuesday's best with the others held.

### ⑥ Ready, and Add

The Ready step shows the whole week, existing entries included and new ones marked New, the template's "Leftovers" among them, with **How many are eating** (remembered on the device, 4 to begin with) and **Add the week to the shopping list** (ticked by default). With the first week kept, the button reads "Add 5 to the plan", and what it sends (`sessionEntries`, then `applyPlanProposal`):

```json
{ "entries": [
    { "date": "2026-12-14", "meal": "dinner", "recipeId": "…red lentil dal…" },
    { "date": "2026-12-15", "meal": "dinner", "recipeId": "…chicken stir-fry…" },
    { "date": "2026-12-18", "meal": "dinner", "recipeId": "…lemon fish…" },
    { "date": "2026-12-19", "meal": "dinner", "recipeId": "…mushroom risotto…" },
    { "date": "2026-12-20", "meal": "dinner", "recipeId": "…beef ragu…" } ],
  "lines": [ { "date": "2026-12-17", "text": "Leftovers" } ],
  "servings": 4 }
```

On the server, `applyPlanProposal` reads every recipe first, so a recipe deleted in the meantime fails the whole write before anything lands. Each entry then goes through the plan's own input schema with the recipe's name copied into its text, exactly as adding it by hand does, gets its choices (step ⑨), and every entry and line is written in one transaction (`addMany`): half a week on the calendar would be worse than none. The lines are dinners of text. The answer is the week as it now stands, which the page reloads before going to `/plan` for that week.

### ⑦ Shopping for the week

Because the box was ticked, the page then calls `addPlanWeekToShopping` for the week (`addWeekToShopping` in `src/server/plan/shopping.ts`). It reads the week back, makes each recipe entry's recipe with its choices, scales it to the entry's servings, swaps any sub-recipe row for the child's own ingredients, and adds every ingredient to the list, merged with lines already there by food and unit. Each source is stamped with the **day** that asked for it rather than the recipe's part ("Red lentil dal · Mon 14 Dec · serves 4"). A text entry adds nothing: neither "Dinner at Mum's" nor "Leftovers" is something to buy. Each entry added is stamped as on the list (`added_to_list_at`, row 249). The toast says how many items went on, with **View list**. How the list groups these lines by aisle or by meal, with a captured run, is in [shopping.md](shopping.md).

The week page has the same action on its own, **Add this week to the shopping list**, for a week planned by hand, and so does the empty shopping list. Pressed again for the same week it adds nothing, since every meal is stamped, and says "Nothing added: this week's meals were added before", with **Add again**; a meal added to the week since is added alone, and the toast names the meals it skipped (`weekAddedMessage` in `src/lib/shopping.ts`).

### ⑧ The stir-fry, a week later

The stir-fry offers a choice on one line: chicken thigh, or beef strips instead. When a new entry for a recipe like this arrives without a choice, garnish picks the option the recipe's earlier entries have used least, so the household does not get chicken every time (`withRotatedChoices`, row 198). Planned on 15 and then 22 December:

```
15 Dec  choices { "<the chicken row>": "<chicken thigh>" }   chosen: []                 (its own food, the default)
22 Dec  choices { "<the chicken row>": "<beef strips>" }     chosen: ["beef strips"]
```

`chosen` names only foods other than the row's own, which is why the week reads "Chicken stir-fry" on the 15th and "Chicken stir-fry · beef strips" on the 22nd. The rotation counts entries written in the same request against each other, so a stir-fry planned twice in one write gets one of each. The entry's menu has **Choose…** to change it, and the shopping list buys whichever is chosen.

---

## 5. The variations

### An empty library, or a full week

With nothing that can be a dinner, the step says "No recipe can be a dinner yet: a main, a soup or a salad." with a link to add one. With every night already holding its dinner, it says "Every night already has something on it." (`WeekStepEmpty`).

### A small library

The rules ask more of a library than it may have. Run week after week over the nine dinners above (`simulate`, eight weeks from 14 December, each planned week taken as eaten):

```
Weeks 8 · dinners 47 · left empty 0
Rules broken: recent 21
Recipes 9 · planned at least once 9 (100%) · each came up 4–8 times, median 5
Two weeks running: 20
Demand: the rhythms ask for 25 dinners in four weeks; the run plans 24
```

Six nights a week from nine dinners, one of them the only fish for every Friday: "not two weeks running" is broken most weeks, at −800, and says so each time. The fix is more recipes, or a different template, and Settings › Planner's **What the planner can see** says what there is to work with.

### Text entries

A text entry is any line the household types on a day: "Dinner at Mum's", "out", "Leftovers". garnish treats it as an ordinary entry:

- It **fills the day's dinner** for Plan the week, since it names no meal (one typed with a breakfast or lunch chip does not).
- It **adds nothing to the shopping list** when the week is added.
- It counts for nothing the rules check: only recipes are eaten, clash or come due.
- On Home it can be tonight's entry, as anything else can.

### Leftovers

There is no leftovers feature. A night off in the template with "Leftovers" as its line writes that text on the day each time the week is planned, and a recipe never repeats within a week (`onceRule`).

### Planning on its own

Settings › Planner's *Plan automatically* (off until switched on) plans next week by itself: on the day and at the time set there (Saturday 9am unless changed, picked with the time picker; a household that shops on Friday picks Friday), in the time zone of the device that saved it. At that hour the server does what Plan the week does, for the Monday to Sunday after, and keeps the week as a **suggestion**, apart from the plan (`plan_suggestion`), then sends "Next week is planned: 6 dinners suggested by your rules" to every device with alerts on. Nothing is on the plan until the household adds it, so a week suggested and ignored never counts as eaten.

The suggestion shows on Home's next-week card ("Next week is suggested · Review") and on the Plan page, faintly on each empty night with *Review the suggestion* in place of *Plan the week*. Review opens Plan the week on the suggested dinners, for the nights still open: a night planned by hand since drops out. Swap, Next best and Compare work as ever; Add writes the week, adds it to the shopping list when ticked, and ends the suggestion. An unadded suggestion lapses once its week begins.

The clock (`src/server/plan/autoPlan.ts`) is armed for the next set hour, like the timer alarms: nothing polls. A week is planned at most once (`plan_auto.last_monday`), so a restart never plans it again; a server down at the hour catches up when it starts, as long as that week has not begun. A week with no empty night keeps nothing and sends nothing. *Plan now* in Settings plans next week at once, replacing a suggestion it already has (decisions.md row 272).

### Planning by hand

The week page (`/plan`) is where most single changes happen. A day's **+** (or "+ Add" on a phone) opens an add sheet: search for a recipe, browse the shelf's tabs (Weeknight, Weekend, To try, All), or type a line; optional meal chips name the meal. On a desktop the shelf sits beside a board of this week and next, and recipes drag onto days. On a phone an entry swipes right to move it to the next day and left to remove it, and its menu does both. The phone's **+** command bar also plans: typing "ragu tue" puts the ragu on the next Tuesday. Every one of these goes through `addPlanEntry`, which also rotates choices and gives a recipe entry the recipe's own servings. An entry's menu has **Servings…** to change them and **Choose…** for its options.

The page offers **Plan the week** while the week is not yet over, and a phone shows a floating "Fill next week's 3 empty nights" when the following week has empty days. Entries added by hand stand in the week the planner sees: the rules plan around them.

### Home

Home reads this week and next (`src/domain/home/`). **Tonight** is today's dinner if an entry names it, otherwise today's last recipe entry, otherwise its last line (`tonightEntry`); its servings and choices travel to the recipe and cook pages. On a phone, **Swap** on tonight replaces that entry with another in one write (`replacePlanEntry`), so the day never holds both. Through the week a quiet line says how many meals next week has; at the weekend, if next week is still empty, it becomes a card, "Next week isn't planned yet", linking to Plan the week.

### An assistant over MCP

The MCP connector has four plan tools (see [mcp.md](mcp.md) and [reference › MCP](../reference/mcp.md)):

- `get_meal_plan` (read): the seven days of the week containing any given date.
- `add_to_meal_plan` (write): a recipe by id or slug, or a line of text, on a date, with an optional meal and servings. It copies the recipe's name, rotates choices and fills in the recipe's own servings exactly as the app's own add does, and answers with the servings it set.
- `add_plan_to_shopping_list` (write): the app's **Add this week to the shopping list** for the week containing a date (this week when left out): each meal once, `again: true` to add them once more, answering `{ added, meals, skipped }` with a note when meals were skipped.
- `remove_from_meal_plan` (delete): one entry by id.

None of them runs the planner's rules. An assistant plans a week by calling `add_to_meal_plan` once per day, following its instructions: weeknight dinners from week "weeknight", weekend dinners from week "weekend".

---

## 6. Trying the rules: the simulator

Before trusting a set of rules, run them: `bun run plan:simulate` plans week after week, each planned week taken as eaten and each night off written, and reports the measures of a good run. It reads the live database read-only, a backup file (`--backup`, loaded into memory) or a made-up library (`--synthetic`, the same library for the same size every time), takes other rules from a JSON file (`--rules`), and writes nothing. The commands are in [development.md](../development.md).

Over a made-up library of 150 dinners, 26 weeks from 14 December, on the default rules:

```
# 26 weeks from 2026-12-14 over 150 made-up recipes (150 dinners)
Weeks 26 · dinners 182 · left empty 0
Rules broken: none
Proven best: 0 of 26 weeks · 348 ms a week (slowest 592 ms)
Recipes 150 · planned at least once 141 (94%) · each came up 0–3 times, median 1
Never planned: Dinner 11, Dinner 15, Dinner 46, Dinner 77, Dinner 93, Dinner 98, Dinner 105, Dinner 119, Dinner 136
Overdue when chosen: mean 2.27 · chosen before due 2%
Two weeks running: 0
Forgotten (over twice their rhythm by the end): Dinner 77, Dinner 93
Demand: the rhythms ask for 31 dinners in four weeks; the run plans 28
```

How to read it: nothing broken and nothing two weeks running; 94% of a large library came up in half a year, which is about as many as 182 dinners can reach; none of the weeks was proven the best within the capped effort, so each is the best found, which over a library this size is still the same week every run. Most of what the rules are today was tuned this way, and row 265 records what each run showed and what changed because of it.

---

## 7. What is kept where

| Thing | Where | In a backup? |
|---|---|---|
| Plan entries, with meal, servings, choices and when they went on the shopping list | `meal_plan_entry` | Yes |
| The rules: the template, each rule's settings, points and switch | `plan_rule`, one row a type; a type with no row is its default | Yes, as `planRules` |
| Each recipe's facets, including week | `recipe_facet` | Yes |
| When a recipe was last made | `recipe.last_made`, kept in step with the recipe's cook log (`timeline_event`) | Yes |
| How many are eating | the device: `garnish.planner.servings`, default 4 | No |
| The planned weeks, the reasons and the screen's choices | the page's memory until Add or Cancel | No: leaving the page discards them |
| Planning on its own: on or off, the day, the time, the zone, and the week it last planned | `plan_auto`, one row | No; a restore keeps it |
| A week it planned that has not been added | `plan_suggestion` | No; a restore empties it, since its recipes were the old library's |

An older backup's planner guide statements and planner model are read and not restored: the planner has no model (row 264).

---

## 8. What can go wrong

| What happens | What the household sees | Why |
|---|---|---|
| The best week breaks a rule | "−800 · Had it 4 days ago" under a night, or once under the week, and a line saying a rule is broken at the cost shown | No week that keeps it scores higher; more recipes, or more said about them, give the rules more to choose from, and a smaller penalty lets a rule bend sooner. |
| A night's facet asks for something nothing says | Every candidate breaks the template there, so the night breaks it too, named | A day that asks for fish needs recipes marked fish. **What the planner can see** counts the gaps. |
| Swap has nothing else for a night | "Nothing else fits that night" | Every other recipe has been offered there. |
| A recipe is deleted while the screen is open | "Couldn't plan the week", and nothing is written | `applyPlanProposal` checks every recipe before writing. |
| The week is added to the shopping list twice | "Nothing added: this week's meals were added before", with **Add again** | Each entry is stamped when it goes on the list (`added_to_list_at`) and skipped after. |
| A dinner was planned but not cooked | It counts as eaten | The plan is the evidence, so a forgotten Made this never brings a dish back week after week. A skipped dinner taken off the plan stops counting. |
| A rule's settings are sent with a field the type does not have | The write is refused | `updatePlanRule` checks strictly, rather than quietly putting the rule back to its defaults. |

---

## 9. Limits

- **Dinner only.** The planner fills dinners; breakfast and lunch are added by hand.
- **The week is the unit.** Every read is seven days from a Monday. The server functions take that Monday as given: the pages and the MCP tool turn any date into its Monday first, but `listPlanWeek` and `addPlanWeekToShopping` called with a Wednesday read Wednesday to Tuesday.
- **Plan the week fills nights without a dinner only.** An entry that names no meal is taken as the day's dinner, so a recipe added by hand for lunch without the Lunch chip keeps Plan the week off that day. Days already past are never offered.
- **Plan the week sets one head count for its whole run.** A single entry is changed afterwards with its **Servings…**.
- **The rules are fixed in code.** The household switches and sets them, and adds its own limits; a new kind of rule is a code change.
- **Nothing runs by itself yet.** The same chooser could plan a week on a schedule (scope.md, Later).
- **One plan for the household**, with no owner (rows 6 and 71).

---

## 10. Map of the code

```
src/db/migrations/007_plan.sql          meal_plan_entry
src/db/migrations/012_planner.sql       its meal column
src/db/migrations/041_plan_entry_added_to_list.sql   added_to_list_at
src/db/migrations/043_plan_rule.sql     plan_rule
src/db/migrations/044_planner_without_a_model.sql    drops the planner guide and the planner's model
src/db/models/plan/                     schema.ts, repo.ts: week, between, add, addMany, update, move, replace,
                                        remove, choicesOf, addedToList, markAddedToList
src/db/models/planner/                  schema.ts, repo.ts: planRules (list, update, reorder, reset)
src/db/models/recipe/repo.ts            foodsByRecipe, addedOn: what the planner reads beside the summaries
src/db/models/timeline/repo.ts          cooksSince

src/domain/plan/plan/                   the plan's document (no IO)
  schema.ts                             an entry, a day, the write and patch shapes
  dates.ts                              addDays, mondayOf, weekMonday, todayIso
  labels.ts                             "Mon 7 Dec", "serves 4", what an entry reads as
  week.ts                               groupByDay, planWeekAdditions (a week as shopping additions)
  slots.ts                              slotPool, suitsSlot: what can be a dinner on its own
src/domain/plan/planner/                the planner (no IO)
  rule.ts                               a slot, the snapshot, the three tiers of rule
  choose.ts                             chooseWeek, compareWeeks, judgeWeek, swapChoices
  history.ts                            eatenFrom, lastEaten, the date helpers
  week.ts                               openNights, snapshotFor, planWeek, judgePlannedWeek, swapPlannedNight
  rules/                                the twelve rules and once a week; index.ts: DEFAULT_PLAN_RULES,
                                        rulesFrom, rulesWithDefaults, describeRule
  readiness.ts                          what the planner sees
  simulate.ts                           simulate, simulationLines

src/api/rpc/plan.ts                     listPlanWeek, addPlanEntry, updatePlanEntry, movePlanEntry,
                                        replacePlanEntry, removePlanEntry, addPlanWeekToShopping
src/api/rpc/planner.ts                  listPlanRules, updatePlanRule, reorderPlanRules, resetPlanRules,
                                        planTheWeek, judgePlanWeek, swapPlanNight, applyPlanProposal
src/server/plan/planInput.ts            planRecipes, planInputFrom: the planner's input from the database
src/server/plan/simulateCli.ts, syntheticLibrary.ts   bun run plan:simulate
src/server/plan/choices.ts              withRotatedChoices
src/server/plan/servings.ts             withDefaultServings: a recipe entry's servings, the recipe's own unless given
src/server/plan/shopping.ts             addWeekToShopping: the week onto the list, each entry once (app and MCP)

src/domain/plan/routes/                 plan.ts (/plan), planIndex.ts (the week), fill.ts (Plan the week)
src/domain/plan/pages/                  PlanPage.tsx, PlanFillPage.tsx
src/domain/plan/components/week/        the week page: mobile/, desktop/, the add form, the shelf, Choose…, ServingsSheet,
                                        AddWeekToShoppingButton
src/domain/plan/components/fill/        Plan the week: WeekStep.tsx, ReadyStep.tsx, NightBreakdown.tsx and NightChoices.tsx with
                                        mobile/NightSheet.tsx and desktop/NightPanel.tsx; fill.ts (reason lines,
                                        the breakdown, sessionEntries); plannerPrefs.ts (how many are eating)
src/app/features/settings/components/tabs/PlannerTab.tsx   Settings › Planner
src/app/features/settings/components/planner/              the week strip, the day, rule and rhythm sheets, their labels
src/domain/home/home/today.ts           Home's tonight and next-week logic
src/server/mcp/tools.ts                 get_meal_plan, add_to_meal_plan, add_plan_to_shopping_list, remove_from_meal_plan
```

The tests are `test/domain/plan/planner/` (the chooser with stand-in rules, each rule, the history, a week from plain data, the simulator), `test/api/rpc/plan.test.ts` and `planner.test.ts` (the server functions over a temporary database), `test/db/planner.test.ts` (the rules' storage), `test/domain/plan/pages/PlanFillPage.dom.test.tsx` (the screen, pressed through), `test/app/features/settings/components/tabs/PlannerTab.dom.test.tsx` (Settings › Planner) and `e2e/plan-fill.spec.ts` (the journey in a browser).

---

## Glossary

| Term | Meaning |
|---|---|
| **Entry** | One thing on one day of the plan: a recipe or a line of text. |
| **Open night** | A day of the week being planned that has no dinner (nor an entry naming no meal), has not gone by, and is not a night off in the template. |
| **Slot** | A day and a meal together, "2026-12-15 dinner". What the chooser fills. |
| **Template** | The household's normal week, one line a day. |
| **Points, penalty** | Every rule's word on a night: points it adds, or, for a rule broken, its penalty taken off. One total decides the week. |
| **Overdue** | Days since last eaten over the recipe's rhythm, counted to the Monday. |
| **Rhythm** | How often the household wants a recipe: by kind, its own default, or auto, the library over the dinners a week. |
| **Broken** | A rule the best week breaks, named where it broke, with what it cost. |
| **Next best week** | The next of the weeks the chooser kept, each a different set of recipes. |
| **Week facet** | Whether the household marked a recipe weeknight, weekend, both or neither. |
| **Choices** | Which interchangeable food an entry's recipe uses, rotated from one entry to the next. |
