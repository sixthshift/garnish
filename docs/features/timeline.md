# How the cook log and photos work

A walkthrough of two things that meet in one place: the **cook log**, where pressing "Made this" on a recipe records that it was cooked, and the **photos** garnish keeps, for a recipe, for one step of its method and for one logged cook. They are on one page because a logged cook may carry a photo, and all three kinds of photo travel the same road from the phone to the disk. The terse facts (endpoints, the size cap, the backup's layout) are in [reference › API](../reference/api.md), [reference › Backup](../reference/backup.md) and [reference › Persistence](../reference/persistence.md). Why it was built this way is in [decisions.md](../decisions.md), rows 41, 43, 51, 65, 79, 91, 131 and 161.

Each section says the idea in plain words first and then names the code. Every request, answer and file listing below was captured from a real run against a temporary data folder, calling the same handlers and server functions the app calls, with a tiny real JPEG and PNG as the photos. Ids are as they came out; long output is cut and marked.

---

## 1. The idea in one paragraph

When you cook a recipe, you press **Made this**, pick the day, say how many it served, add a comment if you like ("less chilli next time") and, if you like, a photo from the phone. garnish keeps that as one entry in the recipe's **history**: a row in the database with the date, the servings and the comment, and the photo as a file on disk whose name the row remembers. From those entries garnish works out one fact about the recipe, **when it was last made**, and that one fact drives several screens: "Haven't made in a while" and "To try" on Home, the planner's shelf and its suggestions, the library's "never made" shelf and its "made most recently" sort. Recipe photos and step photos are kept the same way as cook photos: a file on disk named after what it belongs to, with only the name in the database. A backup carries the files with the database, so a restore brings both back together.

---

## 2. What is involved

```
  Phone (the recipe page)                         garnish server                         Data folder (DATA_DIR)
  ───────────────────────                         ──────────────                         ──────────────────────
  "Made this" sheet ──── ① createTimelineEvent ──▶ timeline repository ─── insert ──────▶ garnish.db
    date, servings,        (server function)        and recompute ───── update ────────▶   timeline_event
    comment, photo                                  recipe.last_made                        recipe.last_made
        │
        └──────────── ② POST /api/timeline/:id/image ─▶ image upload handler
                       (multipart, field "image")       check: event exists, not empty,
                                                        ≤ 20 MB, really an image
                                                        storeImage ─────── write ─────────▶ images/timeline/<eventId>.jpg
                                                        point the event at the file ──────▶ timeline_event.image

  History list ◀──────── ③ GET /api/images/timeline/<eventId>.jpg ◀── read ─────────────── images/timeline/…
    (through the service worker, which keeps a copy for offline)
```

| In plain words | In the code |
|---|---|
| **A logged cook**, one entry in a recipe's history | A `timeline_event` row (`src/db/models/timeline/schema.ts`), the `TimelineEvent` type in `src/domain/recipes/recipe/recipe.ts` |
| **The Made this sheet**: date, servings, comment, photo | `MadeThisButton.tsx` and `MadeThisSheet.tsx` in `src/domain/recipes/components/recipe/` |
| **Saving a cook**: the entry first, then the photo | `saveCook` and `saveCookAndClear` in `src/domain/recipes/components/recipe/saveCook.ts` |
| **The three calls the page makes** about the log | `listTimeline`, `createTimelineEvent`, `deleteTimelineEvent` in `src/api/rpc/timeline.ts` |
| **The keeper of the log**, which also works out "last made" | `timelineRepository` in `src/db/models/timeline/repo.ts` (`create`, `remove`, `recompute`) |
| **Last made**: the date of the newest cook | `recipe.last_made` (`lastMade` in code), a timestamp at midnight UTC of that date |
| **"3 weeks ago"**: how long since, said one way everywhere | `sinceMade` and `daysSinceMade` in `src/domain/recipes/recipe/made.ts` |
| **The History list** on the recipe page | `TimelineList` (`Timeline.tsx`) and `TimelineRow.tsx` |
| **The photo picker** used by every photo field | `ImageUpload` in `src/components/ui/ImageUpload.tsx` |
| **Sending a photo** from the browser | `uploadTimelineImage`, `uploadRecipeImage`, `uploadStepImage` in `src/lib/images.ts` |
| **What counts as an image**, and the size cap | `sniffImage`, `MAX_IMAGE_BYTES`, `imageContentType` in `src/lib/imageFile.ts` |
| **Receiving and serving a photo** | `src/server/api/images.ts` (`upload`, `handleUpload…Image`, `handleGetImage`) |
| **Writing the file** | `storeImage` and `imageDir` in `src/server/core/images.ts` |
| **Which rows name a file**, and deleting one nothing names | `images.inUse` in `src/db/models/image/repo.ts`; `releaseImages` and `checkImage` in `src/server/core/imageRefs.ts` |
| **The addresses** | `src/domain/recipes/routes/api/images.ts`, `stepImages.ts`, `timelineImages.ts` |
| **Rating** (stars) and **favourite** (the heart) | `recipe.rating` and `recipe.favourite`, set by `setRating` and `setFavourite` in `src/api/rpc/recipes.ts` |

---

## 3. One cook, end to end

You cook dal tadka on Saturday 28 November, open the recipe on your phone, and press **Made this**. You leave the servings at 4, type "Less chilli next time." and take a photo of the bowl. Here is everything that happens, then what happens when you later delete the entry.

### Before: a recipe never made

The recipe as it stands has no history, so its last-made date is empty:

```json
{ "id": "9543d048-013c-4adb-b3d1-4e1a7116d2a4", "slug": "dal-tadka",
  "lastMade": null, "rating": null, "favourite": false }
```

Because `lastMade` is null, this recipe is what Home calls "To try", the planner's shelf lists under its "try" tab, and the library shows on its "never made" shelf.

### The sheet

The sheet (`MadeThisSheet`) opens with today's date, taken from the phone's own clock and calendar (`todayIso`), the servings the page is showing (the recipe's own servings, or what you scaled it to), an empty comment and no photo. Picking a photo uses the phone's ordinary file picker (`<input type="file" accept="image/*">`), which on a phone offers the camera and the photo library. The picked file is shown as a preview straight away from the phone's memory; nothing has been sent yet.

On **Save**, the sheet checks only that the date is a real date ("Pick a date." if not) and hands two things to `saveCook`: the entry (`{ occurredOn, message, image: null, servings }`) and the photo file, kept apart.

### ① The entry is written

**The entry goes first and the photo second, because the photo's file is named after the entry, and the entry has no id until the server makes it.** `saveCook` calls the server function `createTimelineEvent` with the recipe's id and the entry:

```json
{ "recipeId": "9543d048-013c-4adb-b3d1-4e1a7116d2a4",
  "event": { "occurredOn": "2026-11-28", "message": "Less chilli next time.", "image": null, "servings": 4 } }
```

On the server, the input is checked against the same zod schema the type is made from (`timelineEventInputSchema`: a `YYYY-MM-DD` date, a comment, servings above zero or null). An `image`, if one is sent at all, must be the bare name of a cook photo already in `images/timeline/` (`checkImage`); anything else, a path or a `..`, is refused, so no row can point a backup or a delete outside the image folder. The function then checks that the recipe still exists, so a page left open after the recipe was deleted gets a not-found instead of writing an entry for nothing. Then the timeline repository's `create` does two things **in one transaction**, so they happen together or not at all:

1. inserts the `timeline_event` row with a new random id;
2. **recomputes last made**: it asks the database for the latest `occurred_on` among this recipe's entries and writes it to `recipe.last_made`, as midnight UTC of that day.

The answer is the stored entry:

```json
{
  "id": "1cfcbffa-aefd-420e-9e95-fc1c3274de4e",
  "recipeId": "9543d048-013c-4adb-b3d1-4e1a7116d2a4",
  "occurredOn": "2026-11-28",
  "message": "Less chilli next time.",
  "image": null,
  "createdAt": "2026-12-02T08:21:21.119Z",
  "servings": 4
}
```

and the recipe now reads:

```
lastMade: "2026-11-28T00:00:00.000Z"
```

Two things about the date. The cook is kept as a **day**, not a moment, because "we had it on Saturday" is what a person knows; the database refuses anything not shaped like a date (`occurred_on_is_a_date`, a `GLOB` check). And `createdAt` is the moment the entry was saved, which only matters for putting two cooks on the same day in order.

**Last made is recomputed, not just set to the new date.** If you log a cook from last month after one from last week, last made stays at last week. This is why the date can be picked freely in the sheet.

### ② The photo is sent

With the entry's id in hand, `saveCook` sends the photo. `uploadTimelineImage` (`src/lib/images.ts`) builds an ordinary browser form upload, the kind a web page uses for any file, with the file in a field called `image` (the same field name Mealie uses):

```http
POST /api/timeline/1cfcbffa-aefd-420e-9e95-fc1c3274de4e/image
content-type: multipart/form-data; boundary=…

(the field "image", holding IMG_2041.jpg)
```

The photo goes up exactly as the phone hands it over. garnish does not shrink or re-encode it on the phone or on the server.

The route file (`timelineImages.ts`) only connects the address to `handleUploadTimelineImage` in `src/server/api/images.ts`. That handler and the recipe and step ones share one function, `upload`, which runs these checks in order and stops at the first that fails:

1. **Is the id shaped like an id, and does the entry exist?** If not, 404, before the body is even read.
2. **Is the body small enough?** The whole body may be 20 MB plus 64 KB for the form's own wrapping (`MAX_UPLOAD_BYTES`). A body whose `Content-Length` says more is refused with 413 before any of it is read; one that says nothing, or lies, is read only up to that limit and refused with 413 the moment it passes (`readCapped`), so a huge upload is never held in memory whole.
3. **Is the body a form upload?** If not, 400.
4. **Is there a file in the `image` field, and is it not empty?**
5. **Is the file 20 MB or less?** (`MAX_IMAGE_BYTES`.) If not, 413.
6. **Is it really an image?** garnish does not trust the file's name or the type the browser claims. It **sniffs** the first few bytes, which every image format starts with a fixed signature for: PNG files start with `89 50 4E 47…`, JPEG with `FF D8 FF`, GIF with `GIF87a` or `GIF89a`, WebP with `RIFF…WEBP` (`sniffImage`). Anything else is refused. The sniffed format, not the file name, decides the extension the file is stored under.

The phone's photo passes, and `storeImage` (`src/server/core/images.ts`) writes it:

- into the folder for its kind, `images/timeline/` under the data folder, creating the folder if it is the first photo ever;
- under the name **`<the entry's id>.<sniffed extension>`**;
- and then deletes any other file in that folder for the same id under a different extension, unless a row still names it. So replacing a JPEG with a PNG leaves only the PNG.

Finally the entry is pointed at the file (`timeline.setImage`). If the entry named a different file before, that file is deleted once no row names it (`releaseImages`). The answer is the stored file name, Mealie's shape:

```http
200
{ "image": "1cfcbffa-aefd-420e-9e95-fc1c3274de4e.jpg" }
```

The data folder now holds:

```
images/
└── timeline/
    └── 1cfcbffa-aefd-420e-9e95-fc1c3274de4e.jpg
```

Only the file name is in the database, never the bytes. A database with photos inside it would grow with every cook and make every backup of the database a backup of every photo.

After both writes, `saveCookAndClear` clears what this tab kept for the cook (`clearCook`): the ticks on the recipe's ingredients and steps, and its timers, with each timer's alarm on the server, so next time starts fresh and nothing rings later. It clears them only now, after the save has worked, so a failed save leaves them for another try. The page shows "Cook logged" with the date, closes the sheet, and refreshes its data (`useMutate` re-runs the page's loader).

The review at the end of cooking (`ReviewPage.tsx`, see [cooking.md](cooking.md)) logs a cook through the same `saveCookAndClear`, with the same date, servings, comment and photo.

### ③ The photo is shown

The recipe page's loader (`recipeIndex.ts`) reads the history with `listTimeline`, newest first (ties within a day go to the one saved later):

```json
[{ "id": "1cfcbffa-aefd-420e-9e95-fc1c3274de4e", "occurredOn": "2026-11-28",
   "message": "Less chilli next time.", "servings": 4,
   "image": "1cfcbffa-aefd-420e-9e95-fc1c3274de4e.jpg", … }]
```

The history is a folded section titled **History** with the count beside it ("1 cook"), closed by default on a phone because it is read rarely (row 65) and open in its own column on a wide desktop. Each entry is one row: the date, "serves 4", the comment cut to one line (a tap shows it whole), and a small square thumbnail of the photo. The thumbnail's address is built by `timelineImageUrl`:

```http
GET /api/images/timeline/1cfcbffa-aefd-420e-9e95-fc1c3274de4e.jpg
```
```http
200
content-type: image/jpeg
content-length: 13
etag: W/"d-mx5uww2r"
cache-control: private, max-age=0, must-revalidate
```

(13 bytes because the test photo was a tiny JPEG.)

Before touching the disk, `handleGetImage` checks that the name is exactly `<uuid>.<png|jpg|webp|gif>`. Anything else, such as `../../garnish.db`, is refused with `400 {"error":"invalid image name"}`, so an address can never reach outside the image folder.

**Caching.** The header `max-age=0, must-revalidate` tells the browser to ask every time whether the photo has changed, because a replaced photo keeps its address. The asking is cheap: the `etag` is a fingerprint made from the file's size and the time it was last written, and when the browser sends it back (`if-none-match`) and nothing changed, garnish answers with no body at all:

```http
304
etag: W/"d-mx5uww2r"
```

**Offline.** The service worker treats every `/api/images/…` address as data: it fetches from the network first and keeps a copy of each successful answer in its data cache, which survives new versions of the app. When the phone is offline, it answers from that copy. So a photo you have seen once while online is there in the kitchen with no signal; one you have never opened is not. How the service worker works in general is in [runtime.md](runtime.md#6-the-service-worker).

### What "last made" feeds

The one date the log produces is read in several places, each saying it its own way but using `sinceMade` for the words ("today", "yesterday", "10 days ago", "3 weeks ago", "6 months ago", "a year ago"):

| Where | What it does with last made |
|---|---|
| The recipe page's header | "Last made 28 Nov 2026 · 1 time" (the count is the history's length), or "Never made" |
| Home, **Haven't made in a while** | Weeknight recipes only: never made first, then the oldest last-made, leaving out any made in the last 14 days (`longestSinceMade`, `src/domain/home/home/tiles.ts`) |
| Home, **To try** | Recipes with no last made, newest first (`toTry`) |
| The planner's shelf | A "try" tab of never-made recipes, the others ordered oldest-made first, each with "made 3 weeks ago" or "never made" (`src/domain/plan/components/week/shelf.ts`) |
| Filling a week | "To try" picks are never-made recipes not marked for any part of the week (`fill.ts`) |
| The planner's AI suggestions | Each recipe is described to the model as "never made" or "last 2026-11-28"; separately, every cook logged in the recent weeks is listed as RECENT (`timeline.recent`) so it does not suggest what you just had |
| The library | The "never made" shelf (`neverMade`, `last_made IS NULL`) and the sorts "Made most recently" and "Made least recently" |

### Deleting the entry

Say there was an earlier cook too, on 3 October. Last made is the later one:

```
lastMade: "2026-11-28T00:00:00.000Z"
```

You open the row's menu and choose **Delete**. A confirmation names what the entry holds: "Delete the entry from 28 Nov 2026?" and "Its comment and photo go with it." (row 161). On confirm, `deleteTimelineEvent({ id })` runs, and the repository's `remove` deletes the row and recomputes last made in one transaction:

```json
{ "id": "1cfcbffa-aefd-420e-9e95-fc1c3274de4e" }
```
```
lastMade: "2026-10-03T00:00:00.000Z"
```

Delete the October cook as well and last made goes back to `null`: the recipe is "To try" again.

**The photo file goes with it** (row 247). Once the row is gone, `deleteTimelineEvent` asks whether any row still names the file (`images.inUse`) and, since none does, deletes it (`releaseImages`). The check comes after the delete has committed, so a delete that fails never costs a photo:

```
images/
└── timeline/                                         ← empty
GET /api/images/timeline/1cfcbffa-…png  →  404
```

The same rule runs wherever a write lets go of a photo: deleting a whole recipe (its photo, its step photos and its cooks' photos, from the app or the MCP connector), a save, restyle or restore that drops a step with a photo, and a photo replaced by a new upload. A file is kept while any row still names it, which is how a duplicated recipe's photos stay safe (section 4).

---

## 4. A recipe photo and a step photo

All three kinds of photo go through the same `upload` function and the same `storeImage`, with the same checks and the same answers. What differs is what the photo belongs to, where its file goes and when it is sent.

```
                        address                                         file                                  the name is kept in
  recipe photo   POST   /api/recipes/<recipeId>/image                   images/<recipeId>.<ext>               recipe.image
  step photo     POST   /api/recipes/<recipeId>/steps/<stepId>/image    images/steps/<stepId>.<ext>           step.image
  cook photo     POST   /api/timeline/<eventId>/image                   images/timeline/<eventId>.<ext>       timeline_event.image
```

Real answers from the same run:

```http
POST /api/recipes/9543d048-…/image                                   → 200 {"image":"9543d048-013c-4adb-b3d1-4e1a7116d2a4.jpg"}
POST /api/recipes/9543d048-…/steps/9370f87f-…/image                  → 200 {"image":"9370f87f-b276-48c8-a1df-21f1f8ca0d71.jpg"}
POST /api/recipes/9543d048-…/steps/11111111-…/image  (no such step)  → 404 {"error":"step 11111111-1111-4111-8111-111111111111 not found"}
```

and the folder afterwards:

```
images/
├── 9543d048-013c-4adb-b3d1-4e1a7116d2a4.jpg            recipe photo
├── steps/
│   └── 9370f87f-b276-48c8-a1df-21f1f8ca0d71.jpg        step photo
└── timeline/
    └── 1cfcbffa-aefd-420e-9e95-fc1c3274de4e.png        cook photo
```

Each kind is served only from its own address: a cook photo's file name asked for at `/api/images/` (the recipe photo address) is a 404. Because every file is named after the thing it belongs to, a recipe has at most one photo, a step one, a cook one, and a new upload replaces the old.

**A recipe document may name only stored photos.** `createRecipe` and `updateRecipe` check every photo name the document carries, the recipe's and each step's: it must be a bare `<uuid>.<ext>` that exists in its own folder (`checkRecipeImages`). The one allowance is a name the recipe already has, which a save may keep even if its file has gone missing, so a lost file never blocks a save. **Duplicate** copies the photo files under the copy's own ids (`copyImage`), so replacing or deleting one recipe's photo never takes the other's; the copy also keeps every step's title, summary and links.

**The recipe photo is sent after the recipe is saved.** In the editor you pick a photo, and it is held on the phone (and shown as a preview) until you press Save. The editor saves the recipe first, `createRecipe` or `updateRecipe`, and then uploads the photo under the recipe's id (`useRecipeForm.ts`). A new recipe has no id until that save, which is why the order is fixed. If the photo fails, the recipe is still saved and the notice after saving says the photo did not go. Removing the photo in the editor clears `recipe.image` on save. The field takes a file only; there is no "paste an image address" field (row 79). An import from a web page keeps the page's picture by fetching it on the server (`fetchImage`, `src/server/import/imageFetch.ts`), with the same 20 MB cap and the same sniffing, and then sends it up this same road. How a recipe is saved is [recipe.md](recipe.md).

**A step photo is sent the moment you pick it.** The step must already exist in the database, because the address names the step and the server checks that this recipe has a step with that id (`hasStep`, row 91). A step you have just typed has never been saved, so the upload is a 404, and the editor tells you to save the recipe first (row 130 decided against holding the file until the save). When the upload works, the server has already pointed the step at the file, and the editor also writes the name into the step it is editing, so that the next save, which writes every step again, keeps it: the photo's name rides in the recipe document beside the step's text. The run confirms it: saving the whole recipe through `updateRecipe` afterwards left the step's `image` as it was. A restyle keeps the photo of a step it kept word for word, or rewrote in place in a part whose step count did not change; a step it merged, split or moved is a new step, and a photo on a step that went is deleted once nothing names it (see [restyle.md](restyle.md)).

**A cook photo is sent right after its entry is created**, as in section 3.

### Rating and favourite

Neither of these involves photos or the log, but both sit beside it on the recipe page and are easy to confuse with it.

- **Rating** is 0 to 5 stars on the recipe itself, set from the recipe page's header (`setRating`; 0 clears it). It is not per cook: Mealie's "Made this" has no rating either, and row 41 chose that over Tandoor's per-cook rating to avoid a second rating system. Neither rating nor last made appears in the editor (row 51): you rate a recipe when you have cooked it, not while typing it in.
- **Favourite** is a yes/no flag on the recipe (row 43), the heart on a card or the recipe page, written straight away by `setFavourite`. It feeds the library's favourites filter and the planner's preference for favourites.

Setting a rating marks the recipe as updated; setting the favourite flag does not.

---

## 5. What is kept where

| Thing | Where | In a backup? | After a restore |
|---|---|---|---|
| A logged cook (date, comment, servings) | `timeline_event` row in `garnish.db` | yes, in `garnish.json` | the backup's entries |
| Last made | `recipe.last_made` | **no**, it is left out as derived | worked out again from the restored entries |
| Rating, favourite | columns on `recipe` | yes | the backup's |
| A photo's name | `recipe.image`, `step.image`, `timeline_event.image` | yes, as a path inside the zip (`images/timeline/1cfcbffa-….png`) | the backup's |
| A photo's bytes | a file under `DATA_DIR/images/`, `images/steps/`, `images/timeline/` | yes, every file the database names | the backup's files |
| A photo no row names any more | deleted when the write that let go of it commits; one left by an older version, or by a failure after the commit, stays | no | moved aside with the old `images/` |
| A photo seen on the phone | the service worker's data cache, on that phone | no | refreshed the next time it is fetched online |

The backup taken in the run held exactly the three named files beside the JSON:

```
garnish.json (17851 B)
images/9543d048-013c-4adb-b3d1-4e1a7116d2a4.jpg (13 B)
images/steps/9370f87f-b276-48c8-a1df-21f1f8ca0d71.jpg (13 B)
images/timeline/1cfcbffa-aefd-420e-9e95-fc1c3274de4e.png (67 B)
```

and its timeline entry names its photo by that path:

```json
{ "id": "1cfcbffa-…", "recipeId": "9543d048-…", "occurredOn": "2026-11-28",
  "message": "Less chilli next time.", "image": "images/timeline/1cfcbffa-aefd-420e-9e95-fc1c3274de4e.png",
  "servings": 4, "createdAt": "2026-12-02T08:21:21.119Z" }
```

After the entry was deleted, the next backup held only the recipe and step photos.

Three rules follow from row 131, and [backup.md](backup.md) explains them in full:

- **A backup carries only what the database names.** It walks every recipe, step and cook, reads the file each names, and adds it to the zip. A name whose file is missing, or that is not a stored file of its own folder (`images/<kind>/<uuid>.<ext>`, so a row naming `../../garnish.db` is never opened), becomes null in the backup rather than a broken reference, and the zip lists it in `missing-images.txt`; the download says how many with a toast.
- **A restore replaces, it never merges.** The backup's photos are written to a staging folder first; the current `images/` folder is moved beside the safety snapshot of the old database (an empty folder is put there if there was none), the database is replaced, and the staged folder takes the old one's place. If replacing the database fails, the old `images/` is moved back. So a restore also clears out any leftover photos, and undoing a restore puts the old database and its photos back together.
- **Last made is not stored in the backup.** The restore works it out from the cooks it has just written, so the two can never disagree.

The volume the container mounts holds the database and the images together, so the photos survive a restart or a new version of the app like the database does.

---

## 6. What can go wrong

These are the real answers from the run, all `400` unless marked:

| What happened | Answer |
|---|---|
| The file is not an image (a text file named `fake.jpg`) | `{"error":"not a png, jpeg, webp or gif image"}` |
| The file is empty | `{"error":"empty file"}` |
| The file, or the whole body, is over 20 MB | `413 {"error":"file larger than 20971520 bytes"}` |
| No file in the `image` field | `{"error":"missing file field \"image\""}` |
| The body is not a form upload | `{"error":"expected a multipart/form-data body"}` |
| The entry, recipe or step does not exist (or is not this recipe's step) | `404 {"error":"timeline event 99999999-… not found"}` |
| An image address with a bad name | `{"error":"invalid image name"}` |
| An image address for a file not on disk | `404 {"error":"image … not found"}` |

In plain words:

- **A wrong kind of file.** A photo straight from an iPhone camera may be HEIC, which is not one of the four formats. If the phone sends it as HEIC rather than converting it, it is refused as "not a png, jpeg, webp or gif image". A screenshot (PNG) or a photo saved as JPEG goes through.
- **Too large.** The cap is 20 MB per photo, far above an ordinary phone photo. When the browser says the size up front, the server refuses before reading any of it; otherwise it stops reading at the limit. Either way the answer is 413.
- **The entry is saved but the photo is not.** Because the entry is written first, a photo that fails leaves the cook logged without a photo. `saveCook` throws a `CookPhotoError` that carries the logged entry; the page shows "The cook is logged, but the photo did not upload" with the server's reason and keeps the sheet open. Pressing Save again uploads the photo onto that same entry instead of logging the cook twice. The review after cooking does the same.
- **Disk full or not writable.** `storeImage` writes with no special handling, so the upload fails with a server error and the database is not pointed at a file that was not written. The entry, if it was a cook, is already saved, as above.
- **A missing file.** If a photo's file is removed by hand, the page's thumbnail breaks (404), the backup records that photo as null and lists it in `missing-images.txt`, and a save may still keep the name.
- **An editor save from a stale page.** A whole-recipe save never writes last made: only the cook log sets it, so a page opened before a cook was logged elsewhere cannot put the old date back. The editor and the quick edits also send the `updatedAt` of the recipe they loaded (`expectedUpdatedAt`), and a recipe saved since is refused with "This recipe changed elsewhere — reload" (row 246). Logging a cook does not touch `updated_at`, so a cook alone does not trip it.

---

## 7. Limits

- One photo per recipe, per step and per cook. A new upload replaces the old one.
- Four formats (PNG, JPEG, WebP, GIF), recognised by their first bytes, up to 20 MB each. The full list of image endpoints is in [reference › API](../reference/api.md).
- Photos are stored as sent: no resizing, no thumbnails. The 48-pixel square in History is the full photo drawn small.
- A step photo needs the step to have been saved once.
- A cook is a day, not a time. Two cooks on the same day are both kept, in the order they were saved.
- A photo is available offline only if that phone has already fetched it while online.

---

## 8. Map of the code

```
The cook log
src/domain/recipes/components/recipe/
  MadeThisButton.tsx         the button, the save, the "Cook logged" notice
  MadeThisSheet.tsx          the sheet: date, servings, comment, photo
  saveCook.ts                entry first, then the photo (CookPhotoError); then clearCook: ticks, timers, alarms
  Timeline.tsx               History: the folded list and its count
  TimelineRow.tsx            one entry: date, servings, comment, thumbnail, Save as note, Delete
src/domain/recipes/pages/ReviewPage.tsx   the other way to log a cook, after cooking
src/domain/recipes/routes/recipeIndex.ts  the recipe page's loader reads the history
src/domain/recipes/recipe/recipe.ts       timelineEventSchema, timelineEventInputSchema
src/domain/recipes/recipe/made.ts         sinceMade, daysSinceMade: "3 weeks ago"
src/api/rpc/timeline.ts                   listTimeline, createTimelineEvent, deleteTimelineEvent
src/db/models/timeline/schema.ts          the timeline_event table
src/db/models/timeline/repo.ts            list, create, remove, setImage, recent, recompute (last made)

Where last made is read
src/domain/home/home/tiles.ts, today.ts   Haven't made in a while, To try
src/domain/plan/components/week/shelf.ts  the planner's shelf
src/domain/plan/components/fill/fill.ts   filling a week
src/domain/plan/planner/proposal.ts, src/server/ai/planner.ts   the AI planner's prompt
src/db/models/recipe/repo.ts              neverMade filter, lastMade sort

Photos
src/components/ui/ImageUpload.tsx         the picker and preview, for every photo field
src/lib/images.ts                         addresses and the browser's upload calls
src/lib/imageFile.ts                      formats, sniffing, the 20 MB cap, the name check
src/domain/recipes/routes/api/
  images.ts                               GET /api/images/:file, POST /api/recipes/:id/image
  stepImages.ts                           GET /api/images/steps/:file, POST …/steps/:stepId/image
  timelineImages.ts                       GET /api/images/timeline/:file, POST /api/timeline/:id/image
src/server/api/images.ts                  the upload checks and serving, with the ETag
src/server/core/images.ts                 storeImage, imageDir, isStoredImage, copyImage, deleteImage
src/server/core/imageRefs.ts              which photos a recipe names, checkImage, releaseImages
src/db/models/image/repo.ts               inUse: whether any row still names a file (no tables)
src/app/features/settings/model/backup/schema.ts   IMAGE_FOLDERS: the three folders, shared with the backup
src/server/backup/take.ts, restore.ts     the photos in a backup and a restore
src/sw/worker.ts                          the service worker's network-first cache for /api/images/
```

The tests are `test/api/rpc/timeline.test.ts`, `test/db/timeline.test.ts`, `test/domain/recipes/routes/api/timelineImages.test.ts` (with its neighbours for the recipe and step photos) `test/server/core/imageRefs.test.ts` (photo files deleted once nothing names them) and `test/lib/images.test.ts`.
