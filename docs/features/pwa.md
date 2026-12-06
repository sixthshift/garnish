# How garnish works as a phone app

A walkthrough of what makes garnish behave like an app on a phone rather than a web page. It covers installing it on the home screen, sharing a recipe page into it, opening it with no connection, a new version arriving after a deploy, and a timer ringing with the screen off. It is written for someone who has to read, run or change the code. The stated facts are in [reference › PWA](../reference/pwa.md). [decisions.md](../decisions.md) records why, chiefly:

- row 37: the worker is emitted by the build;
- row 68: only the shopping list queues offline;
- row 94: updates are offered, not taken, and row 253: the page asks for one when it returns to the foreground;
- row 111: timer alerts by Web Push;
- row 169: every page is the same shell.

Several pages cover parts of this in more depth:

- [runtime.md](runtime.md) follows one request through the app, including the shopping list's offline queue;
- [cooking.md](cooking.md) follows a timer from the step it was found in;
- [import.md](import.md) covers what happens to a shared page once it lands;
- [shipping.md](shipping.md) covers how a new version reaches the server.

This page is the thread that ties them together.

Each section describes the idea in plain words first and then names the code. The examples were captured from the real code and the real production build (`.output/`, built 2 December 2026): the worker's functions called directly, and the built `sw.js` read as it is.

---

## 1. The idea in one paragraph

A **PWA** (progressive web app) is a website that has asked the browser for three extra things.

1. **A manifest.** This is a small file saying "I can be installed, here is my name, my icon and my colours". Because of it, the phone offers *Add to Home Screen*, and garnish then opens full screen with no address bar.
2. **A service worker.** This is a script the browser keeps for the site and runs on its own, apart from any page. It sits between the page and the network and can answer from its own copies. Because of it, garnish opens with no connection, and a new version waits politely instead of breaking a page you are cooking from.
3. **Push.** This is permission to be woken by the server. Because of it, a timer can ring after the phone has stopped running the page.

garnish wrote its own worker (about 200 lines, `src/sw/worker.ts`) rather than using a library such as Workbox, so everything it does is on this page.

Everything below is detail on that paragraph.

---

## 2. What is involved

| Who | What it is | Where |
|---|---|---|
| **The manifest** | The install card: name, icons, colours, "open full screen", and the share target | `public/manifest.webmanifest`, linked from the root route's head (`src/routes/root.tsx`) |
| **The Apple tags** | iOS reads a few `<meta>` tags instead of parts of the manifest: the home-screen title, the status bar, the 180-pixel icon | `src/routes/root.tsx` |
| **The theme colours** | The colour of the phone's status bar, one for light mode and one for dark | `src/app/pages/Document.tsx` (two `theme-color` metas) |
| **The service worker** | The script the browser keeps. It answers requests from caches, waits behind an older version, and shows notifications | `src/sw/worker.ts`; `src/sw/entry.ts` starts it |
| **The worker's build step** | Bundles the worker, bakes in the list of every file in the build, and stamps a version on it | `src/sw/plugin.ts`, a Vite plugin |
| **The page's side** | Registers the worker, watches for a new version, shows the notice, and reloads | `src/lib/sw.ts`, called from `Document.tsx` |
| **The shared files** | The one message the page sends the worker, and the shape of a timer push. Each sits in its own file so that neither side bundles the other's code | `src/sw/message.ts`, `src/sw/push.ts` |
| **The outbox** | The shopping list's queue of changes made offline | `src/lib/outbox.ts`, `src/lib/useOutbox.ts` |
| **Push, on the phone** | Asking permission, subscribing, and telling the server | `src/lib/push.ts`, `src/lib/usePushAlerts.ts`, the switch in Settings › Alerts (`TimerAlerts.tsx`) |
| **Push, on the server** | The key pair, the alarm clock, and the sender | `src/server/push/` (`vapid.ts`, `alarms.ts`, `send.ts`), tables `push_vapid`, `push_subscription`, `timer_alarm` |
| **The push service** | Apple's or Google's server. It holds the phone's line open and delivers to it. garnish never talks to the phone directly | outside garnish |

