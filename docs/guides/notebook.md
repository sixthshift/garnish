# Can the household see my note?

Use this page when a note you wrote on one phone doesn't show on another device, or shows different words from the ones you typed.

A note appears on your phone as soon as you add it, even before it reaches Garnish. To check that it reached Garnish, open **Notebook** on another connected device in the household and look for the same words. Refresh that device if the page was already open.

## Check that a note arrived

Open **Notebook**, type `Try dry-brining the chicken` in **New note** and press **Add note**. Tap the note to edit it, add `on Sunday` and press **Save note**. On the second device, look for the full sentence.

## A note shows only on my phone

The phone hasn't sent it yet. **1 change waiting** under the notes means the phone is holding work to send. If you added a note and then edited it while the phone was offline, the count stays at one, because the latest wording replaces the earlier wording for that note.

To send it:

1. Reconnect the phone to the household network.
2. Open **Notebook** on that phone and keep it on screen. Jotting another note from **Plan, add or find** also sends what is waiting.
3. Look for the words on the second device. The badge can disappear while the last change is still on its way, so trust the second device rather than the badge.

The waiting change is kept in the browser's storage, so it survives closing the app. If that storage is full or blocked, it lasts only as long as the page stays open. A [household backup](backup.md) includes only notes that reached Garnish, never a change still waiting on a phone.

## Someone else's wording replaced mine

Suppose the phone adds “on Sunday” at 10:03 while offline. At 10:05 someone on a laptop adds “on Monday” instead. When the phone reconnects at 10:10, the household sees “on Monday”. Garnish keeps the edit made last, by the time each device put on it, not the edit that arrived last. If the two devices' clocks disagree, the result can surprise you. Type your wording again if it matters.

This rule applies only while the note exists. Once a note is deleted, a waiting edit that arrives afterwards puts it back. To reverse a deletion yourself, press **Undo** when it appears.

## A note disappeared after a restore

A [restore](backup.md#restore) wipes the notebook and puts it back as it was in the backup, so notes added since are gone. It wipes the changes waiting on every phone too. The next time a phone opens **Notebook**, or jots a note from **Plan, add or find**, it throws away whatever was waiting and says **The notebook was restored from a backup, so the changes waiting on this device were dropped**. If **Notebook** was already open on a phone during the restore, the first note you add or edit there afterwards goes the same way, with the same message. If a note mattered, type it again.

Version 1.13.3 and earlier send waiting changes instead, so an old edit can overwrite a restored note or bring back one the backup didn't have; the [backup guide](backup.md#restore) says what to do before restoring on those versions.

[How Garnish runs](../design/runtime.md#the-notebooks-queue) explains how the phone keeps and sends the notebook's changes. Exact messages and limits are in the [notebook reference](../reference/notebook.md).
