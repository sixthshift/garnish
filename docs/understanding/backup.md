# Backup, restore and export

On Saturday morning you download a backup. Among its 40 recipes are the Anzac biscuits. On Sunday someone imports a lemon tart, and on Tuesday someone deletes the Anzac biscuits by mistake. On Wednesday you restore Saturday's file.

The Anzac biscuits come back, and the lemon tart is gone. A restore puts the whole household back as it was when the backup was taken. It never merges the file with what Garnish holds now, so anything added since disappears and anything deleted since returns.

Exporting one recipe is a different thing. An export is a readable copy of a single recipe that Garnish never reads back. Backup and restore are the whole household; an export is one recipe, and an [import](import.md) only ever adds.

## What goes into the file?

Everything the household made: recipes with their photos and step photos, ingredients, units, aisles and tags, the cook log and its photos, the meal plan, the shopping list, the notebook and the planner's rules. A recipe goes in whole, a step in the house style with its lines, heats, times and notes, and the recipe's equipment and keeping with it.

Every row keeps the id the database gave it, and everything that refers to another row refers to it by that id. That is how a restore puts every link back exactly. The Anzac biscuits' photo, the cook logged against them and Saturday's plan entry for them all point at the recipe again afterwards. Values Garnish can work out again aren't stored. A recipe's last-made date isn't in the file; the restore works it out from the cook log.

If a photo's file has gone missing from the server, the backup records no photo for that row, lists it in `missing-images.txt` inside the zip, and Settings shows a warning. The backup is still a whole backup of everything else.

