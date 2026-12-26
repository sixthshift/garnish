# Checks by feature

Choose the feature you are changing. Follow its walkthrough to see what the household expects, then check the boundaries below. [Testing](testing.md) explains how to run the suites.

[Editing recipes](#editing-recipes) · [Ingredient parsing](#ingredient-parsing) · [Household vocabulary](#household-vocabulary) · [Scaling](#scaling) · [Recipe search](#recipe-search) · [Import](#import) · [House style](#house-style) · [AI](#ai) · [MCP](#mcp) · [Planning](#planning) · [Shopping](#shopping) · [Cooking](#cooking) · [Cook history](#cook-history) · [Library](#library) · [Backup and restore](#backup-and-restore) · [Notebook](#notebook) · [Phone app](#phone-app) · [Back and the history](#back-and-the-history) · [Layouts](#layouts) · [The look](#the-look) · [Shipping and the start](#shipping-and-the-start)

## Editing recipes

[Walkthrough](../understanding/recipe.md) · [From a recipe to the shopping list](../design/recipes.md)

The whole-recipe save is the boundary. A change that lets part of a recipe be written separately has to answer what happens to the links and ids it touches, and to the conflict check. Keep these true:

- A save from the app never silently overwrites a newer one ([Nothing fails silently](../design/principles.md)). `test/api/rpc/recipes.test.ts` saves from a page loaded before another save and expects the refusal, and checks that a logged cook's date survives the editor's save. An assistant's edit through the MCP connector is deliberately not checked: its edits are adjustments made along the way, and the latest stands ([The recipe and its editor](../understanding/recipe.md#what-if-someone-else-saved-first)). `test/server/mcp/endpoint.test.ts` ("an assistant's change is built on the recipe as stored…") checks that an `update_recipe` starts from the recipe as stored, so a field it leaves out keeps an app edit made since the assistant read it.
- Ids sent are ids kept, so links, ticks and choices survive an edit. `test/db/models/recipe/repo.test.ts` covers the round trip, the slug rules, cross-part links and the dropped link, and a failing write that leaves the previous recipe intact.
- A line keeps what was typed ([A recipe keeps what its author said](../design/principles.md)): `original_text` is always stored.

Duplicating is covered by `test/api/rpc/recipesDuplicate.test.ts`, and the editor's model by `test/domain/recipes/draft/`. The model is `src/domain/recipes/draft/`, the screens are `src/domain/recipes/components/editor/`, the server functions are `src/api/rpc/recipes.ts`, and the write is `src/db/models/recipe/repo.ts` and `record.ts`.

The tables are in [reference › Data model](../reference/data-model.md#data-model). How a typed line becomes an amount, unit and ingredient is [How Garnish reads an ingredient line](../understanding/ingredients.md), and how servings, sub-recipes and alternatives work is [Scaling, sub-recipes and choices](../understanding/scaling.md).

## Ingredient parsing

[Walkthrough](../understanding/ingredients.md)

The parser is pure: no database, no network, nothing created. Keep it that way, because the editor, the import, the connector and the library's lessons all call it with their own vocabulary and decide for themselves what an unknown word becomes. A line is kept as text rather than dropped or guessed at ([A recipe keeps what its author said](../design/principles.md)).

Unit tests show the parser does what it was written to do. The benchmark shows how well that matches real recipes. `test/fixtures/ingredients/benchmark.ts` holds real lines from the corpus the starter ingredients were drawn from, each labelled with the amount, unit and ingredient it should read as, grouped by the shape of the line. The labelling decisions are written at the head of the file: two amounts keep the metric one, "a" is one, the zest or juice of a fruit is the fruit, the first of two alternatives is kept. `test/domain/recipes/ingredient/benchmark.test.ts` is a ratchet. A line read right must stay right. A line read wrong is marked `known` with the reason and must stay wrong, so a change that fixes it fails until the mark is taken off. `bun run bench:ingredients` prints the score for each category, so you can see which shapes of line are weakest and whether a change moved them.

Add a parser rule only for a pattern that breaks the match, giving the wrong amount, unit or ingredient, and that shows up in the benchmark as a `known` line. A cosmetic quirk of one site, such as a stray comma at the start of a note or a footnote asterisk on an ingredient, doesn't qualify ([why](../design/recipes.md#reading-an-ingredient-line)). To add a rule, first add the failing line to the benchmark, labelled with what it should read as and marked `known`. Make the change, and remove the mark in the same change: the ratchet fails until you do. Run `bun run bench:ingredients` before and after to see what else moved.

The parser must account for every word of a line. Neither the benchmark nor the round trip in `parseIngredient.test.ts` would catch a rule that drops words from the note, because both compare only the amount, the unit and the ingredient. What does check notes:

- `test/domain/recipes/ingredient/parseDefinition.test.ts`, "keeps every word the line gave the ingredient": the words after a match, an alias's extra words, a synonym alias adding nothing, and bracketed asides.
- `test/domain/recipes/ingredient/bulkIngredients.test.ts`, "a declined unit's word stays on the line, leading the note".

Those cover the shapes they name, not every line. A rule that touches the note needs a test of its own that asserts the note.

What a save nobody reviews may create is held by `test/domain/recipes/import/unattended.test.ts`, and the connector's rule by `test/server/mcp/recipeDocument.test.ts`.

The parser and the writer are in `src/domain/recipes/ingredient/`. [Changing the parser](local.md#changing-the-parser) walks through a change, including comparing the editor's preview with the saved row. The rule for an unattended save is `readConfidently` and `acceptUnattended` in `src/domain/recipes/import/review.ts`, and new ingredients are named by `singularDefinition` in `src/domain/recipes/ingredient/singular.ts`. The save that uses them is `saveRead` in `src/server/import/save.ts`. The exact parsing rules are in [reference › Ingredient lines](../reference/recipes.md#ingredient-lines).

## Household vocabulary

[Walkthrough](../understanding/vocabulary.md)

The household's names win. A change that rewrites an ingredient, unit or aisle from a recipe save, an import or a re-run of the seed breaks that. A change to the seed must be a new batch so it applies once ([The household decides](../design/principles.md)).

- `test/db/models/ingredientDefinition/repo.test.ts`: merge, rename (aliases and notes), the name clash, delete, and `findOrCreate` by plural and alias.
- `test/db/models/unit/repo.test.ts`, `test/db/models/aisle/repo.test.ts` and `test/db/models/tag/repo.test.ts`: the same for the other three lists.
- `test/db/seed/`: the batches, applied once and leaving the household's edits alone.
- `test/domain/recipes/import/unattended.test.ts`: what a save nobody reviews may create.

The repositories are in `src/db/models/ingredientDefinition/`, `unit/`, `aisle/` and `tag/`. The seed is `src/db/seed/` (`seed.ts`, `starter.ts`, and the data in `definitions.ts`, `definitionPlurals.ts` and `packs.ts`). The seeded units are `DEFAULT_UNITS` in `src/domain/recipes/reference/units.ts`, and conversion is `convert` in `src/domain/recipes/reference/convert.ts`. The Settings screens are in `src/app/features/settings/components/`, including `UnitEditSheet.tsx` for a unit's Standard field.

## Scaling

[Walkthrough](../understanding/scaling.md)

Scaled amounts, sub-recipe servings and chosen recipes are never stored. [Each fact has one home](../design/principles.md) asks for exact amounts to be stored, and scaled and rounded only when shown. A change that stores one of them has to keep it right whenever either recipe is edited. The browser and the server both call the one pure function in `src/domain/recipes/recipe/scale.ts`, so they can't drift. Keep it that way. Choices are applied before scaling everywhere.

- `test/domain/recipes/recipe/scale.test.ts`: linear and fixed amounts, ranges, and a recipe with no servings.
- `test/domain/recipes/recipe/subRecipe.test.ts`: the hint through matching units, conversions and standard links, and when there is none.
- `test/domain/recipes/recipe/choices.test.ts`: alternatives at the line's amount, choosing, and the rotation.
- `test/api/rpc/plan.test.ts`: the week added to the list, including a sub-recipe's own ingredients. `e2e/alternatives.spec.ts` covers alternatives in the browser.

The pieces are in `src/domain/recipes/recipe/` (`scale.ts`, `subRecipe.ts`, `alternatives.ts`, `choices.ts`). The rotation for a new plan entry is applied in `src/server/plan/choices.ts`, and the week is added to the list by `src/server/plan/shopping.ts`.

The scaling and display rules, with the seeded units' standard links, are in [reference › Data model](../reference/data-model.md#scaling).

## Recipe search

[Walkthrough](../understanding/search.md)

- The address is the one home of the list's state ([Each fact has one home](../design/principles.md)). Keeping a filter in component state or the device's storage breaks Back and shared links. The route is `src/domain/recipes/routes/recipesIndex.ts`, tested in `test/domain/recipes/routes/recipesIndex.test.tsx` and end to end in `e2e/desktop-library.spec.ts`, `e2e/phone-recipes.spec.ts` and `e2e/facets.spec.ts`.
- Every "which recipes" question goes through `query()` in `src/db/models/recipe/repo.ts`. A second query for one screen would let the page and the connector disagree. The repository is tested in `test/db/recipes.test.ts` and the server function in `test/api/rpc/recipes.test.ts`.
- Both layouts write the same parameters. A filter added to one must be added to the other, or a link from one layout loses it on the other.
- The filter lists (tags, ingredients, counts, facet values) are read on arrival and reused while the filters change (`referenceReads` in the route). Arriving or reloading reads them afresh, and a failed read isn't kept. A change that reads them on every press adds four server calls to each; one that never rereads them leaves counts stale after a reload.
- The name match is `src/lib/search.ts`, which the library's search shares; its folding and stemming cases are in `test/lib/search.test.ts`. The search box is `src/domain/recipes/components/library/useSearchText.ts`, and `useSearchText.dom.test.tsx` checks that a write still pending when you leave the page is dropped rather than pulling you back to the library.

The server functions and their parameters are in [reference › API](../reference/api.md), and the page's two layouts in [reference › Frontend](../reference/frontend.md).

## Import

[Walkthrough](../understanding/import.md) · [How much can an import decide?](../design/import.md)

- The importer (`src/domain/recipes/import/`) chooses the order of things and writes nothing. It reaches the outside world only through the ports it is given: the page fetch, the browser and the model. The server's ports are in `src/server/import/importer.ts`. A change that lets the importer reach the network or the database itself breaks the rule that the whole pipeline runs in a test with fakes.
- A model's reading of a line is taken as given ([Judgement to the model, facts to code](../design/principles.md)). A change that makes code refuse or reword it by matching words breaks that. `readLines` in `settle.ts` reports only what a lookup can tell, and `originalText` keeps the page's line, which Review shows. Tested in `test/domain/recipes/import/settle.test.ts`.
- A model that can't answer must leave the household what the rules read ([Judgement to the model, facts to code](../design/principles.md)). An answer with a slip in it goes back to the model instead. `readWhole` in `readWhole.ts` is where a failure leaves the rules' version and a note (`test/domain/recipes/import/roads.test.ts`, `test/server/ai/failures.test.ts`). The e2e server runs with no model (`e2e/import.spec.ts`).
- A new address the server fetches on a page's behalf falls under [One household, one door](../design/principles.md). Follow `imageFetch.ts` and its tests in `test/server/import/imageFetch.test.ts`.
- The unattended save is `saveRead` in `src/server/import/save.ts`, shared with the whole-export import and a lesson's practice recipe. Its rules for making ingredients are `acceptUnattended` in `review.ts`, tested in `test/domain/recipes/import/unattended.test.ts`.

Limits, error messages and where each stage lives in the code are in [reference › Import](../reference/import.md).

## House style

[Walkthrough](../understanding/restyle.md)

Two boundaries matter. The model must never have a box to rewrite an ingredient line's amount, unit or name in, and the save must refuse a layout that doesn't place every line once. Those two together are why a restyle can't change a quantity ([A recipe keeps what its author said](../design/principles.md)). A restyle nobody looks at, from the connector, is saved only if a second reading finds nothing serious in it ([The household decides](../design/principles.md)).

A third holds the form itself: a step has its words or its actions, never both. Every write of a step goes through `insertStep` (`src/db/models/recipe/steps.ts`). A new writer that skips it, or that sends a form step's words changed by so much as a space it didn't mean, costs the step its form. [What a change has to know](../design/recipes.md#what-a-change-has-to-know) has the reasons.

- `test/domain/recipes/form/`: the print, `tidy` and **Start ahead**, over four real recipes' forms in `fixtures/`. A change to the look starts here.
- `test/domain/recipes/recipe/recipe.test.ts` and `test/domain/recipes/draft/actions.test.ts`: when words win over a form, and editing a form.
- `test/domain/recipes/style/restyleCheck.test.ts`: what code can say of a form, its numbers and its shape. `test/server/ai/formCheck.test.ts`: the question put to the reader and how its answer is read. `test/server/ai/restyle.test.ts`: what follows from a finding. No test says how well a model reads: change `formCheckPrompt` only after planting mistakes in real forms and counting what is caught ([Who checks the form](../design/recipes.md#who-checks-the-form)).
- `test/server/ai/restylePrompt.test.ts`: the prompt, the answer's schema and placing each line. `test/server/ai/restyle.test.ts`: revisions, the save and the restore, against a real database with a fake model.
- `test/db/recipes.test.ts`: the repository's restyle and restore, including the refusal and which steps keep their photos.
- `test/server/import/fromUrl.test.ts`: an assistant's import saved at once and read whole in the background, a flagged method not saved, and a change made meanwhile winning.
- `test/server/mcp/refill.test.ts`: an assistant's reworded step saved in its words, then the form filled again; and the background pass running again, or not, after each kind of save made while it runs.
- `test/domain/recipes/pages/RecipePage.form.test.tsx`: the page and the editor's preview drawing a form. `e2e/recipe-form.spec.ts` and `e2e/style.spec.ts` do it in a browser, the second from an import with a fake model to Restore, and a Save refused because the recipe changed elsewhere.

No test shows that a real model fills the form well, and the household's provider hasn't been tried ([what was tried](../design/recipes.md#what-was-tried)).

The form and its print are in `src/domain/recipes/form/`, the check in `src/server/ai/formCheck.ts` and `src/domain/recipes/style/`, the pass and its server functions in `src/server/ai/restyle.ts` and `restylePrompt.ts`, the connector's background pass in `src/server/ai/houseStyle.ts`, the write in `src/db/models/recipe/record.ts`, the Style page in `src/domain/recipes/components/style/`, and the editor of a form in `src/domain/recipes/components/form/`.

## AI

[Walkthrough](../understanding/ai.md)

- Prompts, answer schemas and checks are pure functions in the domain (`src/domain/recipes/import/`, `src/domain/recipes/style/`, `src/domain/recipes/cooking/`). `src/server/ai/` is where a question is asked, through one `AiClient` (`client.ts`). A use never learns the provider, so a new kind of provider touches no use. It is more than one file in `src/server/ai/provider/`, though: `ai_connection` holds one endpoint and one key with no column for a kind, and the save (`saveAiConnection`), the status and the Settings sheet all know that one shape. [Adding an AI use](local.md#adding-an-ai-use) has the steps.
- A use must work with no model, and every answer must be checked before it is used ([Judgement to the model, facts to code](../design/principles.md)). Anything that writes a model's answer with nobody looking must pass a check first ([The household decides](../design/principles.md)). For the connector, `test/server/import/fromUrl.test.ts` holds both: it fails if a page is saved with no model and no recipe data, if a rewrite that loses a fact is saved, or if a rewrite replaces a save made while it ran. The screens' review is the check elsewhere, and no single test covers every use.
- The provider's key is a secret in an app with no accounts ([why it is set in Settings](../design/import.md#the-provider)). `test/api/rpc/ai.test.ts` checks that nothing sent to a browser holds it and that a save without the key changes nothing. `test/server/backup/backup.test.ts` ("the provider's key and endpoint stay out of a backup…") checks that a backup omits it and a restore keeps the server's. `test/server/ai/provider/index.test.ts` checks that the old environment variables are ignored. No test checks that the MCP connector has no tool for it. `test/server/mcp/connect.test.ts` counts the tools, so a new one is at least noticed.
- Tests never call a model ([Test where the failure would show](../design/principles.md)). `fakeAi` and `useChosenModels` in `test/helpers/ai.ts` stand in for one. `vitest.env.ts` points `DATA_DIR` at an empty folder before the tests run, so a test can't find the key in a developer's own database, and the e2e server starts over an empty database. A second e2e server is given a provider by its spec through Settings › AI model, a fake the spec serves itself ([Testing › E2E](testing.md#e2e)). The providers are tested through injected ports in `test/server/ai/provider/`, and each use in `test/server/ai/`.
- Whether a prompt works on real models is a separate question, answered by the labs against the live database, read-only. `bun run restyle` tries the house style on one or more models ([Trying the AI on real recipes](local.md#trying-the-ai-on-real-recipes)).

Names, timeouts and what each question carries are in the [AI reference](../reference/ai.md). Setting up a provider is [Turn on AI](../guides/turn-on-ai.md).

## MCP

[Walkthrough](../understanding/mcp.md)

The connector must stay stateless: each request builds its server from the token's scopes, and nothing but the database outlives it. Only `/.well-known/oauth-*`, `/api/oauth/*` and `/api/mcp` are meant to face the internet, so a new route under them is public too ([One household, one door](../design/principles.md)). Nothing in it may be particular to one assistant: no "Claude" in a tool, the instructions or a file name. A model writes names and ingredient lines, never an id it didn't read.

The OAuth server is plain functions over injected ports (its addresses for a request, the repository, the clock and the document fetch), so `test/server/mcp/oauth/server.test.ts` runs the whole flow with a fake clock and no HTTP server. It fails if a token works at another address, if an unticked scope is granted, if **Allow** doesn't spend the pairing code, or if a spent refresh token still works after 30 seconds. `test/server/mcp/connect.test.ts` connects a real MCP client from a bare 401 and expects exactly 19 tools for a full grant, and `test/server/mcp/endpoint.test.ts` checks that a read-only grant doesn't see `create_recipe` or `delete_recipe`, and what each tool does.

Some rules have no test. Nothing checks that the server keeps no session between requests, or that the consent page starts with the requested boxes ticked. Nothing can check what the tunnel forwards.

The tools are in `src/server/mcp/tools.ts`, one `registerTool` each. A model knows Garnish only through the instructions it gets on connecting (`src/server/mcp/instructions.ts`) and each tool's description and argument schema, so when a model misbehaves through the connector, look there first; a change reaches each client the next time it connects. The routes, token lifetimes and full tool list are in the [MCP reference](../reference/mcp.md). Trying it by hand and adding a tool are in [Local development](../development/local.md#the-mcp-connector). See [Architecture](../design/architecture.md).

## Planning

[Walkthrough](../understanding/planning.md) · [Why the planner compares whole weeks](../design/planning.md)

The household switches rules on and off, sets their points and adds its own limits, but a new kind of rule is a code change. An assistant connected over [MCP](../understanding/mcp.md) can add and remove plan entries, but none of its tools runs the rules.

A planned week, including one planned on its own, stays off the plan until someone adds it ([The household decides](../design/principles.md)). The planner works with no model ([Judgement to the model, facts to code](../design/principles.md)), and the same inputs give the same week, which `test/domain/plan/planner/choose.test.ts` checks by shuffling the library.

The chooser in `src/domain/plan/planner/` is pure, and each rule is a small function in `rules/`. A new kind of rule also needs its settings, default and name in `rules/index.ts`, a row in Settings › Planner, and a migration, because `plan_rule` checks its type against a fixed list. Its row goes in `src/app/features/settings/components/tabs/PlannerTab.tsx`, with its sheet beside the others in `settings/components/planner/`.

A rule is judged early unless it says `early: false` (`src/domain/plan/planner/rule.ts`). Early is a promise that placing more nights never lifts a break the rule has already given, so the search judges the rule on half-planned weeks and throws away the ones that can't win. A rule that can't keep that promise, such as one about the week as a whole, must say `early: false`, or the search silently drops weeks that could have won. `test/domain/plan/planner/early.test.ts` checks the promise for every rule that says it is early, on half-planned weeks, and shows that a whole-week rule wrongly marked early is caught. It generates recipes that vary only facets, time, favourite, last made and ingredients, so a rule that reads anything else isn't exercised. Such a rule needs its own case in `rules.test.ts`, and its early behaviour checked against a complete week.

The schedule is `src/domain/plan/planner/auto.ts`, and the clock that runs it is `src/server/plan/autoPlan.ts`.

- `test/domain/plan/planner/choose.property.test.ts` checks, on 200 random small weeks, that the search with its budget removed agrees with trying every combination. Run it after adding a rule as well as after any change to how weeks are compared or bounded.
- `test/domain/plan/planner/rules.test.ts` and `week.test.ts` pin each rule, the open nights and what counts as eaten.
- `test/server/plan/autoPlan.test.ts` covers planning once a week, catching up after downtime, and a suggestion lapsing. `test/server/backup/backup.test.ts` checks that a restore empties the suggestion.
- `e2e/plan-fill.spec.ts` drives Plan the week in a browser.

Before and after a change to a rule's default, run `bun run plan:simulate`, which plans week after week over the database (read only), a backup or a made-up library and writes nothing, and compare the reports. [Trying the AI on real recipes](local.md#trying-the-ai-on-real-recipes) has the options.

Where the screens are: [Find your way around Garnish](../guides/kitchen.md). Every rule's default, the template and the tables: the [Planner reference](../reference/plan-and-shop.md#planner).

## Shopping

[Walkthrough](../understanding/shopping.md) · [From a recipe to the shopping list](../design/recipes.md)

The list stores exact amounts and rounds only when drawing ([Each fact has one home](../design/principles.md)). A dropped change is announced ([Nothing fails silently](../design/principles.md)). The merge runs on the server, reading and writing the list in one transaction.

- The merge rule is `mergeIntoList` in `src/domain/shopping/shopping/merge.ts`, and how a line reads is `shoppingAmount` in `groups.ts`. Both are pinned by `test/domain/shopping/shopping/shopping.test.ts`.
- Packs are `packsFor` in `packs.ts`, pinned by `packs.test.ts` beside it.
- What the page draws, one entry an ingredient in one place, and its slices are `entries.ts`, pinned by `entries.test.ts`. `ShoppingList.dom.test.tsx` presses both layouts.
- **I'm out**, **I have all of these** and taking a meal off are `tick`, `have` and `takeOffMeals` in `src/db/models/shopping/repo.ts`, pinned by `test/db/models/shopping/repo.test.ts`. A tick stamps the ingredient's date and an untick has to put it back.
- The offline queue is `src/lib/outbox.ts`. `test/lib/outbox.test.ts` covers coalescing, refusals and the restore generation, and `e2e/phone-shopping.spec.ts` ticks a line offline and checks it lands.
- A planned week is `addWeekToShopping` in `src/server/plan/shopping.ts`. `test/api/rpc/plan.test.ts` checks that each meal goes on once and that **Add again** adds them all.

Where the list and its buttons are: [Find your way around Garnish](../guides/kitchen.md). Every rule and message: the [Shopping list reference](../reference/plan-and-shop.md#shopping-list).

## Cooking

[Walkthrough](../understanding/cooking.md)

The page's own timer has to keep working, and the alert from the server, which may fail, must never fail in silence ([Nothing fails silently](../design/principles.md)). A change that waits for the server before a timer starts, or swallows a failed alert, breaks that. `test/lib/useTimers.test.ts` checks that a failed alert is reported once per page load. The server's waiting and sending are in `src/server/push/alarms.ts`, checked by `test/server/push/alarms.test.ts`, which covers an hour-old alert dropped after a restart and a device the push service says is gone.

Tonight's changes are suggestions until the review ([The household decides](../design/principles.md)), and cooking must work without a model ([Judgement to the model, facts to code](../design/principles.md)). The rules for the session live in `src/domain/recipes/cooking/`, with no React and no database. `test/domain/recipes/cooking/cooking.test.ts` covers the starting choices, one adjustment per line, and what Keep writes. `test/api/rpc/cooking.test.ts` checks that finishing writes only what was kept. The page is `src/domain/recipes/pages/RecipePage.tsx` with `?cooking`, and the review is `ReviewPage.tsx` beside it. Finding durations in step text is `src/domain/recipes/recipe/durations.ts`, checked by `test/domain/recipes/recipe/durations.test.ts`. The limits and names are in [reference › Frontend](../reference/frontend.md).

The buttons themselves are in [Find your way around Garnish](../guides/kitchen.md), and [Add and cook your first recipe](../getting-started/first-recipe.md) walks through a first cook.

## Cook history

[Walkthrough](../understanding/timeline.md)

Last made is derived. Keep the cook log as the one thing that sets it ([Each fact has one home](../design/principles.md)). A change that lets a recipe save or an import write last made directly would let a stale page undo a logged cook. The log and the recalculation are in `src/db/models/timeline/repo.ts`, checked by `test/db/models/timeline/repo.test.ts` and `test/api/rpc/timeline.test.ts`. The order of saving the entry and then the photo, and the retry that doesn't log twice, are in `src/domain/recipes/components/recipe/saveCook.ts`.

Photos must never be lost while a row names them, and a name must never reach outside its folder. Upload checks and serving are in `src/server/api/images.ts`, tested by `test/domain/recipes/routes/api/images.test.ts`, one table over a recipe's, a step's and a cook's photo. Deleting files that no row names is `src/server/core/imageRefs.ts`, tested by `test/server/core/imageRefs.test.ts`.

## Library

[Walkthrough](../understanding/library.md)

Adding or changing an article is a code change. Follow [Writing the library](../development/library-contents.md#adding-an-article), which lists the checks that will fail, and [Writing a lesson](../development/library-contents.md#writing-a-lesson) for a lesson's shape. Two boundaries hold the library apart from the rest of the app:

- Nothing in the library is household data, and nothing loads it all at once. Everything outside `src/domain/library/library/` imports it through its `index.ts`, and the routes import it inside their loaders, so the app's first page never downloads the library. `test/domain/library/library/index.test.ts` fails if anything in `src/` imports every content file at once (`content/all.ts`), or if the index is behind the content.
- The household's side reads the household's data and writes nothing back to the library. Matching ingredients is in `catalogue.ts` and the article page's loader (`src/domain/library/routes/entry.ts`). Saving a practice recipe is `src/server/import/practice.ts`, tested by `test/server/import/practice.test.ts`. A save goes through the same checks as any unattended import ([The household decides](../design/principles.md)).

"Library" means only this field guide, under **Library** and `/library`. The Recipes page's own code happens to live in a folder called `library`, and **Bring in from Mealie or Tandoor** posts to an address ending `import/library`. Neither has anything to do with the field guide.

`test/domain/library/pages/LibraryPages.test.tsx` draws every library page through the real routes. `e2e/library.spec.ts` and `e2e/desktop-library.spec.ts` drive the phone and desktop layouts in a real browser.

## Backup and restore

[Walkthrough](../understanding/backup.md) · [What belongs to the household?](../design/household-data.md)

When a change adds a table, decide whether it is the household's. If it is, it goes in the backup format (`src/app/features/settings/model/backup/schema.ts`) and in the repository's `read()`, `replace()` and `clear()` (`src/db/models/backup/repo.ts`). If it isn't, keep it out of the format and `read()`, and write down why, as [The household's data outlives the app](../design/principles.md) asks. Add it to `clear()` only when its rows name household rows a restore replaces, as a cook in progress and a suggested week do.

The test that catches a household table `replace()` forgets is "what the repository is given it reads back unchanged", in `test/server/backup/backup.test.ts`. It hands `replace()` the sample backup from `test/helpers/backup.ts` and expects `read()` to return the same thing, so it fails only if `sampleBackup()` has a row for the new table: add one. The round trip in the same file, "every kind of row and image comes back as it was, and nothing of B survives", can't catch it. It builds its first household with `replace()` itself, so a table `replace()` ignores is empty in that household, in its backup and in the restored copy, and the comparison still passes. The round trip does catch a table `clear()` misses, provided the second household's sample data (`seedSample`) has rows in it: those rows would survive into the restored copy's backup.

A new column or table fails `test/app/features/settings/model/backup/columns.test.ts` until it is placed: a key in the format, carried another way, or left out with a reason. Placing it in the format still means naming it in `read()` and `replace()`, which the round trip checks only when the sample backup sets it.

A new field must default when it's missing, so older backups still restore. Bump `BACKUP_VERSION` only when an older Garnish would misread the new file. `test/app/features/settings/model/backup/check.test.ts` covers each way a file is refused.

A restore wipes and replaces the household's data, including what waits on a device ([After a restore](../reference/backup.md#after-a-restore)). So any new queue of changes on a device must check the restore generation before sending and drop, never replay, what it holds, or a restore will be quietly undone by a phone ([Nothing fails silently](../design/principles.md)). `test/lib/outbox.test.ts` shows the shopping list's version. The restore's order of steps lives in `src/server/backup/restore.ts`, and `e2e/backup.spec.ts` restores a real download in a browser. `test/server/backup/backup.test.ts` checks that a failure inside the transaction puts the photos back. `test/server/backup/interrupted.test.ts` stops a restore before and after its commit and checks that the next start puts back the photos that match the database (`sweepRestores`).

See also the [backup guide](../guides/backup.md) for taking, restoring and undoing step by step.

## Notebook

[Guide](../guides/notebook.md) · [Reference](../reference/notebook.md)

The later edit wins by the devices' stamps, whichever arrives last, and a write sent twice changes nothing. `saveNote` in `src/db/models/notebook/repo.ts` holds both, checked by `test/db/models/notebook/repo.test.ts`, which sends the older edit last and expects the later one to stand. The same file checks that **Undo** keeps a note's place and that deleting a note already gone is not an error.

The queue on the device (`src/domain/notebook/components/notebookQueue.ts`) must never send a change made before a restore. `test/domain/notebook/components/notebookQueue.test.ts` holds every restore-generation case: a new number drops the queue unsent, the same number sends, an unreadable number keeps the queue, and the shopping list's record can't hide a restore from the notebook. `useNotebookQueue.dom.test.tsx` beside it checks the drop on the page's mount and that two flushes finding one restore give one notice. In a browser, `e2e/backup.spec.ts` restores while an edit waits on an offline phone and expects the edit dropped, and `e2e/notebook.spec.ts` writes a note offline and watches it land.

On a Notebook page left open through a restore, the first note written afterwards is dropped with the stale queue, as a restore wipes everything waiting ([Notebook reference](../reference/notebook.md#after-a-restore)). `test/domain/notebook/components/useNotebookQueue.dom.test.tsx` ("on a page left open through a restore…") checks that the note is dropped with a notice and the next one is sent.

## Phone app

[Walkthrough](../understanding/pwa.md) · [What belongs to the household?](../design/household-data.md)

The worker must stay out of the page's requests. A `fetch` handler or a cache would create persistent local copies, and with them stale pages after a deploy. `test/pwa/sw.test.ts` runs the worker in Node with fakes, and `e2e/offline.spec.ts` checks in Chromium that it registers and keeps nothing. The stale-build reload is held by `test/app/model/staleBuild.test.ts`, and end to end by `e2e/deploy.spec.ts`, which removes the old build's files and expects exactly one reload.

A push payload is shared by the server and the worker through `src/sw/push.ts`, so neither bundles the other's code. A new kind of notification goes there and into the worker's `push` handler. Every push must show something: a push that shows nothing costs the subscription on iOS. `test/server/push/` and `test/lib/push.test.ts` cover sending, subscribing and the switch.

Pages already seen answer from memory only on a network failure. `rememberLoads` (`src/app/model/loaderMemory.ts`) is held by `test/app/model/loaderMemory.test.ts`, and a page file that won't load offline by `test/lib/lazyPage.test.ts`, which also fails any route that calls `lazyRouteComponent` directly. `e2e/offline.spec.ts` covers page memory and **This page needs a connection** in Chromium.

The device's queues must survive replay and a restore ([How Garnish runs](../design/runtime.md#what-happens-to-a-tick-with-no-connection)). What holds them:

- `test/lib/outbox.test.ts`: the shopping queue's coalescing, its flush order, permanent refusals, and `adopt` emptying the stored queue for a new generation.
- `test/lib/useOutbox.dom.test.tsx` holds `useOutbox` (`src/lib/useOutbox.ts`), the hook that reads the server's generation before a flush. Delete that re-read and a shopping page left open across a restore would replay its queue onto the restored list. The test's "on a page left open through a restore…" case fails if it does.
- The notebook's queue is held by the tests listed in [Notebook](#notebook).
- In a real browser, `e2e/phone-shopping.spec.ts` ticks a line offline and watches it land, and `e2e/backup.spec.ts` restores a backup while a note edit waits on an offline phone and expects the edit dropped.
- `e2e/typing.spec.ts` starts typing as the editor and the shopping list open, which holds the shell's promise that a visible field is usable ([How Garnish runs](../design/runtime.md#what-does-the-server-send-when-you-open-the-shopping-list)).

## Back and the history

[Why Back works as it does](../design/navigation.md) · [Exact moves](../reference/frontend.md#history)

A new screen picks its move: a link to go deeper, a `replace` to change the view, `returnTo` to end a task or go up. A new sheet or dialog imports `Sheet` or `Modal` from `src/components/ui/`, not from the design system, or Back will leave the page under it.

- `test/lib/backStack.test.ts` covers the pure functions in `src/lib/backStack.ts`: `depthOf`, `recordEntry`, `returnMove`, `isPlainClick`.
- `e2e/back-stack.spec.ts` presses Back in Chromium: the places, Save from the editor, **Plan, add or find**'s sheet, a sheet over unsaved changes, the week arrows, a filter set in a sheet, and a desktop's top bar and side panel. Run it alone with `bun run e2e back-stack.spec.ts`.
- The plumbing leans on two things the router doesn't promise: `history._getBlockers()`, and its own `pushState`/`replaceState` patch, which Garnish wraps. A router upgrade that changes either shows in the e2e spec.
- The `popstate` listener must be added before the router's (`guardPops` before `createRouter` in `src/router.tsx`). Registered after, a sheet's own entry would reach the router, and closing a sheet over unsaved changes would ask "Discard changes?". The e2e spec checks exactly that.

## Layouts

[Why two layouts](../design/adaptive.md) · [Exact names, page by page](../reference/adaptive.md)

- `test/app/layout.test.ts` checks the line, the head script, that no `.ts`, `.tsx` or `.css` under `src/` uses `md:` or `lg:`, and that no import crosses between `mobile/` and `desktop/`. A failure names the file and the class or import.
- `test/routes/shell.dom.test.tsx` resizes the window both ways and checks that the page is the same element afterwards.
- A node test draws a route under either layout with `renderRoute(path, "desktop")` (`test/helpers/routes.tsx`); the default is a phone's, as the server would draw. A DOM test runs in a phone's window, 390 × 844 (`vite.config.ts`), and `atDesktop()` (`test/helpers/layout.ts`) widens it to 1440 and sets `data-layout`.
- e2e runs a phone by default. `e2e/desktop.spec.ts` loads every page at 1440, and most areas have an `e2e/phone-<area>.spec.ts`, an `e2e/desktop-<area>.spec.ts`, or both. Each worker has its own server and database, but the files it runs share them (`e2e/playwright.config.ts`), so a spec uses ingredients no other spec plans.
- No test can catch a part that draws both layouts and hides one with CSS. Review has to.

## The look

[The rules](../design/design-language.md) · [Where the theme lives](../reference/frontend.md#the-look)

Change a colour in `src/styles/theme.css`, never in a component. The tests in `test/styles/` hold the theme to the rules:

- `elevation.test.ts`: a card is lighter than the page in each mode, and `--bg-surface` is `--bg-normal`.
- `colour.test.ts`: the teal ramp, the one selected look, and red only at a confirm.
- `tokens.test.ts`: no colour class without a real token behind it.
- `typography.test.tsx`: Fraunces only on `h1`.
- `test/lib/dates.test.ts` keeps `toLocaleDateString`, `toLocaleTimeString` and `Intl.DateTimeFormat` out of everything but `src/lib/dates.ts`.

No test checks that the theme's head script runs before the first paint. `test/routes/shell.dom.test.tsx` checks only that `bootstrapTheme()` doesn't throw when storage is blocked. After a design-system upgrade, compare the library's token mapping with Garnish's departures and look at the screens in both modes.

## Shipping and the start

[Walkthrough](../guides/maintenance.md) · [Why it works this way](../design/shipping.md) · [Exact names](../reference/persistence.md#deploy)

The workflow, the Dockerfile and the compose file are checked as text by `test/docker/workflow.test.ts`, `test/docker/dockerfile.test.ts` (including that the image's Bun matches the dev container's) and `test/docker/compose.test.ts`. Change one and its test says what it expected. These tests read the files. They don't run Actions or build the image, so a step that reads correctly but fails on GitHub shows up only on a push. To try the image itself, see [Building the image](local.md#building-the-image).

The version and release-note rules are pure functions in `scripts/version.ts`, held by `test/scripts/version.test.ts`, so a change to them needs no run of Actions.

A migration must keep the household's data recoverable ([The household's data outlives the app](../design/principles.md)). The copy before migrating, the refusal of a newer database and the five copies kept are in `src/db/migrations/migrate.ts`, held by `test/db/migrations/migrate.test.ts`. The start's retry and exit are held by `test/server/core/boot.test.ts`, with an injected clock and exit, and the health answer by `test/api/rest/health.test.ts`. Nothing tests that the built server runs the start on its first request rather than when it loads; that comes from how the server bundle is built.
