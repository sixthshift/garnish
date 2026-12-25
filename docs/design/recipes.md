# From a recipe to the shopping list

A pie can have a filling and a pastry. A heading printed above a few ingredient lines looks fine on a page, but it can't tell the editor which steps travel with the pastry. Garnish gives each part its own ingredients and steps. An ordinary recipe has one unnamed part, so it needs no extra heading and the editor needs only one way to store steps.

Everywhere else Garnish follows Mealie's tables ([Borrow before inventing](principles.md)). Inside a recipe it doesn't. Mealie marks a heading with a flag on an ingredient line, which owns no steps, and parts can't be added to stored recipes later without rebuilding every one, so they were there from the start.

A cook might prepare everything before starting either part. A step can therefore refer to an ingredient anywhere in the same recipe. Moving a step changes where it's read. It needn't change which ingredient it uses.

## When the pastry has a recipe of its own

The household can buy pastry today and write down how to make it tomorrow. The ingredient carries the link to the pastry recipe, so nobody has to edit every pie that uses it. A substitution, on the other hand, belongs to a particular ingredient line. An alternative that works in a pie needn't work everywhere else.

One level covers the recipes the household cooks. The pie follows edits to its pastry. That keeps corrections in one place at the cost of being unable to reproduce an older pie from the parent alone. [Scaling and choices](../understanding/scaling.md) follows the quantities through both recipes.

## Reading an ingredient line

A line becomes an ingredient, an amount and a unit by rules, and every rule runs on every line from every site. A rule written for one site's habit can misread someone else's recipe. A cosmetic flaw costs little by comparison: the note is only shown, it takes a second to edit, and the line as typed is kept beside it. So a new rule has to fix a pattern that gives the wrong amount, unit or ingredient on real lines. The slash amount (`250g / 8oz green beans`) met that bar because it stopped the ingredient being found on lines from many sites. A stray comma at the start of a note doesn't. [Ingredient parsing](../development/checks.md#ingredient-parsing) has the benchmark that measures it.

## When the plan chooses the cheese

A lasagne can take mozzarella one week and ricotta the next. The alternatives belong to the ingredient line, because ricotta suits this lasagne and not every dish that uses mozzarella. The choice belongs to the plan entry, because variety across a week is decided there and the shopping list has to buy what was chosen.

The entry keeps its choices as a small JSON value, line to ingredient, rather than as rows pointing at the lines. Saving a recipe deletes its lines and writes them again under the same ids. A row that pointed at a line would be deleted with it on every save, while a value that names the id still finds the line afterwards. A choice naming a line that has gone is ignored, and the entry falls back to the line's own ingredient.

## Why the method is a form

The household wants every recipe to read the same way, so that a cook finds the heat, the cue and the time in the same place whoever wrote it. The house style began as a list of statements, and a model rewrote the author's sentences under them. A rewrite can't promise sameness. Two recipes rewritten under one set of statements are still two pieces of writing, and no check can say that a sentence is in the wrong voice.

So a step in the house style is stored as data. It has a label and a list of actions, each one thing done, with a box each for the heat, what goes on meanwhile, the cue, the time, a condition and a repeat, and notes that say which kind they are. A model does the part that needs reading, once: it sorts the author's method into the boxes. Code does the part that must never vary: it prints the page. [House style and restyle](../understanding/restyle.md) follows one recipe through, and the boxes and the rules of the print are in the [reference](../reference/recipes.md#house-style).

### What was tried

The shape was tested on 23 and 24 December 2026, on fourteen recipes of different kinds: stir-fry, stew, baking, bread, sugar work, slow cooking, a ferment and a salad among them. Every one of these tests used stand-in models.

| What was tried | What it showed |
|---|---|
| A model that never saw the original wrote the recipe back from the form alone | No number, ingredient or condition was lost, so the form can hold a recipe |
| Code printed the page from a form whose box could hold several verbs ("add, spread and let sear") | It read badly. Code can't fix the grammar of a sentence it can't take apart |
| Code printed it from a form where each action is one clause, with the rest added in a fixed order | It worked |
| Bread | It strained the form most, because bread runs on a schedule and not on a list of actions |

Four of those forms, a stir-fry, a curry, a caramel and a loaf, are the printer's test cases (`test/domain/recipes/form/fixtures/`).

The app's real prompt was then tried by hand with two stand-in models, over a stir-fry, a curry, an eggplant dish and cookies, under the word-matching check of the time:

