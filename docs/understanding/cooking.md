# Cooking from a recipe

At 6:40 pm you start the 20-minute simmer on a chilli con carne, lock the phone and put it in your pocket. A locked phone's browser freezes the page, so the timer on the page can't ring. What wakes the phone at 7:00 is a push notification from Garnish's server, which heard about the timer when you started it. If this device has timer alerts turned on, you hear the timer from your pocket. If it hasn't, or the server never heard about the timer, you find out only when you unlock the phone and the page catches up.

That split, between what the open page does and what the server does, runs through the rest of cooking. What you've ticked and the timers you've started belong to this pan on this stove, so they stay in the browser tab. Changes for tonight, such as less chilli or a longer simmer, go to the server, so a reload, another device and the review afterwards all see them. None of those changes reaches the recipe until you choose **Keep in recipe** after cooking.

The chilli is for four:

```text
500 g beef mince · 1 brown onion, finely diced · 2 long red chilli, finely chopped · 400 g kidney beans, drained

1. Brown the beef mince in a large pan over high heat, about 5-6 minutes.
2. Add the onion and chilli and cook for 3 minutes, until soft.
3. Add the kidney beans, bring to the boil, then simmer for 20 minutes, stirring now and then, until thick.
```

## Where does a timer come from?

Timers aren't stored with a recipe. As Garnish draws each step, it looks for durations in the text and puts a button under the step for each one. Step 1 gets **5-6 minutes**, which starts the lower figure, step 2 gets **3 minutes**, and step 3 gets **20 minutes**. It also reads "1 hour 30 minutes", "1½ hours" and "10 to 15 mins". It ignores a bare "m", because "cook 3 m" is as likely to mean metres. A step with no time written in it gets no button, and a step that gives the same length twice gets one. In a step in the house style, the times in its lines and warnings get buttons. A time in a tip or another note doesn't, because it is rarely one to count down.

Pressing **20 minutes** writes the timer into the tab's storage. What's stored is the moment it ends, not a count, and once a second, while any timer runs, the page compares the clock with that moment and redraws. That's why a page the phone put to sleep shows the right time as soon as it wakes. Pausing keeps the time left and drops the end time. Pressing the button again acts on the same timer: a running one pauses, a paused one resumes, and only a finished one starts again, so a stray tap never throws away time. A timer is named after the step and the words it came from, so after a reload the same button finds its timer.

## Why does the server have to send the alert?

When you lock the phone at 6:40, the browser freezes the page and the once-a-second check stops. Chrome also slows a hidden tab's timers to about once a minute. Anything scheduled on the page would ring late or not at all, which is why timer alerts come from the server.

If this device has alerts on (Settings › Alerts), starting the timer also tells the server "this device, this timer, ends at 7:00 pm". Pausing or dismissing it takes that back. The server keeps one wait, set for whichever timer on any device ends soonest. At 7:00 it sends the push and sets the wait for the next timer. With no timers waiting, nothing runs.

The push goes from the Garnish server to the push service of the phone's browser (Google's for Chrome, Apple's for Safari), which delivers it to the phone. Nothing comes into Garnish from the internet, but the server does need to make outgoing HTTPS connections. The message is encrypted to keys only that phone holds, and signed so the push service knows it comes from the server the phone signed up with. On the phone, the service worker, a small background script the browser keeps for Garnish, shows **Timer done** with the step's text. Tapping it opens the cooking page the timer came from. A timer restarted and finished again replaces its old notification.

When you unlock the phone, the page sees it's past 7:00, marks the timer done, and shows and buzzes its own "Timer done" as well. With the app open at zero, you get both.

The alert is less reliable than the page's own timer. It fails in these ways:

