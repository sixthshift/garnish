# The phone app: offline, updates and alerts

Installing Garnish on a phone gives it a home-screen icon, a full-screen window without the browser's address bar, a place in Android's share sheet, and a way for the server to wake the phone with a notification: a timer that has finished, or next week's suggested plan. Every page still comes from the household's server, as it does in a browser tab.

That second fact decides what a phone can do without a connection. Garnish stores no copy of the household's recipes, plan or shopping list on the phone. A phone that loses the Wi-Fi can show what it already has open, and can keep a few kinds of change until the connection is back. It can't open anything new.

Take one phone that spends an evening cooking a red lentil dal with a ten-minute simmer, loses the Wi-Fi halfway, and hears the timer ring with the screen off. A new version arrives the next morning. To set a phone up, see [Use Garnish on your phone](../getting-started/phone.md).

## What the phone keeps

| What | Where on the phone | How long |
|---|---|---|
| The pages you've opened since the app started, up to 50 | Memory | Until a reload, or until the app is closed or the phone drops it |
| Shopping-list and notebook changes made without a connection | The browser's storage | Until they're sent, or dropped after a restore |
| A recipe edit you haven't saved | The browser's storage | Until you save it or press **Discard** |
| Preferences: the theme, the desktop recipe list as grid or list, ingredients as parts or one list, how many Plan the week cooks for | The browser's storage | Until you change them |
| Cooking ticks and timers | This tab only | Until the tab closes, or the cook is saved or discarded |

Everything else is read from the server when a page opens. Four things follow for a household:

