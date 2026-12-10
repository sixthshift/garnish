# How garnish runs

A walkthrough of what happens between opening garnish on a phone and seeing the shopping list, ticking a line off, and that tick reaching the database, including when the phone has no connection to garnish at the time. It is written for someone who has to read, run or change the code. [architecture.md](../architecture.md) is the reference (its [PWA](../reference/pwa.md), [Persistence rules](../reference/persistence.md#persistence-rules), [API](../reference/api.md) and [Frontend](../reference/frontend.md) sections), CLAUDE.md holds the rules for where files go, and [decisions.md](../decisions.md) records why, chiefly rows 68 (the offline queue), 87 (repositories), 169 (the shell), 206 (the two layouts) and 263 (no copy on the device). This page explains how the parts fit together; what happens inside particular requests is in the pages beside it: [import.md](import.md) for reading a recipe in, [ingredients.md](ingredients.md) for how an ingredient line is understood, [ai.md](ai.md) for the optional model and [mcp.md](mcp.md) for the connector. To run it, see [development.md › Run from a build](../development.md#run-from-a-build).

Each section describes the idea in plain words first and then names the code. The HTTP traffic below was captured from a real production build (`bun run build`, then `bun run start` with an empty `DATA_DIR`), and the queue's contents from a run of `src/lib/outbox.ts` under vitest. Long bodies are cut short.

---

## 1. The idea in one paragraph

garnish is one program on a server the household runs, with one database file beside it. When a phone asks for any page, the program sends back the same thing every time: an empty frame with the navigation bar and a loading sprig, plus the JavaScript that draws pages. The phone's browser then works out which page was asked for, asks the program for that page's data in small separate requests, and draws it. A change, such as ticking a line, is another small request, after which the page asks for its data again. Nothing of garnish is kept on the phone, so every page and every read needs the server. The shopping list is the exception for writes: a tick made on the list already open, with no connection, is written into a queue on the phone and sent when the connection returns.

Everything below is detail on that paragraph.

---

## 2. Who is involved

```
 ┌────────────────────────── the phone ──────────────────────────┐          ┌───────────────── the server ──────────────────┐
 │                                                               │          │                                               │
 │  ┌──────────────┐        every request                        │ network  │  ┌──────────────────────────────┐             │
 │  │ The page     │─────────────────────────────────────────────┼─────────▶│  │ The server process (Bun)     │             │
 │  │ (React, the  │◀────────────────────────────────────────────┼──────────│  │ Nitro → TanStack Start       │             │
 │  │  router)     │                                             │          │  │  • page requests → the shell │             │
 │  │              │──▶ localStorage: the shopping and notebook  │          │  │  • /_serverFn/* → functions  │             │
 │  │              │    queues, theme, view choices              │          │  │  • /api/*       → routes     │             │
 │  │              │──▶ sessionStorage: cooking ticks, timers    │          │  └──────────────┬───────────────┘             │
 │  └──────────────┘                                             │          │                 │ Drizzle over bun:sqlite     │
 │                                                               │          │                 ▼                             │
 │  ┌───────────────────────────────┐                            │          │  DATA_DIR/garnish.db   images/   backups/     │
 │  │ The service worker (sw.js):   │                            │          │                                               │
 │  │ shows a timer's notification; │                            │          │                                               │
 │  │ answers no request            │                            │          │                                               │
 │  └───────────────────────────────┘                            │          │                                               │
 │                                                               │          │                                               │
 └───────────────────────────────────────────────────────────────┘          └───────────────────────────────────────────────┘
```

| Who | In plain words | In the code |
|---|---|---|
| **The page** | What you see and press. It decides which page an address means, fetches that page's data and draws it. | React 19, TanStack Router; `src/router.tsx`, `src/routes/tree.ts`, each section's `routes/` and `pages/` |
| **The service worker** | A small script the browser keeps for the site and runs apart from the page. It is not between the page and the server: it shows a timer's notification when a push arrives, and nothing else. | `src/sw/worker.ts`, built into `sw.js` by `src/sw/plugin.ts`; registered by `src/lib/sw.ts` |
| **The server process** | The one program on the server. It hands out the frame and the JavaScript, runs the data requests and writes changes. | `src/server.ts`, run by Nitro's Bun preset from `.output/server/index.mjs` |
| **The server functions** | The data requests the app makes of the server: "list the shopping items", "tick this line". Each is a function in the code that the page calls as if it were local. | `src/api/rpc/*.ts`, `createServerFn` |
| **The repositories** | The only code that reads and writes the database, one per kind of thing (recipes, the shopping list…). | `src/db/models/<domain>/repo.ts` |
| **The database** | One SQLite file holding everything the household has made. | `DATA_DIR/garnish.db`, opened by `src/server/core/db.ts` |

There is no other server, no cache server and no message queue. The database is the only state that matters on the server side; everything in the browser is either a copy of it or a change on its way to it.

---

## 3. Opening the shopping list

### What the server sends for a page: always the same shell

The phone asks for `/shopping`. garnish does not draw the shopping list on the server. It answers every page address with the same **shell**: the HTML document, the frame (the top bar for a desktop and the tab bar for a phone, one of them hidden by CSS) and the loading sprig in the middle. This is TanStack Start's SPA mode, kept on in production by one line in `src/server/shellMode.ts` (`process.env.TSS_SHELL = "true"`), which `src/server.ts` imports before anything else because Start reads the variable once, as its request handler loads (decisions.md row 169).

This is the real answer to `GET /shopping`, with the SVGs and long class lists cut:

```http
200  content-type: text/html; charset=utf-8

<!DOCTYPE html><html lang="en-AU"><head><meta charSet="utf-8"/>…
<link rel="stylesheet" href="/assets/styles-y33MY3sH.css"/><title>Garnish</title>…
<link rel="modulepreload" href="/assets/index-2HKATZOm.js"/>…
<link rel="manifest" href="/manifest.webmanifest"/>…
<script>try{var t=JSON.parse(localStorage.getItem("theme")||'"system"');document.documentElement.dataset.theme=…</script>
<script>try{var l=matchMedia("(min-width: 64rem)"),s=function(){document.documentElement.dataset.layout=l.matches?"desktop":"mobile"};…</script>
</head><body class="bg-bg-subtle text-fg-normal">
<div class="flex min-h-dvh flex-col …">
  <header class="… mobile:hidden"> Garnish · Home Plan Shopping Recipes Library · Search… · Settings </header>
  <main class="min-w-0 flex-1 pb-(--app-bar)">
    <div class="route-pending …" role="status"><svg/><span class="sr-only">Loading</span></div>
  </main>
  <nav aria-label="Main" class="fixed inset-x-0 bottom-0 … desktop:hidden"> Home Plan Shopping (+) Recipes Library </nav>
</div>
<script class="$tsr">… matches:[{i:"__root__ ", u:1796196438397, s:"success", ssr:!0}] …</script>
<script type="module" async src="/assets/index-2HKATZOm.js"></script></body></html>
```

The answer for `/recipes/anything` was byte-for-byte the same apart from that one timestamp (`u:`). Nothing in the shell names the shopping list. Three things in it matter:

- **Two tiny scripts in the head** run before anything is painted. One sets `data-theme` (light or dark, from `localStorage`), the other sets `data-layout` to `mobile` or `desktop` from the screen width, so the right bar is visible from the first paint and nothing flashes.
- **Both bars are in the HTML**, each hidden by a `mobile:hidden` or `desktop:hidden` class. The server cannot know the screen, and the same copy has to serve every screen (see the next point).
- **No link is marked as the current page.** This is on purpose. The server sends one shell for every address (decisions.md row 169), so if the shell said "you are on Recipes", it would say so on every page. The parts of the frame that depend on the address wait until React is running in the browser. A component asks `useHydrated()` (`src/lib/useHydrated.ts`), which is false while React is taking over the server's HTML and true from then on. `AppShell`, `Nav` and the desktop's command bar use it.

The loading sprig (`RoutePending` in `src/app/pages/RouteStates.tsx`) is plain CSS animation, so it moves before any JavaScript has loaded, and it fades in only after a moment, so a fast open shows nothing.

### The browser takes over: the route tree

The browser loads `/assets/index-*.js`, and React takes over the shell. The router now reads the address and finds the matching route in the **route tree**: a list, written in code, of every address and what it loads. File names decide nothing.

```
src/routes/root.tsx              the root: the document (Document), the frame (Root → AppShell), the head
src/routes/tree.ts               the sections in the nav's order: home, plan, shopping, recipes, library, settings
  src/domain/shopping/routes/shopping.ts     path "shopping": its loader and its page
  src/domain/plan/routes/index.ts            planRoutes: "plan" with "/" and "fill" under it
  …
  src/api/rest/index.ts          the /api/* routes, added on the server only
```

A route definition says three things: its path, its **loader** (the function that fetches the page's data before the page is drawn) and its page, loaded lazily so the JavaScript for the shopping list is only downloaded when someone opens it. The shopping list's route is short enough to show whole (`src/domain/shopping/routes/shopping.ts`):

```ts
export const shoppingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "shopping",
  loader: async (): Promise<ShoppingListData> => {
    const [items, packs, units] = await Promise.all([listShoppingItems(), listFoodPacks(), listUnits({ data: {} })]);
    return { items, packs, units };
  },
  component: lazyRouteComponent(() => import("../pages/ShoppingPage"), "ShoppingPage"),
});
```

While the loader runs, the sprig stays. Once it returns, `AppShell` draws the phone's layout or the desktop's (section 7) with the page inside, and the page reads the loader's result with `getRouteApi("/shopping").useLoaderData()`. Moving between pages after that is the same without the shell: the router runs the next route's loader, a thin progress bar sweeps the top of the screen meanwhile, and the router preloads a route's data when a finger or pointer rests on its link (`defaultPreload: "intent"`).

### Getting the data: a server function

`listShoppingItems()` looks like a local function call, but it runs on the server. TanStack Start's compiler splits each `createServerFn` in two: in the browser's bundle it becomes a small stub that makes an HTTP request, and on the server it stays the real function. The shopping list's functions are all in `src/api/rpc/shopping.ts`:

```ts
export const listShoppingItems = createServerFn({ method: "GET" })
  .middleware([notFoundMiddleware])
  .handler(async () => shopping.list());

export const tickShoppingItem = createServerFn({ method: "POST" })
  .middleware([notFoundMiddleware])
  .validator(TickShoppingItemInput)                    // z.object({ id: Id, ticked: z.boolean() })
  .handler(async ({ data }) => required(shopping.tick(data.id, data.ticked), "shopping item", data.id));
```

Reads use `GET` and writes use `POST`. Every function lives at `/_serverFn/<id>`, where in a production build the id is a SHA-256 hash and the server's manifest maps it back to the function. The arguments and the answer are encoded with **seroval**, a JSON format that can also carry `undefined`, dates and errors: in it `{"t":1,"s":"lemons"}` is a string, `{"t":2,"s":2}` is `true`, `{"t":2,"s":3}` is `false`, `{"t":2,"s":0}` is `null` and `{"t":2,"s":1}` is `undefined`. The reply is always an object of `result`, `error` and `context`.

The loader's read, as the browser sends it (no arguments, so no query string):

```http
GET /_serverFn/ec23cf9f31ea2b45fa3c996179e8d97a547c85c9967210e1cf0198fdf7024bd7
x-tsr-serverFn: true
accept: application/x-tss-framed, application/x-ndjson, application/json
```
```http
200  content-type: application/json   x-tss-serialized: true

{"t":10,"i":0,"p":{"k":["result","error","context"],"v":[
  {"t":9,"i":1,"a":[
    {"t":10,"i":2,"p":{"k":["id","position","quantity","unit","food","text","ticked","createdAt","updatedAt","sources"],
      "v":[{"t":1,"s":"8a1efba5-f845-43b2-8ce5-9461e2f09e67"},{"t":0,"s":0},{"t":2,"s":0},{"t":2,"s":0},{"t":2,"s":0},
           {"t":1,"s":"lemons"},{"t":2,"s":3},{"t":1,"s":"2026-12-02T07:28:29.598Z"},{"t":1,"s":"2026-12-02T07:28:29.598Z"},
           {"t":9,"i":3,"a":[],"o":0}]}},
    … "2 tins tomatoes" …]},
  {"t":2,"s":1},                                   ← error: undefined
  {"t":11,"i":6,"p":{"k":[],"v":[]}}]}}
```

Decoded, that is `[{ id: "8a1efba5-…", position: 0, quantity: null, unit: null, food: null, text: "lemons", ticked: false, … , sources: [] }, …]`: the list's document, `ShoppingItem` from `src/domain/shopping/shopping/`, the same shape the page draws.

On the server, the request passes through a fixed sequence before the handler runs:

1. **Request middleware** (`src/start.ts`): `recordApiFailures`, which only watches `/api/*`.
2. **Function middleware**, outermost first: `recordFunctionFailures` (`src/server/core/middleware.ts`) writes any unexpected failure to Settings › Diagnostics under the function's name (decisions.md row 166), then the function's own `notFoundMiddleware` (`src/server/core/fn.ts`), which turns a repository's "no such row" into the router's not-found.
3. **The validator**: the function's zod schema checks the arguments. Bad input never reaches the handler.
4. **The handler**, which calls a repository.

Both failure cases come back as an ordinary `200` with the failure in `error`. A tick for an id that does not exist, as `notFoundMiddleware` reshapes it:

```json
{"k":["result","error","context"],"v":[{"t":2,"s":1},
  {"k":["data","isNotFound"],"v":[{"k":["entity","id","message"],
     "v":["shopping item","00000000-0000-4000-8000-000000000000","shopping item 00000000-… not found"]}, true]}, …]}
```

and a tick with `ticked: "yes"`, refused by zod before the handler runs:

```json
{"k":["result","error","context"],"v":[{"t":2,"s":1},
  {"t":25,"s":{"message":"[{\"expected\":\"boolean\",\"code\":\"invalid_type\",\"path\":[\"ticked\"],\"message\":\"Invalid input: expected boolean, received string\"}]"},"c":"$TSR/Error"}, …]}
```

In the browser the stub throws that error, and the route's error view (or the page's own `catch`) shows it.

### Into the database: the repository

The handler's `shopping.list()` is the shopping repository's default export (`src/db/models/shopping/repo.ts`):

```ts
export function shoppingRepository(db: Database) { … tick(id, ticked) { … } … }   // the factory, for tests and CLIs
export default lazy(getDb, shoppingRepository);                                       // the app's one, for server code
```

`lazy` (`src/lib/lazy.ts`) builds the repository the first time a property is read, over whatever `getDb()` returns, and keeps one per database handle. Server code therefore writes `shopping.tick(…)` and never sees the database handle at all (decisions.md row 87). Tests make their own repository over a temporary database with `shoppingRepository(db)`.

Inside, the repository queries through **Drizzle**, a typed query builder, over `bun:sqlite`, Bun's built-in SQLite driver. Ticking is one statement:

```ts
dz.update(shoppingItem).set({ ticked, updatedAt: nowUtc }).where(eq(shoppingItem.id, id)).returning({ id: shoppingItem.id }).all();
```

`getDb()` (`src/server/core/db.ts`) is the one database handle in the process. The first call opens `DATA_DIR/garnish.db` with WAL journaling and foreign keys on (`src/db/connection/open.ts`), applies any migrations the file has not had yet, and seeds the reference data (units, the starter foods and aisles). Before migrating a database that already has data, it copies it to `backups/garnish-pre-migrate-<from>-to-<to>-<time>.db`, and it refuses a database that records migrations this build does not have ([shipping.md › Rolling back](shipping.md#rolling-back)). Later calls return the same handle. A failed open is not remembered, so the next call tries again. Everything here is synchronous: `bun:sqlite` is, and the migrations are compiled into the server bundle (next paragraph), so there is no file to wait for.

**Migrations** are the numbered SQL files in `src/db/migrations/` (`001_…sql` onward, 41 at the time of writing). Each is applied once, in its own transaction, and recorded in the `migration` table. The built server has no source folder, so `bundledMigrations()` inlines the SQL into the bundle at build time with Vite's `import.meta.glob`, while `bun run migrate` reads the folder directly (decisions.md row 38). The `schema.ts` files beside each repository describe the same tables in TypeScript for Drizzle; the SQL files remain what builds the database, and `test/db/drift.test.ts` fails if the two disagree. [development.md › Adding a migration](../development.md#adding-a-migration) has the steps.

---

## 4. Ticking a line with a connection

You tick "lemons" (or, on a phone, swipe it right into the trolley). The shopping page (`src/domain/shopping/pages/ShoppingPage.tsx`) calls `tickShoppingItem` through `useMutate` (`src/lib/mutate.ts`), which does two things in order:

1. **Send the change.** A `POST` with the arguments in the body:

   ```http
   POST /_serverFn/f4e9cac0859d59d2a266a4dd81858bbce5d2516e4dea311b40796dbd514dcf5a
   x-tsr-serverFn: true
   content-type: application/json

   {"t":{"t":10,"i":0,"p":{"k":["data"],"v":[{"t":10,"i":1,"p":{"k":["id","ticked"],
     "v":[{"t":1,"s":"8a1efba5-f845-43b2-8ce5-9461e2f09e67"},{"t":2,"s":2}]}}]}},"f":127,"m":[]}
   ```
   ```http
   200
   {… "result": { id: "8a1efba5-…", text: "lemons", ticked: true, updatedAt: "2026-12-02T07:28:34.895Z", … } …}
   ```

   The row in `shopping_item` now has `ticked = 1` and a new `updated_at`.

2. **Ask again.** `router.invalidate()` marks every loaded route's data as stale, so the shopping route's loader runs again and the page redraws from what the server now holds. The page never patches its own copy of the data after a write; it reads it back.

Every write in the app works this way: a server function, then `invalidate()`. A recipe save, a plan entry and a new tag differ only in which function they call.

---

## 5. Ticking a line with no connection

### Why the shopping list

The shopping list is the one screen used in the supermarket, and the back of a supermarket is often a dead spot. So the list keeps working when the server cannot be reached: its ticks, unticks, removals and newly typed lines are queued on the phone and sent later (decisions.md rows 68 and 263). The notebook keeps a queue of its own in the same way (row 262). Every other write waits for a connection, and the recipe editor disables Save while `useOnline()` says the browser is offline.

### The list is already open

The list has to be on screen before it can be ticked, and garnish keeps no copy of it on the phone (row 263). The list you tick is the one the page read when it opened, with a connection, and it stays on screen when the connection drops, because nothing takes it away. Moving to it from another page with no connection shows "This page needs a connection" instead (section 10). While the phone says it is offline, the tab bar says so.

### The tick goes into the queue

When you tick, the page decides between sending and queueing:

- If the browser says it is offline (`useOnline()`, over `navigator.onLine` and the `online`/`offline` events), the tick goes straight into the queue.
- If the browser believes it is online, as it often does in a dead spot, where the phone still has a network but nothing gets through, the page tries to send it. The request fails, and the page puts the tick in the queue instead and shows the notice "Saved for when you're back online". If instead the server answers that it refuses the write for good (the line is gone, removed on another phone), nothing is queued: the page says "That line is no longer on the list" and reads the list again.

The queue is the **outbox** (`src/lib/outbox.ts`, driven by `useOutbox` in `src/lib/useOutbox.ts`). It is a JSON array in `localStorage` under the key `garnish.outbox.shopping`, so it survives the app being closed or the phone restarting. After one tick it holds:

```json
[{"id":"336914fc-d1b8-4a85-a294-66730ad887bc","itemId":"8a1efba5-f845-43b2-8ce5-9461e2f09e67","kind":"tick","at":"2026-12-02T07:29:58.071Z"}]
```

The queue keeps only the last word on each line. Tick, untick and tick the same lemons again and the queue still holds one entry, a `tick`. A removal replaces anything queued for that line, and a typed line (`kind: "add"`, carrying its text and an id made on the phone) absorbs a later tick into itself, because there is no row on the server yet to tick.

The page never shows the server's list as it is. It shows `applyOutbox(items, queue)`: the last list read, with every queued change already applied. The tick strikes the line through at once, a removal takes it away, and a typed line appears at the foot. The header says how many changes are waiting ("1 change waiting").

### Sending the queue when the connection returns

The queue is sent (**flushed**) at three moments: when the page opens, when the browser's `online` event fires, and when the app regains focus while the browser believes it is online. The focus case is the one that usually happens: you leave the dead spot, the connection comes back without the page being told, and you open the app again.

A flush sends the entries oldest first, each through the same server function an online tick uses (`sendOutboxEntry` in `src/domain/shopping/components/shoppingListActions.ts`: `tickShoppingItem`, `removeShoppingItem` or `addShoppingItems`). It stops at the first failure that may pass (no network, the server down or answering 5xx, a 408 or 429) and keeps that entry and everything after it, so an untick can never land before the tick it follows. An entry the server refuses for good, a not-found or any other 4xx (`isPermanentRefusal`), is dropped and the flush carries on, so one dead line cannot hold the rest of the queue up forever (decisions.md row 244). A captured run, first against a server that cannot be reached and then against one that answers:

```
flush 1: send throws TypeError("Failed to fetch") → 1 entry still queued, key still in localStorage
flush 2: send succeeds                           → 1 sent, 0 queued, key removed from localStorage
```

When a flush has sent anything, the page calls `router.invalidate()`, the loader reads the list again, and the header's count disappears. The tick has reached `garnish.db`.

**After a restore.** A queue made before the household's data was restored from a backup names lines that no longer exist. The server counts its restores (the restore generation), the shopping loader reads the count with the list (`shoppingGeneration`), and the flush reads it again before sending. The phone keeps the count it last saw beside its queue (`garnish.outbox.generation`); when the two differ, the queue is dropped rather than replayed, with a toast saying so ([backup.md](backup.md#what-the-app-looks-like-after)).

**Why replaying is safe.** A tick, an untick and a removal each set one field of a row that already exists, named by its id. Sending one late gives the same result as sending it on time, and if someone at home ticked the same line meanwhile, both say "ticked". This is why the queue is limited to these writes. A recipe save replaces a whole document and could overwrite edits made since, so it is never queued. "Clear ticked" deletes many rows at once and is refused offline.

The cooking ticks on a recipe page are a different mechanism with a similar name: they mark which ingredients and steps you have done while cooking, live only in this tab's `sessionStorage` (`src/lib/ticks.ts`, `useTicks.ts`), and are never sent to the server.

---

## 6. The service worker

### What it is, and what it does not do

A service worker is a script the browser installs for a site and runs apart from the page. A worker can sit between the page and the network and answer requests from its own copies; garnish's does not (decisions.md row 263). It has no `fetch` listener, so every request goes to the network as if there were no worker, and it keeps no cache. It is there so that the phone has something of garnish's to wake when a timer's push arrives: it shows the notification and, when that is tapped, opens the timer's page ([reference › PWA](../reference/pwa.md) covers the push path).

garnish's is hand-written (`src/sw/worker.ts`, about 100 lines, no Workbox). `src/sw/plugin.ts` bundles it during the client build and emits it as `sw.js` among the build's assets (decisions.md row 37). The page registers `/sw.js` from `Document` (`src/app/pages/Document.tsx`, through `registerServiceWorker` in `src/lib/sw.ts`) in production builds only; in `bun run dev` there is no `/sw.js`. A new worker takes over as soon as it installs (`skipWaiting`), since it holds nothing a page needs, and when it activates it deletes every cache whose name starts with `garnish-`: what the workers before row 263 kept, a copy of the build and of every read.

### After a deploy

[pwa.md](pwa.md) follows the whole of this, from install to a timer's push.

Since nothing of the app is kept on the phone, a deploy is simply in the next page load: the shell comes from the server and names the new build's files. There is no update notice and no update check. The browser installs a new worker only when the bytes of `sw.js` change, which is when `src/sw/` has changed, so most deploys install none.

A page left open across a deploy still runs the build it loaded, and moving between screens does not load a page. The first time it reaches for a file it has not loaded yet (a screen never opened, a library chapter), that file is gone, because each build names its files anew. Vite reports this on the window (`vite:preloadError`), and `installStaleBuildReload` (`src/app/model/staleBuild.ts`, installed by `Document`) reloads the page onto the new build. It does not reload offline, where the server cannot send the new build either and the page says it is offline, nor a second time within ten seconds (`STALE_RELOAD_GAP_MS`), which would be a loop rather than a deploy. A server function the deploy changed fails on such a page until it is reloaded, because the page calls it by the old build's id.

---

## 7. The two layouts

Below 64rem (every phone, an iPad held upright) garnish draws a phone's layout, with the tab bar at the bottom; from 64rem it draws a desktop's, with a top bar and a side panel (decisions.md row 206). The layout affects the runtime in three places:

- **Before React runs**, the head script sets `<html data-layout>`, and CSS shows one bar and hides the other. The shell contains both bars because it is the same for every screen.
- **After React runs**, `useLayout()` (`src/lib/useLayout.ts`) reads the same media query and follows it as the window is resized. Where the structure differs, the code draws one version only. `AppShell` draws one `Frame` (`src/app/components/layout/Frame.tsx`) whose slots, the top bar, side panel and tab bar, each layout fills (`desktopFrame`, `mobileFrame`), so a resize across the line swaps the bars and keeps the page mounted, with its open sheets and typed text (decisions.md row 252). The shopping list draws `ShoppingList` (`components/mobile/`) or `ShoppingStoreWalk` (`components/desktop/`).
- **Data does not depend on it.** Both layouts use the same route, the same loader and the same server functions. Only what is drawn differs.

---

## 8. The server process

### Building and starting

`bun run build` runs Vite twice over the code, once for the browser and once for the server, and Nitro (the server layer under TanStack Start) packages the result for Bun into `.output/`:

```
.output/public/        what the browser downloads: assets/ (hashed JS, CSS, fonts), icons, manifest, sw.js
.output/server/        index.mjs (the entry) and the server bundle, migrations inlined
```

`bun run start` runs `bun run .output/server/index.mjs` on `PORT` (default 9988). The running process needs only `.output/` and a data directory. The Docker image carries `.output/`, plus the `claude` binary and Chromium for the AI and import features, ([reference › Deploy](../reference/persistence.md#deploy)).

### The data directory

`DATA_DIR` (default `./data`; `/data` in the container) holds:

```
garnish.db (+ garnish.db-wal, garnish.db-shm)   the database, in WAL mode
images/  images/steps/  images/timeline/       recipe, step and cook-log photos, served by /api/images/*
backups/                                       backup zips, the copies a restore keeps, the copies taken before migrating
```

### The boot

`src/server.ts` is the server's entry. It sets shell mode (the import of `shellMode`), then tries the start: create `DATA_DIR` if it is missing (`boot()` in `src/server/core/boot.ts`), open, migrate and seed the database (`getDb()`), and arm the timer alarms saved before a restart (`alarms.arm()`). The start is `startup` in `src/server/core/startup.ts`, made by `createBooter`. Then it hands every request to Start's handler.

A start that fails does not fail the module. The failure is remembered, and every request asks the booter again first: within 10 seconds of the last try it gets the remembered failure, after that it tries again, so a volume mounted late or a lock released recovers on its own. While the start is failing, `/api/health` answers `503` with `{ok: false, error, failures, at}` beside the version, and every other request `503` with "garnish could not start: …" and `retry-after: 10`. After five failures in a row the process exits with 1, because Docker restarts a process that exits but not one that is only unhealthy (decisions.md row 241). [shipping.md](shipping.md#a-migration-fails-on-the-server) follows one through.

In the built server, Nitro loads this entry **when the first request that is not a static file arrives**, not when the process starts. Started with an empty `DATA_DIR`, the server printed `Listening on: http://localhost:9995/`, and the directory stayed empty until the first request (`GET /api/health`), after which `garnish.db` was there. In the container, Docker's health check (`/api/health`, every 30 seconds) is usually that first request.

### Three kinds of request

The server answers three kinds of request, and the choice between the last two is a rule of the codebase:

| Request | What answers it | Used for |
|---|---|---|
| A page address (`/`, `/shopping`, `/recipes/…`) | Start, in shell mode | The shell, the same for every address (section 3) |
| `/_serverFn/<id>` | A server function, `src/api/rpc/*.ts` | Everything the app's own screens read or write |
| `/api/*` (and the two `/.well-known/` documents) | A **server route**: a route with `server.handlers`, defined in a section's `routes/api/` or in `src/api/rest/`, wired to a handler in `src/server/api/` | What something other than the app's screens calls, or what has to be a plain URL: `/api/health`, images (`<img src="/api/images/…">`), backup and restore, recipe export, a file import, and the MCP connector ([mcp.md](mcp.md)) |

Server routes are added to the route tree only in the server's build (`tree.ts` imports `src/api/rest` under `import.meta.env.SSR`), so the browser's bundle never contains them or the database code behind them. Static files are served by Nitro directly, with gzip and Brotli copies made at build time.

---

## 9. What is kept where

| Thing | Where | Survives a server restart? | Survives a deploy? | Survives clearing the browser's site data? |
|---|---|---|---|---|
| Recipes, the list, the plan, settings, foods | `garnish.db` | yes | yes | yes |
| Photos | `DATA_DIR/images/` | yes | yes | yes |
| The database handle, repositories | Server memory | rebuilt on the first request | rebuilt | — |
| The build's JS, CSS and fonts | The browser's own HTTP cache, as for any site (sent `immutable`, named by their contents) | yes | no: the new build's files have new names | no |
| Queued shopping-list changes | `localStorage`, `garnish.outbox.shopping` (and `garnish.outbox.generation`) | yes | yes | **no: unsent changes are lost** |
| Queued notebook changes | `localStorage`, `garnish.outbox.notebook` | yes | yes | **no: unsent changes are lost** |
| Theme, shopping view (aisles or meals), plan-fill choices | `localStorage` | yes | yes | no |
| Cooking ticks and running timers on a recipe | `sessionStorage`, this tab only | yes | yes | no; also gone when the tab closes |

A restore from backup replaces the database, so Settings › Backup also empties the outbox on the device that restored (`BackupTab.tsx`), since its entries name rows of the database being replaced; other devices drop theirs when they see the new restore generation (section 5). [reference › Backup and restore](../reference/backup.md) has the rest.

---

## 10. When things go wrong

| What happens | What you see | Why |
|---|---|---|
| The connection drops with a page open | The page stays as it was read. On the shopping list and in the notebook, changes are queued, with "N changes waiting". | Nothing takes the page's data away; the queues hold the writes (rows 68 and 262). |
| The phone has no connection, and you move to a page already seen since the app opened | What that page last showed, with "Offline" in the bar; it reads afresh when the connection is back | Each page's last load is remembered in memory (`loaderMemory.ts`, row 263) |
| The phone has no connection, and you move to a page not seen since the app opened | "Offline" in the bar, and the error view, "This page needs a connection", with Retry. Opening garnish cold shows the browser's own offline page. | Every page reads from the server (row 263), and the read fails as a network error. |
| The phone has a connection but the server is down or unreachable (the server off, a network that cannot reach it) | Moving to a page shows "Can't reach garnish". Writes fail with a notice, except on the shopping list and in the notebook, where they queue. | The browser believes it is online, so the failed read is put down to the server. |
| A write is refused (bad input, a row that no longer exists) | A notice with the reason (`toastError`). On the shopping list, a tick or removal on a line that is gone says "That line is no longer on the list" and reads the list again; one that fails for any other reason is queued. | The server function's validator or `notFoundMiddleware` answers with an error, which the page catches. `isPermanentRefusal` tells a refusal for good (not-found, a 4xx other than 408 and 429) from one that may pass. |
| A new version has been deployed while the app is open | Nothing at first; the page reloads onto the new build when it next needs a file it has not loaded | The old build's files are gone, and `installStaleBuildReload` answers `vite:preloadError` (section 6). |
| The data directory cannot be written, or the database will not open or migrate | Every request answers 503 with the reason, `/api/health` too; once the folder is fixed the next try (at most every 10 seconds) starts it. After five failures in a row the process exits and Docker restarts it | `createBooter` remembers the failure and tries again; see [shipping.md](shipping.md#a-migration-fails-on-the-server). |
| Anything unexpected throws on the server | The error view or a notice; the failure is listed in Settings › Diagnostics | `recordFunctionFailures` and `recordApiFailures` write it down (decisions.md row 166). |

The error view (`ErrorView` in `src/app/pages/RouteStates.tsx`) has a Retry button that re-runs the page's loaders. A failed network fills the page instead, as an empty state does (`ConnectionLost`: a cloud struck through with the sprig, the heading, what still works, Retry and Go back), and retries by itself when the browser says it is online again; any other failure is a danger message, and it names the build under its message so a screenshot says what was running. For a failed `fetch` itself it says "This page needs a connection" when the browser says it is offline (the bar already says the phone is), and "Can't reach garnish" when it believes it is online (`describeError` in `src/lib/errors.ts`); anything else is shown as itself under "Something went wrong".

---

## 11. Map of the code

```
src/server.ts                        the server entry: shell mode, the start, 503 while it fails, Start's handler
src/server/shellMode.ts              TSS_SHELL: every page request gets the shell
src/start.ts                         the app-wide middleware (failures to Diagnostics)
src/server/core/
  boot.ts                            DATA_DIR, created if missing; createBooter: retry, give up after five
  startup.ts                         the one start: boot, getDb, alarms.arm
  db.ts                              getDb: open, migrate (bundled SQL, pre-migration copy), seed, keep one handle
  backups.ts                         uniqueBackupPath, pruneBackups
  fn.ts                              notFoundMiddleware
  middleware.ts                      recordFunctionFailures, recordApiFailures
src/db/connection/open.ts, client.ts the SQLite file (WAL, foreign keys) and its Drizzle wrapper
src/db/models/<domain>/repo.ts       repositories: the factory by name, lazy(getDb, …) as default
src/db/migrations/                   NNN_name.sql and migrate.ts

src/router.tsx                       the router: the tree, pending/error/not-found views, preload on intent
src/routes/root.tsx                  the root route: head, theme and layout scripts, Document, Root
src/routes/tree.ts                   every section's routes, in the nav's order, plus /api/* on the server
src/domain/<section>/routes/         a section's routes: path, loader, lazy page
src/domain/<section>/pages/          the pages those routes draw
src/api/rpc/*.ts                     server functions, one file per resource
src/api/rest/, */routes/api/         server routes (/api/*), handlers in src/server/api/

src/app/pages/Document.tsx           the HTML document; registers the service worker, installs the stale-build reload
src/app/model/staleBuild.ts          reload a page left open across a deploy
src/app/pages/RouteStates.tsx        the loading sprig, the error view
src/app/components/layout/AppShell.tsx   the shell before hydration, then one Frame filled with a phone's or a desktop's bars
src/app/components/layout/Frame.tsx      the frame both layouts share: top, side and foot slots around the page
src/lib/useHydrated.ts               false until React owns the page
src/lib/useLayout.ts, layout.ts      mobile or desktop, and the head script that sets it early
src/lib/mutate.ts                    a write, then router.invalidate()
src/lib/useOnline.ts                 what the browser believes about its connection
src/lib/outbox.ts, useOutbox.ts      the shopping list's queue: enqueue, apply, flush
src/domain/notebook/components/notebookQueue.ts   the notebook's queue
src/lib/storage.ts                   safe localStorage / sessionStorage access
src/lib/ticks.ts, useTicks.ts        cooking ticks (sessionStorage, never sent)
src/lib/sw.ts                        registering the worker

src/sw/worker.ts                     the service worker: clears old caches, push, notification taps
src/sw/plugin.ts                     builds sw.js into the client build
```

The service worker, the outbox, the online tracker and the stale-build reload are all written over small injected interfaces (`ServiceWorkerScopeLike`, `StaleBuildWindow`, a storage, a `send` function) rather than the browser's globals, so `test/pwa/sw.test.ts`, `test/lib/outbox.test.ts`, `test/lib/sw.test.ts` and `test/app/model/staleBuild.test.ts` run them in node with fakes. `e2e/offline.spec.ts` and the offline tests in `e2e/phone-shopping.spec.ts` and `e2e/notebook.spec.ts` run them in a real browser. [testing.md](../testing.md) explains the layers.

---

## Glossary

| Term | Meaning |
|---|---|
| **Shell** | The HTML the server sends for every page: the document, the frame and the loading sprig, with no page in it. |
| **SPA mode** | TanStack Start drawing pages in the browser only ("single-page application"). |
| **Hydration** | React taking over HTML that arrived from the server, attaching itself to it rather than redrawing it. |
| **Route tree** | The list in code of every address, with what each loads and draws. |
| **Loader** | A route's function that fetches its data before the page is drawn. |
| **Server function** | A function written in the app's code that the browser calls over HTTP (`createServerFn`). |
| **Server route** | A plain HTTP endpoint under `/api/*`, for callers other than the app's screens. |
| **Repository** | The module that reads and writes one kind of thing in the database. |
| **Invalidate** | Mark the loaded data as stale so the loaders run again. |
| **Service worker** | A script the browser keeps for a site and runs apart from its pages. It can answer requests (garnish's does not), and it is woken for pushes. |
| **Stale-build reload** | A page left open across a deploy loading itself again when a file it reaches for is gone. |
| **Outbox** | The shopping list's queue of changes waiting to be sent. |
| **Flush** | Sending the outbox's entries to the server, oldest first. |
| **seroval** | The JSON-based format server functions use for their arguments and answers. |
| **WAL** | SQLite's write-ahead log: changes go to `garnish.db-wal` first, so reads and a write can happen at once. |
