# Features

One walkthrough a feature, for understanding garnish without reading its code. Each says what the feature is in plain words, follows one real case through it with output captured from the running code, then covers the variations, what is kept where, what can go wrong and where the code is. The exact facts behind each are in [reference/](../architecture.md#reference); the overview is [architecture.md](../architecture.md).

## The recipe

- [The recipe and its editor](recipe.md): what a recipe is, how it is typed, checked and saved.
- [Ingredient lines](ingredients.md): a line read into amount, unit, food and note.
- [Scaling, sub-recipes and choices](scaling.md): servings, a recipe inside another, alternatives.
- [Foods, units, aisles and tags](vocabulary.md): the household's words, the starter set, merging.
- [House style and restyle](restyle.md): the style guide, the facts check, the author's original.

## Getting recipes in and out

- [Recipe import](import.md): a web page, a paste or a file becoming a recipe.
- [Backup, restore and export](backup.md): the whole household saved and put back; one recipe out.
- [Finding recipes](search.md): search, tags, facets, sorting, shelves.

## The week

- [Meal plan and planner](planning.md): the week, Plan the week, weeknight and weekend.
- [The shopping list](shopping.md): adding, merging, aisles, pack sizes, the trolley.
- [Cooking](cooking.md): ticks, timers and alarms, the wake lock, voice, the assistant.
- [Cook log and photos](timeline.md): Made this, last made, how photos are stored.

## The library

- [The library](library.md): the field guide as code, lessons and practice recipes.

## The machinery

- [How the app runs](runtime.md): a page loaded, a change saved, a tick with no connection and the outbox, a deploy.
- [Adaptive design](adaptive.md): one app split at 1024px into a phone's and a desktop's, one page drawn both ways, the frames, sheets and swipes.
- [Back and the history](navigation.md): Back as a pile of cards: places reset it, finished tasks leave no card, an open sheet is one.
- [How it looks](look.md): the design system, the theme, dark mode and the fonts.
- [The phone app](pwa.md): installing, the service worker, losing the connection, a new version, timer alerts by push.
- [The AI layer](ai.md): providers, the model per use, a restyle end to end.
- [The MCP connector](mcp.md): an assistant connecting through OAuth and calling a tool.
- [Shipping and running it](shipping.md): the build, Docker, CI and releases, diagnostics.
