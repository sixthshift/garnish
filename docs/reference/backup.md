# Backup and restore

The backup file's format, the endpoints and commands that take and restore one, what a restore changes, and the per-recipe exports. Backup and restore cover the whole household and a restore replaces, never merges; export is one recipe and is never read back.

## Endpoints and commands

| Call | Does | Answers |
|---|---|---|
| `GET /api/backup.zip` | Builds a backup in memory and sends it. Keeps nothing on the server. | The zip, `content-disposition: attachment; filename="garnish-backup-YYYYMMDD-HHmmss.zip"` (UTC), `cache-control: no-store`, and `x-garnish-missing-images: <count>` |
| `POST /api/restore?check=1` | Reads and checks the upload. Writes nothing. | `200 { createdAt, backup: Counts, current: Counts, unusedStatements }`, or `400 { problems: string[] }` |
| `POST /api/restore` | Checks the upload again, then restores it. | `200 { createdAt, counts: Counts, snapshot }`, where `snapshot` is the file name of the copy in `backups/`, or `400 { problems }` with nothing written |
| `GET /api/recipes/<slug>.json` | One recipe's [JSON export](#export). | The document, or `404 {"error":"recipe <slug> not found"}` |
| `GET /api/recipes/<slug>.cook` | One recipe's [Cooklang export](#export). | `text/plain; charset=utf-8`, or the same 404 |
| `bun run backup` | Migrates if needed, then writes `DATA_DIR/backups/garnish-backup-YYYYMMDD-HHmmss.zip`. Refuses to overwrite an existing file. | Prints the path, a one-line count and `missing on disk, left out: <path>` for each missing photo |
| `bun run restore <file.zip>` | Migrates and seeds the database as the server's start would, then restores. | Prints the counts and the snapshot's full path, or `not restored, nothing was changed` and each problem |

