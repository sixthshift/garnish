# PWA

The install files, the service worker, what a phone keeps offline, deploys, the device's queues of changes, timers and push notifications: names, values and where each is defined. [The phone app](../understanding/pwa.md) explains how they fit together, and [How Garnish runs](../design/runtime.md) why the queues work as they do.

## Install

| Piece | Where | Holds |
|---|---|---|
| Manifest | `public/manifest.webmanifest`, linked in `src/routes/root.tsx` | `id`, `start_url` and `scope` `/`; `display: standalone`; `orientation: any`; `lang: en-AU`; `theme_color` `#2c666c` and `background_color` `#fefcfb` (the light theme's `--bg-brand` and `--bg-normal`, written as literal hex, since a manifest can't read CSS); four icons; the share target |
| Icons | `public/icons/` (`icon.svg`, `icon-192.png`, `icon-512.png`, `maskable-512.png`), `public/apple-touch-icon.png` (180 × 180) | Drawn from the brand tokens by `bun run icons` (`scripts/icons.tsx`) |
| Apple tags | `src/routes/root.tsx` | `apple-mobile-web-app-capable: yes`, `apple-mobile-web-app-status-bar-style: black-translucent`, `apple-mobile-web-app-title: Garnish`, `apple-touch-icon` |
| Theme colour | `src/app/pages/Document.tsx` | Two `theme-color` metas, light `#2c666c` and dark `#4ba5a9`, each scoped by `media`. Not in the route's `head()`, because `HeadContent` keeps one meta of each name |
| Share target | The manifest | `GET /recipes/new` with `url`, `text`, `title`. `sharedUrl` (`src/lib/urls.ts`) reads the address from either `url` or `text`. The route redirects to `?source=url&url=…`, or to the chooser when there's no address. Not supported on iOS |

## Service worker

The worker shows notifications, a timer's and a planned week's, and nothing else. It answers no request and keeps no copy of anything.

- Hand-written, no Workbox: `src/sw/worker.ts` (`installServiceWorker`), started by `src/sw/entry.ts`.
- Built by `serviceWorkerPlugin` (`src/sw/plugin.ts`) in the client build's `generateBundle`, bundled with `Bun.build` and emitted as the asset `sw.js`. It has to be emitted inside the client build: Nitro serves only the static files in the manifest it bakes at build time, so a file written afterwards is a 404. The build fails outside Bun.
- Registered by `registerServiceWorker` (`src/lib/sw.ts`) from `Document`, at scope `/`. Production builds only (`import.meta.env.PROD`). Needs a secure origin: HTTPS, or `localhost`. A worker that won't register means no notifications, and nothing else.

