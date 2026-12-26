# Testing

Three layers, and one rule for choosing between them: test at the lowest layer that can see the failure. This page says how to run each layer and where a new test goes. Which tests already guard a feature, and what they miss, is in [Checks by feature](checks.md).

## The gate

Run all four before a commit. CI runs the same four, and no image is built unless they pass (`.github/workflows/docker.yml`).

```bash
bun run check   # TypeScript, no output files
bun run test    # vitest: the shared, node and dom projects
bun run lint    # Biome, accessibility rules included
bun run e2e     # Playwright over the production build
```

To run one vitest file, name it: `bun run test test/server/import/fromUrl.test.ts`. Never run `bun test`: that is Bun's own runner, and the suite is written for vitest.

## Which layer?

| Layer | Runs | Proves | Where | Command |
|---|---|---|---|---|
| Unit | vitest, `shared` and `node` projects | a function, a repository, a component's markup | `test/` mirroring `src/` | `bun run test` |
| Integration | vitest, all three projects | the pieces together in-process: server functions on a real migrated database, a page through the real route tree and its loaders, a component driven by a click | `test/` mirroring `src/` | `bun run test` |
| E2E | Playwright, Chromium, a phone viewport | the build itself: the production bundle, served the way the image serves it, in a real browser | `e2e/` | `bun run e2e` |

Unit and integration tests share a runner, a folder and a command, so the table can't choose between them on its own. What separates them is how much of Garnish a test starts. A unit test calls one function, or one repository over a database it made itself. An integration test goes in the way the app does: through a server function's real handler, or a page through the route tree.

A test sits where the file it tests does: `src/db/models/tag/repo.ts` is tested by `test/db/models/tag/repo.test.ts`. A rule over many files has its own place (`test/modules.test.ts`, `test/styles/`, `test/docker/`), and so does what every route does (`test/routes/`). When a file grows a second subject, give that subject its own file, as `list`, `facets` and `restyle` have beside the recipe repository's `repo.test.ts`.

What more than one test needs is in `test/helpers/`. Take a recipe, a line, a step, a unit or an ingredient from `test/helpers/recipe.ts` and say only what the test is about, as in `makeIngredient({ quantity: 250, unit: makeUnit("gram") })`. The rest comes from the schemas' own defaults, so a new field with a default changes no test. A form's actions are in `form.ts`, a photo's bytes in `images.ts`, web storage in `storage.ts`, and the source files a rule reads in `source.ts`.

### A new field, layer by layer

