# What belongs to the household?

An ingredient can appear in dozens of recipes. If the household merges two spellings, every recipe line that points at that ingredient should follow the correction. SQLite can enforce those relationships in one store. A directory of recipe files would need another way to keep references valid across edits. One household writes through one server, so a separate database service adds another thing to run for little benefit.

## What should a backup carry?

Ask who would have to recreate the information. The household owns its recipes, photos, notes and corrections to the vocabulary. A deleted starter ingredient should stay deleted, which is why starter data is applied once. The field guide ships with the application. A correction to which article an ingredient opens belongs to the household even though the article itself ships with Garnish.

A backup carries the household's data, not the server's settings: the AI provider's key and the models chosen, a connected assistant, timer alerts, the planning schedule and Diagnostics stay as they are through a restore ([the list](../reference/backup.md#what-a-backup-leaves-out)).

A restore replaces the collection. A restore that merged the file into what was there would leave a database matching neither the backup nor what the household had. An [export](../understanding/backup.md#why-cant-garnish-read-its-own-export-back) solves a smaller problem. It lets someone take a recipe elsewhere without taking the household with it. Garnish never reads an export back, so the line stays clear: a restore replaces the household's data, and an import only adds.

## When is an older edit unsafe?

The editor saves a complete recipe. A laptop left open while a phone corrects a quantity still holds the old quantity, even if the person at the laptop only edits the title. Garnish checks the version the editor started with and refuses a stale save. The cook has to reconcile the changes, but the phone's correction survives. An assistant connected through [MCP](../understanding/mcp.md) is treated differently on purpose. Its edits are adjustments made along the way in a conversation, like the cook's at **Finish**, so they are built from the recipe as it stands and the latest one wins. The cost is that an assistant sending back a recipe's whole list of parts can undo a change made in the app since it read the recipe. See [what the editor keeps](../understanding/recipe.md) for draft recovery.

A phone in a shop has a different problem. It can lose contact with the server halfway down an aisle. Keeping pending ticks and typed lines lets the shopper finish using the open page. Keeping a second copy of the entire app and collection would also let the phone reopen stale pages after a deployment. Garnish accepts that [a reload needs a connection](../understanding/pwa.md).

A restore wipes and replaces the household's data, including the changes waiting on each device. A waiting tick could refer to a replaced line, and a waiting notebook save could bring back a note the backup never contained. Sorting the safe ones from the unsafe would be complicated, and nobody is likely to be relying on the shopping list or the notebook while a restore is on the table. So the rule is simple. The server counts restores, and a queue from an earlier count is discarded even if its target still exists, as is a change made afterwards on a page left open through the restore. [How Garnish runs](runtime.md#what-if-the-household-restored-a-backup-meanwhile) follows this check through a reconnect.
