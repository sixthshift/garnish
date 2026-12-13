# How backup, restore and export work

A walkthrough of how garnish copies the household's data out and puts it back: what is in a backup, what a restore does to the database and the photos, how to undo one, and how a single recipe is exported. [reference › Backup and restore](../reference/backup.md) is the reference, with the file's exact shape, and [decisions.md](../decisions.md) row 131 records why it was built this way, with rows 243 (pruning `backups/`) and 244 (a restore ends cooking and invalidates other devices' queues). This page explains how it works. The everyday steps (download, upload, the `curl` lines, undoing by hand) are in the [README](../../README.md#backup).

Each section describes the idea in plain words first and then points to the code. The files, answers and messages shown below were captured from a real run against a temporary data folder, through the same handlers the server uses, with long output cut short where marked.

---

## 1. The idea in one paragraph

garnish keeps two pairs of words apart (row 131). **Backup and restore** are about the whole household: a backup is one zip file holding everything the household made (recipes and their photos, the foods and units, the cook history, the meal plan, the shopping list, the house style and the planner's guide, the AI model choices), and a restore **replaces** the database with what the file holds. It never merges, so afterwards the app is exactly as it was when the backup was taken. **Export and import** are about one recipe: an export is a readable copy of one recipe, as JSON or as a Cooklang file, and an import adds a recipe and never removes anything. Keeping the words apart keeps the behaviour clear: a restore that merged would leave a database matching neither the file nor what was there before, and an export that could be restored would blur what an import is allowed to do. Mealie draws the same line, which is garnish's tie-breaker.

Everything below is detail on that paragraph.

---

## 2. What is involved

```
                 TAKING A BACKUP                                   RESTORING ONE
                 ───────────────                                   ─────────────
 Settings › Backup             bun run backup        Settings › Backup             bun run restore <zip>
 "Download backup"             (on the server)       "Choose backup…"              (on the server)
        │                            │                      │                             │
 GET /api/backup.zip                 │               POST /api/restore?check=1            │
        │                            │               (what it holds; writes nothing)      │
        │                            │               the confirm sheet, tick, Restore     │
        │                            │               POST /api/restore                    │
        ▼                            ▼                      ▼                             ▼
  ┌───────────────────────────────────────┐        ┌───────────────────────────────────────────┐
  │ takeBackup  (src/server/backup/take)   │        │ restoreBackup  (src/server/backup/restore) │
  │  1. read every household table         │        │  1. read the zip and check all of it       │
  │  2. read each photo the rows name      │        │  2. copy the database aside (VACUUM INTO)  │
  │  3. zip garnish.json + images/         │        │  3. write the photos to a staging folder   │
  │     (+ missing-images.txt if any)      │        │  4. move images/ beside the copy           │
  └───────────────────────────────────────┘        │  5. one transaction: empty, then insert    │
        │                            │             │  6. move the staged folder in as images/   │
   to your device         DATA_DIR/backups/        │  7. prune old copies                       │
   (nothing kept)         garnish-backup-….zip     └───────────────────────────────────────────┘

                                   EXPORTING ONE RECIPE
                                   ────────────────────
            GET /api/recipes/<slug>.json   the recipe's document, photo as a URL     (recipe menu › Download JSON)
            GET /api/recipes/<slug>.cook   the recipe as a Cooklang text file       (recipe menu › Download Cooklang)
            recipe menu › Copy as Cooklang the same text, made in the browser
```

| Part | In plain words | In the code |
|---|---|---|
| **The backup file** | A zip: one JSON file describing everything, and the photo files beside it. | `garnish.json` plus `images/`, `images/steps/`, `images/timeline/`. Format in `src/app/features/settings/model/backup/schema.ts` |
| **The household repository** | The one piece of code that reads every household table at once and can replace them all at once. | `backupRepository` in `src/db/models/backup/repo.ts` (`read`, `replace`, `snapshot`, `counts`) |
| **Taking** | Read the tables, read the photos, zip them. | `takeBackup` in `src/server/backup/take.ts` |
| **The check** | Read the whole file and say everything wrong with it, before touching anything. | `readBackup` in `src/server/backup/restore.ts`, `checkBackup` in `src/app/features/settings/model/backup/check.ts` |
| **The snapshot** | A copy of the database as it was just before a restore, so a wrong file can be undone. | `snapshot()` in the repository: SQLite's `VACUUM INTO` |
| **Restoring** | Check, snapshot, stage the photos, move the old photos aside, replace the tables, move the new photos in. | `restoreBackup` in `src/server/backup/restore.ts` |
| **The automatic files** | What garnish writes into `backups/` by itself, named so two never collide, and pruned to the newest few of each kind. | `uniqueBackupPath`, `pruneBackups` in `src/server/core/backups.ts`; `AUTOMATIC_BACKUPS`, `automaticBackupOf` in `schema.ts` |
| **Settings › Backup** | The screen: Download backup, Choose backup…, the confirm sheet. | `BackupTab.tsx`, `RestoreSheet.tsx` under `src/app/features/settings/components/` |
| **The HTTP doors** | The two addresses the screen (or `curl`) uses. | `handleBackupZip`, `handleRestore` in `src/server/api/backup.ts`; routes in `src/app/features/settings/routes/api/backup.ts` |
| **The command line** | The same two operations without a running server. | `src/server/backup/backupCli.ts` (`bun run backup`), `restoreCli.ts` (`bun run restore`) |
| **Export** | One recipe as JSON or Cooklang. | `src/server/api/export.ts`, `src/domain/recipes/recipe/export.ts`, `cooklang.ts` |

One repository spans every household table, which breaks the usual one-domain-per-repository rule. Row 131 allows it because a backup and a restore are the one operation that does touch every table.

---

## 3. One case, end to end

A small household: the starter units and foods garnish seeds, one recipe (Anzac biscuits) with a photo, one logged cook ("Doubled the batch for the school fete.") and one plan entry for Saturday.

### Taking the backup

Pressing **Download backup** in Settings › Backup fetches `GET /api/backup.zip` and saves the answer as a file (`downloadBackup` in `client.ts`, `saveFile` in `src/lib/download.ts`). It is fetched rather than followed so the page can read one header and warn about missing photos (below); the button is still a link to the same address, so it works without a script. The server builds the zip in memory and sends it straight to the device. It keeps nothing: only `bun run backup` and the MCP safety net (section 6) write backups into the server's data folder.

```http
GET /api/backup.zip
```
```http
200
content-type: application/zip
content-disposition: attachment; filename="garnish-backup-20261202-091500.zip"
content-length: 7139
cache-control: no-store
x-garnish-missing-images: 0
```

The name is the moment it was taken, in UTC, with only digits and dashes so it is safe on any file system (`backupFileName` in `schema.ts`).

What `takeBackup` does:

1. **Reads the tables.** `repo.read()` reads every household table and builds one object in the backup's shape. Lists come out in a fixed order (by position where there is one, else name, else date), so two backups of the same database differ only in when they were taken.
2. **Reads the photos.** For each photo a row names (recipe photo, step photo, cook photo), it reads the file from the data folder. Only a stored file of that kind's folder is opened: `images/<uuid>.<ext>`, `images/steps/<uuid>.<ext>` or `images/timeline/<uuid>.<ext>`. A row naming anything else (`../../garnish.db`, say) is never read, so nothing outside `images/` can get into the zip. A photo whose file has gone missing, or whose name is not a stored file, gets `null` in the backup instead, so the backup never names a file it does not carry.
3. **Zips it.** `garnish.json` is compressed; the photos go in uncompressed, since JPEG and PNG are already compressed and squeezing them again costs time for nothing. When any photo was left out, a `missing-images.txt` goes in beside `garnish.json`, one path a line. The zip writer is garnish's own (`src/lib/zip.ts`, using Bun's native CRC-32, row 188).

The left-out photos are counted in the `x-garnish-missing-images` header, and when it is above nought the page shows a warning toast, "Backed up, but 1 photo was missing", which says the zip's `missing-images.txt` lists which (`missingImagesToast` in `BackupTab.tsx`). The command line prints the same paths as `missing on disk, left out: …`.

### Looking inside the zip

```
garnish-backup-20261202-091500.zip
├── garnish.json                                         26,921 bytes
└── images/f451d40d-21c3-487d-8ce9-b7ea178ba3a4.png      67 bytes
```

`garnish.json` opens with an envelope that says what the file is:

```json
"garnish": {
  "format": "garnish-backup",
  "version": 1,
  "createdAt": "2026-12-02T09:15:00.000Z",
  "appVersion": "1.11.4"
}
```

Then come the lists. In this household they held 3 aisles, 15 units, 2 tags, 8 foods, 1 recipe, 1 cook, 1 plan entry, no shopping lines, 15 house-style statements, 7 planner statements and no AI model choices.

The file is **normalised**: each food, unit, aisle and tag is written once in its own list, and everything else names it by id. An ingredient row does not say "butter"; it says which food id it uses, and the `foods` list says that id is butter. Nothing is written twice, so nothing can disagree. The ids are the database's own UUIDs, so a restore puts every link back exactly. The recipe (notes and facets trimmed):

```json
{
  "id": "243b9748-b691-4e73-8681-49d6aa5fb12c",
  "slug": "anzac-biscuits",
  "name": "Anzac Biscuits",
  "image": "images/f451d40d-21c3-487d-8ce9-b7ea178ba3a4.png",
  "rating": 5,
  "favourite": true,
  "recipeServings": 24,
  "recipeYield": "biscuits",
  "prepTime": 15,
  "performTime": 15,
  "tagIds": ["0847f18d-…", "cc7a23bb-…"],
  "parts": [{
    "id": "…", "name": "",
    "ingredients": [
      { "id": "7d653c0f-…", "quantity": 1, "quantityMax": null,
        "unitId": "b99e9fa6-…", "foodId": "fc8d3ac6-…",
        "note": "", "originalText": "", "fixed": false, "alternatives": [] },
      …],
    "steps": [
      …,
      { "id": "14ece2ba-…", "title": "",
        "text": "Melt the butter and golden syrup in a small saucepan over low heat.",
        "summary": "", "ingredientIds": ["a3f15abe-…", "a12dd6e1-…"], "image": null },
      …] }],
  "createdAt": "2026-12-02T08:21:13.951Z",
  "updatedAt": "2026-12-02T08:21:13.951Z"
}
```

The recipe's photo is a path inside the zip (`images/<file>`), which is also where it lives under the data folder, so the backup's layout and the disk's are the same. The cook and the plan entry name the recipe by id:

```json
"timeline": [{ "id": "964fca81-…", "recipeId": "243b9748-…", "occurredOn": "2026-11-28",
               "message": "Doubled the batch for the school fete.", "image": null, "servings": 48, … }],
"plan":     [{ "id": "f69f1ed4-…", "date": "2026-12-05", "position": 0, "meal": null,
               "recipeId": "243b9748-…", "text": "", "servings": 24, "choices": {} }]
```

Values the app can work out again are left out. There is no "last made" date on the recipe, because the restore derives it from the cook history; after the restore below the recipe's last-made date was `2026-11-28`, from the one logged cook. The full shape, field by field, is in [reference › Backup and restore](../reference/backup.md).

### Changing things

After the backup, the household deleted the Anzac biscuits, added a lemon tart (which brought eight more foods and two aisles with it) and started cooking it. That is the state the restore will replace.

### Choosing the file: the check

**Choose backup…** opens the device's file picker. The chosen file goes straight to the server with `?check=1`, which reads and checks it **and writes nothing**. Only a file that passes opens the confirm sheet. The answer compares what the file holds with what is there now:

```http
POST /api/restore?check=1      (multipart, the zip in the "file" field)
```
```json
200
{
  "createdAt": "2026-12-02T09:15:00.000Z",
  "backup":  { "recipes": 1, "foods": 8,  "units": 15, "aisles": 3, "tags": 2, "timeline": 1, "plan": 1,
               "shopping": 0, "styleRules": 15, "planRules": 0, "images": 1 },
  "current": { "recipes": 1, "foods": 16, "units": 15, "aisles": 5, "tags": 3, "timeline": 0, "plan": 1,
               "shopping": 0, "styleRules": 15, "planRules": 0, "images": 0 }
}
```

The sheet turns that into lines such as "16 foods become 8" and "0 cooks become 1" (`replacementLines` in `RestoreSheet.tsx`), says that nothing is merged, that "Any cooking in progress ends, and its notes and adjustments are not kept", and that the current database is kept in `backups/` first, and holds **Restore** back until "I understand this replaces everything" is ticked. This is Mealie's confirm, copied.

The check is the same whether it comes from `?check=1`, the real restore, or `bun run restore`. It runs in this order and stops at the first stage that fails:

1. **Is it a zip?** The first four bytes must be a zip's signature.
2. **Can it be unzipped, and does it have a `garnish.json`?**
3. **Is the JSON valid, and is it a garnish backup** (`format: "garnish-backup"`)? A version newer than this garnish knows is refused by name, so the message says to update garnish rather than listing a hundred field errors.
4. **Does every field match the schema?** Every mismatch is listed, each with its place in the file.
5. **Does every reference resolve?** Each id that a row names (a food, a unit, a recipe) must be in the file, no id may appear twice, and no two rows may share a name or slug that the database keeps unique. This runs only once the fields are right.
6. **Is every photo the JSON names actually in the zip?**

Because the check covers everything the database would refuse, a restore that passes the check should never fail half way. If the database refused a row anyway, that would be a bug, and the transaction (below) would leave the database as it was.

### Pressing Restore: snapshot, replace, swap

`POST /api/restore` (without `?check=1`) runs `restoreBackup`, which checks the file again from scratch and then:

**① Snapshot.** `repo.snapshot()` runs SQLite's `VACUUM INTO backups/garnish-pre-restore-20261202-103000.db`. `VACUUM INTO` writes a complete, consistent copy of the live database to a new file, even while other connections are open in WAL mode. This copy is a safety net for undoing a wrong restore, not a backup the household chooses (row 131). It is a raw `.db` file rather than a zip because it only has to fit the same garnish that made it. A second restore within the same second gets `-1` on its name (`garnish-pre-restore-20261202-103000-1.db`), then `-2`, and so on (`uniqueBackupPath`).

**② Stage the photos.** The backup's photos are written to a staging folder of this restore's own, named for the snapshot (`images.restoring-garnish-pre-restore-20261202-103000-images/`), beside the live `images/`, which is left untouched for now.

**③ Move the old photos aside.** The live `images/` is renamed to sit beside the snapshot, as `backups/garnish-pre-restore-20261202-103000-images/`. If there was no `images/` folder, an empty one is made there instead, so the snapshot always has a photo folder to put back.

**④ Replace the tables, in one transaction.** `repo.replace()` empties every household table, children before parents (cooking sessions, shopping sources, shopping lines, plan, cooks, step links, steps, alternatives, ingredients, parts, notes, tags on recipes, facets, conversions, pack sizes, library links, foods, recipes, units, aisles, tags, the house style, the planner's rules, AI model choices), so no reliance is placed on cascades. It then inserts the file's rows. Two kinds of reference point "backwards" (a food can name the recipe that makes it, and a unit can name its standard unit), so those two are left empty on the first pass and filled in once every row exists. It works out each recipe's last-made date from the restored cooks, and adds one to the **restore generation**, a counter in the `restore_generation` table that other devices read (below). If anything fails inside the transaction, SQLite rolls it all back, the old photos are moved back to `images/`, the staging folder is deleted, and the database and its photos are as they were.

**⑤ Move the new photos in.** Only after the transaction has committed is the staging folder renamed to `images/`. Renaming a folder is a single quick operation, so there is no moment when half the photos are old and half new.

**⑥ Prune.** The oldest restore snapshots beyond the newest ten are deleted, each `.db` with its `-images/` folder (`pruneBackups`, section 8).

The data folder afterwards:

```
DATA_DIR/
├── garnish.db  (+ -wal, -shm)                       the restored household
├── images/
│   └── f451d40d-…png                                the backup's photo
└── backups/
    ├── garnish-pre-restore-20261202-103000.db       the database as it was
    └── garnish-pre-restore-20261202-103000-images/  the photos as they were (empty if there were none)
```

The answer names the snapshot:

```json
200
{ "createdAt": "2026-12-02T09:15:00.000Z",
  "counts": { "recipes": 1, "foods": 8, "units": 15, "aisles": 3, "tags": 2, "timeline": 1, "plan": 1,
              "shopping": 0, "styleRules": 15, "planRules": 0, "images": 1 },
  "snapshot": "garnish-pre-restore-20261202-103000.db" }
```

### What the app looks like after

The screen shows a toast, "Restored from the backup of …", with "The database as it was is kept as garnish-pre-restore-20261202-103000.db", and reloads every page's data (`router.invalidate()`). It also empties this device's queue of shopping-list changes waiting to be sent (the offline outbox), because those changes name list lines that may no longer exist.

Other devices learn of it through the restore generation (row 244). Each phone keeps, beside its queue, the generation it last saw (`garnish.outbox.generation` in `localStorage`). The shopping page reads the server's number with the list (`shoppingGeneration`), and again before it sends anything queued. When the number has changed, the queue was made against lines the restore replaced, so it is dropped rather than sent, with a toast: "The list was restored from a backup, so the changes waiting on this device were dropped" (`adopt` in `src/lib/outbox.ts`). A phone that has never recorded a number keeps its queue.

The recipe list holds only the Anzac biscuits again, with its photo, its cook and its plan entry. The lemon tart and the eight foods that came with it are gone. The tart's cooking session went too: sessions are not in a backup, and the restore ends every session explicitly, the first table `clear()` empties, whether or not its recipe comes back. A session names a recipe by id, and the recipe the restore puts back under that id may not be the one being cooked.

A connected MCP assistant stays connected, and Settings › MCP still shows the same pairing code, because the connector's tables are not household data (section 5).

### Undoing it

There is no Undo button. The snapshot and its photo folder are put back by hand, with garnish stopped, by copying `garnish-pre-restore-<time>.db` over `garnish.db`, deleting the `-wal` and `-shm` files beside it, and replacing `images/` with `garnish-pre-restore-<time>-images/` (the same name with `-1` or `-2` when two were taken in one second). The [README](../../README.md#restore) has the exact commands for the Docker container. Deleting the `-wal` and `-shm` files matters: they belong to the database being replaced, and SQLite would otherwise try to apply them to the copy.

### The same from the command line

`bun run backup` and `bun run restore <file.zip>` do the same work against `DATA_DIR` without a running server ([development.md](../development.md#backup-and-restore-from-the-command-line)). `bun run backup` writes `backups/garnish-backup-<time>.zip` and refuses to overwrite one that already exists. `bun run restore` first migrates and seeds the database, as the server would on start (taking the same pre-migration copy when a migration is pending), so that a later start does not lay its starter rows over the restored data. Both print a one-line count such as "1 recipe, 1 cook, 1 plan entry, 0 list lines, 8 foods, …".

---

## 4. A bad file refused

A refused file changes nothing: no snapshot, no staging folder, no rows, no new generation. The answer is `400` with every problem listed, and Settings shows them under "That backup can't be restored. Nothing was changed." (the first twenty, then "…and N more"). These are real answers:

| What was uploaded | `problems` |
|---|---|
| A text file | `This is not a garnish backup: a backup is a .zip file` |
| A zip with no `garnish.json` | `This is not a garnish backup: it has no garnish.json` |
| The backup with `version` set to 2 | `This backup is from a newer garnish (backup version 2); update garnish before restoring it` |
| An ingredient quantity of -1 | `recipes[0].parts[0].ingredients[0].quantity: Too small: expected number to be >=0` |
| A plan entry naming a recipe the file lacks | `plan[0].recipeId: recipe 99999999-0000-4000-8000-000000000000 is not in the backup` |
| The JSON without its photo | `images/f451d40d-21c3-487d-8ce9-b7ea178ba3a4.png is named in garnish.json but is not in the zip` |

When the file had both the bad quantity and the missing recipe, only the quantity was reported. The stages run in order (section 3), so reference problems are looked for only once every field is right, and missing photos only once the references resolve. Fixing one stage's problems can therefore reveal the next stage's.

The HTTP door adds three refusals of its own before the check: `Expected a file upload`, `Missing file field "file"`, `That file is empty`, and, over 500 MB, `That file is too large to be a garnish backup`.

---

## 5. What a backup leaves out, and why

Some tables in the database are not the household's data. They belong to the server or to the devices and assistants connected to it. A backup does not carry them, and a restore leaves them as they are (`clear()` in the repository does not list them).

| Left out | Why |
|---|---|
| The MCP connector's clients, grants, token hashes and pairing code | They record which assistants this server let in. Restoring an older file should not disconnect a working assistant or reconnect a removed one. See [mcp.md](mcp.md#6-what-is-kept-where). |
| Timer alerts: push subscriptions, the server's push key pair, pending alarms | They belong to the server and the phones that subscribed to it. A backup restored on another server could not use them. |
| `migration` and `seed_batch` | Bookkeeping about the database's own schema and starter data. A restore runs into a database that is already migrated and seeded and keeps that database's record. |
| `restore_generation` | The count of restores this database has had. A restore adds one to it rather than taking the file's, so every device sees a new number. |
| A restyled recipe's original (`recipe.source_parts`, `restyledAt`) | The backup carries the recipe's current steps. A restored recipe reads as if it had never been restyled, and **Restore original** has nothing to offer. |
| Cooking sessions (`cook_session`) | Work in progress on one device, not a record. A restore ends every session in progress, and the confirm sheet says so. |
| Diagnostics (`diagnostic_event`) | The server's own error log. Left alone by a restore. |
| Derived values: last-made dates, usage counts | Worked out again from what is restored. |

The library's articles are not in the database at all (they ship as code, row 231), so they are never in a backup. The household's own corrections to which library entry a food matches are, as each food's `library` field.

Documents rather than tables is the deliberate choice here (row 131): the file describes recipes, foods and plans, not SQLite rows, so a backup taken before a migration still reads after it. Fields added since version 1 (facets, pack sizes, alternatives, ranges, AI model choices) were made optional with defaults, so an older file fills them in as empty rather than failing. The version number is bumped only when an older reader would misread a newer file.

---

## 6. The safety backup before an MCP delete

When a connected assistant calls `delete_recipe`, garnish first takes a full backup and writes it to `backups/garnish-before-mcp-<time>.zip` in the data folder (`backupBeforeDelete` in `src/server/mcp/safety.ts`). It is the same `takeBackup` as the download. The newest ten are kept and older ones pruned (section 8). At most one is written every ten minutes, so a burst of deletes is covered by the first one's backup, and the time of the last one is kept in memory, so the first delete after a restart always takes one. Nothing else an assistant does takes a backup. How the connector works is in [mcp.md](mcp.md#the-safety-net-before-a-delete).

To use it, the file has to come off the server first: Settings › Backup's **Choose backup…** picks a file from the device, not from the server's `backups/` folder.

---

## 7. Exporting one recipe

An export is a readable copy of one recipe, to keep, share or read elsewhere. Nothing reads it back as a restore. The recipe page's ⋯ menu has **Download JSON** and **Download Cooklang**, which save the two addresses below as files (`recipeExport` in `src/domain/recipes/recipe/copy.ts`, `saveFile` in `src/lib/download.ts`), and Settings › Backup's footer points there. Row 131 removed the whole-collection `GET /api/export.json` that row 72 had added, because a backup now covers the whole household.

### As JSON

`GET /api/recipes/<slug>.json` answers the recipe's document exactly as the editor saves it, with one change: the photo is given as the address that serves it rather than a file name (`exportedRecipe` in `src/domain/recipes/recipe/export.ts`). Unlike the backup, the document is **not** normalised: each ingredient carries its whole unit and food, aisle included, so the one file can be read on its own. The photo's bytes are not in it. From the restored Anzac biscuits (trimmed):

```json
{
  "id": "243b9748-…", "slug": "anzac-biscuits", "name": "Anzac Biscuits",
  "image": "/api/images/f451d40d-21c3-487d-8ce9-b7ea178ba3a4.png",
  "rating": 5, "lastMade": "2026-11-28T00:00:00.000Z", "recipeServings": 24, "restyledAt": null,
  "tags": [{ "id": "0847f18d-…", "name": "Baking", "slug": "baking" }, …],
  "parts": [{ "name": "", "ingredients": [{
      "id": "7d653c0f-…", "quantity": 1, "quantityMax": null,
      "unit": { "id": "b99e9fa6-…", "name": "cup", "pluralName": "cups", "abbreviation": "cup", … },
      "food": { "id": "fc8d3ac6-…", "name": "rolled oats", "aisle": { "name": "Pantry", … }, … },
      "note": "", "originalText": "", "fixed": false, "alternatives": [] }, …], … }],
  …
}
```

An unknown slug is `404 {"error":"recipe nope not found"}`.

### As Cooklang

`GET /api/recipes/<slug>.cook` answers the recipe as a [Cooklang](https://cooklang.org/) file, as `text/plain` (`toCooklang` in `src/domain/recipes/recipe/cooklang.ts`). The recipe page's menu has **Download Cooklang** for the file and **Copy as Cooklang**, which runs the same function in the browser and puts the text on the clipboard. garnish borrows ideas from Cooklang (sections, fixed quantities, scaling) but does not store recipes in its format (row 9); this is a way out, not a way in.

The file opens with metadata lines for what the recipe has: `>> title`, `>> description`, `>> servings`, `>> prep time` and `>> cook time` in minutes, `>> source` and `>> tags`. Cooklang writes ingredients inside the steps. For each ingredient a step is linked to, `toCooklang` finds one of the food's names (its name, plural or an alias) in the step's text and replaces it with `@food{amount%unit}`. If no name is in the text, the reference is added at the end of the step. A row no step links to, or one with no food, goes on a line of its own at the head of its part, so every row is still in the file. Durations it recognises become timers, `~{12%minutes}`; a range ("12 to 15 minutes") is left as words, since a timer holds one time. A step's title goes before its text (`Title: text`), since Cooklang has no step title, and its summary follows as a `>` note. A named part becomes a `== Section ==`. A fixed amount gets Cooklang's `=` prefix, and an ingredient range is written `{5-6%tbsp}`. The recipe's notes close the file as `>` notes. The real export of the Anzac biscuits:

```
>> title: Anzac Biscuits
>> description: Chewy oat and coconut biscuits bound with golden syrup. No eggs, so they keep for a week in a tin.
>> servings: 24
>> prep time: 15 minutes
>> cook time: 15 minutes
>> tags: Baking, Biscuits

Preheat the oven to 160°C fan-forced. Line two trays with baking paper.

Mix the @rolled oats{1%cup}, @plain flour{1%cup}, coconut and sugar in a large bowl. @desiccated coconut{1%cup} @brown sugar{150%g}

Melt the @butter{125%g} and @golden syrup{2%tbsp} in a small saucepan over low heat.

Dissolve the @bicarbonate of soda{1%tsp} in the @water{2%tbsp}, stir into the @butter{125%g} mixture, then pour over the dry ingredients and mix well.

Roll tablespoons of mixture into balls, place 5 cm apart and flatten slightly.

Bake 12 to 15 minutes until golden. Cool on the trays for ~{5%minutes} before moving to a rack.

> Chewy or crisp: Bake 12 minutes for chewy biscuits, 15 for crisp ones. They firm up as they cool.

> Storage: Airtight tin, room temperature, up to a week.
```

"Oats", "flour", "bicarb" and "boiling water" are names the starter foods answer to, so they were replaced in place; "coconut" and "sugar" are not, so those two references went to the end of their step. The baking time is a range and stayed as words. The lemon tart's parts come out as sections, with its pinch of salt marked fixed and its zest, a line with no food, at the head of its part:

```
== Pastry ==

Rub the @butter{100%g} into the @plain flour{200%g}, @icing sugar{50%g} and @salt{=1%pinch} until it looks like breadcrumbs. …

== Filling ==

@Finely grated zest of 2 lemons{}

Turn the oven down to 150°C.
…
```

Cooklang has no place for some of what a garnish recipe holds, so the `.cook` file is the smaller copy. See section 9 for what it drops.

### Importing from Mealie and Tandoor

Bringing recipes in from another app is import, not restore, and adds without removing. Settings › Backup also holds **Bring in from Mealie or Tandoor** for a whole export at once (row 201), and New recipe takes one recipe's file. Both are explained in [import.md](import.md#a-file-from-mealie-or-tandoor).

---

## 8. What is kept where

| Thing | Where | Made by | Removed by |
|---|---|---|---|
| A downloaded backup | The device that pressed Download | `GET /api/backup.zip` | You |
| A command-line backup | `DATA_DIR/backups/garnish-backup-<time>.zip` | `bun run backup` | You |
| A safety backup before an MCP delete | `DATA_DIR/backups/garnish-before-mcp-<time>.zip` | `delete_recipe` | Pruned to the newest 10, or you |
| The database a restore replaced | `DATA_DIR/backups/garnish-pre-restore-<time>.db` | Every restore | Pruned to the newest 10, or you |
| The photos a restore replaced | `DATA_DIR/backups/garnish-pre-restore-<time>-images/` | Every restore (empty when there was no `images/`) | With its `.db` |
| The database before a migration | `DATA_DIR/backups/garnish-pre-migrate-<from>-to-<to>-<time>.db` | A start that applies migrations to an existing database ([shipping.md](shipping.md#rolling-back)) | Pruned to the newest 5, or you |
| Photos being restored | `DATA_DIR/images.restoring-<snapshot>-images/` | A restore, briefly | The same restore |
| Which restore generation this device's queue was made under | `garnish.outbox.generation` in the browser's `localStorage` | The shopping page | Clearing the site's data |

garnish prunes only its own automatic files (row 243): after each one it writes, it deletes all but the newest of that kind (`pruneBackups` in `src/server/core/backups.ts`, the numbers in `AUTOMATIC_BACKUPS`), sorted by the time in their names. A file is one of garnish's only when its name matches one of the three patterns exactly (`automaticBackupOf`). The household's own `garnish-backup-*.zip` files, and anything put in the folder by hand, are never touched. The README advises keeping backups somewhere other than the machine running garnish, since they share its disk.

---

## 9. What can go wrong

| What happens | What garnish does |
|---|---|
| The file is not a backup, is damaged, or is from a newer garnish | Refused with every reason; nothing written. |
| A photo the database names has gone missing from disk, or a row names something that is not a stored photo | The backup carries `null` for it and lists it in `missing-images.txt`. The CLI prints the paths; the download shows a warning toast with the count. |
| Two restores in the same second | The second snapshot gets `-1` on its name, so each has its own `.db` and `-images/` folder. |
| The database refuses a row during the replace | The transaction rolls back, the old photos are moved back to `images/` and the staging folder is deleted. The database and photos are unchanged, but the snapshot from step ① (and an empty `-images/` folder if there were no photos) stays in `backups/`. The check is meant to make this impossible; if it happens, it is a bug. |
| The server stops between the commit and the last rename | The database is restored, the old photos are already beside the snapshot, and there is no `images/`: the new photos are in `images.restoring-<snapshot>-images/`. Renaming that folder to `images` finishes the restore by hand. |
| Another device had shopping changes queued offline | The restore generation has changed, so that device drops its queue the next time its shopping page reads the list or tries to send, and says so in a toast. Nothing stale is replayed onto the restored list. |
| A cook was in progress | It ends. Its notes and adjustments are not kept, which the confirm sheet says. |
| A restore was the wrong file | Put the snapshot back by hand (section 3, Undoing it). |

---

## 10. Limits

- **Memory.** A backup is built in memory and a restore reads the whole upload into memory before it starts. The upload cap is 500 MB. One household's recipes and photos are far below that.
- **The zip reader** handles stored and deflated entries in a classic zip, not ZIP64 (row 73). garnish's own backups are always classic zips.
- **No server-side list of backups.** Mealie keeps one; garnish does not (row 131). Download sends the file to the device and keeps nothing.
- **Undo is by hand**, with the server stopped. There is no Undo button.
- **The `.cook` export is the smaller copy.** It leaves out an ingredient's preparation note ("chopped"), alternatives, the photo, rating, favourite, facets and yield, and a duration range gets no timer. Use the JSON when the whole recipe matters.
- **`backups/` is pruned only of garnish's own files.** The CLI's `garnish-backup-*.zip` files pile up until someone deletes them.

---

## 11. Map of the code

```
src/app/features/settings/
  model/backup/
    schema.ts                 the format: garnish.json's zod schema, BACKUP_VERSION, image paths, file names, counts
    check.ts                  checkBackup: envelope, version, schema, then every reference and duplicate
    client.ts                 the screen's calls: downloadBackup, checkRestore, restore, RestoreRefused; MISSING_IMAGES_HEADER
  components/tabs/BackupTab.tsx   Settings › Backup: Download backup (and the missing-photos toast), Choose backup…, the problems
  components/RestoreSheet.tsx     the confirm: "N things become M", the tick, Restore
  routes/api/backup.ts            route table: GET /api/backup.zip, POST /api/restore

src/server/api/backup.ts      handleBackupZip, handleRestore (upload limits, ?check=1)
src/server/backup/
  take.ts                     takeBackup: read the tables, collect the photos (stored names only), zip, list the missing
  restore.ts                  readBackup (unzip and check), restoreBackup (snapshot, stage, move aside, replace, move in, prune)
  backupCli.ts, restoreCli.ts bun run backup / bun run restore
  counts.ts                   the CLIs' one-line count

src/db/models/backup/repo.ts  backupRepository: read, replace (clear children-first, two passes, bump the generation), snapshot, counts, generation
src/db/migrations/040_restore_generation.sql   the restore_generation counter
src/server/core/backups.ts    uniqueBackupPath (-1, -2 for a same-second twin), pruneBackups
src/lib/zip.ts                readZip, writeZip, isZip
src/lib/download.ts           saveFile: a URL or a Blob saved through a throwaway link
src/lib/outbox.ts             adopt: a device's queue dropped when the generation changes
src/api/rpc/shopping.ts       shoppingGeneration
src/server/mcp/safety.ts      the backup before an MCP delete

src/server/api/export.ts                 handleRecipeJson, handleRecipeCook
src/domain/recipes/routes/api/export.ts  route table: /api/recipes/{$slug}.json and .cook
src/domain/recipes/recipe/export.ts      exportedRecipe: the document with its photo as a URL
src/domain/recipes/recipe/cooklang.ts    toCooklang
```

Tests: `test/server/backup/backup.test.ts` (the round trip: back up one database, restore into another that already holds data, back up again, and the two match), `test/app/features/settings/model/backup/check.test.ts` (each way a file can be refused), `test/app/features/settings/routes/api/backup.test.ts` (the HTTP doors), `test/db/backupSnapshot.test.ts`, `test/domain/recipes/recipe/cooklang.test.ts`, `test/domain/recipes/routes/api/export.test.ts`, and `e2e/backup.spec.ts`, which restores a backup in a real browser.

When a new table is added, someone must decide whether it is the household's. If it is, it goes in the schema, in `read()` and `replace()`, and in `clear()`'s list; if not, it stays out of all three. [development.md](../development.md) has that step in its checklist for a new table.

---

## Glossary

| Term | Meaning |
|---|---|
| **Backup** | The whole household as one zip: `garnish.json` and the photos. |
| **Restore** | Replacing the household's data with a backup's. Never a merge. |
| **Export** | One recipe as a readable file (`.json` or `.cook`). Not read back as a restore. |
| **Import** | Adding recipes from a page, a paste or another app's file. Never removes anything. |
| **Snapshot** | The `.db` copy of the database taken just before a restore, for undoing it by hand. |
| **`VACUUM INTO`** | SQLite's command for writing a clean, consistent copy of a live database to a new file. |
| **Normalised** | Each food, unit, aisle and tag written once and named by id everywhere else. |
| **Staging folder** | `images.restoring-<snapshot>-images/`, where a restore's photos wait until the database has committed. |
| **Restore generation** | A counter the server adds one to on every restore; a device whose queued shopping changes were made under another number drops them. |
| **Cooklang** | A plain-text recipe format that marks ingredients and timers inside the steps. |
