# How much can an import decide?

A recipe site can supply a perfectly good list of ingredients and still leave open which ingredient a line means, or that the icing is made apart from the cake. Garnish can ask a model to settle those without giving it permission to change the amounts.

## Separate the words from the layout

Garnish looks for structured recipe data shared by many sites. Site-specific readers would need repair whenever a publisher rearranged a page. Mealie and Tandoor, the apps Garnish copies by default, both run several hundred per-site readers before anything else, so switching to either wouldn't remove that weakness. The standard recipe data is the part of their approach that doesn't decay site by site. The same test admits one plugin's markup: Garnish reads the ingredient groups WP Recipe Maker writes, because that is one plugin's standard output used across many sites, not one site's layout.

Fetching the page directly also avoids starting a browser for every recipe. When that misses content rendered by scripts, a browser can give the reader another view of the same page. A missing page never goes to the browser, because a drawn "Page not found" carries link-preview tags that the rules would read as a recipe of that name.

When Garnish already has the lines, it can hold a model's answer to them. When the page supplies no structured recipe, the model reads its text and there is nothing to compare the answer against. The [import walkthrough](../understanding/import.md) explains what to check in that case.

The site's labels are weak evidence for how a household organises its collection. A model can suggest classifications from the recipe and choose from the household's tags. Without a model, the household can fill them in. Only the household knows whether a forty-minute roast belongs on a weeknight.

## Who can correct a guess?

An ingredient line has two jobs. A cook must be able to read it even when Garnish can't parse it. The shopping list needs a known ingredient and unit before it can combine amounts reliably. No set of fixed rules reads every line a recipe site writes, and switching apps doesn't change that. Keeping the author's text lets one job succeed when the other can't.

A person reviewing an import can spot that “large” isn't a unit. An unattended save has no such check. Creating that unit would affect the next recipe the household imports. Garnish therefore creates no units on that path. It creates an ingredient only from a line it can read confidently, or where a model named one. [Ingredient lines](../reference/recipes.md) gives the matching rules.

