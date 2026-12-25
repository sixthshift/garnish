# How Garnish plans a week

On Sunday 13 December 2026 a household opens **Plan the week** for Monday 14 to Sunday 20 December. Garnish fills the empty dinners by adding up points. Each of the household's rules gives a recipe points on a night, or takes points away when the recipe would break it, and Garnish offers the week with the highest total. One rule sits above the points: a dinner never appears twice in the same week while another recipe could take its place. No model is involved, so the same recipes, plan and rules always give the same week. Nothing goes on the plan until someone presses **Add**.

## The household's week

The library has ten recipes. The salsa verde is a sauce, and only a main, a soup, a salad or a recipe whose course nobody has set can be a dinner, so the planner works with the other nine:

| Recipe | Marked for | Facets | Minutes | Last eaten |
|---|---|---|---|---|
| Chicken stir-fry (a favourite) | weeknight | Chinese, chicken | 25 | 2 Nov |
| Beef tacos | weeknight | Latin American, beef | 30 | Tue 8 Dec |
| Red lentil dal | weeknight | Indian, vegetarian, legumes | 40 | 20 Oct |
| Lemon fish with greens | weeknight | fish | 20 | Thu 10 Dec |
| Pumpkin soup | weeknight | soup, vegetarian, vegetables | 45 | 12 Oct |
| Beef ragu | weeknight and weekend | Italian, beef | 180 | 4 Oct |
| Pork san choy bow | weeknight | Chinese, pork | 25 | never; added 28 Nov |
| Slow-roast lamb shoulder | weekend | Greek, lamb | 300 | Sat 12 Dec |
| Mushroom risotto | neither | Italian, vegetarian | 50 | never; added 1 Oct |

Nobody has rated a recipe or set a season. Onion is in five of the recipes. The only other fresh ingredient two of them share is coriander, in the dal and the san choy bow.

Last week's plan had the tacos on Tuesday, with **Made this** pressed, the lemon fish on Thursday, cooked but never marked, and the lamb on Saturday. Next week already has "Dinner at Mum's" on Wednesday.

The household's normal week, its **template**, is set in **Settings › Planner › Your week**. It has changed two days. Thursday is a night off that writes "Leftovers", and Friday asks for fish or seafood. The other days are as Garnish starts: Monday to Thursday are weeknights for recipes 45 minutes or less, Friday is a weeknight with no time limit, and Saturday and Sunday take weekend recipes.

Garnish offers this week:

```
Mon 14  Red lentil dal            Last had 7 weeks ago, wanted every 2 weeks        +275
Tue 15  Chicken stir-fry          Last had 6 weeks ago, wanted every week           +275
                                  A favourite                                         +50
Wed 16  Dinner at Mum's           (already on the plan)
Thu 17  Leftovers                 (the template's night off)
Fri 18  Lemon fish with greens    Friday is fish or seafood                          kept
                                  Not two weeks running: Had it 4 days ago           −800
                                  Last had 4 days ago, wanted every 2 weeks           +50
Sat 19  Mushroom risotto          Not made yet, added 10 weeks ago                  +275
Sun 20  Beef ragu                 Last had 10 weeks ago, wanted every 2 weeks       +300
                                                                           Total     425
```

These figures come from running the planner's own code over this library. Where two weeks tie, a hash of the Monday and the recipes' ids picks one, so with your own recipes a tie may fall the other way.

## Why did Friday get a fish eaten four days ago?

Two rules can't both be kept on Friday:

