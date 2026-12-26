# API

Lookup for Garnish's two kinds of endpoint: the server functions the app calls, listed by file, and the `/api/*` routes outside callers use. The code is the contract: to re-check a list, read the `export const … = createServerFn` lines in the files named, and the `path:` of each route in `src/api/rest/` and each section's `routes/api/`. [How Garnish runs](../design/runtime.md) explains how a request runs.

## Server functions

`createServerFn`, one file per resource in `src/api/rpc/`, plus the restyle's in `src/server/ai/restyle.ts` and `fetchImage` in `src/server/import/imageFetch.ts`. Input is validated with zod. Writes are `POST`. So is everything that asks a model or fetches from outside (the import functions, `fetchImage`, the restyle and cooking-assistant functions, `testAiConnection`), and these reads: `planTheWeek`, `judgePlanWeek`, `swapPlanNight`, `listNightChoices`, `getPlanSuggestion`, `hasPushSubscription` and `ping`. The rest are `GET`.

Most chains carry `notFoundMiddleware` (`src/server/core/fn.ts`), which rethrows a repository `NotFound` as the router's `notFound()`. Those without it: `recipeShelfCounts`, `recipeFacetCounts`, `fetchImage`, `importFromUrl`, `importFromPage`, `describeImport`, `restyleDraft`, `createRestyledRecipe` and the diagnostics functions.

