# The cook log and photos

A recipe's **last made** date is worked out from its cook log: it is the latest date among the cooks logged for that recipe. That makes any date you log safe. Logging last month's dinner after last week's doesn't move last made back. Deleting the newest entry moves last made to the one before. Delete them all and the recipe is "never made" again.

Each logged cook can carry a photo. Garnish keeps recipe photos, step photos and cook photos the same way. Each is a file on disk named after what it belongs to, and the database holds only the file's name.

## What happens when you log a cook?

You cooked dal tadka on Saturday 28 November for four, typed "Less chilli next time." and took a photo of the bowl. There is one earlier cook, on 3 October. **Made this** on the recipe, or **Finish** after [cooking](cooking.md), opens a sheet with today's date from the phone's own calendar. It also shows the servings the page was showing, an empty comment and no photo. On a phone, **Take photo** opens the camera and **Choose image** opens the phone's own picker, for a photo already taken. The preview comes from the phone's memory, so nothing has been sent yet.

**Save** sends the entry first and the photo second. The photo's file is named after the entry, and the entry has no name until the server creates it. The server checks that the recipe still exists, so a page left open after the recipe was deleted gets an error rather than an entry for nothing. In one step that either happens completely or not at all, it adds the entry and works out last made again. Then the photo goes up as an ordinary form upload, and the server stores it under the entry's name. When both have worked, the page says **Cook logged** and clears this tab's ticks and timers, along with any timer alerts waiting on the server.

If the photo fails, the cook is still logged. The sheet stays open and says **The cook is logged, but the photo did not upload**, with the reason. Pressing **Save** again uploads the photo onto the same entry instead of logging the cook twice.

## Why can you log the date in any order?

Every time an entry is added or deleted, Garnish asks the database for the latest cook date for that recipe and writes it into the recipe as last made. It doesn't just copy the date of the entry you're saving. With the dal:

| Log | Last made |
|---|---|
| Nothing yet | never made |
| 3 October | 3 October |
| 28 November | 28 November |
| A forgotten cook from 1 November, logged afterwards | still 28 November |
| Delete 28 November | 1 November |
| Delete the rest | never made |

A cook is kept as a day, not a moment, because "we had it on Saturday" is what a person knows. Two cooks on the same day are both kept, in the order they were saved.

Once a recipe exists, nothing else writes last made. The editor doesn't offer it, and saving a recipe never touches it. A page opened before someone logged a cook elsewhere can't put the old date back when it saves. Logging a cook doesn't change the recipe's "updated" stamp either, so it doesn't make another device's open editor refuse to save.

## What does last made change?

| Where | What it does with last made |
|---|---|
| The recipe's header | "Last made 28 Nov 2026" with how many cooks are logged, or "Never made" |
| Home, **Haven't made in a while** | Weeknight recipes: never made first, then the longest since, leaving out any made in the last 14 days |
| **To try** on Home, on Recipes and on the planner's shelf | Recipes never made |
| Recipes' **Made most recently** and **Made least recently** sorts | Orders by last made, never made last |
| The planner's shelf | "made 3 weeks ago" or "never made" under each recipe |

The planner that fills a week reads more than last made. A dinner on the plan for a day that has passed counts as eaten, whether or not anyone pressed **Made this**, because a forgotten tap mustn't bring the same dish back week after week. So a dal that was planned for last Tuesday but never logged still shows "never made" on Recipes, while the planner treats it as eaten last Tuesday. How the planner uses this is in [How Garnish plans a week](planning.md#what-counts-as-eaten).

## What goes when you delete an entry?

Open the entry's menu in **History** and choose **Delete**. The confirmation names what the entry holds: "Delete the entry from 28 Nov 2026?", then "Its comment and photo go with it." The entry is deleted and last made is worked out again, so it falls back to the next most recent cook.

The photo's file goes too. Once the entry is gone, Garnish checks whether any row in the database still names the file, and deletes it if none does. It checks only after the delete has gone through, so a delete that fails never costs a photo. The same rule applies whenever a change lets go of a photo. That includes deleting a recipe (along with its step photos and its cooks' photos), a save or restyle that removes a step with a photo, and a photo replaced by a new upload. A file stays as long as any row names it. That's why a duplicated recipe can't lose the original's photo: **Duplicate** copies the files under the copy's own names.

## How are photos stored?

All three kinds of photo are received, checked and stored the same way.

| Photo of | Stored as | How many |
|---|---|---|
| A recipe | `images/<recipe id>.<ext>` in the data folder | one; a new upload replaces it |
| One step of the method | `images/steps/<step id>.<ext>` | one per step |
| A logged cook | `images/timeline/<entry id>.<ext>` | one per cook |

Garnish doesn't trust the file's name or the type the browser claims. It reads the first few bytes, which identify the format, and accepts PNG, JPEG, WebP and GIF up to 20 MB. The format it reads decides the stored extension. A photo straight from an iPhone camera may be HEIC. If the phone sends it as HEIC rather than converting it, Garnish refuses it as not an image. Photos are stored exactly as sent. Nothing is resized, and the small square in **History** is the full photo drawn small.

When each kind is sent depends on what it belongs to:

- **A recipe photo** waits on the phone until you save the recipe, because a new recipe has no name to store it under until then. If the photo then fails, the recipe is still saved and the notice says so. In the editor, **Use a link** takes a photo by its address instead of from the phone: paste the address of the image and Garnish fetches it on the server and shows it, to be saved with the recipe. An import from a web page fetches the page's picture the same way. Both get the same checks, and neither fetches from the household's own network.
- **A step photo** goes up as soon as you pick it, so the step must already have been saved. On a step you've just typed, the editor tells you to save the recipe first. A restyle keeps a photo at the same place in the method when a part has as many steps as before, and otherwise only on a step whose words didn't change ([What Save changes](restyle.md#what-save-changes)).
- **A cook photo** goes up right after its entry is created, as above.

The addresses, the error messages and the caching headers are in [reference › API](../reference/api.md).

## Can you see photos without a connection?

Only the ones already showing ([What the phone keeps](pwa.md#what-the-phone-keeps) explains why). The browser keeps photos it has fetched, but it checks each with the server before using it again, because a replaced photo keeps its address. With no connection, a photo already drawn on an open page stays, and one not yet drawn doesn't appear. Logging a cook needs the connection too.

## What does a backup carry?

A [backup](../guides/backup.md) holds every entry and the photo files the database names. It does not hold last made: a restore works it out again from the restored entries, so the two can't disagree. If a named photo's file has gone missing from the disk, the backup records that photo as missing and lists it in `missing-images.txt`. A restore replaces all the photos along with the database. The full layout is in [reference › Backup](../reference/backup.md).

## Rating and favourite

These sit beside the log on the recipe page but have nothing to do with it. **Rating** is 0 to 5 stars on the recipe as a whole, not on each cook. That follows Mealie, which has no rating on "Made this" either, and avoids a second rating system. You set it from the recipe's header or the review after cooking. **Favourite** is the heart, a yes-or-no flag on the recipe. It feeds the favourites filter on Recipes and the planner's preference for favourites. Setting a rating marks the recipe as updated. Setting the favourite doesn't.

[Checks for contributors](../development/checks.md#cook-history)
