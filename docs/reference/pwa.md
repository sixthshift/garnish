# PWA

Part of the reference: what is true, stated tersely. [features/pwa.md](../features/pwa.md) explains it in plain words and follows one phone through it; the overview is [architecture.md](../architecture.md).

## Install

| Piece | Where | Holds |
|---|---|---|
| Manifest | `public/manifest.webmanifest`, linked in `src/routes/root.tsx` | `id`, `start_url` and `scope` `/`; `display: standalone`; `orientation: any`; `lang: en-AU`; `theme_color` `#2c666c` and `background_color` `#fefcfb` (the light theme's `--bg-brand` and `--bg-normal`, literal because a manifest cannot read CSS); the share target |
| Icons | `public/icons/` (`icon.svg`, `icon-192.png`, `icon-512.png`, `maskable-512.png`), `public/apple-touch-icon.png` (180 × 180) | Drawn from the brand tokens by `bun run icons` (`scripts/icons.tsx`) |
| Apple tags | `src/routes/root.tsx` | `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style: black-translucent`, `apple-mobile-web-app-title: Garnish`, `apple-touch-icon` |
| Theme colour | `src/app/pages/Document.tsx` | Two `theme-color` metas, light `#2c666c` and dark `#4ba5a9`, each scoped by `media`. Not in the route's `head()`, because `HeadContent` keeps one meta of each name |
| Share target | The manifest | `GET /recipes/new` with `url`, `text`, `title`. `sharedUrl` (`src/lib/urls.ts`) reads the address from either `url` or `text`; the route redirects to `?source=url&url=…`, or to the chooser when there is no address. Not supported on iOS |

## Service worker

decisions.md row 263: the worker is for notifications alone, a timer's and, since row 272, a planned week's. It answers no request and keeps no copy of anything, so every page and every read comes from the server.

- Hand-written, no Workbox: `src/sw/worker.ts` (`installServiceWorker`), started by `src/sw/entry.ts`.
- **Built** by `serviceWorkerPlugin` (`src/sw/plugin.ts`) in the client build's `generateBundle`. It is bundled with `Bun.build` and emitted as the asset `sw.js`, because Nitro serves only the static files in the manifest it bakes at build time, and a file written afterwards is a 404 (decisions.md row 37). The build fails outside Bun.
- **Registered** by `registerServiceWorker` (`src/lib/sw.ts`) from `Document`, at scope `/`. Production builds only (`import.meta.env.PROD`). Needs a secure origin: HTTPS, or `localhost`. A worker that will not register only means no timer alerts.

| Event | What the worker does |
|---|---|
| `install` | `skipWaiting()`: a new worker takes over at once, since it holds nothing a page needs |
| `activate` | Deletes every cache named `garnish-*` (what the workers before row 263 kept), then `clients.claim()` |
| `push` | Shows a timer's notification ([Timer alerts](#timer-alerts)) |
| `notificationclick` | Opens the timer's page |

- No `fetch` listener: the browser handles every request as if there were no worker.
- `/assets/**` is served with `cache-control: public, max-age=31536000, immutable` (the Nitro route rule), so the browser's own cache keeps the built files between loads. `sw.js` gets an ETag and no explicit cache header.

## Deploys

- The next page load is the new build. There is no update notice and no update check.
- The browser installs a new worker only when the bytes of `sw.js` change, which is when `src/sw/` changes. Most deploys install nothing.
- **A page left open across a deploy** still runs the build it loaded. When it next asks for a file it has not loaded (a route's chunk, a library chapter), the new build no longer has it, and Vite dispatches `vite:preloadError` on the window. `installStaleBuildReload` (`src/app/model/staleBuild.ts`, installed by `Document`) reloads the page, unless it is offline or it did so in the last 10 seconds (`STALE_RELOAD_GAP_MS`, the time kept in `sessionStorage` under `garnish.staleBuildReload`). The error still reaches the page, which shows it if no reload follows. A lazy route component also reloads once by itself (TanStack Router's `lazyRouteComponent`).
- A page left open across a deploy also calls server functions by the old build's ids. One whose code changed fails until the page is reloaded.

## Offline

- **Knowing.** The browser's flag, `navigator.onLine` and its `online` and `offline` events, read by `useOnline` (`src/lib/useOnline.ts`). Nothing is sent to find out. The flag is never wrong when it says offline, but says online on a network that carries nothing; there a request fails instead. It reads as online until hydration.
- **The bars.** `useConnectionStatus` (`src/app/components/layout/connection.tsx`), called once by `AppShell`: `offline` while the flag says so, `back` for `BACK_ONLINE_MS` (3 s) after, else `online`; the frame passes it to the bars. A phone's `TabBar` grows `ConnectionStrip` above its places, a 1.5 rem line on the bar's seven columns so the sprig parts it: the icon and "Offline" (or a tick and "Back online", in success) in the three left of it, "Ticks and notes are kept" in the three right; `--app-bar-strip` adds its height to `--app-bar`. A page with no tab bar (`hideNav`) shows `BareConnectionStrip` in the bar's place: "Offline · Saving waits for the connection". A desktop's `TopBar` shows `ConnectionPill` beside Settings, with what still works in its `title`. Each is `role="status"`. Not in cook mode, which is drawn outside the frame.
- **Pages already seen.** `rememberLoads` (`src/app/model/loaderMemory.ts`), applied to every route in `getRouter`, wraps each function loader once: a result is remembered in memory, keyed by route id, params and deps (`loadKey`), up to `REMEMBERED_LOADS` (50), oldest first out. A loader failing with a network error (`isNetworkError`) for a key it has answers with that result instead; any other failure is thrown as before. When the bars' status turns `back` and a remembered result was shown (`takeServedStale`), `AppShell` calls `router.invalidate()`. Nothing is written to the device, so a reload or a cold open forgets it all.
- **A page's own file.** Every route's page is `lazyPage` (`src/lib/lazyPage.ts`), TanStack Router's `lazyRouteComponent` with its importer's failure passed through `pageLoadFailure`: online it is left alone, so the page reloads onto a new build; offline it becomes `TypeError("Failed to fetch")`, the error view, and nothing reloads. `test/lib/lazyPage.test.ts` keeps `lazyRouteComponent` out of every other file.
- **Pages and reads** need the server. With no connection, a page not loaded since the app opened fills with `ConnectionLost` (`src/app/pages/RouteStates.tsx`): a drawing of a cloud struck through, the heading "This page needs a connection", "Pages opened since garnish started still work. This one comes from the server, and loads when you are back online.", Retry and, when there is history, Go back. It retries by itself when the flag turns online. (`describeError`, `src/lib/errors.ts`, from the `TypeError` a failed `fetch` rejects with, while the flag says offline; with the flag online the same page says "Can't reach garnish"). A cold open is the browser's own offline page.
- **Writes.** Two kinds of write queue on the device, so a change made on a page that is already open is kept: the shopping list's ticks, removes and typed lines (decisions.md rows 68 and 104), and every notebook change (row 262, `notebookQueue.ts`, under `garnish.outbox.notebook`). Every other write waits: the editor disables Save while the flag says offline.
- **The shopping list's outbox** (`src/lib/outbox.ts`, `useOutbox.ts`):
  - It is kept in `localStorage` under `garnish.outbox.shopping`.
  - It flushes on mount, on `online`, and on window `focus` while online.
  - Online, a write that fails is queued, unless the server refused it for good (`isPermanentRefusal`: not found, or any 4xx but 408 and 429): then it is not queued, a toast says "That line is no longer on the list" and the list is re-read (`ShoppingPage.tsx`).
  - A flush drops an entry refused for good and carries on; a network failure, a 5xx or anything unknown keeps it and everything after it for the next flush.
  - A restore from Settings › Backup empties this device's (`BackupTab.tsx`). Every restore bumps the server's restore generation (`restore_generation`); the outbox keeps the one it was made under in `garnish.outbox.generation`, compares it with the loader's and, before a flush, with `shoppingGeneration()`, and on a change drops the queue with a toast (decisions.md row 244).
  - The queue as it runs is in [runtime.md](../features/runtime.md#5-ticking-a-line-with-no-connection).
- **Cooking state.** Cooking ticks (`garnish.ticks.<recipeId>`) and timers are kept in `sessionStorage`. What reaches the server:
  - a running timer's label, end time and page, as an alarm;
  - the ticked ids, done steps and running timers sent with each assistant question.

## Timers

- **Ticking.** `useTimers` ticks once a second, only while a timer runs. Everything derives from `endsAt`, so a slept tab catches up on its first tick. A pause drops `endsAt` and keeps `remaining`.
- **Timer ids.** A timer's id is `<stepId>#<offset>#<text>` (`chipTimerId`), so a reload finds it again.
- **The chip.** It goes idle → start, running → pause, paused → resume, done → restart (`timerChipAction`).

## Timer alerts

decisions.md row 111. A phone freezes a backgrounded page, so the page's own toast at zero reaches only an open page. The server sends a Web Push instead. The page's toast still rings, so an open app hears both.

| Step | Where | What |
|---|---|---|
| Support | `pushSupported` (`src/lib/push.ts`) | Needs `Notification`, `PushManager` and a service worker. iOS: home screen only, iOS 16.4 and later |
| Switch | Settings › Alerts, `TimerAlerts.tsx`, `usePushAlerts.ts` | States `unsupported`, `off`, `on`, `denied`. `denied` is undone only in the browser's settings. One switch per device. Its state is the browser's subscription checked against the server's (`hasPushSubscription`, `readPushState`) |
| Key pair | `vapidKeys` (`src/server/push/vapid.ts`), table `push_vapid` (one row, `id = 'vapid'`) | Made on first use, never regenerated. Subject `PUSH_CONTACT`, default `https://github.com/sixthshift/garnish` |
| Subscribe | `enablePush` → `src/api/rpc/push.ts` → `push_subscription` | Endpoint (unique), `p256dh`, `auth` |
| Alarm | `syncAlarm` (`src/lib/useTimers.ts`) → `setTimerAlarm` → `timer_alarm` | Every timer write: running is an alarm at `endsAt`; pause or dismiss deletes it, as do Save and Discard at the review for every timer of the recipe (`clearTimersNow`). Unique per (subscription, timer); cascades with its subscription. `url` must be a same-origin path. The label is cut to 500 characters with "…" (`LABEL_MAX`, `clip`). A failure, or `{ set: false }` for a device the server does not know, shows one "Timer alert not set" toast a page load |
| Clock | `alarms` (`src/server/push/alarms.ts`) | One `setTimeout` for the soonest `endsAt`, capped at 2³¹−1 ms. Re-armed after every write, every firing, and at boot. Nothing polls. Firings are serialised |
| Send | `sendPush` (`src/server/push/send.ts`), `web-push` for VAPID and aes128gcm | TTL 3600 s, urgency high, not retried. A status of 404 or 410 deletes the subscription. A failed connection is status 0 |
| Show | the worker's `push` handler, `timerNotification` (`src/sw/push.ts`) | Title "Timer done", body the label, `tag: timer:<timerId>` (a restart replaces rather than stacks), icon `icon-192.png`. Any push that is not a timer's is ignored |
| Tap | `notificationclick`, `notificationUrl` | Focus a window on that URL; else navigate any garnish window there; else open one. An unusable URL opens `/` |

Some rules apply around those steps:

- An alarm more than an hour past its end is dropped unsent (`STALE_MS`).
- Alarms are armed when the server entry loads, on the first request. In Docker, the health check sends one within about 30 seconds.
- A new `DATA_DIR` means new keys, so each device must turn alerts off and on.
- A restore leaves the push tables alone.
- The server needs outbound HTTPS to Apple's and Google's push services.
- The switch asks the server whether it still knows the browser's subscription (`hasPushSubscription`). One it does not know is dropped and, where permission is granted, replaced silently by a fresh one sent to the server; otherwise the switch shows off.