Reads go through route loaders, which call server functions directly; a few components also call one (`subRecipesOf`, `recipeBySource`, `hasPushSubscription`). TanStack Query is not used. The only client copy of what a loader read is the in-memory page memory used offline ([PWA › Offline](pwa.md#offline)). Mutations go through `src/lib/mutate.ts`: call the server function, then `router.invalidate()` so every active loader runs again.

Deletes of reference rows (`deleteUnit`, `deleteDefinition`, `deleteTag`, `deleteAisle`) return the removed row, and `deleteRecipe` returns the document. `deleteTimelineEvent`, `removePlanEntry` and `removeShoppingItem` return `{ id }`; `deleteNote` returns `{ deleted }`; `clearTickedShoppingItems` returns `{ removed }`.

### recipes

`listRecipes({ q?, tag?, tags?, match?, definitions?, favourite?, facets?, neverMade?, sort?, dir?, seed? })`, `recipeShelfCounts()`, `recipeFacetCounts()`, `recipeBySource({ sourceUrl })`, `recipeByName({ name })`, `subRecipesOf`, `getRecipe({ slug, servings? })`, `createRecipe(doc)`, `updateRecipe({ id, doc, expectedUpdatedAt? })`, `setFavourite({ id, favourite })`, `setFacets({ id, facets })`, `setRating`, `duplicateRecipe({ id })`, `deleteRecipe({ id })`.

- Filters combine with AND: words of the name, tag slugs (`match: 'any' | 'all'`, default any; the older singular `tag` folds in), ingredient ids, favourites only, `facets` (any value within a layer, every layer given) and `neverMade` (`last_made IS NULL`). [Finding a recipe](../understanding/search.md) explains them.
- Validation: `definitions` must be UUIDs and are de-duplicated; `q` is trimmed and dropped when empty; tag slugs are trimmed and de-duplicated. The name is matched in JS after the SQL query (`matchesSearch`, `src/lib/search.ts`): folded for case and accents (`foldText`), split into words, each stemmed (`searchStem`: one of -ing, -ies, -ed, -es, -s off, then a final e, never below three letters), every word found somewhere in the folded name.
- Sort: `name | created | updated | lastMade | rating | random`, `dir` defaulting per key (name ascending, others descending). `lastMade` and `rating` put nulls last in both directions. `random` ranks by a hash of `seed:id` (`seededOrder`), an empty seed when none is given. Ties go to the name (NOCASE), then the id. Unsorted is newest created first.
- Summaries carry what a card draws, read in three batched queries per list (`summariseAll`): name, slug, image, rating, tags, `favourite`, `lastMade`, `totalTime`, `facets`, `prepTime`, `performTime` and `ingredientPreview` (the first 6 lines, `INGREDIENT_PREVIEW_LIMIT`). `recipeShelfCounts()` answers `{ all, try }`; `recipeFacetCounts()` answers `{ layer, value, count }[]` over the whole library, leaving out a value no recipe has.
- Writes: one transaction, the whole recipe replaced, `id`, `created_at` and `last_made` kept (only the cook log writes `last_made`). `updateRecipe` keeps the slug unless the name changes (Mealie). A slug is `slugify` (`src/lib/names.ts`: accents stripped, lower case, other runs to `-`), a clash suffixed `-2`, `-3`…, empty is `untitled`. A unit or ingredient is resolved by id, then by name (NOCASE), else created; a tag by id, else found or created by name; a write never modifies an existing reference row. Every child id sent is kept, and an id-less child gets a fresh UUID; `createRecipe` also honours a sent top-level `id`.
- Conflict: given `expectedUpdatedAt`, `updateRecipe` refuses a recipe saved since with `Conflict`, "This recipe changed elsewhere — reload". The editor and quick edits send it; the MCP connector and `finishCooking` don't.
- Photos in a document: a photo name in a created or updated document must be a bare `<uuid>.<ext>` present in its folder, unless the recipe already has it (`checkRecipeImages`, `src/server/core/imageRefs.ts`). A photo a save lets go of is deleted after the commit once no row names it.
- `duplicateRecipe` names the copy "… (copy)" with new ids, `favourite` false and `lastMade` null, keeps each step's title, words or actions, photo and links, and the equipment and keeping, and copies the photo files under the copy's ids. `deleteRecipe` deletes the recipe's, its steps' and its cook log's photo files once nothing names them. `setFavourite` and `setFacets` leave `updated_at` alone; `setRating` touches it.

### Other resources

| File | Functions | Notes |
|---|---|---|
| `timeline.ts` | `listTimeline({ recipeId })`, `createTimelineEvent({ recipeId, event })`, `deleteTimelineEvent({ id })` | Newest first. Both writes recompute `recipe.last_made`. A created event's `image`, when sent, must be a stored cook photo; normally null, with the photo uploaded afterwards. `createTimelineEvent` 404s for an unknown recipe; servings are positive or null. |
| `shopping.ts` | `listShoppingItems()`, `addShoppingItems({ items })`, `mergeShoppingItems({ merges })`, `addMergedShoppingItems({ additions })`, `tickShoppingItem({ id, ticked })`, `removeShoppingItem({ id })`, `clearTickedShoppingItems()` | `mergeShoppingItems` writes each line's new total in one transaction, skipping a line gone since. `addMergedShoppingItems` reads, merges (`mergeIntoList`) and writes in one transaction, answering `{ added }`. One list, no list id. |
| `backup.ts` | `restoreGeneration()` | `{ generation }`: how many restores the database has had. The shopping and notebook queues read it before they send ([How Garnish runs](../design/runtime.md#what-if-the-household-restored-a-backup-meanwhile)). |
| `notebook.ts` | `listNotes()`, `saveNote({ id, text, at, createdAt? })`, `deleteNote({ id })` | `saveNote` adds, or edits when `at` is later than the stored edit, so a replay changes nothing. Deleting a note already gone is fine. |
| `plan.ts` | `listPlanWeek({ monday })`, `addPlanEntry`, `replacePlanEntry({ id, entry })`, `updatePlanEntry({ id, ...patch })`, `movePlanEntry({ id, date, position })`, `removePlanEntry({ id })`, `addPlanWeekToShopping({ monday, again? })` | An entry is `{ date, recipeId?, text, servings?, meal?, choices? }`; `meal` defaults to null. A recipe entry without servings takes the recipe's own. `addPlanWeekToShopping` skips an entry already added unless `again`, and answers `{ added, meals, skipped }`. One plan, no plan id. |
| `planner.ts` | `listPlanRules()`, `updatePlanRule({ type, params?, enabled? })`, `reorderPlanRules({ types })`, `resetPlanRules()`, `planTheWeek({ monday, today })`, `judgePlanWeek({ monday, today, nights })`, `swapPlanNight({ monday, today, nights, date, skip })`, `listNightChoices`, `applyPlanProposal({ entries, lines?, servings? })`, `getAutoPlan()`, `updateAutoPlan`, `planNextWeekNow`, `getPlanSuggestion`, `dismissPlanSuggestion` | A setting a rule type doesn't have is refused. `monday` must be a Monday. Only `applyPlanProposal` writes the week, in one transaction. `today` comes from the page. |
| `push.ts` | `getPushPublicKey()`, `subscribePush(subscription)`, `hasPushSubscription({ endpoint })`, `unsubscribePush({ endpoint })`, `setTimerAlarm({ endpoint, timerId, label, url, endsAt })`, `clearTimerAlarm({ endpoint, timerId })` | `hasPushSubscription` answers `{ known }`; the server forgets a subscription when the push service answers 404 or 410. `setTimerAlarm` answers `{ set }`, false for an unknown device; a label over 500 characters is cut with "…". |
| `cooking.ts` | `getCooking`, `startCooking`, `adjustCooking`, `unadjustCooking`, `noteCooking`, `discardCooking`, `finishCooking` | One session per recipe. `finishCooking` writes the kept changes through the editor's validation and ends the session. |
| `cookingAssistant.ts` | `askCooking`, `suggestCooking` | [AI](ai.md). |
| `src/server/ai/restyle.ts` | `restyleSteps`, `restyleDraft`, `applyRestyle`, `createRestyledRecipe`, `restoreSteps` | [House style](recipes.md#house-style). |
| `import.ts` | `importFromUrl({ url })`, `importFromPage({ html, url })`, `importFromText({ text, sourceUrl? })`, `interpretImport({ recipe, wait })`, `importStage({ wait })` | Nothing is written. `interpretImport` is the model's whole read of the recipe, and `importStage` says how far it has got. [Import](import.md). |
| `src/server/import/imageFetch.ts` | `fetchImage({ url })` | The picture an import found, fetched server-side through the private-address fence, the sniffing and the 20 MB cap ([Import](import.md#addresses-the-server-fetches)). |
| `library.ts` | `listDefinitionLinks()`, `setDefinitionLink({ definitionId, link })`, `savePracticeRecipe({ slug, index })` | `link` is `{ by: "entry", entry }`, `{ by: "none" }` or `{ by: "names" }`; answers every ingredient link. `savePracticeRecipe` saves a lesson's recipe as an unattended import does, with `/library/<slug>` as its source; saving it again under the same name answers the first. |
| `ai.ts` | `aiAvailable()`, `getAiStatus()`, `testAiConnection()`, `chooseAiModel`, `saveAiConnection`, `removeAiConnection()` | `aiAvailable` is the gate for every model-backed feature: a saved connection, not the model chosen. `saveAiConnection({ baseUrl, apiKey })` needs the key every time, checks the typed connection first and saves it only if the check passes, returning `{ check, status }`. `chooseAiModel({ use, model })` takes a use or `all`. Nothing here returns the key ([AI](ai.md)). |
| `mcp.ts` | `getMcpStatus()`, `disconnectClient`, `regeneratePairingCode()` | Settings › Assistants ([MCP](mcp.md)). |
| `diagnostics.ts` | `listDiagnostics()` (newest 200), `clearDiagnostics()`, `reportClientError` | Settings › Diagnostics. |
| `ping.ts` | `ping({ echo })` | |
| `units.ts`, `tags.ts`, `ingredientDefinitions.ts`, `aisles.ts` | `listUnits`, `updateUnit`, `deleteUnit`, `usingUnit`, `mergeUnit`; `listTags`, `listTagUsage`, `updateTag`, `deleteTag`, `usingTag`, `mergeTag`; `listDefinitions`, `listDefinitionSummaries`, `listDefinitionUsage`, `createDefinition`, `updateDefinition`, `deleteDefinition`, `usingDefinition`, `mergeDefinition`, `listDefinitionPacks`, `setDefinitionPacks`, `definitionForRecipe`; `listAisles`, `createAisle`, `updateAisle`, `deleteAisle`, `findOrCreateAisle`, `reorderAisles` | See below. Input schemas in `src/domain/recipes/reference/reference.ts`. |

Reference rows:

- There is no Add for units or tags in the app. The ingredient editor's Aisle field uses `findOrCreateAisle`; `createAisle` is unused.
- `listDefinitionSummaries()` lists every ingredient as a `IngredientDefinitionSummary`, for the Recipes page's ingredient filter.
- `definitionForRecipe` finds or makes the ingredient named for a recipe, its first letter lowered unless the first word is all capitals ("XO sauce"; `definitionNameOf`).
- `usingDefinition`, `usingUnit` and `usingTag` list the recipes a delete would touch (`recipes.query({ by: "definition" | "unit" | "tag", id })`).
- `mergeDefinition`, `mergeUnit` and `mergeTag` repoint references onto a target and delete the source in one transaction. An ingredient merge repoints recipe lines, shopping lines and alternatives, drops an alternative that would offer the target as its own alternative, and keeps the source's name, plural and aliases as the target's aliases. A unit merge moves recipe lines, yields, alternatives, shopping lines, ingredient conversions, pack sizes and other units' standard links, dropping only what would be doubled or a unit converted to itself.
- `reorderAisles` writes a new `position` order.

## On the wire

A server function is served at `/_serverFn/<id>`: in a build the id is a SHA-256 mapped by the server-fn manifest, in dev base64url of file and export. Arguments and answers are seroval JSON, `{ result, error, context }`. A not-found or a validation error comes back in `error` rather than as a thrown HTTP failure. Middleware runs `recordFunctionFailures` (global, `src/start.ts`), then the function's own, then the validator, then the handler.

## Server routes

Only for callers outside the app. Field names follow Mealie where the concept exists. Route files sit with their owner's `routes/api/` or in `src/api/rest/`; handlers are in `src/server/api/`.

| Route | Does |
|---|---|
| `GET /api/health` | `{ "ok": true, "version", "commit" }`, the build's (`src/lib/version.ts`). While the server can't start (the database won't open or migrate): 503 `{ ok: false, version, commit, error, failures, at }`. The Docker healthcheck probes it. |
| `GET /api/recipes/:slug.json` | One recipe's document as the editor saves it, `image` as its `/api/images/` URL and a step in the house style as its `actions`, its `text` and `summary` `''`. 404 for an unknown slug. |
| `GET /api/recipes/:slug.cook` | The recipe as Cooklang (`toCooklang`, `src/domain/recipes/recipe/cooklang.ts`), `text/plain; charset=utf-8`. 404 for an unknown slug. |
| `POST /api/recipes/:id/image`, `GET /api/images/:file` | A recipe's photo: multipart field `image`; answers `{ image: "<id>.<ext>" }`. See [Images](#images). |
| `POST /api/timeline/:id/image`, `GET /api/images/timeline/:file` | The same pair for a logged cook's photo, under `images/timeline/`. |
| `POST /api/recipes/:id/steps/:stepId/image`, `GET /api/images/steps/:file` | The same pair for a step's photo, under `images/steps/`, named for the step id. Another recipe's step, or a step never saved, is 404. |
| `GET /api/backup.zip` | A fresh backup, `garnish-backup-YYYYMMDD-HHmmss.zip` (UTC). Photos whose files are missing are left out, listed in the zip's `missing-images.txt` and counted in the `x-garnish-missing-images` header ([Backup](backup.md)). |
| `POST /api/restore` | Multipart field `file`, 500 MB cap. `?check=1` answers `{ createdAt, backup, current }` and writes nothing. Without it, replaces the household's data, ends any cooking session, bumps the restore generation and answers `{ createdAt, counts, snapshot }`. A refused file, including one over the cap, is 400 `{ problems }` and nothing is written. |
| `POST /api/import/file` | Multipart field `file`, 100 MB cap (over it: 400 "That file is too large to read"). A Mealie backup zip or one recipe's JSON, or a Tandoor export (a zip of per-recipe zips, one recipe's zip, or a bare `recipe.json`), told apart by shape. Answers `{ recipes: [...] }` and writes nothing. |
| `POST /api/import/library` | The same upload, every recipe not already here saved unreviewed; `?check=1` only counts ([Import](import.md)). |
| `POST /api/mcp` | The MCP server ([MCP](mcp.md)). Without a bearer token, 401 naming the protected-resource metadata; a bad token adds `error="invalid_token"`. `GET` and `DELETE` with a token answer 405 `allow: POST`. |
| `GET /.well-known/oauth-protected-resource[/api/mcp]`, `GET /.well-known/oauth-authorization-server`, `GET\|POST /api/oauth/authorize`, `POST /api/oauth/token`, `POST /api/oauth/register`, `POST /api/oauth/revoke` | The OAuth server in front of the connector. Always on; every address they name is built from the request. |

Only `/.well-known/oauth-*`, `/api/oauth/*` and `/api/mcp` are meant to face the internet.

## Images

- `GET /api/images/*` answers `cache-control: private, max-age=0, must-revalidate` and a weak ETag `W/"<size36>-<mtime36>"`; a matching `if-none-match` gets 304 with no body. A name that isn't `<uuid>.<ext>` is rejected before touching the filesystem.
- Uploads: png, jpeg, webp or gif, sniffed from the bytes; 20 MB cap. 413 `file larger than 20971520 bytes`, checked first against `Content-Length` (over `MAX_UPLOAD_BYTES`, the cap plus 64 KB for the multipart wrapping), then while the body is read (`readCapped`), then on the file. 400 for `expected a multipart/form-data body`, `missing file field "image"`, `empty file`, `not a png, jpeg, webp or gif image`. An unknown owner, or an id that isn't a UUID, is 404, checked before the body is read.
- The stored extension comes from the bytes, not the file name. A new upload deletes the owner's earlier file under any other extension unless a row still names it (`storeImage`); the file the owner named before is deleted once no row names it (`releaseImages`). Photos are stored unresized.
