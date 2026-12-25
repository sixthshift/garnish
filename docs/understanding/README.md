# Understanding Garnish

Follow a recipe from the page you found it on to a meal on the calendar and a shopping list in the supermarket. For step-by-step tasks, use [Find your way around](../guides/kitchen.md). For exact names and limits, use the [reference](../reference/README.md).

## Why did Garnish do that?

| Question | Page |
|---|---|
| Why was my save refused when someone else had the recipe open? | [The recipe and its editor](recipe.md): a save replaces the whole recipe, so one made from an old copy is refused instead of merged. |
| Why does "2 cloves of garlic" show as "2 cloves garlic", and how do I fix a line read as the wrong ingredient? | [How Garnish reads an ingredient line](ingredients.md): the line is stored as an amount, a unit, an ingredient and a note, and written out again from those. |
| What changes when I cook for six instead of four? | [Scaling, sub-recipes and choices](scaling.md): every amount is multiplied as the page is drawn, except the fixed ones. |
| What happens to my recipes if I rename or merge an ingredient? | [Ingredients, units, aisles and tags](vocabulary.md): each line points at the ingredient, so the change reaches every recipe that uses it. |
| Can a restyle lose a step or an amount? | [House style and restyle](restyle.md): Garnish checks the result against the original, and you choose between the two side by side. |
| Did the import get the recipe right? | [Importing a recipe](import.md): how a page is read, what a model may change, and what to check before saving. |
| Will my filters survive opening a recipe? | [Finding a recipe](search.md): everything you choose on Recipes lives in the page's address. |
| Why does fish keep landing on Friday? | [How Garnish plans a week](planning.md): the planner weighs the cost of missing fish Friday against the rest of the week. |
| Why are two recipes' onions one line? | [How the shopping list adds up](shopping.md): the same ingredient in units that convert is added to the line already there. |
| How does a timer ring with the screen off? | [Cooking from a recipe](cooking.md): the server sends the alert, because a locked phone freezes the page. |
| Why didn't logging an old cook change **last made**? | [The cook log and photos](timeline.md): last made is the latest date in the log, so any date you log is safe. |
| Can the household correct the library? | [The library](library.md): it ships with each version of Garnish, and a backup never touches it. |
| What does a restore throw away? | [Backup, restore and export](backup.md): everything since the backup, and what a server stopped mid-restore leaves behind. |
| What does a phone keep when the Wi-Fi drops? | [The phone app: offline, updates and alerts](pwa.md): the page already open, waiting ticks and notes, drafts, and nothing after a reload. |
| What does Garnish send to a model, and when? | [What Garnish asks a model to do](ai.md) |
| When does the rest of the household see a note I wrote? | [Can the household see my note?](../guides/notebook.md): as soon as it reaches Garnish. A note written with no connection waits on the phone until it can be sent. |
| What can an assistant do once it's connected? | [The MCP connector](mcp.md): what the pairing code and the consent boxes allow, and what only your tunnel protects. |

## Changing Garnish

[Design](../design/README.md) explains the choices behind these behaviours and what a change needs to preserve.