An assistant can find a page and ask for it to be imported. Garnish reads the page itself so the same checks apply whichever assistant found it. The [architecture walkthrough](architecture.md#following-an-assistants-import) shows which requests cross the home network boundary.

## One model stage, one review

Until December 2026 an import with a model had two stops, Check for the lines and Style for the method, and asked the model about parts twice. It first sorted the page's lines under their headings, held to an exact copy of every line. Then the form laid the parts out again. In imports of two real pages the sort changed nothing and took 12 and 21 seconds, so it went. On a carrot cake whose data has no headings, the form alone made one part with the icing as a step of its own, where the page's heading would have made a second part. That is the cost of dropping the sort: the form reads the recipe's lines and never the page's headings.

Check went for a different reason. The household expected to review a finished recipe, not to confirm that a page had been read. Its real work was settling what each line says, so a model now does that, and the household sees it in the finished recipe, beside the author's. At first that was a question of its own: the model was shown every line beside the rules' reading and corrected the wrong ones, amounts included. An earlier version asked only for the ingredient and kept the rules' amount, and that was worse than no answer: "1,500 g flour" had been safe as unread text, and became one flour. Measured on 25 December 2026 on three models of different sizes, the readings were:

| Lines | Rules alone | Large, middle, small model |
|---|---|---|
| 60 of the household's ingredients, in the words around them a recipe uses | 36 | 60, 60, 60 |
| 24 with a trap ("5 cloves", "onion or garlic powder") | 19 | 24, 24, 23 |
| 32 with an awkward amount ("a cup and a half", "2 x 400g tins", "1,5 kg", French, Spanish) | 5 | 30, 30, 31 |

## The whole recipe, twice

The lines, the kind of dish and the method were three questions only because they were built at three times. The household asked why the first pass wasn't the whole recipe and the second a review of all of it, and there was no good reason. Now one question reads the whole recipe and a fresh one reviews the whole result. The method tells the model what a line alone doesn't, and the review can catch a misread ingredient, which nothing did before.

On the same recipes with the same model, the two ways took as long, about fifty seconds. The one question sent the tablespoon of salt in "1/4 c. kosher salt plus 1 tbsp for the slaw" to the slaw, where the separate one had added the two together. The review caught "2 dessertspoons marmalade" read as 2, and sent back a teaspoon of sugar that had been dropped.

Three choices inside it:

- **Garnish converts before the review, and the reviewer is shown both figures.** After the review would be easier to compare, but some lines go wrong only once converted: "325F/170C" became two different Celsius figures. So the reviewer reads the line that will be cooked from, with the author's figure behind it.
- **The reviewer doesn't make the correction.** What it finds goes back to be fixed in a new question, and the result is reviewed again. A reviewer that made its own changes would leave them unread.
- **A correction isn't blamed for old faults.** A reviewer notices different things on a second look. Counting those against the correction alone once threw away a right fix, so a fault that was there before counts against both versions.

An assistant's import is read the same way. Its call may give up after a minute, and the reading takes about that long, so the page is saved in its own words first and read afterwards. For a while the connector asked two smaller, quicker questions instead, and nothing reviewed its ingredients. The household chose a recipe that looks rough for a minute over one that was read less well. The first save makes no ingredients, because an ingredient made from a misread line ("lean", from "lean pork belly") would outlive the correction.

## Whose judgement stands

Until 26 December 2026 the rules still had a say after the model had read a line. They kept their own leftover words as the note where they agreed on the amount, refused a note or a new name that used a word the line didn't, asked for a quote behind every tag, and put their own reading back whenever they refused the model's. They dated from before the second pass, when nothing else looked at the answer. They cost more than they caught: "800g / 28 oz can crushed tomato" lost its "crushed" to them, and a translated name was refused for being a translation. What matters in a line depends on the recipe, and only the model has read the recipe.

So the model's reading is taken, and a second model reviews it. Code keeps what needs no judgement: the sums, looking names up in the household's lists, and noticing that a line was skipped or two were mixed up. A slip of that kind goes back to the model, because answering it with the rules' reading would put a guess where the household expects a reading. The cost is that a mistake both passes miss gets through. On Review a person can see it, with the page's own words beside it. In an assistant's import nobody looks first.

The rules' reading is all there is when the model can't answer, and for a household with no model, which still has Check.

What this gives up is speed to the first screen. The rules' reading used to open at once, and the finished recipe takes half a minute or more.

## What the model is told

The import's question had grown to about four thousand words by the end of December 2026, before the household's lists and the recipe. Each fault found had added a rule. It was written again in about thirteen hundred, with one worked recipe in place of most of the rules, and the ingredients answered inside the parts that use them, so nothing is said twice.

On the household's own model, the old question on a real chilli page took 107 seconds, was corrected once and still left two raw lines. The new one took 52 seconds and passed first time. Five other recipes passed first time too, in 25 to 44 seconds. The one failure on the way was a format too strict to hold "8 x 4 or 9 x 5 inch", which is why measures are now written in the sentence, in braces, and read leniently.

The reviewer had also been taking out good advice. "Don't skip the stock cubes" is in the chilli page's introduction, which only the first pass was shown, so the reviewer called it made up. It now sees the introduction.

### Where the author's notes go

The notes under a recipe were dropped until 26 December 2026. The recipe data has no field for them, and the model was told to take out "(Note 3)", which by then pointed at nothing.

They could have been kept as the author grouped them. The household chose to have them shared out, because Garnish already has better places for most of what they say. A swap belongs with its ingredient, where scaling and the shopping list can use it, and a warning has to be read before the cook acts. What it costs is that the notes no longer match the page's, and that a model may put something in the wrong place. The second reading is given the author's notes for that reason, and the original is kept.

What is left of the notes belongs to the finished method, not to the recipe as it was read. A method that is refused, skipped or restored therefore has the author's notes whole again, with no rule of its own.

The author's own numbers go. They count notes that have since been shared out, so "(Note 3)" would point at the wrong one. A line keeps the id of the note it points at, and the number is counted when the recipe is drawn. A stored number would have to be corrected in every line each time a note moved.

Finding the notes on a page is by plugin and not by a heading that says "Notes", for the reason [the ingredient groups](#separate-the-words-from-the-layout) are: one plugin's markup is the same on many sites. Each one was checked against real pages before it was added.

## Restyling is a different promise

A restyle deliberately changes wording and regroups steps, sorting the author's sentences into a form that Garnish prints. An exact text comparison would reject the work the cook asked for. Instead, the model reads the two versions side by side and says what was lost, changed or added. Dropping “if the sauce is too thick” can change the dish even if every quantity survives, which is why [a model and not a word match does it](recipes.md#who-checks-the-form). The [house style walkthrough](../understanding/restyle.md) covers what that reading can miss and how the cook compares versions.

## The provider

The household chooses which provider can receive a request, in Settings › AI model. There is one kind: any model API that accepts OpenAI-style requests, reached with a key. Garnish once also offered a Claude subscription through Claude Code. It was removed in December 2026. It added a 230 MB program to the image, and that program was an agent that could read files and run commands, so every question had to lock it down. Its connection test couldn't prove the token without spending usage. Claude stays reachable through any OpenAI-compatible gateway that takes a key.

Until December 2026 the provider was set by three environment variables, `AI_PROVIDER`, `AI_API_KEY` and `AI_BASE_URL`, on the argument that a deployment should say in one deliberate line which AI it uses and where its recipes go. That put the choice out of reach of the screen where every other AI choice is made: changing a key meant a terminal, an edited file and a recreated container, while changing a model was a dropdown. The endpoint and the key are now entered in Settings › AI model and kept in the database, and the variables are no longer read (`test/server/ai/provider/index.test.ts`, "the environment sets nothing…"; `test/docker/compose.test.ts` keeps them out of the compose file). With one kind of provider, a saved key says everything `AI_PROVIDER=api` did.

Three things follow from keeping a secret in the database of an app with no accounts.

- **The key is stored as itself.** Garnish has to send it to the provider, so it can't be a hash. Encrypting it would need a second secret kept outside the database, which is the environment variable again. The database file already holds everything the household has, on the same disk a `.env` would be on.
- **A backup leaves it out.** A backup is a file the household copies elsewhere, and a key shouldn't travel in it. A restore keeps the key the server has, as it keeps the chosen models. `test/server/backup/backup.test.ts` ("the provider's key and endpoint stay out of a backup…") checks both. The copies Garnish makes of the whole database before a migration or a restore, in `backups/` beside it, do hold the key.
- **Anyone on the network can change the provider, and nobody can read the key.** Settings shows only its last four characters, and no server function returns it (`test/api/rpc/ai.test.ts`, "nothing a browser is sent holds the key…"). Every save asks for the key again, including one that changes only the endpoint. Otherwise someone on the network could point the stored key at an address of their own and collect it. The same test file checks that a save without a key changes nothing. The MCP connector, the one door open to the internet, has no tool that reads or sets the provider.

What this gives up is the operator's control. Before, only someone with access to the server could decide where recipes are sent. Now anyone in the household can, which fits [the household decides](principles.md) and the absence of accounts, and costs a deployment where the operator and the household are different people.

The household chooses a model for each use in Settings so it can change one without changing the others. [What Garnish asks a model to do](../understanding/ai.md) describes what leaves the household for each use.
