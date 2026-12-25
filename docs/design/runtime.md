# How Garnish runs

You tick "lemons" on the shopping list. The phone sends that one change to the household's server, the server writes it into its database file, and the page reads the list back to show what the server now holds. Every screen in Garnish works that way: one program on the server, one database beside it, and a page that asks for what it needs.

The phone keeps only a few things of its own: shopping-list and notebook changes waiting for a connection, a recipe edit you haven't saved, the device's preferences, and, in memory while the app is open, the pages you've seen. Recipes, the plan and the list itself are not stored on the phone. [The phone app](../understanding/pwa.md#what-the-phone-keeps) explains what that means when the connection goes.

This page follows "lemons" from opening the list to the tick reaching the database, first with a connection and then without one, and says why each part is built the way it is.

## What does the server send when you open the shopping list?

The phone asks for `/shopping`. The server doesn't draw the list. It answers every page address with the same **shell**: the HTML document, the app's bars and a loading animation where the page will go. The answer for `/recipes/anything` is the same document. Nothing in the shell names the shopping list.

Drawing pages on the server was tried and dropped. A cook can start typing as soon as a field appears, and in a page the server had drawn, typing before React took over was replayed during startup. The page no longer matched what the server sent, and React redrew it blank. Two copies of every page that must agree to the letter is a class of bug, not one: a clock in UTC against a phone in Sydney, or a view choice only the browser holds. Waiting to draw the form costs a loading screen on a cold open, about 0.9 seconds rather than 0.2 on a slowed phone, almost all of it running JavaScript rather than fetching data. A household app on its own network has no search engine to serve, so drawing on the server would buy nothing back.

The shell has to read the same at every address and screen size.

- Two small scripts in the head run before anything is painted. One applies the light or dark theme. The other marks the page as phone or desktop from the screen width, so the right bar shows from the first paint.
- Both the phone's tab bar and the desktop's top bar are in the HTML, and CSS hides the one that doesn't fit.
- No place in the bar is marked as the current one. Anything the address decides waits until React is running in the browser (`useHydrated()`, `src/lib/useHydrated.ts`).

The shell is TanStack Start's SPA mode, kept on in the built server by `src/server/shellMode.ts`, which `src/server.ts` imports first.

## How does the page get the list?

