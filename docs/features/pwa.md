# How garnish works as a phone app

A walkthrough of what makes garnish behave like an app on a phone rather than a web page. It covers installing it on the home screen, sharing a recipe page into it, losing the connection, a new version arriving after a deploy, and a timer ringing with the screen off. It is written for someone who has to read, run or change the code. The stated facts are in [reference › PWA](../reference/pwa.md). [decisions.md](../decisions.md) records why, chiefly:

- row 37: the worker is emitted by the build;
- rows 68 and 262: the shopping list's and the notebook's changes queue on the device;
- row 111: timer alerts by Web Push;
- row 169: every page is the same shell;
- row 263: the worker keeps no copy of anything, so there is no offline read and no update to offer.

Several pages cover parts of this in more depth:

- [runtime.md](runtime.md) follows one request through the app, including the shopping list's queue;
- [cooking.md](cooking.md) follows a timer from the step it was found in;
- [import.md](import.md) covers what happens to a shared page once it lands;
- [shipping.md](shipping.md) covers how a new version reaches the server.

This page is the thread that ties them together.

Each section describes the idea in plain words first and then names the code. The examples were captured from the real code and the real production build: the worker's functions called directly, and the built `sw.js` read as it is.

---

## 1. The idea in one paragraph

A **PWA** (progressive web app) is a website that has asked the browser for three extra things.

1. **A manifest.** This is a small file saying "I can be installed, here is my name, my icon and my colours". Because of it, the phone offers *Add to Home Screen*, and garnish then opens full screen with no address bar.
2. **A service worker.** This is a script the browser keeps for the site and runs on its own, apart from any page. A worker can sit between the page and the network and answer from its own copies; garnish's does not. It is there so that the phone has something of garnish's to wake when a push arrives.
3. **Push.** This is permission to be woken by the server. Because of it, a timer can ring after the phone has stopped running the page.

garnish wrote its own worker (about 100 lines, `src/sw/worker.ts`) rather than using a library such as Workbox, so everything it does is on this page.

What garnish does not do is keep a copy of itself on the phone (row 263). Every page and every read comes from the server, so a phone with no connection cannot open it, and a deploy is simply there on the next page load. Two lists are the exception, for a change made with the page already open: a tick on the shopping list and a line in the notebook are kept on the phone and sent when the connection is back.

Everything below is detail on that paragraph.

---

## 2. What is involved

| Who | What it is | Where |
|---|---|---|
| **The manifest** | The install card: name, icons, colours, "open full screen", and the share target | `public/manifest.webmanifest`, linked from the root route's head (`src/routes/root.tsx`) |
| **The Apple tags** | iOS reads a few `<meta>` tags instead of parts of the manifest: the home-screen title, the status bar, the 180-pixel icon | `src/routes/root.tsx` |
| **The theme colours** | The colour of the phone's status bar, one for light mode and one for dark | `src/app/pages/Document.tsx` (two `theme-color` metas) |
| **The service worker** | The script the browser keeps. It shows notifications and opens the page a tap asks for, and nothing else | `src/sw/worker.ts`; `src/sw/entry.ts` starts it |
| **The worker's build step** | Bundles the worker into one script | `src/sw/plugin.ts`, a Vite plugin |
| **The page's side** | Registers the worker | `src/lib/sw.ts`, called from `Document.tsx` |
| **The stale-build reload** | Reloads a page left open across a deploy, when it asks for a file the new build no longer has | `src/app/model/staleBuild.ts`, installed by `Document.tsx` |
| **The shared file** | The shape of a timer push, in its own file so that neither the server nor the worker bundles the other's code | `src/sw/push.ts` |
| **The two queues** | The shopping list's and the notebook's changes made with no connection | `src/lib/outbox.ts`, `src/lib/useOutbox.ts`; `src/domain/notebook/components/notebookQueue.ts` |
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

The page is drawn, and then `Document` calls `registerServiceWorker` (`src/lib/sw.ts`). It runs only in a production build: in `bun run dev` there is no `/sw.js`. The browser downloads `/sw.js` and runs its **install** step, which calls `skipWaiting()` so the worker takes over at once, and then its **activate** step, which deletes any cache whose name starts with `garnish-` and claims the open page.

There is nothing for this worker to cache. The deletion is for phones that ran garnish before row 263, whose workers kept a copy of the app (`garnish-precache-<version>`) and of every read (`garnish-data-v1`); the first activate after that clears them.

`src/sw/plugin.ts` builds the worker at the end of the client build: it bundles `src/sw/entry.ts` into one script and emits it as `sw.js`. The worker is emitted as part of the build rather than written into the folder afterwards, because Nitro serves only the files in a manifest it bakes during the build, and a file added later would be a 404 (row 37).

