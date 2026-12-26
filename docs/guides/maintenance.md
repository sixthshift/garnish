# Updates and troubleshooting

Run the commands below on the computer running Garnish, in the folder that holds `docker-compose.yml`.

## Find out what went wrong

If Garnish opens, look in **Settings › Diagnostics** first. It lists recent problems, newest first: a failure on the server, an error a browser caught, an AI call that failed, or a restyle that didn't say what its author said. Tap one for the detail. Every error screen also shows the Garnish version it is running, so a screenshot shows which version went wrong.

If Garnish won't open, start with the container:

```bash
docker compose ps
docker compose logs garnish
```

The log has the same problems Diagnostics shows, plus a line for each AI call and how long it took. A problem with the database stops the start, and the log says so in a line that begins `garnish could not start (attempt 1 of 5):` followed by the reason, such as a database it can't open or one a newer version has changed. A start that works writes nothing about the database.

## Garnish won't start

`docker compose ps` shows the service as **unhealthy** or **restarting**, and the browser shows `garnish could not start:` followed by the reason. Open `http://localhost:9980/api/health` to see the same reason in its `error` field.

While the start keeps failing, Garnish tries again at most every 10 seconds as requests arrive. After five failures in a row it stops, and Docker starts it again. With nobody using Garnish, that shows as the container restarting about every two and a half minutes. The exact sequence is in [Start and health](../reference/persistence.md#start-and-health).

| The reason says… | What happened | What to do |
|---|---|---|
| it can't open or write the database | The data folder isn't writable, or the disk is full | Fix the folder's permissions or free some space. Garnish tries again by itself. |
| Anything else, straight after an update | The update's change to the database failed | Follow [Rolling back](#rolling-back). Garnish keeps retrying in the meantime, which does no harm: the copy from before the update stays. If the old version comes up healthy at step 2 there, the update hadn't changed anything. |
| `The database has migrations this version of garnish does not know` | This version is older than the one that last opened the database | Go back to the newer version, or follow [Rolling back](#rolling-back): copy the data folder first, then go on from step 3 |

When it has recovered, `docker compose ps` shows **healthy** and `/api/health` answers `"ok": true` with the version.

## Updating

If you're updating from version 1.13.7 or earlier, change the port in `docker-compose.yml` before you start the new version. Garnish used to listen on 9988 and now listens on 9980. With the old line the container shows **healthy**, but no browser can reach it.

- To keep the address you have, replace `"9988:9988"` with `"9988:9980"`. Phones, bookmarks, tunnels and assistants carry on as they are. Where this handbook says port 9980, use 9988.
- To use the new address, replace it with `"9980:9980"`, and change the port everywhere you open or connect to Garnish.

If you roll back to one of those versions later, put `"9988:9988"` back.

1. Note the version you're running. It's at the foot of **Settings**, such as `Garnish 1.13.3 (…)`, and in the `version` field of `http://localhost:9980/api/health`. Rolling back needs that number.
2. [Download a backup](backup.md#backup).
3. Fetch the new version and start it:

   ```bash
   docker compose pull
   docker compose up -d
   ```

4. Check that it has come back. `docker compose ps` should show **healthy**, and the foot of **Settings** shows the version you're now running. What changed is on the [releases page](https://github.com/sixthshift/garnish/releases).

If you used AI on version 1.13.3 or earlier, it is off after this update until you enter the provider's key in **Settings › AI model** ([Turn on AI](turn-on-ai.md), step 2). The key used to come from `.env`, which is no longer read. No message says so: imports go back to rules alone, and **Restyle steps** disappears from a recipe's menu.

Garnish is unavailable for a few seconds while the container is replaced. Your recipes and photos are untouched. The new version opens the database on its first request, usually Docker's own health check within half a minute, so **healthy** can take that long to appear. If the new version changes the database, Garnish first copies it to `backups/garnish-pre-migrate-<from>-to-<to>-<time>.db` and keeps the five most recent copies. A phone left open on the old version reloads itself the next time it opens a screen it hasn't loaded yet.

To stay on one version, replace `latest` in the `image:` line with a version number: the one you noted, such as `ghcr.io/sixthshift/garnish:1.13.3`. If you run the repository's own `docker/docker-compose.yml`, set `GARNISH_IMAGE=ghcr.io/sixthshift/garnish:1.13.3` in a `.env` file beside it instead. The rollback steps below change the version the same way.

## Rolling back

Going back to an older version means going back to the database as it was before an update changed it. Anything the household added or changed since that copy was taken is lost.

Keep what you have first. If Garnish still opens, [download a backup](backup.md#backup). If it doesn't, every page answers `garnish could not start`, and so does the backup download. Stop Garnish and copy the whole data folder instead. With the default folder:

```bash
docker compose stop garnish
cp -a data data-before-rollback
```

If you set `GARNISH_DATA_DIR`, copy that folder instead. Garnish writes its files as root, so you may need `sudo cp -a`.

1. Replace `latest` (or the current version) in the `image:` line with the version you noted before updating, then start it:

   ```bash
   docker compose up -d
   ```

2. Run `docker compose ps`. If the service becomes **healthy**, the update hadn't changed the database and you're done.
3. If it doesn't, run `docker compose logs garnish`. The older version refuses to start on a database the newer one changed, and its message names the copy to use:

   ```text
   … replace garnish.db with the copy taken before those migrations: /data/backups/garnish-pre-migrate-047-to-048-20261220-071500.db …
   ```

   That copy is the newest one the older version can open, which isn't always the one from the update you're undoing. If you've updated twice since that version and both updates changed the database, it's the copy from the first of those updates, and Garnish keeps only the five most recent copies. The date in its name, in UTC, is when it was taken. Everything the household did since that date is lost.

4. Stop Garnish and check that it has stopped. `docker compose ps` should no longer list `garnish`. Copying over the database of a running server corrupts it.

   ```bash
   docker compose stop garnish
   docker compose ps
   ```

5. Put that copy back and start Garnish again. Use the file name from your message:

   ```bash
   docker compose run --rm --no-deps garnish sh -c '
     cd /data &&
     cp backups/garnish-pre-migrate-047-to-048-20261220-071500.db garnish.db && rm -f garnish.db-wal garnish.db-shm'
   docker compose up -d
   ```

6. Check that `docker compose ps` shows **healthy** and that Settings shows the older version.
7. Open **Settings › AI model** and **Settings › Assistants**. The copy holds the server's settings as they were when it was taken, as well as the household's data. An AI key entered since is gone, and so is an assistant connected since, which has to [connect again](connect-an-assistant.md).

If the message says no copy was found, no copy old enough is left. Garnish keeps only the five most recent. Start the older version on an empty database by moving the database aside, then restore a backup you took with that version. Stop Garnish and check with `docker compose ps` that it has stopped, as in step 4, then:

```bash
docker compose run --rm --no-deps garnish sh -c 'cd /data && mv garnish.db garnish.db.newer && rm -f garnish.db-wal garnish.db-shm'
docker compose up -d
```

Then open **Settings › Backup** and [restore](backup.md#restore) that backup. Leave `garnish.db.newer` where it is until you're sure you don't need it.

## The assistant connector stopped working

An assistant that goes about 30 days without using Garnish has to connect again with a new pairing code from **Settings › Assistants**, and so does one that someone disconnected there. If it can't reach Garnish at all, check the tunnel. [If the assistant stops working](connect-an-assistant.md#if-the-assistant-stops-working) covers each case.
