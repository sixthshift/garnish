# Back up and restore

A backup is the whole household in one zip file. Restoring one puts Garnish back exactly as it was when the file was made. Anything added since is gone, anything edited since goes back to its old wording, and anything deleted since comes back. Garnish doesn't merge the two. It keeps a copy of what it replaced, so a wrong restore can be [undone](#undo-a-restore).

Garnish doesn't take backups on a schedule. Download one yourself, keep it on another machine, and take a fresh one before you update or restore.

Run the commands below on the computer running Garnish, in the folder that holds `docker-compose.yml`. They use the [default port](../getting-started/install.md), 9988.

## Where your data lives

The database and every photo live in one folder: `data/` beside `docker-compose.yml`, or wherever `GARNISH_DATA_DIR` points. On Unraid, for example, `GARNISH_DATA_DIR=/mnt/user/appdata/garnish` puts it where the appdata backups already look. `docker compose down` leaves the folder alone, and so does replacing the container.

## Backup

Open **Settings › Backup** and press **Download backup**. Your browser saves a file named like `garnish-backup-20261220-071500.zip`. The time in the name is UTC, not local time.

From the command line, this does the same:

```bash
curl -fo garnish-backup.zip http://localhost:9988/api/backup.zip
```

The backup holds everything the household made: recipes and their photos, ingredients, units, aisles and tags, the cook log, the meal plan, the shopping list, the notebook and the planner's rules. It leaves out the server's settings, which a restore keeps: the AI provider's key and the models chosen, assistants connected through MCP, timer alerts and Diagnostics. It also leaves out work in progress, which a restore empties: a cook in progress and a suggested week not yet added. A restyled recipe is backed up with its steps as they stand, so after a restore it no longer offers its original steps back. A backup taken when Garnish still had house style statements restores without them, and the confirm sheet says so. The [backup reference](../reference/backup.md#what-a-backup-leaves-out) has the full list.

If a photo's file has gone missing from the data folder, the backup leaves that photo out and carries on. Settings says **Backed up, but … missing**, and `missing-images.txt` inside the zip lists them.

### One recipe

Exporting one recipe is different from a backup. The recipe's ⋯ menu has **Download JSON**, **Download Cooklang** and **Copy as Cooklang**. The same files are at `http://localhost:9988/api/recipes/<slug>.json` and `.cook`, where the slug is the last part of the recipe's address. An export is a copy to keep or share. Garnish can't read its own exported files back in, and editing one doesn't change the recipe in Garnish. You can't restore one recipe on its own: see [A recipe was deleted](#a-recipe-was-deleted).

## Copies Garnish keeps by itself