---

## 3. One phone, end to end

### ① Installing it

You open `http://garnish.local:9988` in Safari or Chrome. The page's head links the manifest:

```json
{
  "name": "Garnish", "short_name": "Garnish",
  "id": "/", "start_url": "/", "scope": "/",
  "display": "standalone", "orientation": "any", "lang": "en-AU",
  "theme_color": "#2c666c", "background_color": "#fefcfb",
  "icons": [ icon.svg (any size), icon-192.png, icon-512.png, maskable-512.png (purpose "maskable") ],
  "share_target": { "action": "/recipes/new", "method": "GET", "params": { "url": "url", "text": "text", "title": "title" } }
}
```

In plain words, it says what each part does:

- `standalone`: open without the browser's address bar.
- `start_url`: open the home page.
- `scope`: every address under `/` belongs to the app.
- The two colours: the splash screen and the bar at the top, in the brand teal and the page's background. These are written as literal hex values because a manifest cannot read CSS. `Document.tsx` notes which theme tokens they copy.
- `maskable`: an icon with enough margin that Android can crop it into a circle or a squircle.

The manifest carries only the light colours. The dark ones are in the two `theme-color` metas, each scoped to a colour scheme with `media`. They sit in `Document.tsx` rather than in the route's `head()`, because `HeadContent` keeps one meta of each name and would drop one of the pair.

On an iPhone, Safari ignores most of the manifest for these things and reads the Apple tags instead:

- `apple-mobile-web-app-capable` for full screen;
- `black-translucent` so the page draws under the status bar;
- `apple-mobile-web-app-title`;
- the `apple-touch-icon` at 180 × 180.

### ② The first visit: the worker installs

The page is drawn, and then `Document` calls `registerServiceWorker` (`src/lib/sw.ts`). It runs only in a production build: in `bun run dev` there is no `/sw.js`, and a worker would serve stale modules over Vite's live updates. The browser downloads `/sw.js` and runs its **install** step. That step copies the whole app into a cache, so the phone holds every screen before it is ever opened.

The list of what to copy is baked into `sw.js` when the app is built. `src/sw/plugin.ts` runs at the end of the client build. It takes every file the build emitted (minus source maps), adds every file in `public/` (minus `sw.js` itself), and bundles `src/sw/entry.ts` with that list inlined. The worker is emitted as part of the build rather than written into the folder afterwards, because Nitro serves only the files in a manifest it bakes during the build, and a file added later would be a 404 (row 37).

The real build holds:

```
.output/public/sw.js           6,932 bytes, minified
  version: "08384bd3fde9"       a hash of the worker's own code
  shell:   "/"                  the copy that answers every page offline
  precache: 108 paths           101 files under /assets/ (about 6.3 MB uncompressed) and
                                 /, /apple-touch-icon.png, /icons/icon.svg, icon-192.png,
                                 icon-512.png, maskable-512.png, /manifest.webmanifest
```

The cache is named after the version: `garnish-precache-08384bd3fde9`. The version is a hash of the bundled worker (`versionOf`), not the release number in `package.json`. That is deliberate. The precache list is inside the worker, so any changed file changes the worker's bytes. Comparing those bytes is how the browser decides whether there is a new version.

On a first visit there is no older worker, so the new one takes over at once. The **activate** step claims the open page.

### ③ Using it online: four rules for four kinds of request

From now on, every request the page makes passes through the worker. `classifyRequest` sorts each one into a rule. These outputs were captured by calling it:

```
GET  /shopping                    (a page)        → navigation
GET  /assets/main-abc.js                          → asset
GET  /manifest.webmanifest        (in precache)   → asset
GET  /_serverFn/abc?payload=x     (a read)        → data
GET  /api/images/r1.webp                          → data
POST /_serverFn/abc               (a write)       → passthrough
GET  /api/health                                  → passthrough
GET  https://fonts.example/x.css  (another site)  → passthrough
```