- Open what you'll need while you're still connected. In the shop or at the stove, a page you haven't opened since the app started can't be shown. Opening Garnish fresh with no connection shows the browser's own offline page.
- Don't reload with no connection. A reload empties the memory, so even the recipe you were reading is gone until the connection returns.
- Waiting changes and unsaved edits live only on that phone. Another device can't see them, a [backup](../guides/backup.md) can't include them, and clearing the browser's data for Garnish deletes them.
- After a restore, waiting changes are dropped, because they were made to lines and notes the restore may have replaced. The phone says so. [How Garnish runs](../design/runtime.md#what-if-the-household-restored-a-backup-meanwhile) explains how it can tell.

The exact limits are in [reference › PWA](../reference/pwa.md#offline).

## What does installing change?

A website becomes installable by publishing a **manifest**, a small file that gives its name, icons and colours. Garnish's asks to open without the browser's address bar and offers Garnish as a place to share a web page to. iPhones read a few Apple-specific settings in the page instead. The values are in [reference › PWA](../reference/pwa.md#install).

The page also registers a **service worker**. That is a small script the browser keeps for a site and can run with no page open. A service worker can sit between the page and the network and answer from copies it keeps. Garnish's doesn't. It keeps no copies and answers no requests, so every request goes to the server as if there were no worker. It exists so the phone has something of Garnish's to wake when a notification arrives. When a newer worker installs, it takes over at once and deletes anything an older Garnish worker had saved.

The worker registers only on a secure address: HTTPS, or `localhost` on the computer running Garnish. A phone that opens Garnish over plain HTTP on the home network gets no worker and so no notifications. Everything else works.

The browser's ordinary cache still keeps Garnish's code files between visits, because each build gives them new names and the server marks them as never changing. That saves downloads. It doesn't make anything work offline.

## What happens when the Wi-Fi drops?

The dal is open on the phone, on step three. The Wi-Fi drops.

- A thin strip grows along the top of the tab bar. The round button in the middle of the tab bar rises through the strip and splits it in two: **Offline** to its left, **Ticks and notes are kept** to its right. A page with no tab bar, such as the recipe editor, shows the strip alone, reading **Offline · Saving waits for the connection**. On a desktop, a pill beside Settings says **Offline**. When the connection returns, the strip says **Back online** for three seconds and goes.
- The recipe stays on the screen. It was read when the page opened, and nothing takes it away.
- Going to the shopping list and back to the dal works, as long as both were opened since the app started. Each page's last load is kept in memory and shown again when the network fails. When the connection returns, such a page reads afresh by itself.
- A page not opened since the app started fills with a cloud struck through and **This page needs a connection**, with **Retry**, and **Go back** when there's somewhere to go back to. It loads by itself when the connection returns. The same happens on the first visit to a screen whose code the phone hasn't downloaded yet.
- Ticking the shopping list or adding a note still works. The change waits on the phone and is sent when the connection returns. [How Garnish runs](../design/runtime.md#what-happens-to-a-tick-with-no-connection) follows one tick through the queue.
- Saving a recipe edit waits. **Save** is disabled until the connection is back.

The phone knows it's offline only from what the browser says. Nothing is sent to check. The browser is reliable when it says offline. On a Wi-Fi network that carries nothing, though, it can still say online. Then the strip shows nothing and a request simply fails: a page says **Can't reach garnish**, and a shopping tick is kept on the phone after its send fails.

A reload, or opening Garnish from scratch, forgets every remembered page ([What the phone keeps](#what-the-phone-keeps)).

## What happens when a new version is deployed?

The next morning a new version is [pulled onto the server](../design/shipping.md). The phone has nothing to update. Each time a page loads, the server sends the app's frame: a small document that names the code files of the build the server is running. So the next page load is the new version. There's no update notice and no update check.

A page left open overnight is different. It's still running the old build, and moving between screens doesn't load a new page, so it carries on. Each build gives its code files new names. The first time the open page reaches for a piece it hasn't loaded yet, such as a screen never opened or a library chapter, that file is gone. Garnish answers by reloading the page onto the new build. It doesn't reload in three cases:

- The phone is offline. The server couldn't send the new build either, so the page says it needs a connection.
- It already reloaded in the last ten seconds. A second failure that soon isn't a deploy. Reloading again would loop, so the error is shown.
- The browser won't let the tab store anything. Without somewhere to note the last reload, the page can't tell a deploy from a loop, so it never reloads.

Until that reload happens, an open page can also fail when it asks the server to do something whose code changed in the new version. Reloading the page fixes it.

Most releases don't change the service worker, and the browser installs a new one only when it has changed.

## How does a notification reach a phone with the screen off?

A phone stops running a page soon after its screen goes off, so the page's own timer can't ring. The server sends a push notification instead. [Why does the server have to send the alert?](cooking.md#why-does-the-server-have-to-send-the-alert) follows the dal's timer from start to ring. What the phone itself does is below.

### Turning alerts on

In Settings › Alerts, **Timer alerts on this device** asks for permission to show notifications. Then the browser asks its **push service** for a **subscription**. A push service is Apple's or Google's server for delivering notifications. A subscription is an address there that reaches this one phone, with keys to encrypt messages to it. The subscription is made against a key pair the Garnish server creates once and keeps in its database. The page sends the subscription to the server. Each time the switch is shown, it checks that the server still knows this phone. If the server doesn't and permission still stands, the switch subscribes again without asking.

### At zero

The server sends an encrypted message through the push service, which wakes the phone. The phone starts Garnish's service worker, even with no page open, and the worker shows the notification: **Timer done**, with the timer's label, here "Simmer until the lentils are soft, about 10 minutes". Starting the same timer again replaces its notification rather than stacking a second one.

Tapping the notification focuses a Garnish window already on the dal. Failing that, it sends any open Garnish window there, or opens a new one.

### The planned week

The same path carries one other notification. When the household has turned on **Plan next week on its own** in Settings › Planner, the server plans the following week at the chosen hour. It then sends **Next week is planned** to every device whose **Timer alerts on this device** switch is on. Tapping it opens the suggested week.

## What differs between phones?

- On an iPhone or iPad, notifications work only once Garnish is on the home screen (iOS 16.4 and later). In a Safari tab, the Alerts switch says **Not available here**. iOS doesn't let a web app join the share sheet, so on an iPhone the **Save to Garnish** bookmark is the way to send a page in ([Importing a recipe](import.md)).
- On Android, Chrome supports installing, sharing to Garnish and notifications, in a tab or installed. Sharing a page opens New recipe with its address filled in.
- On a desktop, Chrome and Edge offer **Install** and open Garnish in its own window. A desktop doesn't freeze a background tab the way a phone does, so the page's own timer usually rings anyway.
- Several tabs or windows share one service worker. Each loads from the server, and each reloads itself after a deploy when it next needs a file it hasn't got.

## What can go wrong with alerts?

A server that was down when a timer ended is covered in [Cooking](cooking.md#why-does-the-server-have-to-send-the-alert). The rest are about the phone and the push service.

| What happens | Why |
|---|---|
| The push service reports a phone's subscription gone, as after uninstalling Garnish or clearing its data | The server deletes the subscription. If the phone still holds it, the next timer started there says **Timer alert not set**. Opening Settings › Alerts on that phone subscribes it again. |
| Notifications were blocked in the phone's settings | The switch says so. Only the browser's settings can undo it. |
| The data folder was replaced with a new one | The server makes a new key pair and knows no devices. Each device's timers say **Timer alert not set** until Settings › Alerts is opened on it, which subscribes it again against the new keys. |
| The server can't reach the internet | Notifications go out through Apple's or Google's servers, so only an open page's own timer rings. |

A restore leaves alerts alone. Subscriptions, alarms and the key pair aren't part of a backup.

Design · [What belongs to the household?](../design/household-data.md) · [Checks for contributors](../development/checks.md#phone-app)
