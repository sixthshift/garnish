# Architecture

Ask an assistant on your phone to add a recipe to Garnish, and before the recipe is saved the request has crossed every boundary the server has except the one to the push services. Each boundary has an owner, a rule for what may cross it, and a failure the caller can see. Knowing which boundary a change touches tells you what it must keep true.

All of it runs as one Bun process in one Docker container, holding one SQLite database and a folder of photos. Every phone, laptop and connected assistant reads and writes that same database through that process. No device keeps a copy that counts: a phone holds the pages it has already loaded and the few changes waiting to be sent ([How Garnish runs](runtime.md)).

## Who talks to Garnish

```
 home network                               outside
 phones, laptops ──pages, server functions──┐
                                            ▼
                                 ┌──────────────────┐── fetch ──▶ recipe sites
 assistants, through a tunnel ──▶│ Garnish          │── ask ────▶ AI provider (optional)
 forwarding only the connector   │ one Bun process  │── alert ──▶ push services ──▶ phones
 paths (optional)                └────────┬─────────┘
                                          ▼
                       data folder: garnish.db, images/, backups/
```

The app answers whoever reaches it, since nobody signs in. Which addresses are reachable, and from where, is decided by how the household serves it. The install keeps it on the home network, and a household that connects an assistant from the web forwards only the connector's paths ([Intent › Who can reach it](philosophy.md#who-can-reach-it)).

| Actor | Comes in through | Can change |
|---|---|---|
| A browser on the home network | The app's pages, and server functions for every read and write | Everything the household owns, and Settings |
| An assistant (Claude, ChatGPT or another MCP client) | `/api/mcp`, after OAuth through `/api/oauth/*` and `/.well-known/oauth-*` | What its token's scopes allow: read, write, delete |
| A recipe site | Nothing. Garnish fetches from it during an import | Nothing directly. What it returns is untrusted text |
| An AI provider | Nothing. Garnish asks it during an import, a restyle or a cooking question | Nothing directly. Its answer is checked before anything is saved |
| A push service | Nothing. Garnish sends it a timer alert or "Next week is planned" | Nothing |

## Following an assistant's import

Someone asks an assistant on their phone to "add this recipe to Garnish" and pastes a link.

1. **The tunnel to the connector.** The assistant's maker's server posts a call to `import_recipe` at `/api/mcp`. Without a valid token it gets a 401 that names where to sign in. With one, Garnish builds an MCP server for this one request, holding only the tools the token's scopes allow, so a read-only connection has no `import_recipe` to call. Nothing but the database outlives the request.
2. **Garnish to the recipe site.** Garnish fetches the page itself, with up to 15 seconds for an answer. If the plain fetch can't get a recipe, it opens the page in the headless Chromium in the image. An address already imported is not saved twice; the answer names the recipe already there. A page with no recipe data of its own is read by the model when one is chosen for import, before anything is saved. Without a model, nothing is saved, and the answer suggests writing the recipe with `create_recipe` instead.
3. **Garnish to the database.** Nobody is reviewing, so the recipe is saved in the page's own words. With a model to read it next, a line is linked only to an ingredient the household already has, and no ingredient is made. With no model, this is the finished import: Garnish's own parser reads every line, a new ingredient is made only from a line read plainly, and the facets and tags start empty. A new unit is never made.
4. **Garnish to the recipe site again, for the picture.** The picture is fetched separately, and never from a private or home-network address. If it can't be fetched, the recipe is saved without it and the answer says so.
5. **Back to the assistant.** The answer carries the recipe and says that Garnish is reading it. With no model, it carries the ingredients made and any lines still unmatched instead.
6. **Garnish to the AI provider, in the background.** Only when a provider is set up. The model chosen for import in Settings › AI model reads the whole recipe: its lines, its method and what kind of dish it is. An ingredient must be one the household has or one the line itself names, and Garnish does the metric sums. A fresh question then asks whether the result still says what the page said, and what it finds goes back to be corrected.
7. **Garnish to the database again.** The result is written over the first save, with the author's version kept. A method the review still objects to is not saved. If someone changed the lines or the steps meanwhile, their change stays. A model that fails leaves the rules' reading. Whatever leaves the recipe unstyled is recorded in **Settings › Diagnostics**.

The household sees the recipe the next time a page loads. `test/server/import/fromUrl.test.ts` walks this path with a fake page fetch and a fake model, including the duplicate, a page with no recipe data with and without a model, the reading that follows, and what stops it.

A recipe saved from a phone crosses one boundary, from the browser to the server, on its way to the database. The editor sends the recipe with the time it was loaded. If the recipe has been saved elsewhere since, the save is refused with "This recipe changed elsewhere — reload" and the draft stays on the phone. An assistant's save gets no such check (below).

## The boundaries

| Boundary | Owner | What crosses | On failure, the caller sees | Checked by |
|---|---|---|---|---|
| Browser to server | `src/api/rpc/` | Documents and small commands, validated by zod | The page's error state | `test/api/rpc/`, `e2e/` |
| Assistant to connector | `src/server/mcp/` | Tokens; tool calls with names and ingredient lines | A 401, or the call's reason | `test/server/mcp/` |
| Garnish to recipe sites | `src/server/import/` | An address out, page bytes back | The import's error message | `test/server/import/` |
| Garnish to the AI provider | `src/server/ai/` | A prompt and a JSON schema out, JSON back | One of four failures, then the rules' result | `test/server/ai/` |
| Garnish to push services | `src/server/push/` | An encrypted alert per device | Nothing on screen | `test/server/push/` |
| Garnish to the data folder | `src/server/core/`, `src/db/migrations/`, `src/server/backup/` | The database file, photos, copies in `backups/` | 503 while the start fails | `test/server/core/boot.test.ts`, `test/db/migrations/migrate.test.ts`, `test/server/backup/` |

