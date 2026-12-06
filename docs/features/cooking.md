# How cooking works

A walkthrough of what happens at the stove: opening a recipe to cook from, ticking lines off, starting a timer from a step, the phone ringing when the timer ends even with its screen off, asking the assistant for a change, and finishing with a review that decides what the recipe keeps. It is written for someone who has to read, run or change the code. The stated facts are in [reference › Frontend](../reference/frontend.md) (the Cooking entry) and [reference › PWA](../reference/pwa.md) (timer alerts); [decisions.md](../decisions.md) records why, chiefly rows 214 (cooking on the recipe page; cook mode is gone), 213 (the screen kept on), 111 (timer alerts by Web Push) and 223 (voice). What the model is asked and how its answer is checked is in [ai.md](ai.md#cooking-assistant-questions-at-the-stove); the cook log that Finish writes is in [timeline.md](timeline.md); servings and scaling are in [scaling.md](scaling.md).

Each section describes the idea in plain words first and then names the code. The examples were captured by running the real code under vitest against a temporary database: the server functions called directly, the browser's storage replaced by an in-memory one, the model replaced by a fake that gives a fixed answer, and the push service replaced by a fake that records the request. Long ids and long output are cut short where marked.

---

## 1. The idea in one paragraph

There is no separate cooking screen. You cook from the recipe page itself: **Start cooking** adds `?cooking` to its address, the navigation and the photo fold into one header line, and the rest of the page stays where it was. What you tick off, and the timers you start, are kept in the browser tab, because only that tab needs them. What you *change* tonight (less chilli, a longer simmer) is kept on the server in a **cooking session**, so a reload, another device or the review afterwards all see it, and none of it touches the recipe until you say so. A timer's end time is also sent to the server, because a phone stops running a page once its screen is off; the server then wakes the phone at zero with a **push notification**. At the end, **Finish** opens a review where each change tonight is either kept in the recipe or left as a one-off, and the cook is logged.

Everything below is detail on that paragraph.

---

## 2. What is involved

```
 ┌──────────────── the phone ─────────────────────────────────┐
 │                                                            │
 │  Recipe page (?cooking)          Browser tab storage       │
 │   ticks, timer chips,  ───────▶  (sessionStorage)          │
 │   the Now step, Ask, Finish      garnish.ticks.<recipe>    │
 │        │        ▲                garnish.timers.<recipe>   │
 │        │        │                                          │
 │        │        │ notification, tap opens the page         │
 │        │   ┌────┴───────────────┐                          │
 │        │   │ Service worker     │◀──────────────┐          │
 │        │   │ (shows "Timer done")│              │          │
 │        │   └────────────────────┘               │          │
 └────────┼────────────────────────────────────────┼──────────┘
          │ server functions (LAN)                 │ push (internet)
          ▼                                        │
 ┌────────────────────────────┐   HTTPS POST  ┌────┴────────────────────┐
 │ garnish server             │──────────────▶│ The browser's push      │
 │  cook_session  (changes,   │  at the timer's│ service (Google for    │
 │   notes, conversation)     │  end           │ Chrome, Apple for      │
 │  timer_alarm   (end times) │               │ Safari)                 │
 │  alarm clock   (one timer) │               └─────────────────────────┘
 │  optional model ──▶ AI provider (see ai.md)
 └────────────────────────────┘
```

| Who | In plain words | In the code |
|---|---|---|
| **The recipe page, cooking** | The same page as always, with the bars folded into one header line, the first unticked step marked *Now*, and Ask (or Note) and Finish to hand. | `RecipePage.tsx` with `?cooking`; `CookingHeader`, `mobile/PhoneCooking`, `desktop/CookingSpread` in `src/domain/recipes/components/cooking/` |
| **Tab storage** | The browser's per-tab scratch space. Ticks and timers live here and nowhere else. | `sessionStorage`, through `src/lib/ticks.ts` and `src/lib/timers.ts` |
| **The cooking session** | The server's record of tonight: the servings you started at, the changes you took, what you said to remember, and the conversation with the assistant. One per recipe. | `cook_session` table (`032_cook_session.sql`), `src/db/models/cooking/`, rules in `src/domain/recipes/cooking/` |
| **The alarm clock** | A single wait on the server, set for whichever timer ends soonest. When it goes off it sends the push and sets itself for the next one. | `src/server/push/alarms.ts`, rows in `timer_alarm` |
| **The push service** | The phone maker's or browser maker's relay that can wake a phone. garnish posts to it; it delivers to the phone. Nothing comes *in* to garnish from the internet. | `src/server/push/send.ts` (`web-push` for the signature and encryption) |
| **The service worker** | The small background script the browser keeps for garnish. It is what receives the push and shows the notification, even when no garnish page is open. | `src/sw/worker.ts`, payload shape in `src/sw/push.ts` |

---

## 3. One evening, end to end

The recipe for this walk is a chilli con carne for four, made in the test database with four ingredients and three steps:

```
500 g beef mince · 1 brown onion, finely diced · 2 long red chilli, finely chopped · 400 g kidney beans, drained
1. Brown the beef mince in a large pan over high heat, about 5-6 minutes.
2. Add the onion and chilli and cook for 3 minutes, until soft.
3. Add the kidney beans, bring to the boil, then simmer for 20 minutes, stirring now and then, until thick.
```

### ① Start cooking

On the recipe page, **Start cooking** is a link to the same page with `cooking: true` added to its address, keeping the servings and plan choices the page was showing. Home's **Cook** on tonight's dinner goes to the same address. The router reads `cooking` and tells the shell to hide the navigation (`staticData.fullscreen` in `src/domain/recipes/routes/recipeIndex.ts`), and the page draws its cooking layout:

- **On a phone** (`PhoneCooking`): the header line (✕, the name, a *Cooking* badge, the servings), the Ingredients and Method tabs opening on Method, and a bar under the thumb with **Ask** (or **Note** when there is no model) and **Finish**.
- **On a desktop** (`CookingSpread`): the header line with Finish at its end, then three columns, each a screen tall and scrolling on its own: ingredients, method, and the assistant (or notes).

The page's loader always reads the recipe's session (`getCooking`). There is none yet, so `useCookingSession` asks the server to begin one, once, at the page's servings and choices. `startCooking` replaces any session the recipe had and answers:

```json
{
  "id": "15f2f454-…", "recipeId": "e1028cea-…",
  "servings": 4, "choices": null,
  "adjustments": [], "notes": [], "messages": [],
  "startedAt": "2026-12-02T08:22:00.475Z", "updatedAt": "2026-12-02T08:22:00.475Z"
}
```

The screen is already being kept on: the recipe page asks for a **wake lock** whenever it is open, cooking or not (row 213; see §5).

### ② Ticking lines off

Tapping an ingredient's box or a step's number ticks it. The tick is written to the tab's `sessionStorage` under one key per recipe, as two lists of ids. After ticking the mince, the onion and step 1:

```
garnish.ticks.e1028cea-… = {"ingredients":["a845ac6a-…","88cce18e-…"],"steps":["0f30a8b2-…"]}
```

That is the whole record: nothing about ticks is saved on the server. Every row on the page listens for any tick write (`subscribeTicks`), because the same ingredient can be drawn twice at once, on the page and in a step's own list, and both must strike through together.

The first step not ticked is marked **Now** (`firstUndoneStep` in `CookingContext.tsx`, followed live by `useNowStep`). With step 1 ticked, Now moves to step 2 (`fcde39b1-…`). A ticked step folds down to one line, but its timer chips stay, so a timer still running can be reached.

### ③ A timer found in the step

garnish does not store timers with a recipe. It reads them out of each step's text as the page draws it: `durationsIn` (`src/domain/recipes/recipe/durations.ts`) finds every duration and `StepCard` puts a chip under the step for each. For the three steps above, it found:

```
"about 5-6 minutes"  → { text: "5-6 minutes", seconds: 300, upperSeconds: 360 }   a range: the chip starts the lower
"for 3 minutes"      → { text: "3 minutes",  seconds: 180 }
"simmer for 20 minutes" → { text: "20 minutes", seconds: 1200, start: 57 }
```

It also reads compound times and fractions, and ignores a bare "m", which after a number is as likely metres:

```
"Roast for 1 hour 30 minutes" → 5400 s     "rest 10 to 15 mins" → 600 s (to 900)
"bake 1½ hours"               → 5400 s     "for 45s"            → 45 s
"cook 3 m"                    → nothing
```

A step that names the same length twice gets one chip (`stepDurations`).

Tapping **20 minutes** starts a timer. Its id is made from where it was started, the step id, the match's position and its text, so the same chip finds its timer again after a reload, and tapping it again acts on that timer instead of starting a second. The timer is written beside the ticks:

```json
garnish.timers.e1028cea-… = [{
  "id": "679bcb4d-…#57#20 minutes",
  "recipeId": "e1028cea-…",
  "label": "Add the kidney beans, bring to the boil, then simmer for 20 minutes, stirring now and then, until thick.",
  "seconds": 1200,
  "endsAt": 1796199600000,
  "remaining": 1200,
  "done": false
}]
```

The important field is `endsAt`, the moment it finishes. Nothing counts down. Once a second, while any timer runs, the page compares the clock with `endsAt` and redraws the chip and the strip of timers (`useTimers`). A tab the phone put to sleep therefore shows the right time the moment it wakes, without drifting. Pausing drops `endsAt` and keeps what was left (`remaining: 1140` a minute in); resuming sets a new `endsAt` from that. The tap rule is in `timerChipAction`: an idle chip starts, a running one pauses, a paused one resumes, and only a finished one starts again, so a stray tap never throws away time.

### ④ The timer's end goes to the server

Every start, pause, resume and dismiss also calls `syncAlarm` (`src/lib/useTimers.ts`). If this device has timer alerts turned on (Settings › Alerts, below), it asks the browser for its push address and tells the server: a running timer becomes an alarm at its end (`setTimerAlarm`), a paused or dismissed one drops its alarm (`clearTimerAlarm`). If alerts are off, nothing is sent. Either way the call never holds up the page, because the page's own clock is the one that must not fail. A failure is not silent, though: the first one in a page load shows one toast, "Timer alert not set", and later ones say nothing more (`alarmFailed`). The same toast appears when the server answers that it no longer knows this device (`setTimerAlarm` returns `set: false`), with a line saying to turn alerts back on in Settings.

The server keeps one row per device and timer:

```json
{
  "id": "b821779f-…", "subscriptionId": "1acfb0c4-…",
  "timerId": "679bcb4d-…#57#20 minutes",
  "label": "Add the kidney beans, bring to the boil, then simmer for 20 minutes, stirring now and then, until thick.",
  "url": "/recipes/chilli-con-carne?cooking=true",
  "endsAt": "2026-12-02T08:20:00.000Z"
}
```

`url` is the page the timer was started from, address and all, so a tap on the notification comes back to the cooking page. The server only accepts a path on its own site (it must start with one `/`), so a push can never open somewhere else.

After every write, the **alarm clock** looks up the soonest `endsAt` among all alarms and sets one ordinary timer for it (`arm()`). Here that was a single wait of 1,200,000 ms. Nothing polls: with no alarms, nothing runs.

### ⑤ The phone is locked, and the alarm arrives by push

When the screen goes off, the browser releases the wake lock and freezes the page. Its once-a-second check stops, so the page's own "Timer done" cannot ring. This is the reason the server is involved at all (row 111): a phone freezes a backgrounded app and Chrome slows a hidden tab's timers to once a minute, so only a push can wake the phone on time.

At zero the alarm clock wakes, takes every alarm now due, deletes each from the table, and sends it (`fire()`). The request to the push service, as the fake service recorded it (the signature shortened):

```http
POST https://fcm.googleapis.com/fcm/send/abc123
TTL: 3600
Urgency: high
Content-Encoding: aes128gcm
Content-Type: application/octet-stream
Authorization: vapid t=eyJ0eXAiOiJKV1QiLCJhbGciOiJFUzI1NiJ9.…, k=BAmqM5z7q-UQbGOnCjWY-…

(352 bytes, encrypted)
```

The body is encrypted to keys only that phone's browser holds, so the push service cannot read it. The `Authorization` header is the **VAPID** signature, which proves the push comes from the same server the phone subscribed to. `TTL: 3600` tells the push service to give up after an hour if the phone cannot be reached. Before encryption the body is this (`timerPush` in `src/sw/push.ts`, the one file the server and the worker share):

```json
{
  "type": "garnish:timer",
  "timerId": "679bcb4d-…#57#20 minutes",
  "label": "Add the kidney beans, bring to the boil, then simmer for 20 minutes, stirring now and then, until thick.",
  "url": "/recipes/chilli-con-carne?cooking=true"
}
```

On the phone, the service worker receives it and shows a notification (`timerNotification`):

```json
{ "title": "Timer done",
  "options": { "body": "Add the kidney beans, bring to the boil, then simmer for 20 minutes, stirring now and then, until thick.",
               "tag": "timer:679bcb4d-…#57#20 minutes",
               "icon": "/icons/icon-192.png",
               "data": { "url": "/recipes/chilli-con-carne?cooking=true" } } }
```

The `tag` means a timer restarted and finished again replaces its earlier notification instead of stacking a second. A tap focuses a garnish window already on that page, or sends another garnish window there, or opens one.

When you unlock the phone and the page comes back, it catches up straight away: the timer is past its `endsAt`, so it is marked done, and the page shows its own "Timer done" toast and buzzes. With the app open at zero you get both the page's toast and the notification; the worker shows every push, because on iOS a push that shows nothing costs the subscription.

### ⑥ Asking the assistant to halve the chilli

With a model set up (Settings › AI, the *cook* use), the phone's **Ask** opens a half-height sheet and the desktop's third column is the chat. Typed: *"Can you halve the chilli? The kids are eating."*

The page sends the question together with what only it knows: the servings it is showing, the ids ticked, the step marked Now, and the running timers with their time left (`askCooking`, `src/api/rpc/cookingAssistant.ts`). The server builds the recipe as the page draws it (tonight's changes in, the choices applied, scaled to those servings) and asks the model once, with a 30-second limit. The recipe part of the question it sent, trimmed:

```
Recipe: Chilli con carne (cooking for 4)
Ingredients:
- [a845ac6a-…] 500 g beef mince (got out)
- [88cce18e-…] 1 brown onion, finely diced (got out)
- [d77abce6-…] 2 long red chilli, finely chopped
- [d9fbd2d5-…] 400 g kidney beans, drained
Steps:
1. [0f30a8b2-…] Brown the beef mince in a large pan over high heat, about 5-6 minutes. (done)
2. [fcde39b1-…] Add the onion and chilli and cook for 3 minutes, until soft. ← cooking now
3. [679bcb4d-…] Add the kidney beans, bring to the boil, then simmer for 20 minutes, stirring now and then, until thick.

Timers running: Add the kidney beans, … until thick. (18:42 left)

Cook: Can you halve the chilli? The kids are eating.
```

The rest of the question, and why it is worded as it is, is in [ai.md](ai.md#cooking-assistant-questions-at-the-stove). The model answers in a fixed JSON shape: a short reply, an optional note, and up to three **adjustments** it offers. The fake model answered with two offers, one of them naming an ingredient the recipe does not have. garnish checked each (`offerToAdjustment`): the one with an unknown id was dropped, and the good one was given an id and kept with the answer. Both turns went into the session:

```json
[
  { "role": "cook", "text": "Can you halve the chilli? The kids are eating.", "offers": [] },
  { "role": "assistant",
    "text": "Use one chilli instead of two, and taste before serving; you can add heat at the end but not take it away.",
    "offers": [{ "id": "8c5ad39a-…", "kind": "amount", "ingredientId": "d77abce6-…", "quantity": 1, "summary": "Chilli → 1" }] }
]
```

An offer is drawn under the reply as a row with **Use tonight**. Nothing has changed yet. Tapping it calls `adjustCooking`, which checks again that the change names a line the recipe has, and adds it to the session's adjustments under the offer's own id, so the chat shows it as taken. The page reloads its data and now draws the recipe with the change in (`withAdjustments`): the chilli line reads **1** long red chilli, marked *tonight*, with what it read before struck through under it (`TonightMark`). **Put back** removes it again (`unadjustCooking`).

An adjustment is one of five kinds, each of which maps onto a part of the recipe: an ingredient's **amount**, a **swap** to another food, an ingredient **left out**, a step's **words**, or a **tip** on a step (row 214). There is one adjustment per line: a second change to the same ingredient replaces the first. Amounts are stored at the recipe's own servings, whatever the page shows. Here the page and the recipe were both at four, so 1 was stored as 1; on a page scaled to eight, an offer of 2 would be divided back and stored as 1, so the change still looks right after you change the servings.

If you tell the assistant how something went instead of asking ("too salty"), its answer carries a **note** for next time, which is saved in the session's notes for the review.

### ⑦ A timer run again

Twenty minutes later the chilli is still thin, so you tap the finished 20-minute chip again. Restarting a timer that had *finished*, while cooking, is taken as evidence the step needed longer. The page saves a note of kind `timer` in the session (`timerAgainNote`, `noteCooking`):

```
Ran the 20 minutes timer on step 3 again once it finished ("Add the kidney beans…"): it needed longer.
```

A word typed in the Note box (or said to the assistant) is saved the same way, of kind `cook`. In this run: *"Kids happy with one chilli"*.

### ⑧ Finish and the review

**Finish** opens `/recipes/chilli-con-carne/review`, "How did it go?". The page has two halves:

- **Made this**: the rating, the date (today), the servings (the session's), a comment and a photo. This is the cook log; how it is stored is in [timeline.md](timeline.md).
- **Suggested changes**: one card per change, each showing before and after and offering **Keep in recipe** or **Just this time**, and for a swap also **Add as an alternative**.

The loader fills the suggestions at once from the adjustments taken, each at its default: an amount, a step's words or a tip default to Keep; a swap or a left-out line defaults to Just this time, because that is usually a missing ingredient (`defaultDecision`). With a model, the page then asks it once more, with the whole evening (the changes, the notes and the conversation), for what the recipe should change (`suggestCooking`). Save is held until that answer arrives. The fake model's answer, as garnish read it:

```
Ingredient · amount   "2 long red chilli, finely chopped" → "1 long red chilli, finely chopped"
   why: You halved the chilli for the kids and they were happy.        decision: once
Step 3 · method       "…then simmer for 20 minutes, stirring…" → "…then simmer for 30 minutes, stirring…"
   why: You ran the 20-minute timer again: it needed longer.            decision: keep
```

The chilli suggestion kept the id of the adjustment taken tonight, so the page and the review agree on what it is. Any change taken tonight that the model leaves out is added back at its default, so nothing you did goes missing from the review. If the model fails, the cards are tonight's changes as they were and a warning says why; without a model, that is all there is.

The comment box starts with the one-off changes and the notes, ready to edit:

```
Just this time: Chilli → 1.
Noted: Kids happy with one chilli.
```

**Save** then does, in order:

1. Logs the cook (date, comment, servings, then the photo under the new log entry), and on success clears this tab's ticks and timers, and each timer's alarm on the server, so the next cook starts fresh and nothing rings for a dinner already eaten (`saveCookAndClear`, which calls `clearCook`). If the cook is logged but its photo fails to upload, the page keeps the logged entry (`CookPhotoError` carries it) and says so; pressing Save again uploads the photo onto that entry instead of logging the cook a second time.
2. Saves the rating if it changed.
3. Calls `finishCooking` with each change and its decision. The server writes the Keep and Alternative ones into the recipe in one update, through the same validation as the editor's Save, and deletes the session. A swap's food is found by name or made; its unit is only found, and a unit it cannot find is put at the front of the line's note so the words are not lost.

After Save in this run, step 3 reads "…simmer for **30** minutes…", the chilli is still **2** (that change was only for tonight), and `getCooking` returns `null`. If step 1 succeeds and step 3 fails, Save can be pressed again without logging the cook twice.

---

## 4. Variations

**No model.** The page offers **Note** instead of Ask: a box whose words are saved for the review, and the list of what has been noted and changed so far, each change with Put back (`CookingNotes`). Without the assistant, nothing on the page creates adjustments, so the review shows only the notes in its comment. Which screens offer a model is explained in [ai.md](ai.md).

**Timer alerts off.** Timers work the same on the page; only the push is missing, so a timer that ends while the screen is off is noticed when the page comes back. Alerts are turned on per device in Settings › Alerts (`TimerAlerts`, `usePushAlerts`, `src/lib/push.ts`): the switch asks the browser for permission to notify, subscribes with the server's public key (`getPushPublicKey`), and sends the subscription to the server (`subscribePush`). Off unsubscribes the browser and makes the server forget the device and its alarms. Each time Settings › Alerts opens, the switch checks with the server that it still knows this device (`hasPushSubscription`); see "A device that has gone away" below.

**Leaving and coming back.** ✕ in the header goes back to the plain recipe page and keeps the session. The page's Start cooking then reads **Resume cooking**, and resuming takes the servings and choices the session began at if the address does not give them.

**A session left too long.** A session untouched for two days is not resumed quietly (`isStale`, `STALE_SESSION_MS`). The cooking page says when it was started and offers **Review it** or **Start again**; Start again begins a fresh session and clears the old one's ticks, timers and alarms (`clearCook`).

**Discard.** The review's **Discard** deletes the session and everything in it, without logging a cook. Like Save, it then clears the tab's ticks and timers and the timers' alarms on the server (`clearCook`).

**Another device.** A second phone or a laptop opening the same recipe with `?cooking` sees the same session: the changes, notes and conversation. It does not see the first phone's ticks or timers, which never left that tab. There is one session per recipe, so two people cooking the same recipe on two devices share it.

**Voice.** The assistant has a hands-free **Voice** (row 223), shown only where the browser can listen. One tap says "Listening.", then garnish listens for one thing said at a time in Australian English, asks it as if typed, reads the answer aloud and listens again, never while it speaks. Before speaking it tidies the text (`speakable`): *"Simmer for \*\*3–5 minutes\*\* at 180°C."* is read as *"Simmer for 3 to 5 minutes at 180 degrees."* "Stop", "okay that's all" and "say that again" are handled by voice itself rather than asked (`voiceCommand`). It stops on Stop, after five quiet minutes, on a refused microphone, or after four failures in a row, each time saying why. It is the browser's own speech (`SpeechRecognition`, `speechSynthesis`), so nothing is paid or configured; `src/lib/voice.ts` is the loop and `src/lib/useVoice.ts` binds it to the page. Since Voice belongs to the assistant, there is none without a model.

---

## 5. The screen kept on

The recipe page asks the browser for a **screen wake lock** the moment it is drawn and gives it up when you leave the page (`useWakeLock`, row 213), whether or not you are cooking: the household cooks from the page left open, often before the first tick. A browser always drops the lock when the tab is hidden, so the page asks again each time it becomes visible. A run of the controller against a fake browser:

```
request #1 → held=true
tab hidden: browser released → held=false
tab visible again: request #2 → held=true
page left: release #2 → held=false
```

Where the browser has no wake lock, or refuses one (a battery saver), nothing is shown and the screen dims as usual. The lock only stops the screen dimming on its own; pressing the power button still locks the phone, and that is the case the push in §3 ⑤ exists for.

---

## 6. What is kept where

| Thing | Where | A reload | A closed tab | A server restart | A restore from backup |
|---|---|---|---|---|---|
| Ticks | Tab's `sessionStorage`, `garnish.ticks.<recipe id>` | kept | **lost** | kept | kept |
| Timers | Tab's `sessionStorage`, `garnish.timers.<recipe id>` | kept, and caught up | **lost** | kept | kept |
| The cooking session: servings, choices, changes, notes, conversation | `cook_session`, one row per recipe | kept | kept | kept | **gone**: not in a backup, and replacing the recipes deletes it |
| Timer alarms | `timer_alarm`, one row per device and timer | kept | kept, so the push still comes | kept, and re-armed at boot | kept |
| Devices with alerts on | `push_subscription` | — | kept | kept | kept |
| The server's VAPID key pair | `push_vapid`, one row, made on first use, never replaced | — | — | kept | kept |
| The alarm clock's wait | Server memory | — | — | rebuilt from the table at boot | — |

Ticks and timers stay in the tab because they describe this pan on this stove. They do reach the server in two ways, though: the assistant is told what is ticked and what timers are running when you ask it, and a running timer's label and end time go to the server as an alarm when alerts are on. The session goes to the server because it has to outlast the tab and be readable on the device you review on. The push tables belong to the devices, not the household's recipes, so a restore leaves them alone.

---

## 7. What can go wrong

- **Permission refused.** If the browser was told not to allow notifications, Settings › Alerts shows a warning and the switch is disabled; it can only be undone in the browser's own settings. Timers still ring on the open page.
- **iPhone.** iOS offers push only to a site added to the home screen, so in a plain Safari tab Settings › Alerts says "Not available here" and suggests adding it first. Once added, the push is delivered to the service worker, not the page, so it arrives whether or not the app is still running.
- **The server is down when a timer ends.** The alarm stays in the table. At boot the server re-arms the clock (`alarms.arm()` in `src/server.ts`), and anything already due is sent at once, late. An alarm more than an hour past its end is dropped unsent: a "Timer done" for last night's pasta is noise (`STALE_MS`). The push service applies the same hour to a phone it cannot reach (`TTL`).
- **The server cannot reach the internet.** The push is a POST from garnish to Google's or Apple's push service, so the server needs outbound HTTPS. A failed send is not retried.
- **A device that has gone away.** If the push service answers 404 or 410, the subscription no longer exists, and the server forgets the device and its alarms. The browser may still hold the dead subscription, so the switch does not trust it: it asks the server (`hasPushSubscription`), and when the server does not know the device it drops the browser's copy and, if notification permission still stands, subscribes afresh without asking and tells the server; otherwise the switch reads off (`readPushState` in `src/lib/push.ts`). A timer started before that check meets the server's refusal and shows the "Timer alert not set" toast.
- **A new database.** A fresh `DATA_DIR` makes a new key pair, and every phone's subscription was made with the old public key. Turning alerts off and on, on each device, makes a subscription with the new key.
- **The model fails or is slow.** The chat shows the error and puts the question back in the box. At the review, the suggestions fall back to tonight's changes with a warning. Finishing never depends on the model.
- **Voice fails.** The browser's speech service may be unreachable (Chrome sends speech to Google; Brave, Arc and Chromium cannot), and the message names the browser's own reason: *"Voice couldn't reach the browser's speech service (the browser said: network)…"*. Typing still works.

---

## 8. Limits

- Ticks and timers are per tab. A second tab, a second device, or a home-screen app the phone has shut starts with none, though the session is still there.
- One session per recipe. Starting again replaces it; there is no history of past sessions beyond the cook log.
- A timer is only what the step's text says. "3 m" is not read as minutes, and a step with no time written in it has no chip.
- The assistant sees the last twelve turns of the conversation, offers at most three changes per answer, and the review at most six suggestions from the model (plus any taken change the model left out).
- An amount change needs an amount: a line with no quantity ("salt, to taste") can be swapped or left out but not given a new amount.
- A timer's label is its step's whole text, and the server cuts it rather than refusing it: to 500 characters for an alarm and to 200 for each running timer the assistant is told about, ending in "…" (`clip` in `src/lib/names.ts`). A notification shows far less than 500 anyway.
- Push needs the service worker, so it does not work under the development server.

---

## 9. Map of the code

```
src/domain/recipes/pages/RecipePage.tsx        the page, cooking or not: session, wake lock, Now, the two cooking layouts
src/domain/recipes/pages/ReviewPage.tsx        "How did it go?": Made this, suggested changes, Save, Discard
src/domain/recipes/routes/recipeIndex.ts       ?cooking in the search, fullscreen, the session in the loader
src/domain/recipes/routes/review.ts            the review's loader: the session and tonight's changes as suggestions

src/domain/recipes/components/cooking/
  CookingHeader.tsx                            the one header line: ✕, the name, Cooking, the servings; Finish on a desktop
  mobile/PhoneCooking.tsx, desktop/CookingSpread.tsx   the two cooking layouts
  CookingContext.tsx                           the Now step, tonight's marks, the timer-again note
  useCookingSession.ts                         begins a session when cooking has none
  CookingAssistant.tsx                         the chat, Use tonight / Put back, Voice and its commands
  CookingNotes.tsx                             Note, without a model
  TonightMark.tsx, SuggestionCard.tsx          a changed row; one suggestion in the review
src/domain/recipes/components/recipe/
  StepCard.tsx, TimerChip.tsx, TimerStrip.tsx  chips under a step, the strip of running timers
  IngredientRow.tsx                            the tick box and the tonight mark
  saveCook.ts                                  log a cook (CookPhotoError), then clearCook: ticks, timers, alarms

src/domain/recipes/cooking/                    the session's rules, no React and no database
  session.ts                                   the session and the five kinds of adjustment (zod)
  adjust.ts                                    the recipe with tonight's changes drawn in
  assistant.ts                                 the assistant's question and the check on its answer
  suggest.ts                                   the review's question and the check on its answer
  review.ts                                    defaults, before/after, the kept changes written into the recipe
src/domain/recipes/recipe/durations.ts         durations found in step text

src/lib/ticks.ts, useTicks.ts                  ticks in sessionStorage
src/lib/timers.ts, useTimers.ts                timers in sessionStorage, the one-second tick, syncAlarm, clearTimersNow
src/lib/push.ts, usePushAlerts.ts              turning alerts on and off in the browser
src/lib/useWakeLock.ts                         the wake lock
src/lib/voice.ts, useVoice.ts                  the hands-free loop

src/api/rpc/cooking.ts                         get, start, adjust, unadjust, note, discard, finish
src/api/rpc/cookingAssistant.ts                askCooking, suggestCooking
src/api/rpc/push.ts                            the public key, subscribe, hasPushSubscription, unsubscribe, set and clear an alarm
src/server/ai/cooking.ts                       runAssistant, runSuggestions (see ai.md)
src/server/push/alarms.ts                      the alarm clock
src/server/push/send.ts, vapid.ts              one push; the key pair and its contact
src/sw/push.ts, src/sw/worker.ts               the payload; showing it and handling the tap

src/db/models/cooking/                         cook_session (032_cook_session.sql)
src/db/models/push/                            push_vapid, push_subscription, timer_alarm (015_push.sql)
src/app/features/settings/components/TimerAlerts.tsx   Settings › Alerts
```

Most of this is written as plain functions over injected pieces (a storage, a clock, a fetch, a browser's wake lock or speech API), which is why the examples above could be produced in a test with no browser, no phone and no push service.

---

## Glossary

| Term | Meaning |
|---|---|
| **Cooking session** | The server's record of one recipe being cooked: starting servings and choices, adjustments, notes and the conversation. Ended by the review's Save or Discard. |
| **Adjustment** | One change for tonight: an amount, a swap, a line left out, a step's words, or a tip. Drawn on the page, written to the recipe only if kept at the review. |
| **Now** | The first step not ticked off. |
| **Alarm** | A timer's end time held by the server for one device, so it can send a push at zero. |
| **Push subscription** | A browser's address at its push service, plus the keys a push is encrypted to. One per device with alerts on. |
| **VAPID** | The key pair that signs garnish's pushes, so a push service knows they come from the server the phone subscribed to. |
| **Wake lock** | A browser's promise not to dim the screen while a page holds it. |