The worker has no `fetch` listener, so it is never between the page and the network. The browser loads the app's files and its data as it would for any site. Its own HTTP cache still keeps the built files, which the server sends with `max-age=31536000, immutable` and which have their content's hash in their names, so a second visit does not download them again.

### ③ Losing the connection

You are at the back of the shop and the signal drops, with the shopping list open.

- **The tab bar says so.** A thin line grows along its top, parted by the sprig: "Offline" to the left, "Ticks and notes are kept" to the right. On a page with no tab bar, the editor say, the line takes the bar's place alone and says saving waits; on a desktop, a pill in the top bar beside Settings says "Offline". garnish knows from the browser's own flag (`navigator.onLine`), which the phone keeps up to date from its Wi-Fi and mobile data; nothing is sent to find out. The flag can say online on a network that carries nothing, one bar that will not load a page, and then the bar says nothing and a request simply fails. When the flag says online again the line says "Back online" for three seconds and goes. ([screenshots](../screenshots/offline-phone.png))

- **The list stays on the screen.** It was read when the page opened, and nothing takes it away.
- **Ticking a line** cannot reach the server. The shopping list is built for this: ticks, removes and typed lines go into a queue in `localStorage` (`garnish.outbox.shopping`), the line looks ticked at once, the header says how many changes are waiting, and the queue is sent when the connection returns or the app comes back to the foreground. [runtime.md › Ticking a line with no connection](runtime.md#5-ticking-a-line-with-no-connection) follows one tick through the queue.
- **A note** in the notebook goes into its own queue (`garnish.outbox.notebook`) the same way.
- **Going back to a page already seen** since the app opened, the recipe you are cooking from or the list after checking it, shows what it had. Every page's load is remembered in memory (`src/app/model/loaderMemory.ts`), and a load that fails for want of a network is answered with the last one for that page. When the connection is back, such a page reads afresh by itself.
- **Moving to a page not seen since the app opened** needs the server. The page fills with a drawing of a cloud struck through and says "This page needs a connection", that pages already opened still work, and that this one loads when you are back online, which it then does by itself; Retry tries now, and Go back returns to the page you came from ([screenshot](../screenshots/offline-page-phone.png)). That holds even for the notebook, whose read gives way offline so notes can still be jotted: its page's own file has not been downloaded yet, and `lazyPage` (`src/lib/lazyPage.ts`) reports that as the connection's failure, where the router would otherwise reload the page onto the browser's error.
- **Editing a recipe** waits too: Save is disabled until the connection is back.

Opening garnish cold with no connection shows the browser's own offline page, as any site would.

### ④ A new version is deployed

You push to `main`. GitHub builds a new image and the server is updated ([shipping.md](shipping.md)).

The next page load on the phone is the new version. There is nothing to install first and nothing to ask: the page's HTML comes from the server and names the new build's files. If the deploy changed the worker, the browser notices the new `sw.js` on that load, and the new worker takes over at once, as on the first visit.

A page that was **left open** across the deploy is still running the old build. Moving between screens does not load a page, so it carries on. The first time it reaches for a piece it has not loaded yet, a screen never opened or a library chapter, that file is gone, because every build names its files anew. Vite tells the window (`vite:preloadError`), and `installStaleBuildReload` (`src/app/model/staleBuild.ts`) reloads the page onto the new build. It does not reload offline, where the server cannot send the new build either and the page says it is offline, and it does not reload twice within ten seconds, which would be a loop rather than a deploy.

### ⑤ A timer rings with the screen off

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
- **More than one tab or window.** They share one worker. Each loads the app and its data from the server, and each reloads by itself after a deploy when it next needs a file it has not got.
- **Development.** There is no worker in `bun run dev`. To try any of this, run a build (`bun run build && bun run start`) and open it on `localhost` or over HTTPS. A service worker needs a secure origin, and `localhost` counts as one. A phone reaching `http://garnish.local` over plain HTTP gets no worker and no push; everything else works. The README's [On your phone](../../README.md#on-your-phone) says to put it behind a reverse proxy for HTTPS.

---

## 5. What is kept where

| Thing | Where | Survives a deploy? | Survives a restore? |
|---|---|---|---|
| The app's files | the browser's HTTP cache, like any site's | no: the new build's files have new names | yes: a restore is about data |
| The shopping list's offline queue | `localStorage`, `garnish.outbox.shopping`, beside the restore generation it was made under (`garnish.outbox.generation`) | yes | no: the device that restored empties it (`BackupTab.tsx`); every other device drops its own when it sees the server's restore generation has changed (`shoppingGeneration`), with a toast (row 244) |
| The notebook's offline queue | `localStorage`, `garnish.outbox.notebook` | yes | yes |
| Ticks and timers while cooking | `sessionStorage`, this tab only | yes | yes |
| The server's push key pair | `push_vapid`, one row | yes | yes: a restore leaves the push tables alone |
| Which devices have alerts on | `push_subscription`, one row per device | yes | yes |
| Running timers' alarms | `timer_alarm`, one row per device and timer | yes | yes |
| The worker itself | the browser, per site | replaced on the next page load, when `src/sw/` changed | yes |

---

## 6. What can go wrong

| What happens | What you see | Why |
|---|---|---|
| A deploy while the app is open | Nothing at first; the page reloads onto the new build when it next needs a file it has not loaded | The old build's files are gone (④) |
| A deploy, and the open page calls a server function the deploy changed | That action fails until the page is reloaded | The page still runs the old build, which calls the function by its old id |
| Offline, moving to another page | "You are offline", with Retry | Every page reads from the server (row 263) |
| Offline, opening garnish cold | The browser's own offline page | Nothing of the app is kept on the phone |
| Offline, editing a recipe | A notice in the editor, and Save disabled | Only the shopping list and the notebook queue (rows 68 and 262) |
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

- **No offline read** (row 263). A page needs the server; only a page already open keeps what it has.
- **Offline writes are the shopping list's and the notebook's only** (rows 68 and 262).
- **iOS may clear a site's storage** after a few weeks unused, unless it is on the home screen. That includes the queues.
- **A push is not retried.** It is sent once with a one-hour lifetime. If the push service does not deliver it in that hour, it is gone.
- **The worker is not served with `no-cache`.** Browsers check a worker script against the network at least once a day whatever the headers say, so this costs at most a day.

---

## 8. Map of the code

```
public/manifest.webmanifest          the install card and the share target
public/icons/, apple-touch-icon.png  icons (bun run icons draws them from the brand tokens)
src/routes/root.tsx                  the manifest link and the Apple tags
src/app/pages/Document.tsx           the two theme-color metas; registers the worker and installs the stale-build reload
src/app/model/staleBuild.ts          reload a page left open across a deploy
src/sw/plugin.ts                     builds sw.js
src/sw/entry.ts                      the worker's entry: installServiceWorker(self)
src/sw/worker.ts                     install, activate (clear old caches), push, notificationclick
src/sw/push.ts                       a timer push's payload, read by the server and the worker
src/lib/sw.ts                        register the worker
src/lib/outbox.ts, useOutbox.ts      the shopping list's offline queue
src/domain/notebook/components/notebookQueue.ts   the notebook's
src/lib/useOnline.ts                 online or not, for the queues and the editor's notice
src/lib/push.ts, usePushAlerts.ts    permission, subscribe, unsubscribe
src/lib/useTimers.ts                 timers on the page; syncAlarm tells the server
src/app/features/settings/components/TimerAlerts.tsx   the switch in Settings › Alerts
src/api/rpc/push.ts                  the server functions: the public key, subscribe, hasPushSubscription, set and clear an alarm
src/server/push/vapid.ts             the key pair, made once; PUSH_CONTACT
src/server/push/alarms.ts            the alarm clock: one setTimeout, STALE_MS
src/server/push/send.ts              encrypt, sign, POST; 404 and 410 mean gone
src/db/models/push/                  push_vapid, push_subscription, timer_alarm
```

Every browser API is used through a small interface (`ServiceWorkerScopeLike`, `StaleBuildWindow`, `PushPorts` and others) rather than the browser's own objects. That lets the tests run all of it in node with fakes:

- `test/pwa/sw.test.ts`: the worker;
- `test/lib/sw.test.ts`: registering;
- `test/app/model/staleBuild.test.ts`: the stale-build reload;
- `test/lib/outbox.test.ts`: the outbox;
- `test/server/push/` and `test/lib/push.test.ts`: push.

`e2e/offline.spec.ts` and the offline tests in `e2e/phone-shopping.spec.ts` and `e2e/notebook.spec.ts` run the real thing in Chromium.

---

## Glossary

| Word | Meaning |
|---|---|
| **PWA** | A website with a manifest and a service worker, which a phone can install and run like an app. |
| **Manifest** | The JSON file that makes a site installable: name, icons, colours, start page. |
| **Service worker** | A script the browser keeps for a site and runs apart from its pages. It can answer requests (garnish's does not), and it is woken for pushes. |
| **Shell** | The one HTML document every page address returns. The browser draws the page from the address. |
| **Skip waiting** | A new worker taking over as soon as it installs, rather than waiting for every page of the old one to close. garnish's always does. |
| **Push service** | Apple's or Google's server, which keeps a line open to each phone and delivers pushes to it. |
| **Subscription** | One device's address at its push service, plus the keys to encrypt to it. |
| **VAPID** | The key pair that signs garnish's pushes, so the push service knows they come from the server the phone subscribed to. |
| **Share target** | The manifest entry that puts an installed app in the phone's share sheet. |
