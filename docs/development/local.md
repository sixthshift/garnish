# Local development

This page gets Garnish running from a checkout and walks through the changes contributors make most. To run Garnish for a household rather than work on it, see [Run Garnish at home](../getting-started/install.md).

For a first change, read these after this page:

1. [Principles](../design/principles.md): the rules a review holds you to.
2. [Architecture](../design/architecture.md): where your change lives.
3. [Checks by feature](checks.md): what your feature must keep true, and which tests hold it.
4. [Testing](testing.md): where the test goes.
5. [Design](../design/README.md): the trade-offs behind the feature. [Intent](../design/philosophy.md) says why Garnish exists.

## Prerequisites

- [Bun](https://bun.sh) 1.4 or newer (`bun --version`). Older Bun can't run the built server.
- Playwright's Chromium, for `bun run e2e`, which is part of the gate. Install it once per machine with `bunx playwright install chromium`. On a bare Linux machine, `bunx playwright install --with-deps chromium` also installs the system libraries it needs, as CI does.
- Docker, only if you build the image yourself ([Building the image](#building-the-image)) or work in the [dev container](#the-dev-container).

SQLite is built into Bun, and all state is files under one directory.

## Run the dev server

From the repository root:

```bash
bun install
bun run dev
```

The dev server listens on http://localhost:9980 on every interface, so it's reachable from outside a container. 9980 is Garnish's port everywhere: dev, `bun run start` and the image. In VS Code, the `dev` task (Terminal › Run Build Task) runs the same command in its own panel.

The first request that needs the server opens the database. In a fresh checkout, Garnish creates `./data/garnish.db`, applies the migrations and adds the default units and starter ingredients. Open **Recipes** to see the empty collection. Stopping and starting the dev server keeps your recipes.

### Start from known data

To throw the database away and start again with recipes to look at:

```bash
bun run dev:seed
```

It wipes `DATA_DIR`'s database and photos (backups are left alone), migrates, seeds what every database gets, and adds the dev library: twenty hand-written recipes, one file each in `src/db/dev/recipes/`. Between them they use every feature a recipe has. Ages, cooks and a week of plan entries count from the day it runs, so Home opens on tonight's dinner. It never runs on its own, and it refuses to run under `NODE_ENV=production`.

Two lighter commands leave existing data alone:

```bash
bun run seed         # migrate and seed DATA_DIR's database without starting the server
bun run dev:sample   # also add three demo recipes, with a favourite, a source URL and two logged cooks
```

`bun run migrate` applies pending migrations only. [Persistence and deploy](../reference/persistence.md#seed-data) has what the seed holds.

### Regenerate generated files

The app icons are drawn from `src/app/components/Logo.tsx`. After changing it, regenerate `public/icons/` and `public/apple-touch-icon.png`:

```bash
bun run icons
```

The library's content (`src/domain/library/library/content/`) ships as a generated index, `content/index.gen.ts`, plus one lazily loaded file a chapter. After adding or changing an entry, regenerate the index:

```bash
bun run library:index
```

`test/domain/library/library/index.test.ts` fails while the index is behind the content.

## Check your work

The gate, run before every commit and by CI before it builds the image:

```bash
bun run check   # tsc --noEmit
bun run test    # vitest
bun run lint    # Biome, accessibility rules included
bun run e2e     # Playwright over the production build
```

Use `bun run test`, never `bun test`, which is a different runner. `bun run format` rewrites files to Biome's format (`biome.json`). [Testing](testing.md) says which layer a new test belongs in, how `bun run e2e` runs, and the helpers each layer has.

## Read the docs

```bash
bun run docs
```

This serves `docs/` on http://localhost:9981 (`DOCS_PORT` changes it) through [Docsify](https://docsify.js.org), with a sidebar and search. Nothing is built, so an edit shows on refresh. A fenced `mermaid` block is drawn as a diagram, here and on GitHub. The sidebar is `docs/_sidebar.md`, and it is the handbook's navigation: a new page needs a line there, or nobody browsing will find it. Nothing checks that every page is listed.

A push to `main` that changes `docs/` publishes it to https://sixthshift.github.io/garnish/ (`.github/workflows/docs.yml`), without `development/plan.md`.

## Run from a build

Build, then start the production server on http://localhost:9980:

```bash
bun run build
bun run start
```

Two variables matter here:

- `DATA_DIR`: where `garnish.db`, `images/` and `backups/` live. Defaults to `./data`, created if missing. Every command on this page that touches data reads it: `start`, `seed`, `migrate`, `backup`, `restore` and the labs.
- `PORT`: the production server's port, read by `bun run start` alone. Defaults to 9980.

```bash
DATA_DIR=/srv/garnish PORT=8080 bun run start
```

`curl http://localhost:9980/api/health` answers `{"ok":true,"version":…,"commit":…}` once the server has started. Outside a workflow build, the version is `package.json`'s and the commit is your checkout's. The first request opens the database. If that fails, the answer is a `503` with `ok: false` and the reason ([What if the new version can't start?](../design/shipping.md#what-if-the-new-version-cant-start)).

When an existing database has a migration pending, the server, `bun run migrate`, `backup` and `restore` first copy it to `backups/garnish-pre-migrate-<from>-to-<to>-<time>.db`, keeping the newest five. An older checkout refuses a database a newer one migrated, and its message names that copy.

## Backup and restore from the command line

The [backup guide](../guides/backup.md) covers Settings and HTTP, which is how a running container does it. From a checkout, against `DATA_DIR`:

```bash
bun run backup
bun run restore garnish-backup-20261007-091500.zip
```

`backup` writes `DATA_DIR/backups/garnish-backup-YYYYMMDD-HHmmss.zip` (UTC). `restore` replaces the household's data with a backup, after the same full check the Settings restore makes, and keeps the database and photos as they were under `backups/`.

## AI while developing

The AI is set up in the running app, as in a deployment: open Settings › AI model, enter an endpoint and a key and press **Connect** ([Turn on AI](../guides/turn-on-ai.md)). They are saved in the development database under `DATA_DIR`. No variable in `.env` is read for it.

### Trying the AI on real recipes

The labs ask the provider saved in Settings › AI model, which they read from the database under `DATA_DIR` (`labAiSettings`), and `--model` names models of that provider.

To see how a model fills a real recipe's form without writing anything, use `bun run restyle`. It starts from the author's steps even if the recipe was restyled already, and opens the database read-only, so it can't change it even beside the running app:

```bash
bun run restyle "Slow Cooked Shredded Beef Ragu Pasta"              # on the Restyle model chosen in Settings › AI model
bun run restyle beef-ragu --part "Full recipe" --model gemini-flash-lite-latest,gemini-3.6-flash
bun run restyle "Beef Tomato Stir-fry" --backup garnish-backup-20261007-091500.zip   # a recipe from a backup file, loaded into memory
bun run restyle beef-ragu --prompt                                   # print what the model is sent too
```

Each model's form is printed as the page draws it, each step's lines with their notes under them, with the check's verdict and the part and step counts before and after. A prompt change should read well on two models before it's kept.

With no key here, a model can be asked by hand. `--no-ask` prints the prompt and the answer's JSON Schema, which are everything the model is sent, and stops. Give both to any model, save its reply to a file, and `--answer` runs that file through the same parse, check and print as a model's answer:

```bash
bun run restyle beef-ragu --prompt --no-ask > question.txt
bun run restyle beef-ragu --answer reply.json
```

With a provider saved in Settings, an answer from a file is read back against the original, and corrected, by the household's Restyle model, as the app would do it. With none, the report says **NOT CHECKED**: the form is there to look at, and nothing has compared it.

To judge the planner's rules without the app, run them week after week, each planned week taken as eaten. Nothing is written:

```bash
bun run plan:simulate                                                # 12 weeks from next Monday over the live database, read-only
bun run plan:simulate --backup garnish-backup-20261007-091500.zip   # over a backup file instead, loaded into memory
bun run plan:simulate --synthetic 150 --weeks 26                     # over a made-up library of 150 dinners
bun run plan:simulate --rules my-rules.json                          # other rules: a JSON list of { type, params, enabled, position }
```

`--start` is the Monday to begin from (next Monday when unset), `--weeks` how many to plan (12) and `--budget` the search's effort a week. The report covers the weeks and nights left empty, each rule's breaks, which recipes came up and how often, which never did, how overdue each dinner was when chosen, repeats two weeks running, and how long a week took to plan.

## Common changes

Some changes touch several places at once, and the order matters: each step leaves the next one something to compile against or test. The steps below give that order for the common ones. Why things are laid out this way is in [Architecture](../design/architecture.md) and CLAUDE.md. Adding an MCP tool is under [The MCP connector](#the-mcp-connector).

### Adding a migration

1. Write the SQL. Run `ls src/db/migrations` and add a file numbered one past the highest, such as `NNN_what_it_does.sql`. Write it by hand, or change the domain's `schema.ts` first and run `bun run db:generate`, which writes drizzle-kit's SQL into `.drizzle/` for you to read and copy. Don't apply generated SQL as it stands: Drizzle can't write the `COLLATE NOCASE` the name columns rely on.
2. Mirror it in TypeScript. The table goes in its domain's `src/db/models/<domain>/schema.ts`. A new domain gets a new folder, with a `repo.ts` exporting `<domain>Repository(db)` by name and `lazy(getDb, …)` as its default. `test/db/migrations/drift.test.ts` fails until the SQL and `schema.ts` agree, column by column.
3. List the table. `test/db/migrations/schema.test.ts` lists every table, and so does the [data model](../reference/data-model.md#tables).
4. Decide whether it's the household's. Rows the household made (recipes, plans, lists, the planner's rules) travel in a backup and are replaced by a restore. Add them to the backup's format (`src/app/features/settings/model/backup/schema.ts`), to what a backup reads and a restore writes (`src/db/models/backup/repo.ts`), and to the tables its `clear()` empties, children first. Rows the server keeps for itself, such as the migration record, the AI provider's key or the MCP connector's clients and tokens, don't travel. [Backup and restore](../reference/backup.md) says which is which. `test/app/features/settings/model/backup/columns.test.ts` fails until every new table and column is placed in the format or left out with a reason. A new column on a table that already travels needs more than that: see [Adding a field to a recipe](#adding-a-field-to-a-recipe).
5. Run it. `bun run dev` migrates on the first request, and `bun run migrate` applies what's pending. A migration already applied is never run again, so while you're still writing one, start from a clean database with `bun run dev:seed`.
6. Run the gate.

The server bundles the SQL at build time, so a new file needs nothing else to ship.

### Adding a field to a recipe

Suppose the household wants to record how hard a recipe is to make. That is a new column on `recipe`, and it reaches further than a new table does. The backup lists a recipe's fields one at a time: in its format, in what a backup reads, and in what a restore writes. A field missing from those lists is left out of every backup, and a restore gives every recipe the default instead. `test/app/features/settings/model/backup/columns.test.ts` fails until the column is in the backup's format or left out with a reason. It doesn't check the other two lists. A field in the format that `read()` or `replace()` never touches still passes, unless the sample backup gives it a value that isn't the default ([Checks by feature › Backup and restore](checks.md#backup-and-restore)). [The household's data outlives the app](../design/principles.md), so settle the backup before the field ships.

The steps follow an existing optional field, the prep time (`prep_minutes` in the database, `prepTime` in the document), through the code. `grep -rn prepTime src` lists every place it goes. TypeScript finds some of the places for you but not all: a field with a `.default()` is optional in the write shape (`RecipeInput`), so whatever builds a document compiles without it and quietly writes the default.

1. Add the column with a migration, and mirror it in `src/db/models/recipe/schema.ts` ([Adding a migration](#adding-a-migration), steps 1, 2 and 5).
2. Add it to the recipe document: `recipeFields` in `src/domain/recipes/recipe/recipe.ts`, with a `.default()` so a document without it still parses. Both the read shape (`recipeSchema`) and the write shape (`recipeInputSchema`) spread `recipeFields`. A field only the server sets, as `restyledAt` is, goes on `recipeSchema` alone, and the editor never sends it.
3. Read and write it in the repository, `src/db/models/recipe/repo.ts`. `assemble()` turns the row into the document, and `tsc` points at it because `Recipe` requires the field. `recipeValues()` turns the document into the row's columns, and `tsc` says nothing there, because the column is optional on insert. If a recipe card or the list shows it, add it to `src/db/models/recipe/summary.ts` too.
4. Add it to the draft. `RecipeDraft` in `src/domain/recipes/draft/types.ts` lists every field by hand, and once it has the new one, `tsc` points at `emptyDraft()` (`draft.ts`) and `draftFromScraped()` (`scraped.ts`). `draftFromRecipe()` carries the field through as it is. If the editor can produce a bad value, give the error a sentence the household can act on in `messageFor()` (`validate.ts`), as prep and cook minutes have.
5. Give it an input in the editor, `src/domain/recipes/components/editor/RecipeAbout.tsx`, which changes the draft through `onPatch`.
6. Show it on the recipe page, in both layouts. Prep time is drawn by `components/recipe/timeStats.ts`, the phone's `components/mobile/RecipeFacts.tsx` and the desktop's `components/desktop/RecipeInset.tsx`, all under `src/domain/recipes/`.
7. Put it in the backup, or write down why not. In `src/app/features/settings/model/backup/schema.ts`, add it to `backupRecipeSchema` with a `.default()`, so a backup taken before the field existed still restores, with the field empty. In `src/db/models/backup/repo.ts`, add it to the recipe that `read()` builds (`prepTime: row.prepMinutes`) and to the row that `replace()` inserts (`prepMinutes: r.prepTime`). A field that deliberately stays out, as `restyled_at` and `source_parts` do, goes in the table under [What a backup leaves out](../reference/backup.md#what-a-backup-leaves-out), with what a restore loses.
8. Decide what the MCP connector does with it, in `src/server/mcp/recipeDocument.ts`. Add it to `recipeFieldsSchema`, with a `.describe()`, if a model may set it, and to `McpRecipe` and `recipeForMcp()` if a model may read it. Add it to `documentFromMcp()` in every case. That function builds a whole document from the stored recipe and the model's changes, and the repository writes every column from it, so a field it doesn't copy from `current` is reset to its default by every `update_recipe`, even one that only renames the recipe.
9. Decide whether a copy keeps it. `duplicateInput()` in `src/domain/recipes/recipe/duplicate.ts` names each field, and one it leaves out gives the copy the default. A copy keeps the times and the source, and starts with no `lastMade` and no favourite.
10. Export it to Cooklang if Cooklang has a metadata key for it: `cooklangMetadata()` in `src/domain/recipes/recipe/cooklang.ts`, and the `Pick` in its signature.
11. Import it if Mealie or Tandoor exports it. `mealieRecipe()` in `src/domain/recipes/import/sources/mealie/recipe.ts` and `tandoorRecipe()` in `sources/tandoor/recipe.ts` read the export into a `ScrapedRecipe`. A field that only Mealie carries, such as `rating`, goes on `MealieRecipe` (`sources/mealie/types.ts`) and reaches `draftFromScraped()` by two roads. A recipe the household reviews goes from `src/domain/recipes/components/new/reviewFlows.ts` to `importDraft()` in `src/domain/recipes/draft/importCheck.ts`. A whole export brought in from Settings goes through `src/server/import/library.ts` and `saveRead()` in `src/server/import/save.ts`. Follow `rating` from `mealieRecipe()` along both.
12. Give it a value in the dev library. At least one recipe in `src/db/dev/recipes/` should set it, so `bun run dev:seed` still uses every feature a recipe has, and so you see it on screen.
13. Test it as [Testing](testing.md#a-new-field-layer-by-layer) lays out, then run the gate.
14. Document it: the column in the [data model](../reference/data-model.md#tables), the field in [the recipe document](../reference/data-model.md#the-recipe-document), the key in [garnish.json](../reference/backup.md#garnishjson), and the rationale in [Design](../design/README.md) if it changes.

### Adding a page

1. Find its section. A page belongs to one of `src/domain/home`, `plan`, `shopping`, `recipes`, `library`, `notebook`, or to Settings (`src/app/features/settings/`). It goes in that section's `pages/` as `SomethingPage.tsx`. Parts only that section uses go in its `components/`.
2. Its data, if new. The server function goes in `src/api/rpc/<resource>.ts`: `createServerFn`, a zod input with `.validator(...)`, `notFoundMiddleware`, and a call to the domain's repository (`import things from "…/db/models/<domain>/repo"`), never `getDb()`. Logic that isn't data access goes in the section's module (`src/domain/<section>/<module>/`, through its `index.ts`).
3. Its route. One file in the section's `routes/`, named for its path, exporting its `createRoute` by name: `getParentRoute`, `path`, `validateSearch` if it reads the address's search, a `loader` calling the server functions, and `component: lazyPage(() => import("../pages/SomethingPage"), "SomethingPage")`. `test/lib/lazyPage.test.ts` fails a route that calls `lazyRouteComponent` directly. `src/domain/plan/routes/fill.ts` is a full example. Add it to the section's `routes/index.ts`. A section that had one route and now has two gets a path-only parent route and an `index.ts`, as plan has.
4. A new section only: add its subtree to `src/routes/tree.ts` in the nav's order, and to the nav itself (`src/app/components/layout/Nav.tsx` and the phone's `src/app/mobile/components/TabBar.tsx`).
5. Read the data through `getRouteApi("/plan/fill")` (the route's id is its path, and an index's ends in `/`), never by importing the route.
6. Design both layouts. A phone's page is designed for a hand, and a desktop's is its own design from `docs/mockups/desktop.html`. Where the structure differs, `useLayout()` chooses, and what belongs to one layout only goes in `mobile/` or `desktop/` beside it. UI comes from `@sixthshift/design-system` subpath imports first.
7. Test it. The loader and page through `renderRoute(path)` in vitest ([Testing](testing.md#integration)), a row in `e2e/smoke.spec.ts`'s list of pages so it's loaded cold in a real browser, and a `.dom.test.tsx` only if something on it is pressed. `test/modules.test.ts` checks that nothing imports what it shouldn't.
8. Document it. Add the route to [reference › Frontend](../reference/frontend.md)'s list, and the rationale in [Design](../design/README.md) if it changes.

### Adding an AI use

How each AI use works today is in [What Garnish asks a model to do](../understanding/ai.md).

1. Name the use. Add it to `AiUse`, `AI_USES` and `AI_USE_LABELS` in `src/server/ai/client.ts`, to `src/db/models/ai/schema.ts`, and to the `use` check of `ai_setting` with a migration that widens it, as `034_ai_setting_uses.sql` did. Settings › AI model then shows its dropdown, starting on Not selected, since there's no default.
2. Write the prompt and the answer's shape in the domain, as pure functions. A prompt builder, a JSON Schema written out by hand (every property named and required, `additionalProperties: false`), and a zod twin that a test holds it to. The instructions are code, not a setting, because the parser and the printer depend on them.
3. Read the answer through `readJsonAnswer` (`src/lib/ai.ts`), then check it against what Garnish already holds: ids that exist, rows placed once, facts kept. Decide whether a bad part drops that line or the whole answer, as the import's ingredient matching drops one line, and throw `AiError("malformed", …)` with a sentence the screen can show.
4. Ask in `src/server/ai/<use>.ts`. `run<Use>(input, { ai = serverAi, model = ai.model("<use>") })`: one `ai.ask` with a timeout, with anything that isn't an `AiError` turned into `failed`. Return a proposal and write nothing. The write is a separate server function that goes through the editor's or the repository's own schema once the household accepts.
5. Gate the screen. Its route loader asks `aiAvailable()`, and the screen offers the action only when it's true, with a way to do the job without a model when it's false. Show `AiError` messages as they come. No model selected is one of them.
6. Test it with `fakeAi` and `useChosenModels({ <use>: "test-model" })`: the prompt it builds, what it asks (`fake.calls`), what a good answer becomes, and each bad answer's message. Never a real provider.
7. If the prompt needs tuning against real recipes, give it a lab beside `restyleLab.ts`, over `lab.ts`'s `openLabDb` and `eachModel`, as a `package.json` script that writes nothing.
8. Document it. A line under Uses in [reference › AI](../reference/ai.md), the comparison in [What Garnish asks a model to do](../understanding/ai.md), [AI configuration](../reference/configuration.md#ai) if the household will see it, and why in [Design](../design/README.md).

### Adding a variable

First ask whether it should be a variable at all. A value the household may want to change belongs in the database with a control in Settings, as the AI provider's endpoint and key are. A variable suits what only the person running the server can know, such as the connector's public address.

1. Read it through an injected default, `env = process.env`, as `dataDir` in `src/server/core/boot.ts` does, so a test passes its own.
2. Pass it through in `docker/docker-compose.yml` as `${NAME:-}`. `test/docker/compose.test.ts` holds that file.
3. List it in [Configuration](../reference/configuration.md#garnishs-variables) with its default and what it changes.
4. If a developer's own value could change a test's result, clear it in `vitest.env.ts`, as `GARNISH_PUBLIC_URL` is.

### Adding an import reader

How import works is [Importing a recipe](../understanding/import.md). A new kind of web page gets a **page reader**, and another app's export file gets a **file source**. A new kind of input to the `Importer` itself is rare.

1. Decide which it is. Markup on a web page (another recipe plugin, another structured-data format) needs a page reader. Another app's export file needs a file source. Neither needs a new server function or route: the `Importer` chooses the sequence.
2. A page reader goes in `src/domain/recipes/import/page/<name>.ts`, a pure function over the HTML string with no DOM (`microdata.ts`'s tag scanner is the pattern).
   - If it finds a whole recipe, return a schema.org-shaped node and add it to the `readers` list in `src/domain/recipes/import/extract.ts` in order of trust, so the rest of the import takes it unchanged as `from: "schema"`.
   - If it only adds structure the JSON-LD lacks (groups, sections), lay it over the JSON-LD's lines as `withIngredientGroups` does. Return null whenever it disagrees with the lines, so a bad guess falls back to the page as it was, and set `partsFromPage` only when the page itself says where everything goes.
3. A file source goes in `src/domain/recipes/import/sources/<app>/`: `export.ts` to unpack, `recipe.ts` to map into a `ScrapedRecipe` with `source: "<app>"`, and `review.ts` to give review rows from the app's own amounts, units and ingredients. Detect it by shape in `readExport` (`sources/fileRecipe.ts`), not by file name. Add it to the `FileRecipe` union and the `ImportSource` type in `result.ts`, and give `rowsFromExport` (`import/review.ts`) a branch for it.
4. Keep it pure. The importer never writes (the screen's Save, `save.ts` and `library.ts` do), and a reader never fetches. Fetching belongs to the ports.
5. Test it with fake ports. A page reader gets a unit test over a fixture page in `test/domain/recipes/import/page/`, plus one through `new Importer({ fetchPage: async (url) => ({ status: 200, url: url.href, bytes }), model: () => Promise.reject(new ImportError("unavailable", "…")) }).import({ kind: "url", url })`, as `test/server/import/fromUrl.test.ts` does. A file source gets a fixture in `test/fixtures/<app>/`, a test in `test/domain/recipes/import/sources/`, and one through `handleImportFile`. Never a real model or the network.
6. Export only what the app needs from `src/domain/recipes/import/index.ts`. `test/modules.test.ts` fails a deeper import.
7. Try it on real pages before keeping it. A page reader changes what every web-page import sees. Try it on a handful of pages from the sites it's for and a few it isn't, and check that the second group reads exactly as before.
8. Document it. The readers' order or the file formats in [reference › Import](../reference/import.md), and why in [Design](../design/README.md), with the pages or exports it was tried on.

### Changing the parser

The parser turns a typed line, such as "2 tbsp brandy or cognac, warmed", into an amount, a unit, an ingredient and a note. Before you change it, know where it runs, because that decides what your change reaches.

In the editor, the browser parses a typed or pasted line and shows how it read it before the row is added: under the box on a phone, and in the review of a pasted list. The save then sends the structured row (amount, unit, ingredient, note and the original text), and the server stores what it's sent. A saved recipe is never parsed again on its own, so a parser change reaches only lines typed or edited after it ships. Existing recipes keep the reading they were saved with until someone presses **Parse all** in the editor, which reads text-only lines again. The server parses a line itself only where nobody reviews it: an assistant's write through the MCP connector, an assistant's `import_recipe`, a whole Mealie or Tandoor export brought in from Settings, and a lesson's practice recipe.

1. Add the line first. Put the line the parser gets wrong in `test/fixtures/ingredients/benchmark.ts`, labelled with what it should read as and marked `known`, and run `bun run bench:ingredients` to record today's score. [Checks by feature › Ingredient parsing](checks.md#ingredient-parsing) says which lines justify a new rule and how the `known` mark holds the benchmark in place.
2. Change the parser in `src/domain/recipes/ingredient/`, and remove the `known` mark in the same change. Run `bun run bench:ingredients` again and read what else moved.
3. Compare the preview with the saved row, for the same line. Type the line in the editor and note the reading it shows. Save, reopen the editor and compare the row's amount, unit, ingredient and note with that reading. The two can differ, because the preview shows the parser's reading directly, while the saved row goes through the step that decides which words stay in the note and which unknown ingredients or units are made. A test that checks only the preview would pass while that step dropped a word. In a test, assert the note of the row the editor commits (`rowCommit`), as `test/domain/recipes/ingredient/bulkIngredients.test.ts` does for a declined unit. That is the row the editor sends to be saved. The test doesn't read it back from the database; the save itself stores what it is sent.
4. Try the same line through the connector if the change touches ingredients or units: `test/server/mcp/recipeDocument.test.ts` holds what a model's line becomes, and an unattended save makes fewer ingredients than the editor offers.
5. Run the gate.

## The MCP connector

How the connector works, from the first `401` to a tool call, is [The MCP connector](../understanding/mcp.md). This is how to try it and how to change it.

### Trying it by hand

With Garnish running on 9980 (`bun run dev`, or `bun run start` after a build), the two discovery documents need no key, and the endpoint without one answers the `401` that starts OAuth:

```bash
curl -s localhost:9980/.well-known/oauth-protected-resource/api/mcp | jq
curl -s localhost:9980/.well-known/oauth-authorization-server | jq
curl -si -X POST localhost:9980/api/mcp -H 'content-type: application/json' -d '{}' | head -5
```

To go all the way through with a real client:

```bash
claude mcp add --transport http garnish-local http://localhost:9980/api/mcp
# then, in Claude Code: /mcp → garnish-local → Authenticate
# a browser opens the consent page; the pairing code is in Settings › Assistants
```

Or use the MCP Inspector, which shows every message: `bunx @modelcontextprotocol/inspector`, transport "Streamable HTTP", the same address. A connection made this way is listed in Settings › Assistants like any other. Disconnect it there when you're done.

### Adding a tool

1. Choose its scope. Put it inside the `can("read")`, `can("write")` or `can("delete")` block in `src/server/mcp/tools.ts`. That one choice is its whole permission model: a key without the scope never sees the tool.
2. Register it with `server.registerTool(name, { title, description, inputSchema, annotations }, handler)`. Write the description for a model: what it does, when to use it, what it answers. `.describe()` every input. Annotations are `READ`, `WRITE`, `IMPORT` (a write that reaches outside Garnish) or `DESTROY`.
3. Answer with `ok(...)`, or `fail("…")` with a sentence saying what to do instead. Never let an error escape raw.
4. Call repositories and domain modules, as server code does everywhere. A tool that writes a recipe goes through `documentFromMcp` and `parseDocument`, so it's held to the editor's rules.
5. Tell the model if it changes how a model should work (an order of calls, a rule): say so in `src/server/mcp/instructions.ts`, which a model reads before its first call.
6. Test and document it. Test it in `test/server/mcp/endpoint.test.ts`, list it under Tools in [reference › MCP](../reference/mcp.md), and record why in [Design](../design/README.md).

A client keeps the tool list it was given, so a new tool shows once the assistant reconnects or refreshes its tools.

## The dev container

`.devcontainer/` lets you develop with only Docker on the host. Its `Dockerfile` is Debian slim with git, Node 22 for tools that need it, Bun at the same version as the image (`test/docker/dockerfile.test.ts` checks the pin), and the same `chromium-headless-shell` the image carries, so the import's browser fallback works in dev. `docker-compose.dev.yml` mounts the repository at `/workspace`, keeps `node_modules` in a volume of its own, and publishes 9980 for the dev server and 9981 for the docs. `post-start.sh` runs on every start to refresh tools, and never fails the start. Nothing in the dev container ships: `.devcontainer` is excluded from the image's build context.

## Building the image

GitHub Actions builds and publishes the image on every push to `main` ([Shipping and running it](../design/shipping.md)). To run a build of your own instead, build it from the repository root, then start it from `docker/`, where the compose file is:

```bash
docker build -f docker/Dockerfile -t garnish:local .
cd docker
GARNISH_IMAGE=garnish:local docker compose up -d
```

With no `GARNISH_DATA_DIR` set, the data goes in `docker/data/`, beside the compose file. Check it with `docker compose ps`, and look for **healthy**.

## Versions and releases

You don't edit the version by hand. Every push to `main` bumps `package.json` before the image is built, by what the commits since the last tag ask for:

| In a commit message | Bump |
|---|---|
| `feat: …` or `feat(scope): …` | minor: `1.2.3` → `1.3.0` |
| `feat!: …`, `fix(db)!: …`, or a `BREAKING CHANGE: …` footer | major: `1.2.3` → `2.0.0` |
| anything else, prose subjects included | patch: `1.2.3` → `1.2.4` |

A feature committed with a plain sentence is released as a patch. The release notes are written from the same commit subjects.

The workflow commits the bumped `package.json` back to `main` as `chore(release): vX.Y.Z [skip ci]`, so pull before you push again. `bun run version:next` is the same bump run locally: it rewrites `package.json` and prints the new version. The workflow makes the real one. [Why is the version pushed before the image is built?](../design/shipping.md#why-is-the-version-pushed-before-the-image-is-built) explains the order, and [Persistence and deploy](../reference/persistence.md#version-and-releases) has the workflow's details.