Take the change in [Adding a field to a recipe](local.md#adding-a-field-to-a-recipe): a new optional field on a recipe. Each test below fails for a different mistake, and none of them catches every mistake.

- The repository, as a unit test in `test/db/models/recipe/repo.test.ts`, over `recipeRepository(migratedDb())`. Save a document with a value that isn't the default and read it back. This fails if `recipeValues()` drops the field on the way in. The existing "create round-trips a full document" would not catch that: it checks that what comes back parses as a recipe, not that it matches what was saved.
- The pure functions that rebuild a document, as unit tests. `test/domain/recipes/recipe/duplicate.test.ts` checks the copy with `toMatchObject` and names each field a copy keeps, so the new field passes unnoticed until you name it there. In `test/server/mcp/recipeDocument.test.ts`, follow "the week is read, set, and kept by an update that does not send it": an `update_recipe` that leaves the field out must keep it.
- The server function, as an integration test in `test/api/rpc/recipes.test.ts`. With `useTempDataDir()` at the top of the file, `callServerFn(createRecipe, …)` and then `callServerFn(getRecipe, { slug })` take the field through the input's zod validation and a real database, as the editor's save does.
- The backup, in `test/server/backup/backup.test.ts`. "what the repository is given it reads back unchanged" writes `sampleBackup()` (`test/helpers/backup.ts`) with the backup repository's `replace()` and expects `read()` to give back the same thing. Once the field is in `backupRecipeSchema`, `tsc` asks for a value in `sampleBackup()`. Give it one that isn't the default: with the default, the test passes even when `replace()` never writes the field. This test cannot fail for a field that never reached `backupRecipeSchema` at all. `test/app/features/settings/model/backup/columns.test.ts` catches that one: it fails on a column that is neither in the format nor left out with a reason ([Checks by feature › Backup and restore](checks.md#backup-and-restore)).
- E2E only if a journey the household relies on changes, such as typing a recipe in through the editor (`phone-editor.spec.ts`, `desktop-editor.spec.ts`). A new input in the editor is usually proven in vitest.

## Unit

Pure logic gets plain `test`/`expect`, no setup. Most of `test/domain/` and `test/lib/` is this.

A repository is tested over its own handle, the factory it exports for exactly this: an in-memory database, migrated, per test (`migratedDb()`, `test/helpers/db.ts`; `stockedDb()` has the starter ingredients too). Migrating one takes long enough to matter thousands of times over, so `vitest.global.ts` makes the databases once before the run and the helpers copy them. Only a test of a migration, of the seeding or of a first start makes its own.

```ts
let repo: AisleRepository;
beforeEach(() => {
  repo = aisleRepository(migratedDb());
});
```

A store over web storage (ticks, timers, preferences, the outbox, the editor's draft) takes `memoryStorage()` (`test/helpers/storage.ts`), whose `map` the test can look into, or `throwingStorage()` for a browser that has blocked it.

A generated file is held to its source by a test: `test/domain/library/library/index.test.ts` fails when the library's index (`src/domain/library/library/content/index.gen.ts`) no longer matches the content, and `bun run library:index` writes it again.

A component whose test only reads what it renders stays in the `node` project and renders with `renderToString`. No DOM is the point: a component that touches `window` while rendering fails here, as it would on the server.

A model is never called. `fakeAi` (`test/helpers/ai.ts`) answers from a fixture and records what it was asked; the import's pipeline takes its page fetch and its model as ports, so the whole `Importer` runs with two fakes. The provider's key lives in the database, so `vitest.env.ts` points `DATA_DIR` at an empty folder before each file (and clears `GARNISH_PUBLIC_URL`): a test that forgets `useTempDataDir` gets an empty database, never the developer's own with a real key in it. A test of the server's own client saves a made-up provider with `connectAi` (`test/helpers/ai.ts`) and stubs `fetch`.

### Files that share a worker

Loading the app costs a small test file more than its tests do, so the `node` project's files share workers and load it once. A module replaced with `vi.mock`, or a global set on `globalThis`, would stay replaced for the next file, so `vite.config.ts` looks for those in each file and gives such a file a worker of its own (the project named `node`; the rest are `shared`). There is nothing to declare. What it can't see is anything else left changed: a test that sets an environment variable or fills a module's own cache puts it back.

## Integration

Server functions run their real handler against a real database in a temp `DATA_DIR`:

```ts
useTempDataDir();                                   // a fresh migrated database per test, at file top level
const recipe = await callServerFn(createRecipe, draft);
```

`useTempDataDir({ starterDefinitions: true })` gives the database a real first start makes, starter ingredients and aisles included; without it a test sees only what it creates. Both live in `test/helpers/server.ts`, which explains why `callServerFn` is needed (vitest has no server-function manifest).

Server routes are called through their handlers, `handlersOf(route).POST(...)` (`test/helpers/routes.tsx`), or the Request→Response handler in `src/server/api/` directly.

Pages render through the real route tree with their loaders: `renderRoute(path)` from `test/helpers/routes.tsx`, or `testRouter(path)` to navigate before rendering. The loaders' server functions are made to run in-process with `runLocally`:

```ts
const local = vi.hoisted(() => async (importOriginal) => {
  const { runLocally } = await import("../../helpers/server");
  return runLocally(await importOriginal());
});
vi.mock("../../../src/api/rpc/plan", local);
```

Interactions are driven, not read. A file named `*.dom.test.tsx` runs in the `dom` project — happy-dom, Testing Library, `user-event`, `jest-dom` — and `renderInRouter` (`test/helpers/dom.tsx`) mounts a component with enough router for a `Link`. Name a file `.dom.test.tsx` only when it presses something; a DOM for a file that only checks markup costs the whole suite.

Contracts on text the app does not run — the Dockerfile, the compose file, the workflow, the PWA manifest, the module boundaries (`test/modules.test.ts`), the schema against its migrations (`test/db/migrations/drift.test.ts`) — are asserted as tests too, so a change to one says what it breaks.

## The MCP connector

The connector is tested in vitest alone, from the pure pieces up to a client connecting from nothing. How it works is in [The MCP connector](../understanding/mcp.md).

| File | Proves |
|---|---|
| `test/server/mcp/connect.test.ts` | The whole story: the SDK's own client, with its own OAuth code, starts from a bare `401` and goes through discovery, registration, the consent page (the test plays the person), the pairing code, tokens and tool calls, every request through garnish's real route table. Also that what is ticked is what is granted, and that Disconnect shuts the client out. Read this one first. |
| `test/server/mcp/oauth/server.test.ts` | Each OAuth rule alone, over a fake clock and a fake document fetch: a code once, in two minutes, with its own verifier; refresh rotation and theft; wrong codes and their limit; Deny; unregistered redirects; resource binding; metadata clients. |
| `test/server/mcp/oauth/pieces.test.ts` | The pure functions: origins, PKCE, reading a pairing code, matching a redirect. |
| `test/server/mcp/endpoint.test.ts` | The tools over a real migrated database, with a key handed over directly instead of earned: scopes hide tools; create, find, change, shop for and delete; a bad write refused. |
| `test/server/mcp/recipeDocument.test.ts` | The recipe a model writes: lines parsed, new ingredients, named ingredients, unchanged rows kept whole, facets merged by layer. |
| `test/db/models/mcp/repo.test.ts` | The repository: cascades, a refresh token spent once, the pairing-code race, sweeping. |

## E2E

`e2e/playwright.config.ts` builds the app once and drives it in Chromium as a Pixel 7. Up to four files run at once, each worker over a server and an empty database of its own (`$TMPDIR/garnish-e2e/worker-0` and so on, left in place after a run so a failure's database can be opened). So the backup spec, which restores and replaces everything, disturbs nobody. The servers are started with `--no-env-file`, so the specs see the app without a model whatever the developer's `.env` and database hold. A run never reuses a running server and fixes no port, so it can go beside the dev server. Two runs at once can't share a machine: each empties those folders.

One more server, over `$TMPDIR/garnish-e2e/model`, is for the specs that need a model. Such a spec sets `test.use({ baseURL: MODEL_BASE_URL })` (from `playwright.config.ts`), starts a fake model on a free port that answers with whatever the spec gives it, and enters that address and a made-up key in Settings › AI model, as `setUpTheModel` in `style.spec.ts` does. `style.spec.ts` is the only one.

Every spec imports from `e2e/fixtures.ts`, not `@playwright/test`:

- `page` fails the test on any uncaught error or console error, on any page of its context. Every journey is also a check that nothing on its way threw. A test that expects one names it: `test.use({ allowedErrors: [/status of 404/] })`.
- `open(path)` navigates and waits for the shell's spinner to go: the page's chunk and its loader's data are in. Navigate with `open`, not `page.goto`; `typing.spec.ts` is the exception, since typing early is what it tests. `reload(page)` is the same for loading the page again.
- `createRecipe(page, recipe)` types a recipe in through the editor and resolves on its page, the setup most journeys need. `createFromJson` takes a whole document, for a form or a note link.
- `saveChanges(page)` saves an edit and waits for the recipe's page. The editor's tabs have the same names as the page's, so a press made too soon lands in the editor.
- `test.use(DESKTOP)` runs a file or a `describe` at a desktop's size, and `desk` is a second screen of that size beside a phone's. `swipe`, `expectFits` and `listRecipe` are there too.
- `unique(name)` suffixes a name. The files a worker runs share its database, so each makes what it reads unique.

A spec about today or this week pins the browser's clock to a week of its own (`page.clock.setFixedTime`, as `phone-home.spec.ts` does), so it asserts the same thing on a Sunday. Dates the server stamps are still the real ones. Select by role and accessible name (`getByRole("button", { name: "Create recipe" })`), never by class or test id; a selector that cannot find its element by name is usually an accessibility bug.

What belongs here, and what does not:

- `smoke.spec.ts` — every page loads cold with its heading and no error. A new page adds a row to its list.
- One spec per journey the household relies on, such as typing in and editing a recipe, planning a week into a shopping list, or backing up and restoring, and the `phone-*` and `desktop-*` specs for each layout's pages. A new one earns a spec when its failure would not show in vitest, because it crosses the build, the browser, or more than one page.
- Not edge cases, validation messages, or one component's states: those are cheaper and clearer in vitest.

On failure, `test-results/` holds a screenshot and a trace for each failed test (`bunx playwright show-trace <trace.zip>`); in CI both are uploaded as the `playwright-report` artifact.

Playwright's Chromium is installed once per machine: `bunx playwright install chromium`. The version is pinned exactly in `package.json`, since each release wants its own browser build.