Garnish also writes copies into `backups/` in the data folder: one before every restore, one before an assistant deletes a recipe, and one before an update changes the database. It keeps only the newest few of each kind, and never deletes a file you put there yourself. The [backup reference](../reference/backup.md#files-in-backups) has their names and how many are kept.

Settings doesn't list these copies. To see them:

```bash
docker compose run --rm --no-deps garnish ls /data/backups
```

They live on the same disk as the database, so they don't replace a backup kept on another machine.

## Restore

1. Take a fresh backup. It holds everything added or changed since the backup you're about to restore. The copy Garnish keeps can undo the restore, but it stays on the server.
2. If Garnish is version 1.13.3 or earlier, open **Notebook** on each phone while it's connected and check that its latest notes show on another device, because those versions send a phone's waiting notebook changes after the restore, over the notes you put back.
3. See what the file would change. In **Settings › Backup**, under **Danger zone**, press **Choose backup…** and pick the zip. Garnish checks the whole file, then shows the date the backup was taken and one count per kind of thing, such as `12 recipes become 40`. It shows counts only, never names, so it can't tell you whether a particular recipe is in the file. Choose the backup by its date: one taken while the recipe you want existed. Nothing has changed yet. To stop here, press **Cancel**.
4. Restore. Tick **I understand this replaces everything** and press **Restore**.

A restore wipes and replaces all the household's data, including what is waiting on each phone. Shopping-list and notebook changes not yet sent are gone, including ones made on a page that was left open through the restore. A cook in progress ends. [After a restore](../reference/backup.md#after-a-restore) has the details.

When it has worked, a message appears for a few seconds: **Restored from the backup of …**, then **The database as it was is kept as garnish-pre-restore-20261220-071500.db.** That file name is the copy you would use to [undo the restore](#undo-a-restore). If you missed it, list `backups/` as above and take the newest `garnish-pre-restore-` file. If the message says **Couldn't restore the backup** instead, check whether the restore was [interrupted](#a-restore-was-interrupted).

If the file fails the check, Garnish says **That backup can't be restored. Nothing was changed.** and lists the problems. The [refusals](../reference/backup.md#refusals) say what each means.

From the command line, check the file first:

```bash
curl --fail-with-body -F file=@garnish-backup.zip 'http://localhost:9988/api/restore?check=1'
```

It answers with what the backup holds (`backup`) beside what Garnish holds now (`current`) and changes nothing. To restore:

```bash
curl --fail-with-body -F file=@garnish-backup.zip http://localhost:9988/api/restore
```

A restore that worked answers with `"snapshot"`, the name of the copy it kept. A refused file answers with `"problems"` and changes nothing. Use `--fail-with-body` rather than `-f`, which hides the problems.

## A recipe was deleted

A deleted recipe comes back only from a backup or a copy taken while it existed. If none holds it, the recipe can't come back. That includes your own downloads and the [copies Garnish keeps by itself](#copies-garnish-keeps-by-itself).

If you downloaded a backup since the recipe was added, [restore](#restore) it. That restore also puts everything else back as it was then.

If that backup is old and the household has changed a lot since, you can bring back just the recipe's text instead, at the cost of two restores:

1. [Download a backup](#backup) of the household as it is now.
2. [Restore](#restore) the old backup, open the recipe, and use **Download JSON** or **Download Cooklang** from its ⋯ menu to keep a copy.
3. Restore the backup from step 1. The household is back as it was, still without the recipe.
4. Add the recipe again by hand from the copy. Garnish can't read its own export back in, and the new recipe starts without the old one's photos or cook log.

If an assistant connected through MCP deleted it, Garnish took a backup of the whole household just before, at most one every ten minutes. Its name is like `garnish-before-mcp-20261220-071500.zip`, in `backups/` in the data folder, and the assistant's answer to the delete names the file, or says the one taken in the last ten minutes covers it. A backup taken earlier in those ten minutes may not hold a recipe added or edited after it ([why](../understanding/backup.md#is-a-recipe-an-assistant-deletes-covered-by-a-backup)).

**Choose backup…** only reads a file from the device you're using, so the zip has to reach that device first, or be restored from the server's own command line. On the computer running Garnish:

```bash
ls data/backups
curl --fail-with-body -F file=@data/backups/garnish-before-mcp-20261220-071500.zip 'http://localhost:9988/api/restore?check=1'
curl --fail-with-body -F file=@data/backups/garnish-before-mcp-20261220-071500.zip http://localhost:9988/api/restore
```

Replace `data/` with your `GARNISH_DATA_DIR` if you set one, and the time with your file's. Alternatively, copy the zip to your computer the way you usually copy files off that machine, and follow [Restore](#restore) from step 1.

### From a copy taken before an update

If Garnish was updated after the recipe was added and before it was deleted, the copy taken before that update still holds it. Its name is like `garnish-pre-migrate-047-to-048-20261220-071500.db`, with the update's time at the end. A copy taken before a restore, `garnish-pre-restore-<time>.db`, works the same way for a recipe that restore removed. These copies are database files, not backups, so they can't be chosen in Settings. You read the recipe out of one by running Garnish on it for a moment:

1. [Download a backup](#backup) of the household as it is now.
2. Stop Garnish and check that it has stopped, as in [Undo a restore](#undo-a-restore):

   ```bash
   docker compose stop garnish
   docker compose ps
   ```

3. Put the copy in place of the database and start Garnish. `cp` leaves the copy itself in `backups/`. The `rm -f` removes the replaced database's two working files, which would otherwise be applied to the copy.

   ```bash
   docker compose run --rm --no-deps garnish sh -c '
     cd /data &&
     cp backups/garnish-pre-migrate-047-to-048-20261220-071500.db garnish.db && rm -f garnish.db-wal garnish.db-shm'
   docker compose start garnish
   ```

4. Garnish updates the copy as it did the original database. That writes one more `garnish-pre-migrate-` file, so the oldest of them is deleted. Open the recipe and use **Download JSON** or **Download Cooklang** from its ⋯ menu. Its photo may show as missing: deleting a recipe deletes its photo files, and these copies hold no photos.
5. [Restore](#restore) the backup from step 1. The household is back as it was, still without the recipe, and its photos are back too. The server's settings are not: a restore keeps the ones the database has, and the database is now the old copy. Open **Settings › AI model** and **Settings › Assistants**. If the copy is from before you entered the AI key or connected an assistant, enter the key again ([Turn on AI](turn-on-ai.md)) and [connect the assistant again](connect-an-assistant.md).
6. Add the recipe again by hand from the file you downloaded.

## Move Garnish to another computer

There are two ways, and they carry different things.

- **Copy the data folder.** Stop Garnish first (`docker compose stop garnish`), copy the whole folder to the new computer, and start Garnish there over it. Everything comes with it, the server's settings included: the AI key, the chosen models and the connected assistants.
- **Restore a backup into a new installation.** [Install Garnish](../getting-started/install.md) on the new computer, then [restore](#restore) a backup from the old one. The household's data arrives. The server's settings don't, because a backup leaves them out and the new server has none: set up AI again ([Turn on AI](turn-on-ai.md)), [connect each assistant again](connect-an-assistant.md) and turn timer alerts back on on each phone.

Either way, phones and assistants have to be pointed at the new computer's address.

## Undo a restore

Undoing puts back the copy Garnish took just before the restore. Anything the household added or changed since the restore is lost, and a backup taken now can't save it: restoring that backup afterwards would undo the undo. Note down what was added since, such as a new recipe or this week's plan, and enter it again afterwards.

A phone that has seen the restore takes the undo as another restore, and wipes what it has waiting again. On version 1.13.3 or earlier, open **Notebook** on each phone while it's connected before you undo, as before a restore, so that nothing waiting is sent over the notes you put back.

1. Find the copy's name. It was in the restore's message or its `"snapshot"`. If you missed it, list the copies:

   ```bash
   docker compose run --rm --no-deps garnish ls /data/backups
   ```

   Look for a `garnish-pre-restore-<time>.db` and a `garnish-pre-restore-<time>-images` folder with the same time. You need both: the database names photos that only the folder has. The time is UTC, not local time. If you restored more than once, use the copy taken before the first wrong restore. Each later copy holds what a wrong restore put in.

2. Stop Garnish and check that it has stopped:

   ```bash
   docker compose stop garnish
   docker compose ps
   ```

   The list should no longer show `garnish`. Don't go on while it's running: copying over the database of a running server corrupts it.

3. Put both back and start Garnish again. Replace `20261220-071500` with your copy's time. The `rm -f` removes two working files that belong to the database being replaced; left in place, they would be applied to the copy.

   ```bash
   docker compose run --rm --no-deps garnish sh -c '
     cd /data &&
     cp backups/garnish-pre-restore-20261220-071500.db garnish.db && rm -f garnish.db-wal garnish.db-shm &&
     rm -rf images && cp -r backups/garnish-pre-restore-20261220-071500-images images'
   docker compose start garnish
   ```

4. Open Garnish and check that the recipes are the ones you had before the restore, with their photos. The copy also holds the server's settings as they were then, so an AI key entered or an assistant connected since the restore is gone. Check **Settings › AI model** and **Settings › Assistants**.

## A restore was interrupted

If the server or its container stopped partway through a restore, the page says **Couldn't restore the backup** or loses the server. Start Garnish again. As it starts, it puts back the photos that match the data it holds: the backup's photos if the restore had already replaced the data, or your own photos if it hadn't. **Settings › Diagnostics** then has a warning saying which it did. Open **Recipes** and compare them with what the check showed before you pressed **Restore**, such as `12 recipes become 40`. If you still have what you had before, try the restore again.

One case is left to you. If the restore was interrupted on a Garnish from before it did this, and a photo was added afterwards, Garnish made a new `images` folder for it. Garnish then leaves the backup's photos where the restore put them, in a folder beside the database named `images.restoring-garnish-pre-restore-<time>-images`, and the Diagnostics warning names it. To put them in place, stop Garnish, check with `docker compose ps` that it has stopped, and move them in, using the folder's time:

```bash
docker compose stop garnish
docker compose run --rm --no-deps garnish sh -c 'cd /data && mv images/* images.restoring-garnish-pre-restore-20261220-071500-images/ && rmdir images && mv images.restoring-garnish-pre-restore-20261220-071500-images images'
docker compose start garnish
```

Garnish deletes a leftover `images.restoring-…` folder that nothing needs when it starts and after the next restore that completes.

[What a restore does, and why](../understanding/backup.md) · [Names, formats and messages](../reference/backup.md)