- The middling model passed two at once and a third after one revision. The curry was left with one finding, a condition reworded inside a note.
- The small model passed the three replies that could be read. The fourth was broken JSON, which a provider that enforces the answer's schema wouldn't return. It cut the curry into 14 steps where the middling model made 8.

A small model can fill the form, then, but it judges less well where one stage ends and the next begins.

### Who checks the form

A second question to the model does: it is shown the author's recipe and the form as it prints, didn't write either, and is asked whether a cook following only the form would do what the author said.

Until 25 December 2026 code did it, in about 1,600 lines that matched words. It paired each "if" and "until" of the author's with the most alike in the form, and looked for every ingredient by name. It kept failing in new ways, and each repair made it longer. On a mapo tofu it took "(if using)" for "if you are using homemade chili oil", reported the oil as lost, and refused a good form. The two were then compared on four real forms filled by the household's own model (Claude Opus, through its gateway), with one mistake planted at a time:

| | Reading by the model | Matching words |
|---|---|---|
| 17 planted mistakes | 17 caught | 5 caught |
| 7 forms with nothing wrong, 3 of them harmlessly reworded | 0 refused | 3 refused |

The word match missed the oven's two temperatures swapped, "discard the marinade" for "save", a step left out that had no number in it, two steps in the wrong order, and salt nobody asked for. Each case was asked once, of one large model, and the mistakes were planted by whoever wrote the question, so the figures say which is better and not how good a smaller model would be.

A harder trial followed the same day, over eight forms (bread, a stew, a five-day ferment and a banquet of 45 ingredients among them) with mistakes planted by rule: a time doubled, a line gone, a cue gone, a heat swapped, a "not" removed, an instruction invented, a half made the whole. Good forms were read again unchanged.

| Model | Planted mistakes caught | Good forms refused |
|---|---|---|
| Claude Opus | 43 of 46 | 1 of 16 |
| Claude Sonnet | 23 of 24 | 2 of 4 |
| Claude Haiku | 23 of 24 | 3 of 4 |

The smaller models see as much and object to more. Four of the six refusals were one thing: the author's "45 minutes or until golden" prints as "until golden, 45 minutes", and the reader took that for a change. It is now told that this is how the format says it, and that is why the list of what is *not* a finding matters as much as the kinds. The reader must also be shown the form as the page draws it. Shown each step's tips gathered at its end, it said they came too late.

Three things stay with code. It looks for the author's numbers and hands the reader those it can't find, since a reader's eye can slide over a changed digit. It holds every ingredient line to one place. And it treats a form nobody could read as not passed.

What this costs is a second wait, of six to fifteen seconds with the provider to itself, and an answer that can differ between two runs. A step edited on the Style page is also no longer checked as it is typed. That was given up on purpose: what a person writes is theirs to decide.

### What a change has to know

**The look lives in the printer, not in a setting.** The statements went, and Settings › Style with them, because nothing a statement said could change the page any more. A household that wants the time first, or no bullets, needs a change to `src/domain/recipes/form/print.ts`. In return, that one change reaches every recipe in the house style the next time it is opened, because the words are never stored beside the form.

**The clause is the soft spot.** Everything else in an action is a fact in a box, but what to do is still a phrase the model writes. The second reading reports a clumsy one, but that never holds a form back.

**The words win.** The app, an assistant and a pasted document all hand a step back with its words, whether or not they changed them. On a save, words that match the print are nobody's edit, and the form is kept. Any other words were typed by someone who saw the print and changed it, so they replace the form (`storedWords`, `src/domain/recipes/recipe/stepWords.ts`). Keeping the form and ignoring the words would throw away what a person had just written. The cost is that one changed word turns the step's lines back into a block of text until the recipe is restyled. The editor avoids it by editing the lines themselves.

**Notes sit under their lines.** A warning was never in question: it has to be read before the cook acts, so it is a line of the step. Tips and reasons were first gathered into one supporting line at the foot of the step, and there a tip was read after the cook had moved past the line it explained. Each is now under the line it is about, in quieter type. For a reader of words alone, such as the connector, they are still gathered into the supporting line, because a timer is found in a step's text and "every peek adds 20 minutes" is not a timer.