| Rule | What the worker does | Why |
|---|---|---|
| **navigation** | Asks the network. If that fails, answers with the cached `/` | Every page is the same shell (row 169), so one copy answers every address, and the browser then draws whichever page the address names |
| **asset** | Answers from the precache. The network is used only for a file missing from it | A built file's name contains its own hash, so it never changes. The server also sends these with `max-age=31536000, immutable` |
| **data** | Asks the network and keeps a copy of any good answer in `garnish-data-v1`. If the network fails, answers with that copy | This is what makes a recipe you read yesterday open in a kitchen with no Wi-Fi |
| **passthrough** | Does nothing: the browser handles the request as if there were no worker | Writes are never faked, and other sites are none of garnish's business |

A data copy is stored under its full address. A server function's arguments travel in that address (`?payload=…`), so each set of arguments gets its own copy. Reading recipe A and then recipe B caches both.

### ④ Opening it with no connection

You are in the shop and the Wi-Fi does not reach the back.

- **The app opens.** The navigation fails, so the cached `/` answers, and the assets come from the precache.
- **The shopping list shows**, from the copy kept the last time it was read online.
- **A recipe you have not opened since you were last online** has no copy. The worker answers `503 offline`, and the server-function client turns that into `Error("offline")`, which the page shows as offline rather than as a crash.
- **Ticking a line** cannot reach the server. The shopping list is the one screen built for this: ticks, removes and typed lines go into a queue in `localStorage` (`garnish.outbox.shopping`), the line looks ticked at once, and the queue is sent when the connection returns. Every other screen waits instead: the editor shows a notice and disables Save. [runtime.md › Ticking a line with no connection](runtime.md#5-ticking-a-line-with-no-connection) follows one tick through the queue.

### ⑤ A new version is deployed

You push to `main`. GitHub builds a new image and the server is updated ([shipping.md](shipping.md)). The new build has new file names, so its `sw.js` has a new list and a new version.

The next time garnish is **opened fresh** on the phone, the browser fetches `/sw.js` again and sees different bytes. It installs the new worker beside the old one: it downloads the new files into `garnish-precache-<new version>`. The old worker keeps running the page.

Then the new worker **waits**. Taking over would run its activate step, and that step deletes every `garnish-` cache that is not its own. The page you are on may still need a chunk from the old build, such as a screen you have not opened yet, and it would vanish mid-cook (row 94). So `worker.ts` deliberately does not call `skipWaiting()` on install.

The page notices the waiting worker. `watchForUpdate` checks `registration.waiting`, for a worker that installed before the page loaded, and listens for `updatefound`, for one installing now. It tells a new version from a first install by whether a worker already controls the page. It then shows a notice that stays until answered (`updateNotice`, captured):

```
A new version is ready
Reload to pick it up. Anything unsaved stays as it is until you do.
[Reload]                                   (duration 0: it does not slide away)
```

What happens next depends on what you do:

- **You press Reload.** The page posts one message to the waiting worker, `{ type: "garnish:skip-waiting" }` (`src/sw/message.ts`). The worker calls `skipWaiting()` and activates. It deletes the old precache, keeps `garnish-data-v1`, and claims every open garnish tab. Each tab hears `controllerchange` and reloads itself once, onto the new build.
- **You ignore it and keep cooking.** The old version keeps working, from the old precache, for as long as the page is open.
- **You close the app completely and open it later.** A waiting worker takes over by itself once no page is using the old one. The next open is the new version, with no notice. On a phone this is the common case.

**Asking for a new version.** The browser checks for a new `sw.js` by itself only when garnish is loaded fresh: when it is opened or the page is reloaded, and as a fallback about once a day. Moving between screens does not count, because the app draws those without loading a page, and a phone that keeps garnish open in the background may not load it fresh for days. So garnish asks too: each time the page comes back to the foreground, it calls `registration.update()`, at most once every 30 minutes (`checkOnForeground`, `UPDATE_CHECK_MS` in `src/lib/sw.ts`; decisions.md row 253). The first ask waits a full 30 minutes, because registering has just checked. A failure, offline say, is ignored and the next return tries again. When the ask finds a new version, it installs and waits as above, and the notice appears.

### ⑥ A timer rings with the screen off

A phone stops running a page soon after its screen goes off, so the page's own timer cannot ring. The server rings instead.

**Turning it on, once per device.** In Settings › Alerts, the switch *Timer alerts on this device* calls `enablePush` (`src/lib/push.ts`). It runs four steps:

1. It asks for permission to show notifications.
2. It asks the browser's push manager for a **subscription**, giving it the server's public key. The key pair is made once, on first use, and stored in `push_vapid` (`vapidKeys`). It is never regenerated, because every subscription is bound to the key it was made with.
3. The browser contacts its push service and returns a subscription: an `endpoint` address at Apple or Google that reaches this one phone, plus two keys to encrypt messages to it.
4. The page sends that subscription to the server, which stores it in `push_subscription`.

Each time the switch is shown, it reads the browser's subscription and asks the server whether it still knows it (`hasPushSubscription`). The server forgets a device its push service reports gone, while the browser may keep the dead subscription; so a subscription the server does not know is dropped and, if notification permission still stands, replaced by a fresh one the server is told about, with no prompt. If that fails, or permission no longer stands, the switch reads off (`readPushState`).

**A timer starts.** Every timer change on the page also tells the server (`syncAlarm` in `src/lib/useTimers.ts`):

- a running timer becomes a row in `timer_alarm`, holding its label, its end time, and the page to open;
- a pause or a dismiss deletes that row;
- logging the cook or discarding it at the review clears every timer of the recipe and its row (`clearCook`).

A label over 500 characters is cut with "…" rather than refused. If a write fails, the page says so once ("Timer alert not set") and its own timer carries on.

The server keeps one ordinary `setTimeout`, armed for the soonest end time (`alarms.ts`). Nothing polls. The clock is re-armed after every write and every firing, and when the server boots.

**Zero.** The clock fires and sends what is due. Captured for a ten-minute simmer:

```
delayUntil("…18:40:00Z", now = 18:30:00Z)  → 600000 ms
```

The push carries this payload, encrypted to the phone's keys:

```json
{ "title": "Timer done",
  "options": { "body": "Simmer until the lentils are soft, about 10 minutes",
               "tag": "timer:step-7#0#10 minutes",
               "icon": "/icons/icon-192.png",
               "data": { "url": "/recipes/red-lentil-dal?cooking=true" } } }
```

It is POSTed to the push service with a one-hour lifetime and high urgency (`send.ts`, using the `web-push` package for the signature and encryption). The push service wakes the phone. The phone starts garnish's worker, though no page is open. The worker's `push` handler shows the notification.

The `tag` is the timer's own id. If the same timer is started again, the new notification replaces the old one rather than stacking beside it.

**The tap.** The worker's `notificationclick` handler chooses where the tap goes, in this order:

1. focus a garnish window already on that recipe;
2. otherwise, send any open garnish window there;
3. otherwise, open a new one.

The step-by-step version, from the chip in the step to the review, is [cooking.md › One evening, end to end](cooking.md#3-one-evening-end-to-end), steps ③ to ⑤.

---

## 4. Variations

- **iPhone and iPad.** Push works only once garnish is on the home screen (iOS 16.4 and later). In a Safari tab, the Alerts switch says *"Not available here. On an iPhone, add Garnish to the home screen first"*. iOS does not support the share target, so garnish does not appear in the share sheet. The **Save to Garnish** bookmark is the way in there ([import.md](import.md#the-save-to-garnish-bookmark)).
- **Android (Chrome).** Installing, the share target and push all work, in a tab or installed.
- **Sharing a page into garnish.** Where the share target works, sharing a recipe page from the browser opens `/recipes/new?url=…&text=…&title=…`. Browsers put the address in `text` as often as in `url`, so `sharedUrl` (`src/lib/urls.ts`) reads both. The route then redirects to the import with the address filled in. A share with no address in it lands on the chooser.
- **Desktop.** Chrome and Edge offer *Install*, and it opens in its own window. Everything above holds, but the timer problem mostly does not arise, because a desktop does not freeze a background tab the way a phone does.
- **More than one tab or window.** They share one worker and one set of caches. Reload in one tab reloads them all, because each hears `controllerchange`.
- **Development.** There is no worker in `bun run dev`. To try any of this, run a build (`bun run build && bun run start`) and open it on `localhost` or over HTTPS. A service worker needs a secure origin, and `localhost` counts as one. A phone reaching `http://garnish.local` over plain HTTP gets no worker and no push. The README's [On your phone](../../README.md#on-your-phone) says to put it behind a reverse proxy for HTTPS.

---

## 5. What is kept where

| Thing | Where | Survives a deploy? | Survives a restore? |
|---|---|---|---|
| The app's files | `garnish-precache-<version>` in the phone's cache storage | no: replaced by the new version's on Reload | yes: a restore is about data |
| Copies of reads and images | `garnish-data-v1` in the phone's cache storage | yes | yes, though stale until each is read again online |
| The shopping list's offline queue | `localStorage`, `garnish.outbox.shopping`, beside the restore generation it was made under (`garnish.outbox.generation`) | yes | no: the device that restored empties it (`BackupTab.tsx`); every other device drops its own when it sees the server's restore generation has changed (`shoppingGeneration`), with a toast (row 244) |
| Ticks and timers while cooking | `sessionStorage`, this tab only | yes | yes |
| The server's push key pair | `push_vapid`, one row | yes | yes: a restore leaves the push tables alone |
| Which devices have alerts on | `push_subscription`, one row per device | yes | yes |
| Running timers' alarms | `timer_alarm`, one row per device and timer | yes | yes |
| The worker itself | the browser, per site | replaced on Reload, or when no page uses the old one | yes |

---

## 6. What can go wrong

| What happens | What you see | Why |
|---|---|---|
| A deploy while the app is open | The notice, and the old version keeps working | The new worker waits (⑤) |
| A deploy, with the app left open for days | The notice, the next time the app comes back to the foreground at least 30 minutes after the last check | `checkOnForeground` (⑤). An app left in the foreground the whole time is not checked until it is hidden and shown again |
| One file in the new precache fails to download | No notice. The old version carries on, and the browser tries again at its next check | The install copies everything or nothing (`cache.addAll`) |
| Offline, opening a recipe never read online | The page's offline message | No copy in the data cache, so the worker answers `503 offline` |
| Offline, editing a recipe | A notice in the editor, and Save disabled | Only the shopping list queues (row 68) |
| The server is restarted while a timer runs | It still rings. The clock is re-armed at boot, on the first request; in Docker the health check sends one within about 30 seconds | `timer_alarm` is in the database |
| The server was down past a timer's end | An alarm more than an hour late is dropped unsent | `STALE_MS`. A ring for last night's pasta is noise |
| The push service says the device is gone (404 or 410) | Nothing at once. The subscription is deleted; the next timer started shows "Timer alert not set", and the switch notices when Settings › Alerts is opened | The phone uninstalled garnish or cleared its data |
| Alerts were switched off in the phone's settings | The switch says notifications are blocked | `denied` can be undone only in the browser's settings |
| The data folder is replaced (a new `DATA_DIR`) | Timers stop ringing on every device | A new key pair is made, and every old subscription was bound to the old one. Each device has to switch alerts off and on |
| The server cannot reach the internet | Timers ring only on an open page | The push goes out to Apple's or Google's servers |
| The server dropped a subscription, but the phone still holds it | The switch re-subscribes without asking and says on, if notification permission still stands; otherwise it says off | The switch asks the server whether it still knows the device (`hasPushSubscription`) and drops a subscription it does not (`readPushState`) |
| A timer's alarm cannot be set (the server unreachable, or the device unknown) | One toast a page load, "Timer alert not set"; the page's own timer still rings | `syncAlarm` tells the first failure and stays quiet after (`alarmFailed`) |

---

## 7. Limits

- **The data cache has no limit and is never cleaned.** Every recipe read and every image shown stays in `garnish-data-v1`, one copy per address, until the browser evicts the site. It survives every deploy.
- **The precache is the whole app, about 6.3 MB.** It is downloaded again in full on each update, and nothing is shared between versions.
- **Offline writes are the shopping list's only** (row 68).
- **iOS may clear a site's storage** after a few weeks unused, unless it is on the home screen. That includes the caches and the outbox.
- **A push is not retried.** It is sent once with a one-hour lifetime. If the push service does not deliver it in that hour, it is gone.
- **The worker is not served with `no-cache`.** Browsers check a worker script against the network at least once a day whatever the headers say, so this costs at most a day.

---

## 8. Map of the code

```
public/manifest.webmanifest          the install card and the share target
public/icons/, apple-touch-icon.png  icons (bun run icons draws them from the brand tokens)
src/routes/root.tsx                  the manifest link and the Apple tags
src/app/pages/Document.tsx           the two theme-color metas; registers the worker and wires the notice
src/sw/plugin.ts                     builds sw.js: the precache list, the version hash
src/sw/entry.ts                      the worker's entry: installServiceWorker(self, config)
src/sw/worker.ts                     install, activate, the four fetch rules, push, notificationclick
src/sw/message.ts                    SKIP_WAITING, the page's one message to the worker
src/sw/push.ts                       a timer push's payload, read by the server and the worker
src/lib/sw.ts                        register, watch for an update, ask on foreground (checkOnForeground), the notice, reload on takeover
src/lib/outbox.ts, useOutbox.ts      the shopping list's offline queue
src/lib/useOnline.ts                 online or not, for the editor's notice
src/lib/push.ts, usePushAlerts.ts    permission, subscribe, unsubscribe
src/lib/useTimers.ts                 timers on the page; syncAlarm tells the server
src/app/features/settings/components/TimerAlerts.tsx   the switch in Settings › Alerts
src/api/rpc/push.ts                  the server functions: the public key, subscribe, hasPushSubscription, set and clear an alarm
src/server/push/vapid.ts             the key pair, made once; PUSH_CONTACT
src/server/push/alarms.ts            the alarm clock: one setTimeout, STALE_MS
src/server/push/send.ts              encrypt, sign, POST; 404 and 410 mean gone
src/db/models/push/                  push_vapid, push_subscription, timer_alarm
```

Every browser API is used through a small interface (`ServiceWorkerScopeLike`, `RegistrationLike`, `PushPorts` and others) rather than the browser's own objects. That lets the tests run all of it in node with fakes:

- `test/pwa/sw.test.ts`: the worker;
- `test/lib/sw.test.ts`: the update watch and the foreground check;
- `test/lib/outbox.test.ts`: the outbox;
- `test/server/push/` and `test/lib/push.test.ts`: push.

`e2e/offline.spec.ts` and the offline test in `e2e/phone-shopping.spec.ts` run the real thing in Chromium.

---

## Glossary

| Word | Meaning |
|---|---|
| **PWA** | A website with a manifest and a service worker, which a phone can install and run like an app. |
| **Manifest** | The JSON file that makes a site installable: name, icons, colours, start page. |
| **Service worker** | A script the browser keeps for a site and runs apart from its pages. It can answer requests, and it is woken for pushes. |
| **Precache** | The copy of the whole app taken when the worker installs. One per version. |
| **Data cache** | Copies of reads and images kept as they are fetched, so they open offline. One, kept across versions. |
| **Shell** | The one HTML document every page address returns. The browser draws the page from the address. |
| **Waiting** | A new worker that has installed but not yet taken over, because a page still uses the old one. |
| **Skip waiting** | Telling a waiting worker to take over now. garnish does it only when Reload is pressed. |
| **Push service** | Apple's or Google's server, which keeps a line open to each phone and delivers pushes to it. |
| **Subscription** | One device's address at its push service, plus the keys to encrypt to it. |
| **VAPID** | The key pair that signs garnish's pushes, so the push service knows they come from the server the phone subscribed to. |
| **Share target** | The manifest entry that puts an installed app in the phone's share sheet. |
