# Backup and restore

Part of the reference: what is true, stated tersely. The overview is [architecture.md](../architecture.md).

Two pairs of words, kept apart (decisions.md row 131). **Backup and restore** are the whole household: a backup is everything the household made, and a restore *replaces* the database with it — never merges, never overlays — so afterwards the app is exactly as it was when the backup was taken. **Export and import** are one recipe at a time: export is a readable copy (`/api/recipes/:slug.json`, `.cook`), import adds a recipe through the review and never removes anything. Mealie draws the same line: Settings › Backups for the instance, recipe import and export apart from it.

**Taking one.** `bun run backup` writes `DATA_DIR/backups/garnish-backup-YYYYMMDD-HHmmss.zip` (UTC); Settings › Backup's **Download backup** fetches the same file from `GET /api/backup.zip` (`downloadBackup`, saved by `saveFile` in `src/lib/download.ts`) and keeps nothing on the server. It is read from the live database through the repositories, so it is consistent with what the app shows. A photo is opened only when its path is a stored file of its kind's folder (`images/<uuid>.<ext>`, `images/steps/…`, `images/timeline/…`, by `imageFileOf`); a missing file or any other path is written as null and listed in `missing-images.txt` in the zip, its count in the `x-garnish-missing-images` header, and the page then shows a warning toast ("Backed up, but N photos were missing").

**What garnish writes into `backups/` by itself, and keeps.** Each automatic file is named so a same-second twin gets `-1`, `-2`… before its ending (`uniqueBackupPath`, `src/server/core/backups.ts`), and after writing one garnish deletes all but the newest of that kind by the time in the name (`pruneBackups`, limits in `AUTOMATIC_BACKUPS`; decisions.md row 243):

| Kind | Name | Written by | Kept |
|---|---|---|---|
| `pre-restore` | `garnish-pre-restore-YYYYMMDD-HHmmss.db` and its `-images/` folder | every restore | 10 |
| `before-mcp` | `garnish-before-mcp-YYYYMMDD-HHmmss.zip` | the MCP `delete_recipe`, at most one per ten minutes | 10 |
| `pre-migrate` | `garnish-pre-migrate-<from>-to-<to>-YYYYMMDD-HHmmss.db` | the server's start, `bun run migrate`, `backup` or `restore` when it applies migrations to an existing database (`VACUUM INTO`; [persistence](persistence.md#deploy)) | 5 |

Only names that match one of these patterns exactly are pruned (`automaticBackupOf`); `garnish-backup-*.zip` and anything else in the folder are never touched.

**Restoring one.** `bun run restore <file.zip>`, or an upload from Settings › Backup's Danger zone, last on the page, behind Mealie's confirm: the sheet names what will be replaced (recipes, cooks, plan entries, list lines) and Restore stays disabled until "I understand this replaces everything" is ticked. Either way:
1. The file is read and checked in full — zip, `garnish.json` against the schema, every reference resolved, the version known — before anything is touched. A failure names the problem and writes nothing.
2. A `.db` snapshot of the current database (`VACUUM INTO`, `backups/garnish-pre-restore-YYYYMMDD-HHmmss.db`) is taken, so a wrong file can be undone by hand. It is a safety net, not a backup the household chooses.
3. The new images are written to a staging folder of this restore's own (`images.restoring-<snapshot name>-images/`), then `images/` moves beside the snapshot as `garnish-pre-restore-…-images/` (an empty folder when there was none, so the snapshot always has one).
4. One transaction empties the household's tables (cooking sessions first), inserts the file's rows and adds one to the restore generation. A failure moves the old `images/` back and deletes the staging folder, so the database and its photos never disagree.
5. After the commit the staged folder is renamed to `images/`, and old snapshots beyond the newest ten are pruned. The snapshot and its photos undo a restore together.

**Container.** A zip: `garnish.json` and the image files under the paths the JSON names. Images go in stored (they are already compressed), the JSON deflated.

```
garnish-backup-20261007-091500.zip
├── garnish.json
└── images/
    ├── <uuid>.<ext>            recipe images
    ├── steps/<uuid>.<ext>      step photos
    └── timeline/<uuid>.<ext>   cook photos
```

**Rules for `garnish.json`.**
- Keys are camelCase, the domain documents' names. Ids are the database's UUIDs, kept, so every link survives a round trip: an ingredient to its food, a food to the recipe that makes it, a plan entry or a shopping source to its recipe.
- Normalised: a row names a food, unit, aisle, tag or recipe by id, and the top-level list holds the one copy. Nothing is written twice, so nothing can disagree.
- Timestamps are ISO instants (`2026-10-07T09:15:00.000Z`), days are `YYYY-MM-DD`, quantities are numbers or null, text defaults to `''`, never null.
- An image is a path inside the zip (`images/steps/9b1c….jpg`) or null. An image the database names but the disk does not have is written as null.
- Lists are in a stable order (by `position` where there is one, else by name, else by date), so two backups of the same database differ only in `createdAt`.
- Derived values are left out: `recipe.lastMade` (from the timeline) and a food's or tag's usage counts.

**Shape.**

