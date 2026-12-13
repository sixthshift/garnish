# Development

How to work on Garnish from a checkout. Running it for a household is the [README](../README.md); the argument behind it is in [intent](intent.md), [architecture](architecture.md) and [decisions](decisions.md).

## Prerequisites

- [Bun](https://bun.sh) 1.4 or newer (`bun --version`). Older Bun cannot run the built server.
- Docker, only to build the image yourself ([Building the image](#building-the-image)).

Nothing else: SQLite is built into Bun, and all state is files under one directory.

## Develop

Install dependencies:

```bash
bun install
```

Run the dev server (Vite via Nitro, on http://localhost:9988, bound to all interfaces so it is reachable from the host through the dev container's published port). 9988 is garnish's port everywhere: dev, `bun run start` and the Docker image. `http://garnish.localhost:9988` works too, and with the machine-wide Traefik proxy running so does `http://garnish.localhost` (see `.devcontainer/CLAUDE_CODE_USAGE.md`):

```bash
bun run dev
```

`bun run dev` does not touch the database. The first start creates `./data/`, migrates `garnish.db` and seeds the default units, so a fresh clone opens on an empty recipe list; see [Seed](#seed) for the three demo recipes. Recipes you add or import stay put across restarts.

To throw the database away and start from a known state:

```bash
bun run dev:seed
```

It wipes `DATA_DIR`'s database and images, migrates, seeds the default units and foods the server always seeds, then adds the dev library (`src/db/dev/library.ts`): twenty hand-written recipes a household might really keep, one file each in `src/db/dev/recipes/`, written in the house style. Weeknight regulars cooked often, weekend projects, a soup, a salad, baking, a dessert, and two building blocks the others link to as sub-recipes (Chicken Stock, Shortcrust Pastry); a few never made and unrated. Every recipe has a real photo, and some steps do, freely licensed and credited in `src/db/dev/images/CREDITS.md`. Between them they use every feature a recipe has: labelled steps with supporting lines, named parts, linked ingredients, alternatives (a swap, one against a basis, the plan's picks), fixed and verbatim lines, facets, notes, step photos and a cook log. Ages, cooks and a week of plan entries count from the day it runs, so Home opens on tonight's dinner. Run it when you want disposable data to look at; it never runs on its own. Backups are not touched.

In VS Code, the `dev` task (Terminal → Run Build Task, or `Cmd/Ctrl+Shift+B`) runs the same command in a dedicated panel.

The app icons are generated, not drawn by hand. `src/app/components/Logo.tsx` is the only source for the mark; after changing it, regenerate every file in `public/icons/` and `public/apple-touch-icon.png`:

```bash
bun run icons
```

The library's content (`src/domain/library/library/content/`) ships as a generated index, `content/index.gen.ts`, plus one lazily loaded file a chapter (decisions.md row 254). After adding or changing an entry, regenerate the index:

```bash
bun run library:index
```

`scripts/libraryIndex.ts` writes it from `content/all.ts` and prints the entry count. Forgetting is caught: `test/domain/library/library/index.test.ts` fails while the index is behind the content.

## Reading the docs

```sh
bun run docs
```

serves this folder on http://localhost:9990 (`DOCS_PORT` to change it) through [Docsify](https://docsify.js.org): a sidebar, search across every document, and links between them that land on the right section. It is a reader for whoever works on garnish, not part of the app: `scripts/docs.ts` serves `docs/` as files, `docs/index.html` loads Docsify from the CDN and draws the Markdown in the browser, and nothing is built, so an edit shows on refresh. The sidebar is `docs/_sidebar.md`; a new document goes there as well as in CLAUDE.md's list.

## Lint and format

Biome, configured in `biome.json` the way the design system is. The devcontainer runs it as the editor's formatter on save; from the terminal:

```bash
bun run lint      # biome check: format, imports and lint rules, read-only
bun run format    # biome format --write
```

## Test

The gate, run before every commit:

```bash
bun run check   # tsc --noEmit
bun run test    # vitest run, under Bun
bun run lint    # Biome
bun run e2e     # Playwright over the production build
```

All four must pass; CI runs the same four before it builds the image. `bun run test` is the only way to run the tests; `bun test` is a different runner and will not work. `bun run e2e` builds the app itself and serves it on port 9989 over an empty database, so the dev server can stay up; it needs Playwright's Chromium once per machine, `bunx playwright install chromium`. A failed spec leaves a screenshot and a trace in `test-results/` (`bunx playwright show-trace <trace.zip>`).

Which layer a new test belongs in, and the helpers each one has: [`testing.md`](testing.md).

## Seed

The server seeds itself on every start (the default units, foods and aisles once per database), so this is optional. `bun run seed` migrates and seeds the database in `DATA_DIR` without starting the server; `bun run dev:sample` also adds three demo recipes, one with three parts:

```bash
bun run seed
bun run dev:sample
```

Both are idempotent: existing units and recipes are left alone. `bun run migrate` applies pending migrations only.

The sample recipes also carry a favourite, a source URL and two logged cooks, so the list filters, the recipe footer and the timeline all have something to show.

## Run from a build

Build, then start the production server (on http://localhost:9988):

```bash
bun run build
bun run start
```

Environment:

- `DATA_DIR` — where `garnish.db`, `images/` and `backups/` live. Defaults to `./data`. Created if missing.
- `PORT` — the production server's port. Defaults to 9988.

Both apply to every `bun run` command here (`start`, `seed`, `migrate`, `backup`, `restore`), for example:

```bash
DATA_DIR=/srv/garnish PORT=8080 bun run start
```

`GET /api/health` answers `{"ok":true,"version":"1.11.3","commit":"259bd18"}` while the server is up — the version and commit are the build's, and Settings prints it at the foot of the page too. When the database will not open or migrate it answers `503` with `ok: false` and the error instead, the server tries again at most every 10 seconds, and after five failures in a row it exits ([shipping.md](features/shipping.md#a-migration-fails-on-the-server)).

The server and `bun run migrate`, `backup` and `restore`, when a migration is pending for an existing database, first copy it to `backups/garnish-pre-migrate-<from>-to-<to>-<time>.db`, keeping the newest five (`bun run seed` and the dev scripts take no copy). An older checkout refuses a database a newer one migrated, and names that copy.

## Backup and restore from the command line

The README covers backup and restore from Settings and over HTTP, which is how a running container does it. From a checkout, against `DATA_DIR`:

Outside Docker, `bun run backup` writes one into `DATA_DIR/backups/` (default `./data/backups/`), named `garnish-backup-YYYYMMDD-HHmmss.zip` (UTC):

```bash
bun run backup
```

`bun run restore` replaces everything with a backup, after the same full check the Settings restore makes and keeping the database and photos as they were under `backups/`:

```bash
bun run restore garnish-backup-20261007-091500.zip
```

## AI while developing

`.env` is loaded by `bun run dev`, so the AI is configured there exactly as the README describes for a deployment: `AI_PROVIDER` and that provider's variables. With `AI_PROVIDER=claude-code`, the Claude Code binary is the one the Agent SDK installed in `node_modules`; the image instead copies it to `/usr/local/bin/claude` and names it with `CLAUDE_CODE_EXECUTABLE`, which can point anywhere else too.

### Trying the AI on real recipes

The labs ask whichever provider `AI_PROVIDER` names; `--model` names models of that provider.

To try the house style on a real recipe without writing anything, from the author's steps even if the recipe was restyled already (the lab opens the database read-only, `openDatabaseReadOnly`, so it cannot change it even beside the running app):

```bash
bun run restyle "Slow Cooked Shredded Beef Ragu Pasta"              # the guide's enabled statements, on the Restyle model chosen in Settings › AI
bun run restyle beef-ragu --part "Full recipe" --model gemini-flash-lite-latest,gemini-3.6-flash
bun run restyle beef-ragu --rules my-statements.txt --prompt         # one statement per line; print the prompt too
```

Each model's rewrite is printed with the facts check's verdict and the step count before and after. A statement or prompt change should read well on two models before it is kept.

To try the planner guide on a real week without writing anything:

```bash
bun run propose                                                      # the coming week, all seven days, dinner, on the Planner model chosen in Settings › AI
bun run propose --week 2026-09-21 --days mon,tue,wed --meals breakfast,dinner --model gemini-flash-lite-latest,gemini-3.6-flash
bun run propose --veg 2                                              # two vegetarian nights, as the session's Vegetarian nights
bun run propose --rules my-statements.txt --prompt                   # one statement per line; print the prompt and stop
```

To judge the planner's rules without the app (decisions.md row 264), run them week after week, each planned week taken as eaten, and read the measures of a good run: who came up, who was forgotten, what was broken, how long a week took. Nothing is written:

```
bun run plan:simulate                                                # 12 weeks from next Monday over the live database, read-only
bun run plan:simulate --backup data/prod-backups/garnish-prod-….zip  # over a backup file instead, loaded into memory
bun run plan:simulate --synthetic 150 --weeks 26                     # over a made-up library of 150 dinners
bun run plan:simulate --rules my-rules.json                          # other rules: a JSON list of { type, params, enabled, position }
```

`--week` takes any date in the week wanted, normalised to its Monday, and defaults to the coming week (the household is usually filling next week, not the one under way); `--days` picks which of its seven days to open, `mon` to `sun`, and defaults to the days not yet gone by, as Plan the week does (all seven for a week still to come; a week wholly past needs `--days`); `--veg` asks for that many vegetarian dinners, 0 to 5, and defaults to none; `--meals` picks which meals open a slot on each of those days and defaults to dinner, as Plan the week does. Each model's proposal is printed as a table (day, meal, recipe, reason), with the check's dropped and unfilled counts and the time taken. Nothing is written either way.

## Common changes

Step by step for the changes that touch several places at once. Why things are laid out this way is in [architecture.md](architecture.md) and CLAUDE.md; this is the order to do them in. Adding an MCP tool is under [The MCP connector](#the-mcp-connector).

### Adding a migration

1. **Write the SQL.** A new file in `src/db/migrations/`, numbered one past the last: `042_what_it_does.sql`. Write it by hand, or change the domain's `schema.ts` first and run `bun run db:generate`, which writes drizzle-kit's SQL into `.drizzle/` for you to read and copy. Generated SQL is never applied as it is: Drizzle cannot write the `COLLATE NOCASE` the name columns rely on.
2. **Mirror it in TypeScript.** The table goes in its domain's `src/db/models/<domain>/schema.ts` (a new domain gets a new folder, with a `repo.ts` exporting `<domain>Repository(db)` by name and `lazy(getDb, …)` as its default). `test/db/drift.test.ts` migrates a real database and fails until the SQL and `schema.ts` agree, column by column.
3. **Name it in the table list.** `test/db/schema.test.ts` lists every table, and so does the data model in [architecture.md](reference/data-model.md#data-model).
4. **Decide whether it is the household's.** Rows the household made (recipes, plans, lists, settings) travel in a backup and are replaced by a restore: add them to the backup's format (`src/app/features/settings/model/backup/schema.ts`), to what a backup reads and a restore writes (`src/db/models/backup/repo.ts`), and to the list of tables its `clear()` empties, children first. Rows the server keeps for itself (the migration record, the MCP connector's clients and tokens) do not, and [Backup and restore](reference/backup.md) says which is which.
5. **Run it.** `bun run dev` migrates on start; `bun run migrate` alone applies what is pending. A migration already applied is never run again, so to change one you are still writing, start from a clean database with `bun run dev:seed`.
6. **Gate:** `bun run check`, `bun run test`, `bun run lint`.

The server bundles the SQL at build time (`import.meta.glob` in `src/server/core/db.ts`), so a new file needs nothing else to ship.

### Adding a page

1. **Find its section.** A page belongs to one of `src/domain/home`, `plan`, `shopping`, `recipes`, `library`, or to Settings (`src/app/features/settings/`). The page goes in that section's `pages/` as `SomethingPage.tsx`; parts only that section uses go in its `components/`.
2. **Its data, if new.** The server function goes in `src/api/rpc/<resource>.ts`: `createServerFn`, zod input with `.validator(...)`, `notFoundMiddleware`, calling the domain's repository (`import things from "…/db/models/<domain>/repo"`), never `getDb()`. Logic that is not data access goes in the section's module (`src/domain/<section>/<module>/`, through its `index.ts`).
3. **Its route.** One file in the section's `routes/`, named for its path, exporting its `createRoute` by name: `getParentRoute`, `path`, `validateSearch` if it reads the address's search, a `loader` calling the server functions, and `component: lazyRouteComponent(() => import("../pages/SomethingPage"), "SomethingPage")`. `src/domain/plan/routes/fill.ts` is a full example. Add it to the section's `routes/index.ts` (`planRoutes = plan.addChildren([...])`); a section that had one route and now has two gets a path-only parent route and an `index.ts`, as plan has.
4. **A new section only:** add its subtree to `src/routes/tree.ts` in the nav's order, and to the nav itself (`src/app/components/layout/Nav.tsx` and the phone's `src/app/mobile/components/TabBar.tsx`).
5. **The page reads its data** through `getRouteApi("/plan/fill")` (the route's id is its path; an index's ends in `/`), never by importing the route.
6. **Both layouts.** A phone's page is designed for a hand and a desktop's is its own design from `docs/mockups/desktop.html` (decisions.md rows 206–208). Where the structure differs, `useLayout()` chooses, and what is only one layout's goes in `mobile/` or `desktop/` beside it. UI comes from `@sixthshift/design-system` subpath imports first.
7. **Tests.** The loader and page through `renderRoute(path)` in vitest ([testing.md](testing.md#integration)); a row in `e2e/smoke.spec.ts`'s list of pages, so it is loaded cold in a real browser; a `.dom.test.tsx` only if something on it is pressed. `test/modules.test.ts` checks that nothing imports what it should not.
8. **Docs.** The route in [reference › Frontend](reference/frontend.md)'s list, and a decisions.md row if it settles something.

### Adding an AI use

How the AI layer works is [ai.md](features/ai.md).

1. **Name the use.** Add it to `AiUse`, `AI_USES` and `AI_USE_LABELS` in `src/server/ai/client.ts`, and to the `use` enum and check of `ai_setting` with a migration that widens it (as `034_ai_setting_uses.sql` did) and to `src/db/models/ai/schema.ts`. Settings › AI then shows its dropdown, starting on Not selected, since there is no default (decisions.md row 217).
2. **Write the prompt and the answer's shape in the domain, as pure functions.** A prompt builder, a JSON Schema written out by hand (every property named and required, `additionalProperties: false`), and a zod twin that a test holds it to. Rules that are garnish's, not the household's, are fixed lines, not statements.
3. **Read the answer through `readJsonAnswer`** (`src/lib/ai.ts`), then check it against what garnish already holds: ids that exist, rows placed once, facts kept. Decide whether a bad part drops that line (as the planner does) or the whole answer (as the import's anchor check does), and throw `AiError("malformed", …)` with a sentence the screen can show.
4. **Ask in `src/server/ai/<use>.ts`.** `run<Use>(input, { ai = serverAi, model = ai.model("<use>") })`: one `ai.ask` with a timeout, anything that is not an `AiError` turned into `failed`. Return a proposal and write nothing; the write is a separate server function that goes through the editor's or the repository's own schema once the household accepts.
5. **Gate the screen.** Its route loader asks `aiAvailable()`, and the screen offers the action only when it is true, with a way to do the job without a model when it is false. Show `AiError` messages as they come; no model selected is one of them.
6. **Test it with `fakeAi`** and `useChosenModels({ <use>: "test-model" })`: the prompt it builds, what it asks (`fake.calls`), what a good answer becomes, and each bad answer's message. Never a real provider.
7. **If the prompt needs tuning against real recipes, give it a lab** beside `restyleLab*.ts` and `plannerLab*.ts`, over `lab.ts`'s `openLabDb` and `eachModel`, as a `package.json` script that writes nothing.
8. **Document it.** A line under Uses in [reference › AI](reference/ai.md), a row in ai.md's comparison table, the README's AI paragraph if the household will see it, and why in decisions.md.

### Adding an import reader

How import works is [import.md](features/import.md). There is no single "import source": a new kind of web page gets a **page reader**, and another app's export file gets a **file source**. A new kind of input to the `Importer` itself is rare (the bookmark's `page` was the last).

1. **Decide which it is.** Markup on a web page (another recipe plugin, another structured-data format) is a page reader. Another app's export file is a file source. Neither needs a new server function or route: the `Importer` chooses the sequence.
2. **A page reader** goes in `src/domain/recipes/import/page/<name>.ts`, a pure function over the HTML string (no DOM; `microdata.ts`'s tag scanner is the pattern).
   - If it finds a whole recipe, return a schema.org-shaped node and add it to the `readers` list in `extract.ts` in order of trust, so that `scrapedFromSchema`, the anchor, the check and Check all take it unchanged as `from: "schema"`.
   - If it only adds structure the JSON-LD lacks (groups, sections), lay it over the JSON-LD's lines as `withIngredientGroups` does. Return null whenever it disagrees with the lines, so a bad guess falls back to the page as it was, and set `partsFromPage` only when the page itself says where everything goes.
3. **A file source** goes in `src/domain/recipes/import/sources/<app>/`: `export.ts` to unpack, `recipe.ts` to map into a `ScrapedRecipe` with `source: "<app>"`, `review.ts` to give review rows from the app's own amounts, units and foods. Detect it by shape in `readExport` (`sources/fileRecipe.ts`), not by file name; add it to the `FileRecipe` union and the `ImportSource` type in `result.ts`; give `review.rowsFromExport` a branch for it.
4. **Keep it pure and writing nothing.** The importer never writes (the screen's Save, `save.ts` and `library.ts` do), and a reader never fetches: fetching belongs to the ports.
5. **Test it with fake ports.** A page reader: a unit test over a fixture page in `test/domain/recipes/import/page/`, plus one through `new Importer({ fetchPage: async (url) => ({ status: 200, url: url.href, bytes }), model: () => Promise.reject(new ImportError("unavailable", "…")) }).import({ kind: "url", url })`, as `test/server/import/fromUrl.test.ts` does. A file source: a fixture in `test/fixtures/<app>/`, a test in `test/domain/recipes/import/sources/`, and one through `handleImportFile`. Never a real model or the network.
6. **Export only what the app needs** from `src/domain/recipes/import/index.ts`; `test/modules.test.ts` fails a deeper import.
7. **Try it on real pages before keeping it.** A page reader changes what every web-page import sees: try it on a handful of pages from the sites it is for and a few it is not, and check the second group reads exactly as before.
8. **Document it.** The readers' order or the file formats in [reference › Import](reference/import.md), the code map in import.md, and why in decisions.md, with the pages or exports it was tried on.

## The MCP connector

How the connector works, from the first `401` to a tool call, is [mcp.md](features/mcp.md). This is how to try it and how to change it.

### Trying it by hand

With garnish running on 9988 (`bun run dev`, or a build with `bun run start`), the door's two signposts need no key, and the endpoint without one answers the `401` that starts OAuth:

```sh
curl -s localhost:9988/.well-known/oauth-protected-resource/api/mcp | jq
curl -s localhost:9988/.well-known/oauth-authorization-server | jq
curl -si -X POST localhost:9988/api/mcp -H 'content-type: application/json' -d '{}' | head -5
```

To go all the way through with a real client:

```sh
claude mcp add --transport http garnish-local http://localhost:9988/api/mcp
# then, in Claude Code: /mcp → garnish-local → Authenticate
# a browser opens the consent page; the pairing code is in Settings › MCP
```

or the MCP Inspector, which shows every message: `bunx @modelcontextprotocol/inspector`, transport "Streamable HTTP", the same address. A connection made this way is listed in Settings › MCP like any other; Disconnect it there when done.

### Adding a tool

1. **Choose its scope.** Put it inside the `can("read")`, `can("write")` or `can("delete")` block in `src/server/mcp/tools.ts`. That one choice is its whole permission model: a key without the scope never sees the tool.
2. `server.registerTool(name, { title, description, inputSchema, annotations }, handler)`. The description is written for a model: what it does, when to use it, what it answers. `.describe()` every input. Annotations are `READ`, `WRITE`, `IMPORT` (a write that reaches outside garnish) or `DESTROY`.
3. Answer with `ok(...)`, or `fail("…")` with a sentence saying what to do instead. Never let an error escape raw.
4. Call repositories and domain modules, as server code does everywhere. A tool that writes a recipe goes through `documentFromMcp` and `parseDocument`, so it is held to the editor's rules.
5. If it changes how a model should work (an order of calls, a rule), say so in `src/server/mcp/instructions.ts`, which a model reads before its first call.
6. Test it in `test/server/mcp/endpoint.test.ts`, list it under Tools in [reference › MCP](reference/mcp.md), and record why in decisions.md.

A client keeps the tool list it was given, so a new tool shows once the assistant reconnects or refreshes its tools.

## Building the image

GitHub Actions builds and publishes the image on every push to `main` (`.github/workflows/docker.yml`: the tests gate the build, and it is built for amd64 and arm64). Each push is tagged `latest`, its new version and `sha-<7>` for its commit.

To run something other than the published image, say a local build, point `GARNISH_IMAGE` at it. The build context is the repo root:

```bash
docker build -f docker/Dockerfile -t garnish:local .
GARNISH_IMAGE=garnish:local docker compose up -d
```

## Versions and releases

Nobody edits the version by hand. Every push to `main` bumps `package.json` before the image is built, by what the commits since the last tag ask for:

| In a commit message | Bump |
|---|---|
| `feat: …` or `feat(scope): …` | minor — `1.2.3` → `1.3.0` |
| `feat!: …`, `fix(db)!: …`, or a `BREAKING CHANGE: …` footer | major — `1.2.3` → `2.0.0` |
| anything else, prose subjects included | patch — `1.2.3` → `1.2.4` |

Before the image is built, the workflow commits the bumped `package.json` back to `main` as `chore(release): vX.Y.Z [skip ci]` with a matching `vX.Y.Z` tag, both in one atomic push (`git push --atomic`). If someone pushed to `main` while the run was going, that push is rejected whole and the run stops with nothing published; the newer push's own run, queued behind it, ships both. Once the image publishes, the tag goes on the [releases page](https://github.com/sixthshift/garnish/releases) with notes generated from the commits since the last one, so the repository, the git tags, the releases and the registry all say the same number. A build that fails after the push spends a version number on no image (decisions.md row 245).

The build inlines the number, so a running container can be asked what it is: `curl http://localhost:9988/api/health`, or read it at the foot of Settings. `bun run version:next` is the same bump run locally; it writes `package.json` and prints the new version.
