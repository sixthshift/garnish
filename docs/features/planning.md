# How the meal plan and the planner work

A walkthrough of how a week gets planned in garnish, for someone who has to read, run or change it: what the plan holds, how Plan the week fills a week with and without a model, what the household's own planner guide does, and how a planned week becomes a shopping list. [reference › Meal plan and Planner](../reference/plan-and-shop.md#meal-plan) is the reference, and [decisions.md](../decisions.md) rows 71, 100, 101, 192, 194, 198, 209, 212, 219, 249 and 251 record why it was built this way. The model's side of the planner (how the prompt is built, how an answer is checked, how failures are reported) is in [ai.md › Planner](ai.md#planner-proposing-a-week); this page links to it rather than repeating it. What happens on the list once a week reaches it is in [shopping.md](shopping.md).

Each section describes the idea in plain words first and then points to the code. The examples below were captured from a real run of the server functions and the page's own pure functions against a temporary database, with a fake model (`fakeAi`) standing in for a real one. Long ids and long outputs are cut short, and the cuts are marked.

---

## 1. The idea in one paragraph

The household plans its dinners a week at a time, usually at the weekend for the week ahead. The **plan** is a calendar of days. Each day holds a few **entries**, and an entry is either a recipe ("Beef ragu") or a line of text ("Dinner at Mum's"). Filling a week by hand is seven searches, so garnish has **Plan the week**: one screen that offers a whole week of dinners, which the household changes and then adds in one press. The offer comes from what the household has said about its recipes: which ones are **weeknight** dinners, which are worth a **weekend**, and which have not been cooked for longest. If an AI model is set up, the model makes the first offer instead, reading a short list of the household's own preferences (the **planner guide**) alongside the library. Either way the household sees the week before anything is written, and the model never changes the plan itself. Once the week is in the plan, one more press puts every planned recipe's ingredients on the shopping list, each line remembering which day asked for it, and each meal going on only once.

Everything below is detail on that paragraph.

---

## 2. What is involved

```
 Settings › Planner                 The recipe page                       Settings › AI
 the guide: short statements,       each recipe's facets: course,         which model plans
 each on or off                     week (weeknight / weekend),           (optional)
        │                           cuisine, diet, main ingredient…              │
        │                                       │                                │
        ▼                                       ▼                                ▼
 ┌──────────────────────────────────────────────────────────────────────────────────────┐
 │ Plan the week  (/plan/fill)                                                           │
 │  first offer:  the model's proposal, when a model is set up and answers              │
 │                otherwise the rules' week: missed dinners, then weeknight recipes      │
 │  Weeknights ─▶ Weekend ─▶ Ready ─▶ "Add N to the plan"                                │
 └───────────────────────────────────────────┬──────────────────────────────────────────┘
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
| **Plan the week** | The three-step screen that fills a week's empty days. | `/plan/fill`, `src/domain/plan/pages/PlanFillPage.tsx`, `src/domain/plan/components/fill/` |
| **The rules' week** | The offer garnish makes with no model: last week's missed dinners, then weeknight recipes not had for longest, kept varied. | `fill.ts` (`fillNights`, `weeknightPool`), `src/domain/plan/plan/variety.ts` |
| **The planner** | The model's first pass: a proposed week with a reason per dinner. | `proposeWeek` (`src/server/ai/planner.ts`), `proposePlanWeek` (`src/api/rpc/planner.ts`); see [ai.md](ai.md#planner-proposing-a-week) |
| **The planner guide** | The household's own sentences about a good week ("Weeknights are quick…"), each on or off. Only the model reads them. | `planner_rule` (`013_planner_guide.sql`), `src/db/models/planner/`, `src/domain/plan/planner/planner.ts`, Settings › Planner |
| **Facets** | What the household has said each recipe is. Planning reads course, meal, week, cuisine, diet and main ingredient. | `recipe_facet`, `src/domain/recipes/recipe/facets.ts` (rows 209, 219) |
| **Choices** | For a recipe with interchangeable foods (chicken or beef strips in a stir-fry), which one this entry uses. | `meal_plan_entry.choices`, `withRotatedChoices` (`src/server/plan/choices.ts`, row 198) |

### What an entry is

An entry is one row in `meal_plan_entry`. The fields that matter, in plain words:

- **The day**, a calendar date written `YYYY-MM-DD`. Weeks start on Monday, as an Australian calendar and Mealie do. Dates are worked out as text in UTC (`addDays`, `mondayOf` in `src/domain/plan/plan/dates.ts`), so the server and the kitchen agree on which day a date names. Only "today" is read from the local clock (`todayIso`), because in Melbourne the UTC date is still yesterday until 10 or 11 in the morning.
- **The recipe or the text.** A recipe entry also copies the recipe's name into its text. If the recipe is later deleted, the entry stays on its day and reads as that name (`recipe_id` is set to null rather than the row being deleted). An entry with neither is refused.
- **The meal**, optional: breakfast, lunch or dinner. Most entries name none. The meal is a label, not a slot: the page never draws an empty lunch, and the order within a day is `position` alone (row 100). Plan the week always writes `dinner` (or the breakfast or lunch it was asked for), because a proposal needs a slot to be a fact it can name.
- **Servings.** Plan the week fills it in with "How many are eating"; an entry added any other way gets the recipe's own servings unless it says otherwise (`withDefaultServings` in `src/server/plan/servings.ts`, row 251), so it can be stepped up or down from there with the entry menu's **Servings…** (`ServingsSheet`). It stays empty only for a recipe with no servings recorded, or an older entry, which then cooks at the recipe's own.
- **On the list**: when the entry's ingredients went on the shopping list (`added_to_list_at`), empty until they have (step ⑧).
- **Choices**: which food each interchangeable line uses (section 4, step ⑨).

The exact columns, checks and indexes are in [reference › Meal plan](../reference/plan-and-shop.md#meal-plan).

---

## 3. Weeknight, weekend, and the planner guide

Two separate things steer a planned week, and it helps to keep them apart.

**The `week` facet** is something the household says about each recipe, on the recipe's own page: *weeknight* (fits a weeknight's time), *weekend* (worth a weekend's), both, or neither. It used to be a single "kind" called Rotation; row 219 made it one facet layer among the others and renamed Rotation to Weeknight, because "weeknight" says what it means. Nothing sets it automatically. Imports never do, and the MCP connector is told never to set it unless the person asks, because only the household knows how it cooks a dish. Both ways of filling a week read it: the rules' week takes its weeknights from weeknight recipes, and the model is told to do the same (`WEEK_LINE`).

**The planner guide** is a short list of sentences in Settings › Planner, kept exactly as the house style guide is kept: each statement has a position and an on/off switch (row 101). A fresh database starts with seven, five on:

```
on  Nothing we ate in the last three weeks, unless it is a favourite.
on  Favour produce in season in Australia this month.
on  Weeknights are quick: Monday to Thursday, prefer recipes under 45 minutes; longer cooks belong on the weekend.
on  Vary the week: no two dinners with the same main protein or the same cuisine back to back.
on  Lean on favourites and high ratings, but bring back one recipe not made in a long while.
off Two vegetarian dinners a week.
off A big-batch dinner may be the next day's lunch as leftovers.
```

Only the model reads the guide. The rules' week cannot read sentences, so the parts of a good week that garnish can check for itself are built into it as fixed rules instead: no main ingredient two nights running, no cuisine more than twice, and a chosen number of vegetarian nights (row 212). Those three rules are also said to the model in a fixed line, so both offers keep them.

What is a statement and what is a fixed line is deliberate. A statement is a preference the household may switch off. The date, the hemisphere, what the week facet means and the week's open slots are facts of the run, so they are written into the prompt where no switch can reach them (`proposal.ts`).

---

## 4. One week, end to end

Today is Wednesday 2 December 2026. The household opens Plan the week for next week, Monday 7 to Sunday 13 December.

### ① The starting point

The library has ten recipes. Their facets and when each was last cooked, as `listRecipes` returned them:

| Recipe | Course | Week | Other facets | Last made |
|---|---|---|---|---|
| Chicken stir-fry | main | weeknight | chinese, chicken; chicken thigh **or** beef strips | 2 Nov |
| Beef tacos | main | weeknight | latin-american, beef | 30 Nov |
| Red lentil dal | main | weeknight | indian, vegetarian, legumes | never |
| Lemon fish with greens | main | weeknight | fish | never |
| Pumpkin soup | soup | weeknight | vegetarian, vegetables | 12 Oct |
| Beef ragu | main | weeknight, weekend | italian, beef | never |
| Pork san choy bow | main | weeknight | chinese, pork | never |
| Slow-roast lamb shoulder | main | weekend | greek, lamb | 20 Sep |
| Mushroom risotto | main | *(none)* | italian, vegetarian | never |
| Salsa verde | sauce | weeknight | | never |

"Last made" comes from the cook log: pressing **Made this** on a recipe, or logging it on its timeline. It is not the plan.

This week's plan had tacos on Monday 30 November (cooked), the dal on Tuesday 1 December (not cooked) and the fish on Thursday 3 December. Next week already has one entry: a line of text, "Dinner at Mum's", on Wednesday 9 December.

### ② The page opens and works out what is open

The route (`src/domain/plan/routes/fill.ts`) loads four things at once: the week being filled, the week before it, every recipe, and whether a model is set up (`aiAvailable`). With no `?week=` it fills next week, since the weekend is when a week is planned.

A day is **open** if it has no dinner yet and has not already gone by (`openDays`). An entry that names dinner, or names no meal at all (a text line, a recipe added by hand), counts as the day's dinner; a breakfast or a lunch does not, so a day with only a lunch on it still has its dinner to plan. Wednesday holds "Dinner at Mum's", which names no meal, so it is left alone:

```json
{ "weeknights": ["2026-12-07", "2026-12-08", "2026-12-10", "2026-12-11"],
  "weekend":    ["2026-12-12", "2026-12-13"] }
```

Plan the week never touches a day that already has its dinner (row 192).

### ③ What garnish would offer on its own

The page always works out the rules' week first, because it is also what fills any gap the model leaves. Three lists go into it:

- **Carried over**: a recipe planned on a day already past whose recipe has not been cooked since (`missedRecipes`). Here that is the dal: planned for Tuesday 1 December, never cooked. The cook log is the only evidence, so a dinner cooked without pressing Made this looks missed and costs one tap to drop.
- **The weeknight pool**: recipes marked weeknight that can be a dinner on their own, leaving out anything planned this week or next, never-made first and then longest since made (`weeknightPool`). "Can be a dinner on its own" means a main, a soup, a salad, or a recipe whose course nobody has said (`slotPool`, row 209). So the salsa verde (a sauce) is out, the fish and tacos are out (planned this week), and the risotto and lamb are out (not marked weeknight):

  ```
  Beef ragu, Pork san choy bow, Pumpkin soup, Chicken stir-fry
  ```

- **Vegetarian nights**: a number from 0 to 5 that the household sets above the weeknights, remembered on the device.

`fillNights` takes the carried recipes first, then the pool, one night at a time, picking the first candidate that keeps the week varied (`varyNights`). Each night shows why it got its recipe (`nightReason`). With vegetarian nights at 0, this is the week:

```
Mon 7   Red lentil dal       Didn't happen last week
Tue 8   Beef ragu            Not made yet
Thu 10  Pork san choy bow    Not made yet
Fri 11  Pumpkin soup         Last made 7 weeks ago
```

The weekend is not filled by the rules: it waits for the household to choose (step ⑥).

### ④ The model's first pass

A model is set up here, so the page shows "Planning your week…" with a seconds counter and a **Use my weeknight recipes instead** button, and asks `proposePlanWeek` for a dinner on each of the six open days.

The server gathers what the model needs (`proposalInput`): the six open slots, the guide's five statements that are on, what is already on the plan from today to the end of the week being planned, what was planned or cooked in the four weeks before up to yesterday, and the library as one line per recipe. The parts of the prompt that come from this household's data looked like this (the fixed instructions are left out; they are shown in [ai.md](ai.md#planner-proposing-a-week)):

```
The week begins Monday 2026-12-07. The days being planned are 2026-12-07, 2026-12-08, 2026-12-10, 2026-12-11, 2026-12-12, 2026-12-13.
The meals being planned are dinner.

WEEK:
2026-12-07 dinner — OPEN
2026-12-08 dinner — OPEN
2026-12-10 dinner — OPEN
… (Friday to Sunday, all OPEN)

ALREADY PLANNED (from today to the end of the week, not yet eaten; keep the week varied around these):
2026-12-03 dinner  Lemon fish with greens
2026-12-09 any meal  Dinner at Mum's

RECENT (what was eaten lately, most of a month back):
2026-12-01  Red lentil dal
2026-11-30  Beef tacos

LIBRARY (id | name | tags | time | rating | fav | facets | last made):
98fcbfb3-… | Salsa verde |  | course: sauce; week: weeknight | never made
44503a2e-… | Mushroom risotto |  | course: main; cuisine: italian; diet: vegetarian | never made
277c96f5-… | Slow-roast lamb shoulder |  | course: main; week: weekend; cuisine: greek; main ingredient: lamb | last 2026-09-20
… (seven more)
```

Two things to notice. Wednesday is not one of the slots, since only open days are asked for, but the model still sees "Dinner at Mum's" under ALREADY PLANNED, so it can plan the week around it. And only a day gone by counts as eaten: "recent" is what was planned or cooked before today, so the fish, planned for tomorrow, is listed as planned rather than as eaten lately.

The fake model answered with six dinners, two of them wrong on purpose: one for Wednesday, which was not asked for, and one with an invented recipe id for Thursday. The check (`checkProposal`) keeps the good lines and drops the bad ones with a reason, rather than throwing the week away:

```json
{ "entries": [
    { "date": "2026-12-07", "recipeId": "f360eeee-…", "reason": "Last week's dal didn't happen; a quick vegetarian start." },
    { "date": "2026-12-08", "recipeId": "08927666-…", "reason": "Quick, and not made for a month." },
    { "date": "2026-12-11", "recipeId": "8c6da753-…", "reason": "Light for a Friday in summer." },
    { "date": "2026-12-12", "recipeId": "277c96f5-…", "reason": "A long cook for Saturday." } ],
  "dropped": [
    { "kind": "not-open",       "reason": "2026-12-09 dinner was not an open slot." },
    { "kind": "unknown-recipe", "reason": "2026-12-10 dinner: that recipe is not in the library." } ],
  "unfilled": [ { "date": "2026-12-10", "meal": "dinner" }, { "date": "2026-12-13", "meal": "dinner" } ],
  "taken": [] }
```

(Trimmed: each entry also carries `meal: "dinner"` and the recipe's name, slug and image for drawing.) Nothing has been written to the database at this point.

### ⑤ The proposal becomes the starting week

`fromProposal` turns the answer into the screen's starting choices. A weeknight the model left empty, or filled with a recipe it had already used, is filled from the rules' list (carried, then the pool), skipping anything the model already chose. The weekend is not filled this way: an empty weekend day stays empty for the household to choose.

```
Mon 7   Red lentil dal              "Last week's dal didn't happen; a quick vegetarian start."
Tue 8   Chicken stir-fry            "Quick, and not made for a month."
Thu 10  Beef ragu                   (filled from the rules' list; the model's line was dropped)
Fri 11  Pumpkin soup                "Light for a Friday in summer."
Sat 12  Slow-roast lamb shoulder    "A long cook for Saturday."
Sun 13  —
```

Each reason is stored against its day and recipe together (`reasonKey`, `"2026-12-08:08927666-…"`), so if the household swaps Tuesday, the model's reason for the stir-fry goes with it instead of sitting under the new recipe.

The bar above the weeknights now says "Chosen by the planner from your guide. Change anything below." and offers **Ask again** and **Also plan** Breakfast and Lunch; ticking either asks the planner again straight away.

### ⑥ The household changes it

Three changes, each one tap:

- **Swap Tuesday.** Swap takes the next recipe in the pool after the current one that no other night already holds, wrapping round, and prefers one that keeps the week varied (`swapNight`). After the stir-fry the pool wraps to Beef ragu (already on Thursday), then Pork san choy bow, which is free:

  ```
  Mon dal · Tue Pork san choy bow · Thu Beef ragu · Fri Pumpkin soup
  ```

  Swap draws from the weeknight recipes. If nothing is marked weeknight yet, it draws from every dinner not marked weekend-only, so an unmarked library can still swap (`swapPool`).
- **Night off Friday.** The night is emptied. Pressing it again brings back the night's offer.
- **Choose Sunday.** The Weekend step lists the shelf: weekend recipes, longest since made first, then recipes never made with no week said, which is where a new recipe waits to be tried (`weekendShelf`). Here that is Beef ragu, Slow-roast lamb shoulder, Mushroom risotto. The household picks the risotto.

Changing **Vegetarian nights** redoes the week: the rules' week is filled again, or the model is asked again with the new number.

### ⑦ Ready, and Add

The Ready step shows the whole week, existing entries included and new ones marked New, with **How many are eating** (remembered on the device, 4 to begin with) and **Add the week to the shopping list** (ticked by default). The button reads "Add 5 to the plan". What it sends (`sessionEntries`, then `applyPlanProposal`):

```json
{ "entries": [
    { "date": "2026-12-07", "meal": "dinner", "recipeId": "f360eeee-…" },
    { "date": "2026-12-08", "meal": "dinner", "recipeId": "…pork san choy bow…" },
    { "date": "2026-12-10", "meal": "dinner", "recipeId": "add7adce-…" },
    { "date": "2026-12-12", "meal": "dinner", "recipeId": "277c96f5-…" },
    { "date": "2026-12-13", "meal": "dinner", "recipeId": "44503a2e-…" } ],
  "servings": 4 }
```

On the server, `applyPlanProposal` reads every recipe first, so a recipe deleted in the meantime fails the whole write before anything lands. Each entry then goes through the plan's own input schema with the recipe's name copied into its text, exactly as adding it by hand does, gets its choices (step ⑨), and all five are written in one transaction (`addMany`): half a week on the calendar would be worse than none. The answer is the week as it now stands, trimmed:

```
Mon 7   Red lentil dal            dinner  serves 4
Tue 8   Pork san choy bow         dinner  serves 4
Wed 9   Dinner at Mum's           —       —
Thu 10  Beef ragu                 dinner  serves 4
Fri 11  (empty)
Sat 12  Slow-roast lamb shoulder  dinner  serves 4
Sun 13  Mushroom risotto          dinner  serves 4
```

### ⑧ Shopping for the week

Because the box was ticked, the page then calls `addPlanWeekToShopping` for the week (`addWeekToShopping` in `src/server/plan/shopping.ts`). It reads the week back, makes each recipe entry's recipe with its choices, scales it to the entry's servings, swaps any sub-recipe row for the child's own ingredients, and adds every ingredient to the list, merged with lines already there by food and unit. Each source is stamped with the **day** that asked for it rather than the recipe's part. A text entry adds nothing: "Dinner at Mum's" is not something to buy. Each entry added is stamped as on the list (`added_to_list_at`, row 249). The list afterwards (as the list reads it, shortened to text and sources):

```
250 g red lentils        Red lentil dal · Mon 7 Dec · serves 4
300 g rice               Red lentil dal · Mon 7 Dec · serves 4
500 g pork mince         Pork san choy bow · Tue 8 Dec · serves 4
200 g iceberg lettuce    Pork san choy bow · Tue 8 Dec · serves 4
800 g beef chuck         Beef ragu · Thu 10 Dec · serves 4
2 kg lamb shoulder       Slow-roast lamb shoulder · Sat 12 Dec · serves 4
300 g arborio rice       Mushroom risotto · Sun 13 Dec · serves 4
400 g mushrooms          Mushroom risotto · Sun 13 Dec · serves 4
```

The lamb is stored as 2000 g and reads "2 kg", since the list steps a thousand grams up to the kilogram. The toast said "8 items added", with a link to the list, and the page went to `/plan` for that week. How the list groups these lines by aisle or by meal is in [shopping.md](shopping.md).

The week page has the same action on its own, **Add this week to the shopping list**, for a week planned by hand, and so does the empty shopping list. Pressed again for this week it adds nothing, since every meal is stamped, and says "Nothing added: this week's meals were added before" with an **Add again** button; a meal added to the week since is added alone, and the toast names the meals it skipped ("2 items added; 5 meals were already on the list").

### ⑨ The stir-fry, a week later

The stir-fry offers a choice on one line: chicken thigh, or beef strips instead. When a new entry for a recipe like this arrives without a choice, garnish picks the option the recipe's earlier entries have used least, so the household does not get chicken every time (`withRotatedChoices`, row 198). Planned on 15 and then 22 December by hand:

```
15 Dec  choices { "<the chicken row>": "<chicken thigh>" }   chosen: []                 (its own food, the default)
22 Dec  choices { "<the chicken row>": "<beef strips>" }     chosen: ["beef strips"]
```

`chosen` names only foods other than the row's own, which is why the week reads "Chicken stir-fry" on the 15th and "Chicken stir-fry · beef strips" on the 22nd. The rotation counts entries written in the same request against each other, so a stir-fry planned twice in one Plan the week gets one of each. The entry's menu has **Choose…** to change it, and the shopping list buys whichever is chosen.

---

## 5. The variations

### No model

If `AI_PROVIDER` is not set, `aiAvailable` answers false, the planner bar does not appear, and the rules' week from step ③ is the starting week, with each night's reason ("Didn't happen last week", "Not made yet", "Last made 7 weeks ago"). Everything else is the same: Swap, Night off, the weekend chosen from the shelf, Ready, Add.

Vegetarian nights work here too. With 2 asked for out of four nights, the rules mark Tuesday and Friday as the vegetarian ones, spread through the week. The carried-over dal on Monday already counts as one, so Tuesday takes the pumpkin soup and Friday no longer needs to:

```
Mon 7   Red lentil dal        (vegetarian)
Tue 8   Pumpkin soup          (vegetarian)
Thu 10  Beef ragu
Fri 11  Pork san choy bow
```

When the library cannot keep every rule, the rules give way one at a time, the cuisine limit first, then the main ingredient, and the vegetarian count last. A night is left empty only when no recipe at all is left (row 212).

The same week also appears when a model is set up but does not help: when the household presses **Use my weeknight recipes instead** while it is thinking ("From your weeknight recipes. Ask the planner again whenever you like."), or when the request fails ("The planner couldn't answer, so these are from your weeknight recipes." with the reason underneath). Section 7 lists the failures.

### Breakfast and lunch too

Ticking **Also plan** Breakfast or Lunch asks the model again at once with those meals as well, as changing Vegetarian nights does; the ticks are also used for the first pass the next time the page opens. Its breakfasts and lunches appear under the weeknights as a separate list, each with a Skip toggle; they are added as entries named breakfast or lunch. A breakfast or lunch slot is filled from recipes said to suit that meal, or from any recipe that is not a building block if none are (`slotPool`). The rules' week has no breakfasts or lunches: these only come from a model. The ticks are remembered on the device.

### Text entries

A text entry is any line the household types on a day: "Dinner at Mum's", "out", "Leftovers". garnish treats it as an ordinary entry:

- It **fills the day's dinner** for Plan the week, since it names no meal (one typed with a breakfast or lunch chip does not).
- Its day is **not a slot for the model**, but the model sees it under ALREADY PLANNED when it falls between today and the end of the week. It is not in "recent", which lists recipes only.
- It **adds nothing to the shopping list** when the week is added.
- On Home it can be tonight's entry, as anything else can.

### Leftovers

There is no leftovers feature. "Leftovers" is a text entry like any other. The rules' week never repeats a recipe within a week, and the model is told "A recipe may appear once in the week, unless a statement below allows leftovers". The guide's seventh statement, off by default, is the only thing that allows it: "A big-batch dinner may be the next day's lunch as leftovers."

### Planning by hand

The week page (`/plan`) is where most single changes happen. A day's **+** (or "+ Add" on a phone) opens an add sheet: search for a recipe, browse the shelf's tabs (Weeknight, Weekend, To try, All), or type a line; optional meal chips name the meal. On a desktop the shelf sits beside a board of this week and next, and recipes drag onto days. On a phone an entry swipes right to move it to the next day and left to remove it, and its menu does both. The phone's **+** command bar also plans: typing "ragu tue" puts the ragu on the next Tuesday. Every one of these goes through `addPlanEntry`, which also rotates choices and gives a recipe entry the recipe's own servings. An entry's menu has **Servings…** to change them and **Choose…** for its options.

The page offers **Plan the week** while the week is not yet over, and a phone shows a floating "Fill next week's 3 empty nights" when the following week has empty days.

### Home

Home reads this week and next (`src/domain/home/`). **Tonight** is today's dinner if an entry names it, otherwise today's last recipe entry, otherwise its last line (`tonightEntry`); its servings and choices travel to the recipe and cook pages. On a phone, **Swap** on tonight replaces that entry with another in one write (`replacePlanEntry`), so the day never holds both. Through the week a quiet line says how many meals next week has; at the weekend, if next week is still empty, it becomes a card, "Next week isn't planned yet", linking to Plan the week.

### An assistant over MCP

The MCP connector has four plan tools (see [mcp.md](mcp.md) and [reference › MCP](../reference/mcp.md)):

- `get_meal_plan` (read): the seven days of the week containing any given date.
- `add_to_meal_plan` (write): a recipe by id or slug, or a line of text, on a date, with an optional meal and servings. It copies the recipe's name, rotates choices and fills in the recipe's own servings exactly as the app's own add does, and answers with the servings it set.
- `add_plan_to_shopping_list` (write): the app's **Add this week to the shopping list** for the week containing a date (this week when left out): each meal once, `again: true` to add them once more, answering `{ added, meals, skipped }` with a note when meals were skipped.
- `remove_from_meal_plan` (delete): one entry by id.

None of them runs the planner. An assistant plans a week by calling `add_to_meal_plan` once per day, following its instructions: weeknight dinners from week "weeknight", weekend dinners from week "weekend".

### Trying the guide on real models: `bun run propose`

`bun run propose` builds the same proposal input from the live database and asks one or more models, printing each one's week as a table with what the check dropped and left unfilled, and the time taken. It writes nothing. Flags choose the week, the days, the meals, the vegetarian nights (`--veg 0` to `5`), the models and a file of statements to try in place of the guide; `--prompt` prints the prompt and stops. Without `--days` it opens the days from today on, as the screen does. Its commands are in [development.md › Trying the AI on real recipes](../development.md#trying-the-ai-on-real-recipes). One difference from the screen: it opens every day asked for, including days that already have their dinner (those show as TAKEN in the prompt when their entry names the meal).

---

## 6. What is kept where

| Thing | Where | In a backup? |
|---|---|---|
| Plan entries, with meal, servings, choices and when they went on the shopping list | `meal_plan_entry` | Yes |
| The planner guide | `planner_rule` | Yes |
| Each recipe's facets, including week | `recipe_facet` | Yes |
| When a recipe was last made | `recipe.last_made`, kept in step with the recipe's cook log (`timeline_event`) | Yes |
| Which model plans | Settings › AI (see [ai.md](ai.md)) | see ai.md |
| "Also plan" meals | the device: `garnish.planner.meals` | No |
| How many are eating | the device: `garnish.planner.servings`, default 4 | No |
| Vegetarian nights | the device: `garnish.planner.vegetarianNights`, default 0 | No |
| The proposal, the reasons and the screen's choices | the page's memory until Add or Cancel | No: leaving the page discards them |

The per-run choices are on the device rather than in Settings because they change from week to week and belong on the screen they affect (rows 194, 212).

---

## 7. What can go wrong

| What happens | What the household sees | Why |
|---|---|---|
| A provider is set up but no Planner model is chosen | "The planner couldn't answer…" and "No Planner model is selected. Choose one in Settings › AI." | `aiAvailable` checks only that a provider is configured, so the page asks and the server refuses. |
| The model is slow | The waiting screen counts seconds; the request gives up at 60 s | `AI_TIMEOUT_MS`. **Use my weeknight recipes instead** leaves the wait at any time, and a late answer is ignored. |
| The model answers in prose | "The model answered in prose rather than the proposal format, so no week was proposed." | Only an answer that is not a week at all fails (`AiError("malformed")`). |
| The model names a recipe that does not exist, or a day that was not open, or the same slot twice | Nothing: those lines are dropped and the gaps filled from the rules' list | `checkProposal` keeps the rest of the week. |
| A recipe is deleted while the screen is open | "Couldn't plan the week", and nothing is written | `applyPlanProposal` checks every recipe before writing. |
| The week is added to the shopping list twice | "Nothing added: this week's meals were added before", with **Add again** | Each entry is stamped when it goes on the list (`added_to_list_at`) and skipped after. Add again adds them all once more; Home's Swap makes a new entry, which is added on the next press. |
| A dinner was cooked but Made this was never pressed | It comes back next week as "Didn't happen last week" | The cook log is the only evidence of cooking. Night off or Swap clears it. |
| Nothing is marked weeknight | Without a model, no weeknights are offered except carried-over ones; a note says Swap offers any recipe | The rules' week is built only from weeknight recipes. The weekend shelf still offers recipes never made. |

---

## 8. Limits

- **The week is the unit.** Every read is seven days from a Monday. The server functions take that Monday as given: the pages and the MCP tool turn any date into its Monday first, but `listPlanWeek` and `addPlanWeekToShopping` called with a Wednesday read Wednesday to Tuesday.
- **Plan the week fills days without a dinner only.** An entry that names no meal is taken as the day's dinner, so a recipe added by hand for lunch without the Lunch chip keeps Plan the week off that day. Days already past are never offered.
- **The model sees what is planned only from today on.** Earlier days of the week count as eaten, and only their recipes are listed.
- **Plan the week sets one head count for its whole run.** A single entry is changed afterwards with its **Servings…**.
- **The weekend is never filled automatically without a model**, by design (row 192): the household chooses it.
- **The rules' variety covers weeknights only.** The weekend is chosen by hand and not checked against the weeknights.
- **One plan for the household**, with no owner (rows 6 and 71).

---

## 9. Map of the code

```
src/db/migrations/007_plan.sql          meal_plan_entry
src/db/migrations/012_planner.sql       its meal column
src/db/migrations/013_planner_guide.sql planner_rule
src/db/migrations/041_plan_entry_added_to_list.sql   added_to_list_at
src/db/models/plan/                     schema.ts, repo.ts: week, add, addMany, update, move, replace, remove, choicesOf,
                                        addedToList, markAddedToList
src/db/models/planner/                  schema.ts, repo.ts: the guide's rows
src/db/seed/planner.ts                  the seven starting statements

src/domain/plan/plan/                   the plan's document (no IO)
  schema.ts                             an entry, a day, the write and patch shapes
  dates.ts                              addDays, mondayOf, weekMonday, todayIso
  labels.ts                             "Mon 7 Dec", "serves 4", what an entry reads as
  week.ts                               groupByDay, planWeekAdditions (a week as shopping additions)
  slots.ts                              slotPool, suitsSlot: what can fill a dinner, breakfast or lunch
  variety.ts                            varyNights, swapVaried: the three variety rules
src/domain/plan/planner/                the planner's document (no IO)
  planner.ts                            a guide statement, enabledRules
  meals.ts                              MEALS
  proposal.ts                           the prompt, its fixed lines, the answer's schema
  proposalCheck.ts                      checkProposal

src/api/rpc/plan.ts                     listPlanWeek, addPlanEntry, updatePlanEntry, movePlanEntry,
                                        replacePlanEntry, removePlanEntry, addPlanWeekToShopping
src/api/rpc/planner.ts                  the guide's CRUD, proposePlanWeek, applyPlanProposal
src/server/plan/choices.ts              withRotatedChoices
src/server/plan/servings.ts             withDefaultServings: a recipe entry's servings, the recipe's own unless given
src/server/plan/shopping.ts             addWeekToShopping: the week onto the list, each entry once (app and MCP)
src/server/ai/planner.ts                proposalInput (the gathering), runProposal, proposeWeek
src/server/ai/plannerLab.ts, plannerLabCli.ts   bun run propose

src/domain/plan/routes/                 plan.ts (/plan), planIndex.ts (the week), fill.ts (Plan the week)
src/domain/plan/pages/                  PlanPage.tsx, PlanFillPage.tsx
src/domain/plan/components/week/        the week page: mobile/, desktop/, the add form, the shelf, Choose…, ServingsSheet,
                                        AddWeekToShoppingButton
src/domain/plan/components/fill/        Plan the week's steps; fill.ts (the rules' week, fromProposal,
                                        sessionEntries); plannerPrefs.ts (what the device remembers)