Some things stay out because they belong to the server or to a device rather than to the household. A restore leaves most of them alone: connected assistants, the AI provider's key and the models chosen in Settings › AI model, phones with timer alerts on, Diagnostics and the **Plan automatically** setting all stay as they were. Two are emptied instead. A cook in progress and a suggested week not yet added are dropped, because each refers to recipes that the restore may have removed or changed. A restyled recipe is backed up with its steps as they stand, not the author's version kept beside them, so after a restore it has no original to offer back. The [backup reference](../reference/backup.md#what-a-backup-leaves-out) has the full list.

The file describes recipes, ingredients and plans rather than the database's tables, so a backup taken before an update still restores after it. Something added to the format since an older backup was made restores empty. Something Garnish no longer has is left behind: an older backup may hold the household's house style statements, and the confirm sheet says they are not restored because the house style is now built in. Recipes in such a backup restore as they were, with every step in words. Garnish refuses a backup made by a newer version than its own, and says so.

## What happens when you choose a file?

Choosing a file sends it to the server to be checked. Nothing is written. The check looks at the file in stages and stops at the first that fails: whether it is a Garnish backup at all, whether every field is well formed, whether everything one row refers to is in the file, and whether every photo it names is in the zip. Because it stops early, fixing one problem can reveal the next. A file with a negative quantity and a plan entry naming a missing recipe reports only the quantity until that is fixed. The messages are listed in the [reference](../reference/backup.md#refusals).

A file that passes opens the confirm sheet. It shows the date the backup was taken and, for each kind of thing, how many there are now and how many there would be. It shows counts, not names. For Wednesday's restore it says `40 recipes become 40`, because the tart added one and the deletion took one away. The count alone can't tell you that the tart will go and the biscuits come back, so choose a backup by the date it was taken.

The same check runs again from scratch when you press **Restore**, so a file that would fail never reaches the database.

## Why can a restore be undone?

Before it changes anything, Garnish copies the database as it stands into the `backups` folder inside the data folder (the folder on the server that holds the database and the photos), and moves the current photos beside that copy. Only then does it replace the household's data. That copy is how a restore is undone. It is a database file rather than a backup zip, so it can't be chosen in Settings: it goes back by hand, with Garnish stopped, and the copy of the photos goes back with it. The [backup guide](../guides/backup.md#undo-a-restore) has the steps.

Undoing loses whatever the household added after the restore, for the same reason a restore loses what was added after the backup. Garnish keeps copies from only the most recent restores and deletes older ones ([how many](../reference/backup.md#files-in-backups)).

## Why does the order matter?

The database names each photo by its file, so the database and the photos folder have to change together. Garnish writes the backup's photos to a folder of their own first, then moves the old photos aside, replaces every household table in one step that either happens completely or not at all, and finally moves the new photos into place.

If anything goes wrong before the tables are replaced, Garnish moves the old photos back and the household is as it was. The copy it took stays in `backups`. The check is meant to make this impossible, so treat it as a bug.

If the server itself stops in the middle, Garnish can't tidy up. A server stopped between moving the old photos aside and moving the new ones in starts again with no photos at all. Every recipe shows without its picture, but nothing is lost: one set of photos is beside the copy and the other is in the folder the restore was filling. The [backup guide](../guides/backup.md#a-restore-was-interrupted) explains how to tell which state you're in and put the right photos back.

## What happens on the other devices?

Suppose that on Wednesday a phone was in the car. On the way home someone ticked lemons on the shopping list and edited one of the household's notes, with no connection. The phone is still holding both changes when the restore happens.

A restore wipes and replaces all the household's data, and that includes what is waiting on phones. It can't reach into the phone, so the phone notices for itself. Every restore adds one to a counter on the server, and each phone remembers the number it last saw. When the phone opens **Shopping** or **Notebook** again, and before it sends anything it was holding, it compares the two. The number has changed, so it throws the waiting changes away and says so: **The list was restored from a backup, so the changes waiting on this device were dropped**, or the same for the notebook. If the lemons still need ticking or the note still needs changing, do it again.

A page that was already open during the restore still holds the old number, so a change made there afterwards, while it is still waiting to be sent, is thrown away with the rest. The device that ran the restore empties its own waiting changes without a message.

Throwing everything away keeps the result easy to predict: after a restore the household is exactly what the backup held, and no phone can lay an old change over it.

A cook in progress ends. If someone had been cooking the lemon tart when you pressed **Restore**, its session is deleted with everything else, and its notes and adjustments are lost. The confirm sheet says so before you press **Restore**.

A connected assistant stays connected, Settings › Assistants shows the same pairing code, and phones with timer alerts keep them, because those belong to the server.

## Is a recipe an assistant deletes covered by a backup?

Usually, but not always. When an assistant connected through [MCP](mcp.md) deletes a recipe, Garnish first takes a full backup into the `backups` folder. It takes at most one every ten minutes. It remembers when it last took one only while it runs, so the first delete after a restart always takes one.

The ten-minute window leaves a gap. Say an assistant deleted the Anzac biscuits at 10:00, which took a backup. At 10:03 it imports a pumpkin soup, and at 10:06 it deletes that. No new backup is taken at 10:06, and the 10:00 backup was taken before the soup existed, so nothing holds it. The same goes for a recipe edited after 10:00 and deleted inside the window: the backup holds the version from before the edit. The assistant is told only that the delete was "covered by the backup taken in the last ten minutes".

Restoring one of these backups also rewinds everything else to that moment. The file sits on the server, and **Choose backup…** in Settings reads only a file on your own device, so it has to be copied off or restored from the server's command line ([how](../guides/backup.md#a-recipe-was-deleted)). Removing a shopping line or a plan entry takes no backup.

## Why can't Garnish read its own export back?

An export is a copy for reading or sharing elsewhere. The recipe's ⋯ menu offers JSON and Cooklang. Neither is a restore format, and the household's way back is a backup.

The JSON export is the recipe as the editor saves it. Each line carries its whole unit and ingredient, so the file stands on its own. A step in the house style is there as its boxes, with no sentences beside them, so this isn't the copy to read. Use the Cooklang file for that. The photo appears as the address that serves it, not the image itself.

The Cooklang file is the smaller copy. Garnish borrows ideas from Cooklang but doesn't store recipes in its format, so this is a way out, not a way in. Cooklang writes each ingredient inside the step that uses it, so Garnish writes it where the step names its ingredient. A step in the house style becomes sentences, with its warnings and notes on lines of their own after it. An ingredient's preparation note, its alternatives, the photo, rating, favourite, facets and yield have nowhere to go and are left out. Use the JSON when the whole recipe matters. The [reference](../reference/backup.md#export) lists exactly what each format writes.

Bringing recipes in from Mealie or Tandoor is an [import](import.md), which adds and never removes.

Design · [What belongs to the household?](../design/household-data.md) · [Checks for contributors](../development/checks.md#backup-and-restore)