- **Your week**, the template, asks for fish or seafood. Breaking it costs 2000 points by default.
- **Not two weeks running** keeps a recipe off the plan if it was eaten in the week before. Breaking it costs 800 by default. (Don't confuse it with **Not two nights running**, which stops the same main ingredient, such as beef, on two nights in a row.)

The only fish recipe, the lemon fish, was eaten on Thursday 10 December. Putting it on Friday breaks *Not two weeks running*; anything else breaks *Your week*. Here the difference between penalties outweighs the other points on offer. So Friday gets the fish, the week loses 800, and the page says "−800 · Had it 4 days ago" under Friday.

How much a rule matters is its penalty, set beside the rule in Settings › Planner, not its place in the list. Suppose the household cuts the penalty for breaking *Your week* from 2000 to 1000. Garnish compares two weeks:

| | Fish on Friday | Stir-fry on Friday |
|---|---|---|
| Mon and Tue | dal 275 + stir-fry 325 | dal 275 + pumpkin soup 275 |
| Fri | fish 50 − 800 = −750 | stir-fry 325 − 1000 = −675 |
| Sat and Sun | risotto 275 + ragu 300 | risotto 275 + ragu 300 |
| Total | 425 | 450 |

The stir-fry week now wins by 25, so Garnish breaks the fish rule instead. The stir-fry, the dal and the soup score 450 whichever of them goes on Friday, so the hash decides which one Garnish offers there. At the default penalty of 2000, the stir-fry's Friday costs 1000 more (325 − 2000 = −1675), so its week totals 450 − 1000 = −550, and the fish week's 425 wins.

One rule has no penalty, because it isn't a preference to be weighed. **Once a week** keeps a recipe from appearing twice in the same week, counting dinners already on the plan. Garnish compares how often each week breaks it before it compares points, so no score, however high, can put a dish on two nights while another recipe could fill one of them. If the library runs out, for example when only one recipe can fill two open dinners, Garnish offers it twice, and the second night's breakdown shows **Once a week** as **Gave way**. Leftovers are a night off in the template, so they never count as a second appearance.

## Why does fish keep landing on Friday?

Here, because Friday asks for it. A household that never asked can still see it week after week. To find out why, open **Plan the week** (or **Review the suggestion**) for a week whose Friday is still empty, and press Friday's row. Its breakdown lists every rule that said something about the night:

- **Your week**, "Friday is fish or seafood", marked **Kept**: the template asks for it. In **Settings › Planner › Your week**, press Friday and set **Asks for** to **Anything**. To move fish night, press another day, set **Asks for** to **Main ingredient**, and tick **Fish** and **Seafood**.
- **Bring back what is due**, "wanted every week": a rhythm by kind (Settings › Planner, **Add a rhythm**), or the dish being a favourite, brings it back every week. A rhythm says how often, not which night.
- Neither: the fish is just due, and Friday is where it fits. Out of the box Monday to Thursday take only recipes 45 minutes or less, so a fish dish that takes an hour can only go on Friday. The breakdown doesn't show a time limit that was kept, so compare the recipe's time with those 45 minutes.

## Where do the points come from?

Most points come from **Bring back what is due**. Garnish counts the days from when a recipe was last eaten to the Monday being planned, and divides by the recipe's **rhythm**, how often the household wants it. A dish exactly due scores 100. Past that the score grows more slowly: the stir-fry, wanted every week and last had six weeks ago, scores 275, not 600. Scores move in steps of 25, so dishes about as overdue tie. The formula and a table of values are in the [overdue reference](../reference/plan-and-shop.md#overdue).

A recipe's rhythm is the shortest rhythm by kind that matches it, else the household's **How often**, else the library's own pace: dinners in the library divided by dinners the template plans a week. Here that is 9 ÷ 6 = 1.5 weeks, which the reasons round to "every 2 weeks". A favourite's is halved but never under a week, so the stir-fry's reads "every week". A recipe never made is due two weeks after it was added, so the risotto, added ten weeks ago, scores 275.

The other points are small, such as +50 for a favourite and +25 for sharing a fresh ingredient with another night, so they settle ties without letting a well-liked dish crowd out a forgotten one. Every rule's default is in the [rules reference](../reference/plan-and-shop.md#rules).

## What counts as eaten?

A recipe planned on a day that has gone by counts as eaten, whether or not anyone pressed **Made this**. That's why the lemon fish counts as eaten on the 10th. Made this confirms a planned dinner, or adds one that was never planned. So a dinner planned but skipped still counts: if the household ate out instead, take the entry off the plan, or the dish won't come round again until its rhythm has passed.

When you plan on a Sunday, that night's dinner counts too, because it will have been eaten by Monday. Garnish reads a year of plan and cook log back, and a recipe's last logged cook covers anything older. A text line such as "Dinner at Mum's" counts for nothing.

## Which nights does it fill?

Dinners only (breakfast and lunch are added by hand), on days from today on that have no dinner yet and that the template doesn't take off. Plan the week never changes a day that already has its dinner. An entry that names no meal counts as the day's dinner, so Wednesday's "Dinner at Mum's" keeps the planner off Wednesday, and so does a lunch added without the **Lunch** chip. Thursday, the night off, gets "Leftovers" written on it. That leaves Monday, Tuesday, Friday, Saturday and Sunday.

Where a recipe hasn't said something, the planner lets it through. A recipe marked neither weeknight nor weekend goes on either, which is why the risotto can take Saturday. A recipe with no time recorded passes any time limit. A day that asks for a facet is the exception: the recipe must have it, or every unmarked recipe would count as Friday's fish.

## What do Swap, Compare all and Next best week change?

**Swap** gives one night its next best recipe while keeping the other nights fixed. Swapping Tuesday offers the pumpkin soup (275), then the san choy bow, which gains 25 for sharing coriander with Monday's dal. (Shared onion earns nothing: it's in more than a quarter of the library.) Once Swap has offered everything, it starts again from the best.

