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

- Hand-written, no Workbox: `src/sw/worker.ts` (`installServiceWorker`), started by `src/sw/entry.ts`.
- **Built** by `serviceWorkerPlugin` (`src/sw/plugin.ts`) in the client build's `generateBundle`. It is bundled with `Bun.build` and emitted as the asset `sw.js`, because Nitro serves only the static files in the manifest it bakes at build time, and a file written afterwards is a 404 (decisions.md row 37). The build fails outside Bun.
- **Baked in** (`SwConfig`):
  - `shell: "/"`;
  - `precache`: every emitted file minus `*.map`, plus every file in `public/` minus `sw.js`, as sorted paths;
  - `version`: the first 12 hex characters of a SHA-256 of the bundled code (`versionOf`).
  - In the build of 2 December 2026: 108 paths, about 6.3 MB, `sw.js` 6,932 bytes.
- **Registered** by `registerServiceWorker` (`src/lib/sw.ts`) from `Document`, at scope `/`. Production builds only (`import.meta.env.PROD`). Needs a secure origin: HTTPS, or `localhost`.

### Caches

| Name | Holds | Filled | Removed |
|---|---|---|---|
| `garnish-precache-<version>` | The shell and every precache path | On install (`cache.addAll`, all or nothing); a cache-first miss is added | On the next version's activate |
| `garnish-data-v1` | `GET /_serverFn/*` and `GET /api/images/*` responses, keyed by full URL, including `?payload=` | Every `ok` network answer | Never by garnish; no size limit |

Activate deletes every cache named `garnish-*` except these two, then calls `clients.claim()`.

### Fetch rules

`classifyRequest(request, origin, precache)`:

| Request | Rule | Behaviour |
|---|---|---|
| Not `GET`, or another origin, or an unparseable URL | passthrough | Not handled |
| `mode: navigate` | navigation | Network; on failure the cached shell; failing that, `503` |
| `/assets/*`, or a precache path | asset | Precache; on a miss, network, stored if `ok` |
| `/_serverFn/*`, `/api/images/*` | data | Network, stored if `ok`; on failure the data cache; failing that, `503` |
| Anything else (`/api/health`, `/api/mcp`, …) | passthrough | Not handled |

- Navigations are never stored. The offline shell is always the `/` copy taken at install.
- The `503` is `text/plain`, body `offline`. The server-function client turns it into `Error("offline")`, not a `TypeError`.
- `/assets/**` is served with `cache-control: public, max-age=31536000, immutable` (the Nitro route rule). `sw.js` gets an ETag and no explicit cache header.

## Updates

decisions.md row 94: updates are offered, not taken; row 253: the page asks for one on returning to the foreground.

1. The browser compares `sw.js` byte for byte. Any changed asset changes the precache list, and so the bytes. A rebuild with no changed file offers nothing.
2. The new worker installs its precache and **waits**. There is no `skipWaiting()` on install, because activating deletes the old precache, which the running page may still need.
3. `watchForUpdate` calls `onReady` once with the waiting worker. It is found from `registration.waiting` (installed before the page loaded), or from `updatefound`, then `statechange`, then `installed` while a controller exists. With no controller, it is a first install and not an update.
4. `Document` shows `updateNotice`: title "A new version is ready", text "Reload to pick it up. Anything unsaved stays as it is until you do.", action **Reload**, `duration: 0` (sticky).
5. **Reload** posts `SKIP_WAITING` (`{ type: "garnish:skip-waiting" }`, `src/sw/message.ts`). The worker calls `skipWaiting()`, then activates and claims the open tabs.
6. `reloadOnControllerChange` reloads each tab once, on its first `controllerchange`.

Some cases fall outside those steps:

- **A first install** activates at once and claims the page.
- **A waiting worker** also takes over by itself once no page uses the old one (every garnish window closed), with no notice.
- **The update check.** The browser's own runs on a navigation (a cold open or a reload) and at least daily. The page adds one: on `visibilitychange` to visible, `registration.update()`, at most once every 30 minutes (`checkOnForeground`, `UPDATE_CHECK_MS` in `src/lib/sw.ts`), the first a full interval after registering. A failed ask is ignored. An app that stays in the foreground the whole time is checked only by the browser.

## Offline

- **Writes.** Only the shopping list's writes queue (decisions.md row 68): ticks, removes and typed lines. Every other write waits, and `useOnline` (`src/lib/useOnline.ts`) shows a notice in the editor and disables Save.
- **The outbox** (`src/lib/outbox.ts`, `useOutbox.ts`):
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