**Browser to server.** Server functions in `src/api/rpc/` sit over the repositories in `src/db/models/` and can change anything the household owns. A failure shows in the page's error state and is written to **Settings › Diagnostics**. A whole-recipe save made from a stale copy is refused and the draft is kept. Offline, a page seen since the app opened shows what it last had, [shopping ticks and notebook changes queue](../reference/pwa.md#offline), and everything else waits. `test/server/core/middleware.test.ts` checks that a server function that throws is recorded in Diagnostics.

**Assistant to connector.** The tools and OAuth are in `src/server/mcp/`, and the request handler in `src/server/api/mcp.ts`. An assistant writes names and ingredient lines, never an id it didn't read first, and can do only what its token's scopes allow. Before a delete, Garnish writes a backup of the household to `backups/`, unless it took one in the last ten minutes. Without a token the answer is a 401; a refused call returns its reason and saves nothing.

The connector doesn't take the stale-save check the editor relies on, on purpose. An assistant's changes are adjustments made along the way in a conversation, as the cook's kept changes are at **Finish**, so the latest one stands. Each tool builds its write from the recipe as the server holds it at that moment and calls the recipe repository's `replace()` with no expected version. `match_ingredients` and a field sent to `update_recipe` change only what they name. Parts sent to `update_recipe` replace every part, so they can undo an app edit made since the assistant's `get_recipe`. An edit that rewords a step of a recipe in the house style also starts the background pass again (`styleInBackground`), so one call can write twice: the assistant's words at once, and the house style a few minutes later if it passes the check and nobody has saved since. A change that wants a conflict there would pass the version the assistant read on to `replace()`.

The OAuth server is Garnish's own, as plain request-to-response handlers, because the MCP SDK's ready-made OAuth handlers need Express and Garnish runs no second server. The consent page is HTML the server writes, since the tunnel carries none of the app's scripts. Start reading the tests at `connect.test.ts`.

**Garnish to recipe sites.** `fetch.ts` gets the page, `render.ts` opens it in headless Chromium when that fails, and `imageFetch.ts` gets the picture. Nothing changes until the recipe is saved. A picture that can't be fetched is left out. Only the picture fetch refuses private and home-network addresses. A change to either should keep [One household, one door](principles.md) in view: every page and address an import reads is untrusted.

**Garnish to the AI provider.** `AiClient` in `src/server/ai/` talks to the provider whose endpoint and key are saved in Settings › AI model. The answer changes nothing directly: it is validated into the same documents the editor saves. A failure is one of four kinds (unavailable, timeout, failed or malformed), and the screen falls back to the rules or says why. Tests use `fakeAi` and never a real model.

**Garnish to push services.** `src/server/push/` sends a timer alert or "Next week is planned" to each device with alerts on. It forgets a device that the push service says is gone, and drops unsent an alert more than an hour late.

**Garnish to the data folder.** The start, the database and the photos are in `src/server/core/`, migrations in `src/db/migrations/` and backup and restore in `src/server/backup/`. While the start fails, every request but `/api/health` gets a 503 with the reason, and after five failures in a row the process exits for Docker to restart it. An older build refuses a newer database and names the copy to put back. `test/api/rest/health.test.ts` covers the health check.

## Where the rules for the code live

Most folders need no explanation, but a few rules decide where a change goes. CLAUDE.md states them, and `test/modules.test.ts` fails a change that breaks one.

- **Only server code touches the database**, through a repository in `src/db/models/<domain>/repo.ts`. The SQL in `src/db/migrations/` builds the database, and drizzle-kit only generates SQL to review.
- **The app's own screens call server functions** in `src/api/rpc/`. Server routes under `/api/*` exist only for outside callers: health, photos, export, the import of one file, backup, restore, the library import, and the connector. Their Request-to-Response handlers are in `src/server/api/`, where a test can call them directly. A new route under `/api/mcp`, `/api/oauth/` or `/.well-known/oauth-` faces the internet when a tunnel forwards those paths.
- **Each section's logic is a module** under `src/domain/<section>/`, entered only through its `index.ts`, with dependencies running one way (reference ← ingredient ← recipe ← shopping ← plan).
- **Every page is drawn in the browser**, in production as in dev. The server answers a page request with the same shell.
- **The runtime data** is one folder: `garnish.db`, `images/` and `backups/`, at `DATA_DIR` (`data/` in a checkout, `/data` in the container).

Garnish runs on Bun 1.4 or newer. It uses TanStack Start in SPA mode with React 19 and Tailwind 4, `bun:sqlite` with Drizzle as the query builder, and `@sixthshift/design-system` for its UI. Running it locally is in [Local development](../development/local.md), and which test layer a check belongs in is in [Testing](../development/testing.md).

## Who owns a change to a recipe?

A recipe save can point a line at an existing ingredient. If the editor also changed the ingredient's name, every other recipe using it would change. The recipe repository can resolve the ingredient by id or name, but changes to an existing ingredient belong to its own repository. The same boundary protects units, aisles and tags. See [household vocabulary](../development/checks.md#household-vocabulary) before adding a new way to save.

A repository represents a collection. Finding recipes is a question for the collection, so the recipe list and the assistant use the same query. Once a caller knows which recipe it wants to change, `ref(id)` gives it the operations on that record. Lists can return summaries without loading the full document for every match.

Server code imports the repository already bound to the application database. A command-line tool opening a different database uses the named factory with its own handle. Both use the same queries. Drizzle derives their row types from the schema so a change to a column reaches the code that reads it. The migration still needs review because the schema alone cannot say how to carry the household's existing data forward.

## Reference

The names, limits and formats for each subject are in the [reference](../reference/README.md).