Both posts are multipart, with the zip in the field `file`. A restore reads only the upload: no endpoint or screen lists `backups/` or restores a file from it. The upload limit is 500 MB (`MAX_BACKUP_BYTES`, `src/server/api/backup.ts`). Handlers: `handleBackupZip`, `handleRestore` (`src/server/api/backup.ts`), `handleRecipeJson`, `handleRecipeCook` (`src/server/api/export.ts`). CLIs: `src/server/backup/backupCli.ts`, `restoreCli.ts`. Running them is in [Local development](../development/local.md#backup-and-restore-from-the-command-line).

`Counts` (`BackupCounts` in `src/app/features/settings/model/backup/schema.ts`) has one number each for `recipes`, `definitions`, `units`, `aisles`, `tags`, `timeline`, `plan`, `shopping`, `planRules`, `notebook` and `images`. `unusedStatements` is how many house style statements an older backup's `styleRules` list holds, 0 when it has none.

The confirm sheet (`RestoreSheet.tsx`) names the backup's date (`createdAt`), then shows one line a kind, `<now> <kind> become <then>`, for recipes, cooks, plan entries, list lines, ingredients, units, aisles, tags, notes and photos, leaving out a kind that is empty on both sides (`replacementLines`). It shows counts only: no recipe or other name. The planner's rules are not shown. When `unusedStatements` is above 0 it adds a line: "This backup also holds 15 house style statements. The house style is built into Garnish now, so they are not restored. Your recipes are not affected." **Restore** stays disabled until **I understand this replaces everything** is ticked.

## The zip

```
garnish-backup-20261220-071500.zip
├── garnish.json              deflated, 2-space indents
├── missing-images.txt        only when a photo was left out: one path a line
└── images/                   stored, not compressed
    ├── <uuid>.<ext>          recipe photos
    ├── steps/<uuid>.<ext>    step photos
    └── timeline/<uuid>.<ext> cook photos
```

Entries are stamped with the backup's time. The paths are the same as under `DATA_DIR`. A photo is read only when its path is a stored file of its kind's folder (`imageFileOf`); any other path, or a file missing from disk, is written as `null` and listed in `missing-images.txt`. The zip reader handles stored and deflated entries in a classic zip, not ZIP64 (`src/lib/zip.ts`).

## garnish.json

Keys are camelCase. Ids are the database's UUIDs, kept, so every link survives. The file is normalised: a row names an ingredient, unit, aisle, tag or recipe by id, and the top-level list holds the one copy. Timestamps are ISO instants, days are `YYYY-MM-DD`, quantities are numbers or `null`, and text defaults to `''`. Lists are in a stable order (by `position` where there is one, else by name, else by date), so two backups of one database differ only in `createdAt`.

```ts
{
  garnish: {
    format: "garnish-backup",
    version: 1,                 // BACKUP_VERSION; bumped only when an older reader would misread the file
    createdAt: string,          // ISO instant
    appVersion: string          // src/lib/version.ts, for the record; not read back
  },

  aisles: { id, name, position }[],
  units:  { id, name, pluralName, abbreviation, useAbbreviation, fraction, portion,
            standardQuantity, standardUnitId }[],               // standardUnitId → units
  tags:   { id, name, slug }[],
  definitions:  { id, name, pluralName, aliases: string[], aisleId, recipeId, checkIn, lastGotAt, image,
            conversions: { id, unitId, quantity, toUnitId, toQuantity }[],
            packs: { id, quantity, unitId, name }[],
            library: { entry } | null }[],                      // aisleId → aisles, recipeId → recipes

  recipes: {
    id, slug, name, description, image,
    rating, favourite, recipeServings, recipeYieldQuantity, yieldUnitId, recipeYield,
    prepTime, performTime, sourceUrl,
    equipment: string[], keeping: string[],                     // a line each
    tagIds: string[],
    facets,                                                     // each layer an array of its values
    notes: { id, title, text }[],
    parts: {
      id, name,                                                 // '' is the unnamed main body
      ingredients: { id, quantity, quantityMax, unitId, definitionId, note, originalText, fixed,
                     alternatives: { basisQuantity, basisUnitId, note, planPicks,
                                     items: { definitionId, quantity, unitId }[] }[] }[],   // alternatives have no ids
      steps: { id, title, text, summary, ingredientIds: string[], image,
               actions }[]                                      // the step's form, null for one in words
    }[],
    createdAt, updatedAt
  }[],

  timeline: { id, recipeId, occurredOn, message, image, servings, createdAt }[],
  plan:     { id, date, position, meal, recipeId, text, servings, choices, addedToListAt }[],
                                                                // meal: breakfast | lunch | dinner | null
  shopping: { id, position, quantity, unitId, definitionId, text, ticked, assumed, gotBefore, wanted,
              createdAt, updatedAt,
              sources: { id, recipeId, recipeName, partName, servings, quantity, unitId, planDate }[] }[],

  notebook:   { id, text, createdAt, updatedAt }[],
  planRules:  { type, position, params, enabled }[]                      // the planner's rules
}
```

Every list and every field added after the first version has a default, so an older file restores with it empty. An older file's `styleRules`, `plannerRules` and `aiModels` are read past and not restored. An older file's `skipShopping: true` on an ingredient, which is how on hand was written before check-ins, is restored as the `never` check-in. For a step with `actions`, the backup also writes `text` and `summary` as they printed when it was taken, for a person reading the file and for an older Garnish. A restore takes the actions and ignores those words, so a backup taken before a change to the print loses no form. [An action](recipes.md#an-action) has the fields. Derived values are left out: a recipe's `lastMade` is set from the restored timeline, and usage counts are worked out again. The schema is `backupSchema` in `src/app/features/settings/model/backup/schema.ts`.

## What a backup leaves out

A backup leaves these out, and a restore leaves them as they are unless the table says otherwise.

| Left out | Table | On restore |
|---|---|---|
| A cook in progress | `cook_session` | Emptied: every cook in progress ends, and its notes and adjustments are lost |
| A week planned on its own and not yet added | `plan_suggestion` | Emptied |
| The plan-on-its-own setting | `plan_auto` | Kept |
| A restyled recipe's original | `recipe.source_parts`, `source_lists`, `restyled_at` | The restored recipe has no original to go back to |
| MCP clients, grants, token hashes and the pairing code | `oauth_client`, `oauth_grant`, `oauth_token`, `mcp_pairing` | Kept; a connected assistant stays connected |
| Timer alerts: subscriptions, the push key pair, pending alarms | `push_subscription`, `push_vapid`, `timer_alarm` | Kept |
| The models chosen in Settings › AI model | `ai_setting` | Kept |
| The AI provider's endpoint and API key | `ai_connection` | Kept. The key is a secret, so a backup file never holds it |
| Diagnostics | `diagnostic_event` | Kept |
| How many restores this database has had | `restore_generation` | Increased by one |
| When a planner rule was last changed | `plan_rule.updated_at` | Stamped with the time of the restore |
| Migration and seed bookkeeping | `migration`, `seed_batch` | Kept |

`test/app/features/settings/model/backup/columns.test.ts` holds this list and fails on a table or column in neither it nor the format. The library's articles ship as code and are never in the database. An ingredient's link to a library entry is backed up, as its `library` field.

## Checking and restoring

The check (`readBackup` in `src/server/backup/restore.ts`, `checkBackup` in `src/app/features/settings/model/backup/check.ts`) runs in stages and stops at the first that fails: zip signature, unzip, `garnish.json` present, JSON parse, envelope and version, schema, then references and uniqueness, then photos present. References: every id a row names must be in the file, and no id may appear twice. Uniqueness: aisle, unit, tag and ingredient names ignoring case; tag and recipe slugs exactly; an ingredient's conversion pairs.

The restore (`restoreBackup`, `src/server/backup/restore.ts`) then:

1. Copies the database with `VACUUM INTO` to `backups/garnish-pre-restore-YYYYMMDD-HHmmss.db` (`snapshot()` in `src/db/models/backup/repo.ts`).
2. Writes the backup's photos to the staging folder `DATA_DIR/images.restoring-garnish-pre-restore-YYYYMMDD-HHmmss-images/`, emptying it first if it exists.
3. Moves `images/` to `backups/garnish-pre-restore-…-images/`, or makes that folder empty when there was no `images/`.
4. In one transaction (`replace()`), empties every household table children first, inserts the file's rows with `definition.recipeId` and `unit.standardUnitId` set in a second pass, sets each recipe's `lastMade` and adds one to `restore_generation`. A failure moves `images/` back and deletes the staging folder; the snapshot stays.
5. Renames the staging folder to `images/`.
6. Deletes any staging folder an earlier, interrupted restore left (`sweepRestores`), and prunes restore snapshots to the newest ten.

A server stopped between steps 3 and 5 leaves the data folder with no `images/`. On every start (`src/server/core/startup.ts`), `sweepRestores` puts back the folder that matches the database. The restore that made the database is the newest snapshot whose `restore_generation` is one less than the database's (`generationOfSnapshot`). With `images/` missing, that restore's staging folder becomes `images/`. With no such restore, the newest `backups/garnish-pre-restore-…-images/` whose snapshot has the database's own number is moved back instead. A staging folder whose restore didn't make the database is deleted. One that did, beside an `images/` made since, is left and named. Anything done is recorded as a Diagnostics warning named `restore`. What is still done by hand is in the [backup guide](../guides/backup.md#a-restore-was-interrupted).

### Refusals

| Cause | Problem text |
|---|---|
| Not a multipart form | `Expected a file upload` |
| No `file` field | `Missing file field "file"` |
| Empty upload | `That file is empty` |
| Over 500 MB | `That file is too large to be a garnish backup` |
| Not a zip | `This is not a garnish backup: a backup is a .zip file` |
| No `garnish.json` | `This is not a garnish backup: it has no garnish.json` |
| Bad JSON | `garnish.json is not valid JSON` |
| No envelope | `This is not a garnish backup` |
| Newer version | `This backup is from a newer garnish (backup version <n>); update garnish before restoring it` |
| A field fails the schema | `<path>: <reason>`, such as `recipes[0].parts[0].ingredients[0].quantity: Too small: expected number to be >=0` |
| A dangling reference | such as `plan[0].recipeId: recipe <id> is not in the backup` |
| A photo missing from the zip | `<path> is named in garnish.json but is not in the zip` |

Settings shows the first 20 problems, then `…and N more`, under **That backup can't be restored. Nothing was changed.**

## After a restore

A restore wipes every device's waiting shopping-list and notebook changes along with the household's data.

On the device that ran the restore, Settings shows a toast that closes after a few seconds: **Restored from the backup of `<date>`**, then **The database as it was is kept as `<snapshot>`.**, where `<snapshot>` is the file name alone, such as `garnish-pre-restore-20261220-071500.db`. That device empties its own shopping and notebook queues without a message, records the new restore generation for the notebook queue, and reloads every page's data (`clearOutbox` in `src/app/features/settings/components/tabs/BackupTab.tsx`, then `router.invalidate()`).

Every other device learns of the restore from the **restore generation**: one number in `restore_generation`, which every restore increases by one in the same transaction that replaces the data. It is read through the `restoreGeneration` server function (`src/api/rpc/backup.ts`). Each queue stores the number it last saw, under its own key, and compares (`restoredSince` in `src/lib/outbox.ts`):

| Queue | Number stored under | Compared | Message when dropped |
|---|---|---|---|
| Shopping list | `garnish.outbox.generation` | when the shopping page loads, and before each send | **The list was restored from a backup, so the changes waiting on this device were dropped** |
| Notebook | `garnish.outbox.notebook.generation` | when the Notebook page loads, before each send, and before "jot …" adds a note ([notebook reference](notebook.md#after-a-restore)) | **The notebook was restored from a backup, so the changes waiting on this device were dropped** |

| The stored number | Result |
|---|---|
| The same as the server's | The queue is sent as usual. |
| Different | The whole queue is dropped unsent, with the message, and the new number stored. |
| None stored yet (a first visit, or a browser with no storage) | The queue is kept, and the number stored if the browser can. |
| The server's can't be read | Nothing is sent; the queue is kept for the next try. |

The comparison is for a different number, not a higher one. Undoing a restore by hand puts back the database copied before it, with the number it had then, so a device that saw the restore drops what it holds again.

A page left open through the restore still holds the number it read before. The check before its next send finds the new number and drops the whole queue, including what was added on that page since the restore. On the Notebook page that is the first note added or edited afterwards, since every note change is queued first. On the shopping page it is a change queued offline or after a failed send; one sent straight away isn't queued. "Jot …" checks the number before it queues its note ([notebook reference](notebook.md#after-a-restore)), so a note jotted after a restore while connected is kept.

A suggested week from **Plan automatically** is gone after a restore; the setting itself is kept.

## Files in backups/

Garnish writes these into `DATA_DIR/backups/` by itself (`AUTOMATIC_BACKUPS` in `schema.ts`). A second file in the same second gets `-1`, `-2`… before its ending (`uniqueBackupPath`, `src/server/core/backups.ts`). After writing one, Garnish deletes all but the newest of that kind, by the time in the name (`pruneBackups`). Every time in a name is UTC.

| Kind | Name | Written by | Kept |
|---|---|---|---|
| `pre-restore` | `garnish-pre-restore-YYYYMMDD-HHmmss.db` and its `-images/` folder | every restore | 10 |
| `before-mcp` | `garnish-before-mcp-YYYYMMDD-HHmmss.zip` | the MCP `delete_recipe`, at most once every ten minutes (`SAFETY_BACKUP_EVERY_MS`, `src/server/mcp/safety.ts`); the last time is held in memory, so the first delete after a start always writes one. The tool's answer names the file, or says the last one covers the delete | 10 |
| `pre-migrate` | `garnish-pre-migrate-<from>-to-<to>-YYYYMMDD-HHmmss.db` | a start, `bun run migrate`, `backup` or `restore` that applies migrations to an existing database ([persistence](persistence.md#deploy)) | 5 |

Only names matching one of these patterns exactly are pruned (`automaticBackupOf`). `garnish-backup-*.zip` from `bun run backup`, and anything else in the folder, is never deleted.

## Export

Settings › Backup's footer points to the recipe page's ⋯ menu, which has **Download JSON**, **Download Cooklang** and **Copy as Cooklang**.

- JSON (`exportedRecipe`, `src/domain/recipes/recipe/export.ts`): the recipe document as the editor saves it, with the photo as its `/api/images/<file>` address. Not normalised: each line carries its whole unit and ingredient. A step in the house style has its `actions`, with `''` for `text` and `summary`, as in the editor's **Edit as JSON**. Pasted into **Edit as JSON**, it therefore keeps its form in a later build that prints differently.
- Cooklang (`toCooklang`, `src/domain/recipes/recipe/cooklang.ts`; Copy as Cooklang runs it in the browser): metadata lines `>> title`, `description`, `servings`, `prep time` and `cook time` in minutes, `source` and `tags`; a named part as `== Name ==`; each linked ingredient as `@name{quantity%unit}` where the step names it, else at the step's end; an ingredient no step links as a line at the head of its part; a fixed amount as `{=…}`, a range as `{5-6%tbsp}`; a single duration as `~{12%minutes}`, a range of times left as words; a step's title before its text as `Title: text` and its summary as a `>` note; a step in the house style as its actions in sentences, then a `>` line for each warning (`> Warning: …`) and each other note; equipment as cookware on a line of its own before the first part (`#Dutch oven{}`); each keeping line as `> Keeping: …` after the last part; the recipe's notes at the foot as `>` notes. Left out: an ingredient's preparation note, alternatives, photo, rating, favourite, facets and yield.