```ts
{
  garnish: {
    format: "garnish-backup",
    version: 1,                 // bumped only when a reader of the old shape would misread the new one
    createdAt: string,          // ISO instant
    appVersion: string          // src/lib/version.ts, for the record; not read back
  },

  aisles: { id, name, position }[],
  units:  { id, name, pluralName, abbreviation, useAbbreviation, fraction, portion,
            standardQuantity, standardUnitId }[],               // standardUnitId → units
  tags:   { id, name, slug }[],
  foods:  { id, name, pluralName, aliases: string[], aisleId, recipeId, skipShopping,
            conversions: { id, unitId, quantity, toUnitId, toQuantity }[],
            packs: { id, quantity, unitId }[],
            library: { entry } | null }[],
                                                                // aisleId → aisles, recipeId → recipes

  recipes: {
    id, slug, name, description, image,
    rating, favourite, recipeServings, recipeYieldQuantity, yieldUnitId, recipeYield,
    prepTime, performTime, sourceUrl,
    tagIds: string[],
    facets,                                                     // each layer an array of its values
    notes: { id, title, text }[],
    parts: {
      id, name,                                                 // '' is the unnamed main body
      ingredients: { id, quantity, quantityMax, unitId, foodId, note, originalText, fixed,
                     alternatives: { basisQuantity, basisUnitId, note, planPicks,
                                     items: { foodId, quantity, unitId }[] }[] }[],   // no ids
      steps: { id, title, text, summary, ingredientIds: string[], image }[]
    }[],
    createdAt, updatedAt
  }[],

  timeline: { id, recipeId, occurredOn, message, image, servings, createdAt }[],

  plan: { id, date, position, meal, recipeId, text, servings, choices, addedToListAt }[],   // meal: breakfast | lunch | dinner | null; addedToListAt: ISO instant or null

  shopping: {
    id, position, quantity, unitId, foodId, text, ticked, createdAt, updatedAt,
    sources: { id, recipeId, recipeName, partName, servings, quantity, unitId, planDate }[]
  }[],

  styleRules:   { id, position, text, enabled, createdAt, updatedAt }[],
  aiModels:     { use, model }[],
  notebook:     { id, text, createdAt, updatedAt }[],
  planRules:    { type, position, params, enabled }[]   // the planner's rules, one a type (rows 264, 265); a backup's older plannerRules and planner model are read and not restored
}
```

**Left out, on purpose.**
- Restyle originals: `recipe.source_parts` and `recipe.restyledAt`. The backed-up steps are the recipe's current steps; a restored recipe reads as if it had never been restyled, and Restore original has nothing to offer.
- The MCP server's OAuth clients, grants and token hashes belong to the server and the clients it let in. A restore leaves them as they are, so a connected assistant stays connected.
- Timer alerts: push subscriptions, the VAPID key pair and pending alarms belong to the server and the devices that subscribed to it, not to the household's data. A restore leaves them as they are.
- Cooking sessions (`cook_session`): not in the file, and `clear()` empties the table first, so every cook in progress ends; the confirm sheet says "Any cooking in progress ends, and its notes and adjustments are not kept".
- `restore_generation` (migration `040_restore_generation.sql`): one row counting the restores this database has had, bumped inside the restore's transaction, never read from or written to the file.
- `diagnostic_event` and `mcp_pairing`: not in the file; a restore leaves both alone.
- Bookkeeping: the `migration` and `seed_batch` tables. A restore runs into a database already migrated and seeded, and keeps that database's own record of both.

**Reading it back.** A version newer than the reader knows is refused by name; an older one is read by the same schema, its missing fields filled by zod defaults; there is no upgrade step, and `backupSchema` accepts only `version: 1`. References run both ways (a food may name the recipe that makes it, a recipe's rows name foods; a unit may name its standard unit), so the insert runs in two passes: the lists in the order above with `food.recipeId` and `unit.standardUnitId` held back, then those two set once every row exists. A reference to an id the file does not hold fails the check in step 1.
- The check runs in stages and stops at the first that fails, so only one stage's problems show at a time: zip signature, unzip, `garnish.json` present, JSON parse, envelope and version, schema, references and uniqueness (aisle, unit, tag and food names case-folded; tag and recipe slugs; per-food conversion pairs), then images present. Settings shows the first 20 problems, then "…and N more".
- The staging folder is named for its snapshot, so two restores never share one; a restore removes only its own. Moving `images/` aside happens before the commit and the staged folder moves in after it: a server stopped between the two leaves no `images/`, the new photos in the staging folder.
- Zip entries are stamped with the backup's time; `garnish.json` is pretty-printed with 2-space indents; `missing-images.txt` is present only when a photo was left out. The CLI prints the left-out paths.
- `bun run backup` refuses to overwrite an existing file; `bun run restore` migrates and seeds before restoring.
- After a restore, Settings clears this device's shopping outbox and calls `router.invalidate()`. Other devices drop theirs when they next see a different restore generation: the shopping route's loader reads it (`shoppingGeneration`), `useOutbox` reads it again before a flush, and `Outbox.adopt` compares it with `garnish.outbox.generation` in `localStorage`, dropping the queue with a toast when it differs. A device with no recorded generation keeps its queue (decisions.md row 244).
- `/api/restore` refusals before the check: `Expected a file upload`, `Missing file field "file"`, `That file is empty`, `That file is too large to be a garnish backup`. `GET /api/backup.zip` sends `cache-control: no-store`. The `.json`/`.cook` 404 body is `{"error":"recipe <slug> not found"}`.
- How it all works, a backup and restore followed through, is [backup.md](../features/backup.md).