- Alerts are per device. A phone that never turned them on, or a browser that refused notification permission, tells the server nothing, and its timers ring only on the open page. Turning alerts on is in [Use Garnish on your phone](../getting-started/phone.md#get-alerts-with-the-screen-off). On an iPhone, alerts work only once Garnish has been added to the home screen.
- The server didn't hear about the timer. If telling the server fails, or the server no longer knows this device, the page shows **Timer alert not set** once per page load, and the timer keeps running. For a device the server has forgotten, open Settings › Alerts: if notification permission still stands, it signs the device up again by itself. Otherwise the switch reads off; turn it back on.
- The server was down at 7:00. The end time is stored in the database, so a restarted server sends anything due straight away, late. A timer more than an hour past its end is dropped unsent, and the push service also gives up on a phone it can't reach after an hour.
- The push isn't retried. If the push service refuses it, Garnish doesn't try again. If the service says the device has gone for good, Garnish forgets the device.
- The database is new. The signing keys live in the database, so after starting with a fresh data folder, every phone's alerts were set up with the old key. Turn alerts off and on again on each device.

The exact values (the one-hour limit, how long a label can be, the notification's fields) are in [reference › PWA](../reference/pwa.md#push-notifications).

## What survives a reload, a closed tab or another phone?

| | A reload | A closed tab or a shut home-screen app | Another device |
|---|---|---|---|
| Ticks and the **Now** step | kept | lost | not seen |
| Timers on the page | kept, and caught up | lost | not seen |
| The timer's alert on the server | kept | kept: the push still comes | — |
| Tonight's changes, notes and the conversation with the assistant | kept | kept | seen |

Ticks and timers stay in the tab because they describe one cook at one stove. Each tick is stored only in the browser's storage for that tab, and the step marked **Now** is the first one you haven't ticked. Tonight's changes are kept on the server in a cooking session, one per recipe, because they have to outlast the tab and the review may happen on another device. A second phone or a laptop opening the same recipe to cook sees the same session, so two people cooking it share one.

The session isn't the household's data. A [backup](../guides/backup.md) leaves it out, and a restore ends it. ✕ in the cooking header goes back to the recipe and keeps the session, and the recipe then offers **Resume cooking**. A session nobody has touched for two days isn't resumed quietly: the page says when it was started and offers **Review it** or **Start again**.

## What happens without a connection?

Pages already open keep working, but nothing new loads; [What the phone keeps](pwa.md#what-the-phone-keeps) explains why. While you cook, that means:

- Ticks and the timers on the page keep working. They live in the tab and need nothing from the server.
- The timer's alert isn't set. Starting a timer with no connection shows **Timer alert not set**, and nothing will wake a locked phone at zero. Keep the screen on, or reconnect and start the timer again.
- Starting to cook needs the server, because it opens the session. Without it you see **Could not start cooking**.
- **Ask**, **Use tonight**, **Put back** and notes all need the server. A question that fails stays in the box with the error under it, so you can send it again once you're back online.
- Finishing needs the server. The review is another page that reads the session, and **Save** and **Discard** write to the server. Nothing queues for later, unlike shopping-list ticks and notebook changes.

So press **Start cooking** while you're still on the home network, and avoid reloading.

## What does the assistant change?

With a model set up for cooking (Settings › AI model), the phone's bar offers **Ask**, and the desktop has the assistant in a third column. Without one, the page offers **Note** instead: a box for things to remember, and a list of what has been noted and changed so far.

Suppose that during step 2 you ask, "Can you halve the chilli? The kids are eating." The page sends the question with what only it knows: the servings on screen, what's ticked, the step marked **Now** and how long each running timer has left. The server builds the recipe as the page shows it and asks the model once, with a 30-second limit. What the model is told, and how its answer is checked, is in [AI](ai.md).

The answer can offer up to three adjustments. An adjustment is an amount, a swap to another ingredient, a line left out, new words for a step, or a tip on a step. Garnish checks each one against the recipe and drops any that names a line the recipe doesn't have. Nothing changes until you press **Use tonight** under the offer. Then the chilli line reads 1 long red chilli, marked as tonight's, with the old amount struck through underneath, and **Put back** undoes it. Each line holds one adjustment, so a second change to the chilli replaces the first. Amounts are stored at the recipe's own servings: an offer of 2 on a page scaled to eight is stored as 1, so it still looks right after you change the servings.

Two other things go into the session as notes for the review. One is anything you tell the assistant about how it went ("too salty"), or type into **Note**. The other comes from the timer. Say the chilli is still thin at 7:00 and you press the finished **20 minutes** again. Restarting a finished timer while cooking is taken as a sign the step needed longer, so Garnish notes that step 3's 20 minutes ran twice.

## What does Finish keep?

**Finish** opens **How did it go?** The top half logs the cook, as **Made this** does: the rating, the date, the servings and an optional comment and photo. How that log is kept is in [The cook log and photos](timeline.md). Below it is one card for each change from tonight, showing before and after. Each card offers **Keep in recipe** or **Just this time**, and a swap can also become an alternative on its line.

Where a kept change goes depends on the step. In a step in the house style, a tip becomes a note under the step's last line, tonight and in the recipe. New words for the step replace its lines, so the step is in words from then on, and any tips and other notes it had move to its supporting line. A warning was one of the lines, so it stays only if the new words say it. In a step in words, a tip joins the supporting line and new words replace the text. A step that lost its lines this way gets them back when the recipe is restyled ([House style and restyle](restyle.md#when-a-step-goes-back-to-words)).

Each card starts with a sensible choice. A new amount, new step words or a tip start as Keep in recipe. A swap or a left-out line starts as Just this time, because that usually means something was missing from the cupboard. The halved chilli would start as Keep. If you set it to Just this time because it was only for the kids, the comment box then starts with "Just this time: Chilli → 1." and any notes, ready to edit.

With a model, the review also asks it once more, with the whole evening, what the recipe itself should change. It might suggest "simmer for 30 minutes" in step 3, because the timer ran twice. **Save** waits for that answer. If the model leaves out a change you used tonight, the change is added back with its usual starting choice, so nothing you did goes missing. If the model fails, you get tonight's changes with a warning. Without a model, tonight's changes are all you get. Finishing never depends on the model.

Save does three things in order:

1. It logs the cook. Then it clears this tab's ticks and timers, and the alerts waiting on the server, so nothing rings for a dinner already eaten.
2. It saves the rating if it changed.
3. It writes the changes marked Keep in recipe (and alternatives) into the recipe, through the same checks as the editor's Save, then ends the session.

If a later step fails, pressing Save again doesn't log the cook a second time. If the cook is logged but its photo doesn't upload, Save tries the photo again on the same entry. **Discard** ends the session and clears the ticks, timers and alerts without logging anything.

## Why does the screen stay on?

The recipe page asks the browser to keep the screen on whenever it is open, cooking or not, because the household cooks from a page left open, often before ticking anything. The browser lets go of that hold whenever the tab is hidden, so the page asks again each time it comes back. Where the browser can't, or a battery saver refuses, nothing is shown and the screen dims as usual. The hold only stops the screen dimming by itself. The power button still locks the phone, and a locked phone is what the server's alert is for.

## Talking to the assistant

Where the browser can listen, the assistant also offers **Voice**. One tap and Garnish says "Listening.", hears one thing at a time in Australian English, asks it as if you'd typed it, reads the answer aloud and listens again. It never listens while it's speaking. Voice handles "Stop", "that's all" and "say that again" itself rather than sending them to the model. It stops when you say Stop, after five quiet minutes, if the microphone is refused, or after four failures in a row, and says why each time. It uses the browser's own speech, so it costs nothing and needs no setup, but some browsers can't reach a speech service (Chrome sends speech to Google; Brave, Arc and Chromium can't). Voice is part of the assistant, so without a model there is no Voice.

[Checks for contributors](../development/checks.md#cooking)