**Night off** empties a night and judges the week again without it. Pressing it again asks Swap for that night's best.

Pressing a night's row opens its **breakdown**: every rule that said something about the night, with its points. A broken rule shows what it cost, and the total includes that cost. Friday's reads:

```
Not two weeks running     Had it 4 days ago            −800
Your week                 Friday is fish or seafood    Kept
Bring back what is due    Last had 4 days ago,
                          wanted every 2 weeks          +50
Total                                                  −750
```

A rule that was kept and gives no points says **Kept**. **Gave way** appears only for **Once a week**, which has no penalty to show.

**Compare all** lists every recipe for the night with the other nights held, and its points there, penalties included, as in the breakdown. On Tuesday the stir-fry reads 325, the soup 275 and the tacos −750 ("Had it 6 days ago"). A recipe on another night goes to the foot: the dal reads "On Mon" and −225. That is its 275, less 500 because on Tuesday too it would put legumes on two nights running. It earns nothing for the coriander it shares with Monday's dal, since that is the same dish, not another use for the bunch. **Only ones that fit**, on by default, hides those rows and any that break a rule. Pressing any other recipe puts it on the night.

**Next best week** steps through the other weeks the planner kept, each a different set of recipes. Here the second week swaps the dal for the pumpkin soup and also scores 425. The third has both the soup and the dal but no stir-fry, and without the favourite it scores 375.

### Is the offered week really the best?

On a library this small, yes: the search finishes, which proves it. Garnish compares whole weeks, so it can see what serving the only fish on Monday would cost on Friday. Its effort is capped, so on a large library it can stop early and offer the best week it found. When a rule is broken, the page says whether the week was proven best, and if it wasn't, Swap may find one that keeps the rule.

## What happens when you press Add?

The **Ready** step asks **How many are eating** (remembered on the device, 4 to begin with) and offers **Add the week to the shopping list**, ticked. Here the button reads "Add 6 to the plan": five dinners and Thursday's "Leftovers". Garnish checks every recipe, then writes the whole week in one go. If a recipe was deleted while the screen was open, nothing is written and the page says "Couldn't plan the week".

A recipe that offers a choice of ingredient, such as chicken or beef strips, takes the option its earlier entries used least ([how the plan chooses](scaling.md#how-does-the-plan-choose-a-cheese)). If the box was ticked, the week then goes onto the shopping list, each meal once ([what happens when a whole week goes on the list](shopping.md#what-happens-when-a-whole-week-goes-on-the-list)).

## Can Garnish plan the week without being asked?

Yes, once **Plan next week on its own** is switched on in Settings › Planner; it starts off. At the day and time the household picks (Saturday at 9:00 unless changed, in the time zone of the device that saved the setting), the server plans the following Monday-to-Sunday week as Plan the week would, and sends **Next week is planned** ("5 dinners suggested by your rules. Have a look before you shop.") to every device with alerts on. For this household, Saturday 12 December at 9:00 gives the same week as above.

What it plans is a **suggestion**, kept apart from the plan, because writing it onto the plan would make a week nobody cooked read as eaten. Home shows "Next week is suggested" with **Review**. Each empty night on the Plan page shows "Suggested: …" faintly, and **Plan the week** becomes **Review the suggestion (5)**. Review opens Plan the week on the suggested dinners, leaving out any night planned by hand since, and **Add** writes the week and ends the suggestion. A suggestion nobody adds lapses once its week begins.

The server plans each week at most once, and catches up after downtime if the week hasn't begun. A week with no empty night keeps nothing and sends nothing. **Plan now** plans next week straight away, replacing any suggestion already there.

A backup leaves out both the schedule and the suggestion. A restore keeps the schedule and empties the suggestion, because its recipes came from the library the restore replaced.

## Why does the same rule keep breaking?

Usually because the library can't keep it. Run the default rules for eight weeks over these nine dinners, taking each planned week as eaten, and *Not two weeks running* breaks 21 times in 47 dinners. The lemon fish is the only recipe that can keep Friday, and it can't come every week without breaking that rule.

There are three ways out: add fish recipes, change Friday in **Your week**, or lower one of the two penalties so the household chooses which rule bends. **What the planner can see**, at the foot of Settings › Planner, counts recipes missing what the rules read, such as a main ingredient or a time.

Design · [Why the planner compares whole weeks](../design/planning.md) · [Checks for contributors](../development/checks.md#planning)