Once the JavaScript loads, the router finds the address in the **route tree**, a list in code of every address. A route names its path, its **loader** (the function that fetches the page's data before the page is drawn) and its page, which is downloaded only when someone first opens it. The shopping route loads the list, the ingredients' pack sizes, the units and the restore generation together.

The loader calls `listShoppingItems()`, which reads like a local function but runs on the server. Each **server function** (`createServerFn`, one file a resource in `src/api/rpc/`) is compiled into two halves: in the browser, a stub that makes an HTTP request; on the server, the real function. What each side can rely on:

- The browser gets back the same documents the page draws, or an error it throws for the page or its error view to show.
- The server checks every call the same way before the handler runs: the arguments against the function's zod schema, so bad input never reaches the handler; a missing row turned into the router's not-found; and any unexpected failure recorded in Settings › Diagnostics.
- The handler reaches the database only through a **repository**, one per kind of thing (`src/db/models/<domain>/repo.ts`). Server code never holds the database handle itself.

Which requests the server answers, and from where:

| Request | Answered by | Used for |
|---|---|---|
| A page address (`/`, `/shopping`, `/recipes/…`) | Start, in shell mode | The shell, the same for every address |
| `/_serverFn/<id>` | A server function in `src/api/rpc/` | Everything the app's own screens read or write |
| `/api/*` and the two `/.well-known/` documents | A server route, wired to a handler in `src/server/api/` | Callers other than the app's screens, or anything that must be a plain URL: health, images, backup and restore, export, a file import, the [MCP connector](../understanding/mcp.md) |

Server routes are added to the route tree only in the server's build, so the browser's bundle never contains them or the database code behind them. The full list is in [reference › API](../reference/api.md).

## What happens when you tick "lemons"?

The page sends the tick to the server. When the server has written the row, every loaded page's data is marked stale, the shopping loader runs again, and the page redraws from what the server now holds. The page doesn't patch its own copy after a write. It reads the list back, so what you see is what the server has, including anything someone else changed meanwhile.

Nearly every write in the app works this way. A recipe save, a plan entry and a new tag differ only in which function they call. The notebook is the exception: every note change goes into its queue first ([The notebook's queue](#the-notebooks-queue)).

## What happens to a tick with no connection?

The back of a supermarket is often a dead spot, and the shopping list is the one screen used there. A list that can be read but not ticked at the shelf is no use where it matters. So the list's ticks, unticks, removals and newly typed lines are kept on the phone in a queue, the **outbox**, and sent later. Every other write waits for a connection.

The list isn't stored on the phone. The list you tick is the one the page read when it opened, and it stays on screen when the connection drops because nothing takes it away. The page shows that list with every queued change applied, so "lemons" is struck through at once, and the header says **1 change waiting**.

The page queues a tick when the browser says it's offline, or when sending it failed. When the connection returns, or the app regains focus with one, the queue is sent oldest first. Focus is the case that usually happens: you leave the dead spot, the connection comes back without the page being told, and you open the app again. The exact triggers, keys and entry format are in [reference › PWA › The queues](../reference/pwa.md#the-queues).

### Why only these writes are queued

A tick, an untick and a removal each set one field of a row that already exists, named by its id. Sending one late has the same effect as sending it on time. If someone at home ticked "lemons" meanwhile, both say ticked. A recipe save is the opposite: it replaces a whole document, and replayed later it could overwrite edits made since, so it's never queued and there is no general queue to maintain. **Clear the trolley** deletes many rows at once and isn't something anyone does at a shelf, so it's disabled while the phone is offline.

A line typed offline has no row on the server yet. It is queued as an addition under an id made on the phone, and a later tick on it is folded into the addition, since there is no row for the tick to land on until the addition is sent.

The queue keeps only the last word on each line. Tick "lemons", untick it and tick it again, and one change is sent, not three.

### Why a failure stops the queue

Order matters: an untick has to land after the tick it follows. So a send that fails for a reason that might pass, such as no network or the server down, keeps that change and everything after it for next time. A change the server refuses for good, because someone at home already removed the line, is dropped instead, so one dead line can't hold up the rest. A dropped change is announced, as [Nothing fails silently](principles.md) asks.

### What if the household restored a backup meanwhile?

Suppose "lemons" is waiting on your phone in the car park, and at home someone restores last week's backup. The restored list has different rows, and the id your tick names may belong to a line that's gone. Replaying the tick could tick nothing or the wrong thing. A restore wipes and replaces the household's data, so the queue is dropped with the rest.

Garnish tells a queue from before a restore by a counter on the server, the **restore generation**. Every restore adds one to it. The phone keeps, beside each queue, the number it last saw, and checks it when the page opens and again before each send. The second check catches a page that was already open during the restore, and drops a change made there afterwards along with the older ones. A number every device can compare needs no knowledge of what the restore changed. Replaying the queue onto the restored list, and refusing a restore while any device holds queued changes, were both turned down: nobody is likely to be relying on the shopping list or the notebook while a restore is on the table, and wiping everything is simpler to predict.

The shopping list and the notebook keep separate numbers, so opening one after a restore can't hide the restore from the other. The exact checks and messages are in [reference › Backup › After a restore](../reference/backup.md#after-a-restore).

The ticks you make while cooking from a recipe are something else with a similar name. They live in this tab only and are never sent to the server.

## The notebook's queue

Every note change, online or not, goes into the notebook's queue first, and is sent from there straight away while there's a connection. So a note made offline and one made online take the same path, and the page shows your change at once either way. The Notebook page and "jot …" in **Plan, add or find** share one queue.

The queue keeps one change a note, the last. A sent change leaves the queue only once the page has read the notes back, so an edit made while an earlier one was being sent is neither lost nor hidden.

Two devices can edit the same note. Each change carries the time the device made it, and the server keeps the new text only when that time is later than the edit it holds. So whichever device sends last, the later edit stands, by the devices' clocks. A restore drops what's waiting, as the shopping queue does. The keys and the rules are in [reference › Notebook](../reference/notebook.md#after-a-restore).

## What if you move to another page with no connection?

Every page's last load is remembered in memory while the app is open, up to 50 of them. Go back to a recipe you opened earlier, and its loader fails for want of a network, so it's answered with what that page showed last. A page not opened since the app started says **This page needs a connection**.

Swapping a page the app already holds for an error would take away the recipe being cooked from, or the list just gone back to, which were still good. The memory is never written to the phone. An earlier version saved pages on the device so they read offline. It worked for some pages and failed on others with an error that didn't say why, and doing it properly would mean syncing everything in the background. Meanwhile it cost every day: a deploy reached a phone only through a notice and a reload, and a page could show stale data. A phone almost always has a connection, so Garnish keeps no copy of itself on the device. The exact rules are in [reference › PWA › Offline](../reference/pwa.md#offline).

## What does the server do when it starts?

The start opens and migrates the database and re-arms the timer alarms and the automatic planner. It runs on the first request rather than at launch, and a failed start is tried again on a later request, so a volume mounted late or a lock held for a moment doesn't need someone to restart the container. After five failures in a row the process exits, because Docker restarts a process that has exited but not one that is merely unhealthy. The steps, the timings and the answers while it fails are in [reference › Persistence › Start and health](../reference/persistence.md#start-and-health), and the household's side in [What if the new version can't start?](shipping.md#what-if-the-new-version-cant-start).

## What does each failure look like?

| What happens | What you see |
|---|---|
| The connection drops with a page open | The page stays as it was read. On the shopping list and in the notebook, changes queue with **N changes waiting**. |
| No connection, and you return to a page seen since the app opened | What that page last showed, with **Offline** in the bar. It reads afresh when the connection is back. |
| No connection, and you open a page not seen since | **This page needs a connection**, with **Retry**. Opening Garnish cold shows the browser's own offline page. |
| A connection, but the server is off or unreachable | **Can't reach garnish**. Writes fail with a notice, except on the shopping list and in the notebook, where they queue. |
| A write is refused (bad input, a row that's gone) | A notice with the reason. |
| A new version is deployed while the app is open | Nothing at first. [The page reloads itself](../understanding/pwa.md#what-happens-when-a-new-version-is-deployed) when it next needs a file it hasn't loaded. |
| The database won't open or migrate | Every request answers 503 with the reason, until the start succeeds or the process exits for Docker to restart it. |
| Anything unexpected throws on the server | The error view or a notice. The failure is listed in Settings › Diagnostics. |

## Before you change a queue or the store

Queue only writes that give the same result whether they're sent now or later. A new kind of queued write has to survive being replayed after someone else's edit, and a new queue must check the restore generation before it sends. If a queued change is dropped, say so ([Nothing fails silently](principles.md)).

The database is the only store ([Each fact has one home](principles.md)). Don't add a cache of household data on the phone or in server memory without addressing the risk of showing stale data. The tests that hold the queues, and the gap none of them covers, are in [Checks by feature › Phone app](../development/checks.md#phone-app). [Local development](../development/local.md#common-changes) has the steps for adding a migration or a page.