src/app/features/settings/components/tabs/PlannerTab.tsx   Settings › Planner
src/domain/home/home/today.ts           Home's tonight and next-week logic
src/server/mcp/tools.ts                 get_meal_plan, add_to_meal_plan, add_plan_to_shopping_list, remove_from_meal_plan
```

The tests are `test/api/rpc/plan.test.ts` and `planner.test.ts` (the server functions), `test/server/ai/planner.test.ts` (the gathering and the proposal, with `fakeAi`), `test/domain/plan/` (the pure parts, including `fill.test.ts` for the rules' week) and `test/domain/plan/pages/PlanFillPage.dom.test.tsx` (the screen, pressed through).

---

## Glossary

| Term | Meaning |
|---|---|
| **Entry** | One thing on one day of the plan: a recipe or a line of text. |
| **Open day** | A day of the week being filled that has no dinner (nor an entry naming no meal) and has not gone by. |
| **Slot** | A day and a meal together, "2026-12-08 dinner". What the model is asked to fill. |
| **The rules' week** | Plan the week's offer without a model: carried-over dinners, then weeknight recipes, varied. |
| **Carried over** | A recipe planned on a past day and not cooked since, offered again first. |
| **First pass** | The week the screen starts from: the model's proposal when there is one, else the rules' week. |
| **Planner guide** | The household's statements about a good week, read only by the model. |
| **Week facet** | Whether the household marked a recipe weeknight, weekend, both or neither. Formerly Rotation. |
| **Choices** | Which interchangeable food an entry's recipe uses, rotated from one entry to the next. |