**A recipe with no model stays in words.** Sorting a paragraph into boxes takes reading, and there is no rule that does it safely. A step in words is therefore not a failure or a stage on the way. It is drawn as it always was, and the two kinds can sit in one recipe ([Judgement to the model, facts to code](principles.md)).

**The model is trusted with nothing it could break.** It names ingredient lines by number, so it can't change an amount. The head of the prompt says that everything that matters to the cooking is kept and nothing is invented, and a second reading looks for what was lost ([A recipe keeps what its author said](principles.md)). The prompt is code because each of its rules is one the printer or the parser depends on. When every model gets a form wrong in the same way, the prompt is at fault, and a bigger model isn't the fix. A change to it is tried on two models first ([Trying the AI on real recipes](../development/local.md#trying-the-ai-on-real-recipes)).

### What isn't settled

- **Which ingredient lines an action uses can't be edited.** The model answers them and the form stores them, with the part of the line used, such as "1 tbsp". They set the step's links at the restyle and decide which links follow a step when it is split. No screen shows them yet, so there is nothing to correct them against.
- **Start ahead also fires for a long unattended cook.** The banner is made from the longest wait the cook can walk away from, and a four-hour roast is one as much as an overnight marinade is. Telling them apart needs another fact in the form.
- **A small model refuses good forms.** That costs a correction nobody needed, and on an assistant's import it can leave the recipe in its author's words.
- **The household's existing recipes are not in the form.** Each has to be restyled, which asks a model and writes to the household's data, so nothing does it on its own.

## What the shop actually needs

Two dishes each need 150 g of butter. The shop sells 250 g blocks. Rounding each dish first gives a total of 500 g. It happens to buy the right number of blocks, but it loses the fact that another dish could use 200 g without buying a third. Garnish keeps each contribution and rounds the combined amount only for display. A fixed quantity skips serving adjustments. It still contributes once per dish.

Whether quantities can be added sometimes depends on the ingredient. A cup of flour and a cup of sugar have different weights, so the conversion belongs to the ingredient. Without a known conversion the list keeps separate lines. The [shopping walkthrough](../understanding/shopping.md) covers the cases where the units don't agree.

A planned dinner remembers that its ingredients went onto the list. A shopping line is a poor place to remember this because it can combine several dinners and disappear when someone clears the trolley. Two nights serving the same pie are two purchases, while pressing **Add this week** twice should buy each dinner once.

The page is written from the shop's side. Its first design was the recipes' account of themselves, each line followed by every dish that wanted it, and with two weeks planned one line of garlic was a paragraph. In the shop the question is what to pick up next, so a line is an ingredient and an amount to take off the shelf, and the account is one press behind it. The other questions have a slice each: what this dinner still needs, and what can wait.

An ingredient can have a picture, for knowing galangal from ginger at the shelf. It is small on the row and larger behind the amount. The starter pictures come from one AI-generated set, chosen because they look alike and are free to use, and each was looked at beside its ingredient. An ingredient with no right picture has none: a wrong one is worse than a gap. They are ordinary files in the household's own folder, like a recipe's photo, so there is one way to store, replace and back up a picture. The cost is about 6 MB in every backup.

A list that names the cumin every time a recipe uses it stops being read, so an ingredient can have a check-in: after it is got, the list assumes it is in the house for a length the household chose, then lists it again. Mealie stops at an on-hand flag, which is the same idea with one length, forever. Garnish adds the lengths because a jar of spice does run out, and a flag that never lapses leaves the household to remember when.

A check-in is a date and a length, never an amount. Counting what each recipe takes from a pack was turned down: "oil for frying", "salt to taste" and cooking off-recipe make the count drift within weeks, after which the household looks in the cupboard anyway. The household never has to account for the 200 g left in a pack. A length is wrong when the household cooks in phases, and the cost was accepted: an ingredient that returns early costs one tick, and an ingredient that runs out early is the case the household notices without help.

An ingredient whose check-in has come round waits in one card, Check the cupboard, with when it was last bought. It first came back as an ordinary line among the shopping, and there it read as the old clutter: seventeen jars spread over six aisles, each to be ticked at home. Together they are one look in the cupboard and one press. The rule for when stays a date and a length. A count of recipes cooked that tuned itself was more accurate and harder to predict, and it was dropped for a rule the household can read off the ingredient's row.

What the list leaves out is still stored as a line, with its amount and its dishes, and counted at the foot of the cupboard card. The household can pull it back whole, and the list stays a record of what the recipes asked for.