| Event | What the worker does |
|---|---|
| `install` | `skipWaiting()`: a new worker takes over at once |
| `activate` | Deletes every cache whose name starts `garnish-` (`CACHE_PREFIX`), then `clients.claim()` |
| `push` | Shows a timer's or a planned week's notification ([Push notifications](#push-notifications)); ignores any other payload |
| `notificationclick` | Opens the notification's page |

- No `fetch` listener: the browser handles every request as if there were no worker.
- `/assets/**` is served with `cache-control: public, max-age=31536000, immutable`, so the browser's own cache keeps the built files between loads. `sw.js` gets an ETag and no explicit cache header.

## Deploys

- The next page load is the new build. There's no update notice and no update check.
- The browser installs a new worker only when the bytes of `sw.js` change, which is when `src/sw/` changes.
- A page left open across a deploy still runs the build it loaded. When it asks for a file it hasn't loaded (a route's chunk, a library chapter), the new build doesn't have it, and Vite dispatches `vite:preloadError` on the window. `installStaleBuildReload` (`src/app/model/staleBuild.ts`, installed by `Document`) then reloads the page, except:

  | Condition | Result |
  |---|---|
  | `navigator.onLine` is false | No reload; the page shows **This page needs a connection** |
  | Within `STALE_RELOAD_GAP_MS` (10 s) of the last such reload, kept in `sessionStorage` under `garnish.staleBuildReload` | No reload; the error view shows |
  | `sessionStorage` unavailable | Never reloads |

  The error still reaches the page, which shows it if no reload follows.
- A page left open across a deploy also calls server functions by the old build's ids. One whose code changed fails until the page is reloaded.

## Offline

- **Knowing.** The browser's flag, `navigator.onLine`, and its `online` and `offline` events, read by `useOnline` (`src/lib/useOnline.ts`). Nothing is sent to find out. When it says offline there is no network, but it can say online on a network that carries nothing, and then a request fails instead. It reads as online until hydration.
- **The bars.** `useConnectionStatus` (`src/app/components/layout/connection.tsx`), called once by `AppShell`, returns `offline` while the flag says so, `back` for `BACK_ONLINE_MS` (3 s) after, and `online` otherwise. Each bar has `role="status"`. None shows in cook mode, which is drawn outside the frame.

  | Where | Component | Offline | Back |
  |---|---|---|---|
  | A phone's tab bar | `ConnectionStrip` (`src/app/mobile/components/ConnectionStrip.tsx`), a 1.5 rem line in the bar's seven columns, split by the round button in the middle of the tab bar, which rises through it; `--app-bar-strip` adds its height to `--app-bar` | **Offline** to the button's left, **Ticks and notes are kept** to its right | **Back online** |
  | A page with no tab bar (`hideNav`) | `BareConnectionStrip`, in the bar's place | **Offline · Saving waits for the connection** | **Back online** |
  | A desktop's top bar | `ConnectionPill`, beside Settings | **Offline**, with what still works in its `title` | **Back online** |

- **Pages already seen.** `rememberLoads` (`src/app/model/loaderMemory.ts`), applied to every route in `getRouter` (`src/router.tsx`), wraps each function loader once. A result is remembered in memory, keyed by route id, params and deps (`loadKey`), up to `REMEMBERED_LOADS` (50), the oldest forgotten first. A loader that fails with a network error (`isNetworkError`) for a key it has answers with that result instead. Any other failure is thrown as before. When the bars' status turns `back` and a remembered result was shown (`takeServedStale`), `AppShell` calls `router.invalidate()`. Nothing is written to the device, so a reload or a cold open forgets it all.
- **A page's own file.** Every route's page is `lazyPage` (`src/lib/lazyPage.ts`): TanStack Router's `lazyRouteComponent` with its importer's failure passed through `pageLoadFailure`. Online, the failure is left alone, so the page reloads onto a new build. Offline, it becomes `TypeError("Failed to fetch")`, the error view, and nothing reloads.
- **Pages not seen.** With no connection, a page not loaded since the app opened fills with `ConnectionLost` (`src/app/pages/RouteStates.tsx`): a cloud struck through, the heading **This page needs a connection**, **Retry** and, when there's history, **Go back**. It retries by itself when the flag turns online. The wording and the online case are in [Frontend › Error and loading screens](frontend.md#error-and-loading-screens). A cold open with no connection shows the browser's own offline page.
- **Writes.** Two kinds of write queue on the device, the shopping list's and the notebook's ([The queues](#the-queues)). Every other write waits. The recipe editor disables Save while the flag says offline.
- **Cooking state.** Cooking ticks and timers are kept in `sessionStorage`, for this tab only ([Frontend › On the device](frontend.md#on-the-device)). What reaches the server is a running timer's label, end time and page, as an alarm, and the ticked ids, done steps and running timers sent with each assistant question.

## The queues

Two queues of changes live on a device: the shopping list's and the notebook's. This section holds what they share and the shopping list's own. The notebook's own keys, triggers and messages are in [Notebook › The queue on the device](notebook.md#the-queue-on-the-device).

### Shared by both queues

| | |
|---|---|
| Sending | `flushOutbox` (`src/lib/outbox.ts`), oldest first, one flush at a time |
| A change kept for the next flush | A network failure, a 5xx, a 408 or a 429. That change and every one after it stay, in order |
| A change dropped | A not-found, or any other 4xx (`isPermanentRefusal`). The flush carries on with the next |
| After a restore | Each queue checks the restore generation it last saw and drops itself unsent when it differs. The keys, when the check runs, the messages, and what the device that ran the restore does are in [Backup › After a restore](backup.md#after-a-restore) |
| No storage | The queue applies to the page for its lifetime and doesn't survive a reload |

### The shopping list's queue

Code in `src/lib/outbox.ts` (the queue) and `src/lib/useOutbox.ts` (the hook the page uses).

| | |
|---|---|
| `localStorage` key | `garnish.outbox.shopping` (`OUTBOX_KEY`), a JSON array; removed when empty |
| Restore generation seen | `garnish.outbox.generation` (`OUTBOX_GENERATION_KEY`) |
| What goes in | A tick, untick, remove or typed line made while the flag says offline, or one whose send failed and wasn't refused for good |
| Not queued | Clear the trolley, taking a meal off the list and **I have all of these** (all disabled offline), adding a recipe or a week, a line added from **Plan, add or find**. Every other write waits for a connection |
| Entry | `{ id, itemId, kind, at }`, `kind` one of `tick`, `untick`, `remove`, `add`; an `add` also carries `text` and `ticked`, under an id made on the device |
| Coalescing (`enqueue`) | A tick or untick replaces any tick or untick queued for the same line. A remove replaces everything queued for the line, and nothing more is queued for it after. A tick or untick on a queued `add` is folded into the add; a remove drops the add |
| Shown at once | `applyOutbox` draws the last read with the queue applied; a queued `add` shows at the foot of the list |
| Sent | On mount while online, on the `online` event, and on window `focus` while online |
| After a flush that sent or dropped anything | The list is read again |
| Badge | `pendingLabel`: "1 change waiting", "3 changes waiting" |

After a restore the queue is dropped as [Backup › After a restore](backup.md#after-a-restore) describes, including a change queued afterwards on a page left open through the restore (`useOutbox`, `src/lib/useOutbox.ts`). The list's other messages, including the two for a write that fails online, are in [Plan and shop › Shopping list](plan-and-shop.md#shopping-list).

## Timers

- Ticking: `useTimers` (`src/lib/useTimers.ts`) ticks once a second, only while a timer runs. Everything derives from `endsAt`, so a slept tab catches up on its first tick. A pause drops `endsAt` and keeps `remaining`.
- Timer ids: `<stepId>#<offset>#<text>` (`chipTimerId`, `src/lib/timers.ts`), so a reload finds the same timer again.
- The chip: idle → start, running → pause, paused → resume, done → restart (`timerChipAction`).

## Push notifications

A phone freezes a backgrounded page, so the page's own toast at zero reaches only an open page. The server sends a Web Push as well. An open app gets both.

| Step | Where | What |
|---|---|---|
| Support | `pushSupported` (`src/lib/push.ts`) | Needs `Notification`, `PushManager` and a service worker. iOS: home screen only, iOS 16.4 and later |
| Switch | Settings › Alerts, **Timer alerts on this device** (`TimerAlerts.tsx`, `usePushAlerts.ts`) | States `unsupported`, `off`, `on`, `denied`. `denied` is undone only in the browser's settings. One switch per device. Its state is the browser's subscription checked against the server's (`hasPushSubscription`, `readPushState`): one the server doesn't know is dropped and, where permission is granted, replaced by a fresh one without asking |
| Key pair | `vapidKeys` (`src/server/push/vapid.ts`), table `push_vapid` (one row, `id = 'vapid'`) | Made on first use, never regenerated. Subject `PUSH_CONTACT`, default `https://github.com/sixthshift/garnish` |
| Subscribe | `enablePush` → `src/api/rpc/push.ts` → `push_subscription` | Endpoint (unique), `p256dh`, `auth` |
| Alarm | `syncAlarm` (`src/lib/useTimers.ts`) → `setTimerAlarm` → `timer_alarm` | Every timer write, from a device with a subscription. A running timer is an alarm at `endsAt`. A pause or dismiss deletes it, as do Save and Discard at the review for every timer of the recipe (`clearTimersNow`). Unique per (subscription, timer), and deleted with its subscription. `url` must be a same-origin path. The label is cut to `LABEL_MAX` (500) characters with "…". A failure, or `{ set: false }` for a device the server doesn't know, shows one **Timer alert not set** toast a page load |
| Clock | `alarms` (`src/server/push/alarms.ts`) | One `setTimeout` for the soonest `endsAt`, capped at 2³¹−1 ms. Re-armed after every write, every firing, and at the server's start. Nothing polls. Firings are serialised |
| Send | `sendPush` (`src/server/push/send.ts`), `web-push` for VAPID and aes128gcm | TTL 3600 s, urgency high, not retried. A 404 or 410 deletes the subscription. A failed connection is status 0 |
| Show | The worker's `push` handler (`src/sw/push.ts`) | See the payloads below. Icon `/icons/icon-192.png` |
| Tap | `notificationclick`, `notificationUrl` | Focus a window on that URL, else navigate any Garnish window there, else open one. An unusable URL opens `/` |

| Payload `type` | Sent by | Title | Body | `tag` | Opens |
|---|---|---|---|---|---|
| `garnish:timer` | the alarm clock | "Timer done" | the timer's label | `timer:<timerId>` (a restart replaces rather than stacks) | the recipe page |
| `garnish:planned` | `autoPlanner` (`src/server/plan/autoPlanner.ts`), to every subscription | "Next week is planned" | "N dinners suggested by your rules. Have a look before you shop." | `planned:<monday>` | `/plan/fill?week=<monday>` |

- An alarm more than an hour past its end is dropped unsent (`STALE_MS`).
- The alarms and the automatic planner are armed when the server's code loads, on the first request. In Docker, the health check sends one within about 30 seconds.
- A new `DATA_DIR` means new keys and no subscriptions. Each device's alarms answer `{ set: false }` until its Alerts switch is shown again, which subscribes it against the new keys.
- A restore leaves the push tables alone.
- The server needs outbound HTTPS to Apple's and Google's push services.
