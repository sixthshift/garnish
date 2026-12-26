# Import

Entry points, limits, what each stage keeps or refuses, error messages and where each lives in the code. [Importing a recipe](../understanding/import.md) explains how the stages fit together.

## Entry points

| Way in | Calls | Saves |
|---|---|---|
| Import from a web page, or a share to `/recipes/new?url=` | `importFromUrl` (`src/api/rpc/import.ts`) → `importer.import({ kind: "url", url })` | On Save, after Review or Check |
| Paste the recipe | `importFromText` → `{ kind: "text", text, sourceUrl? }` | On Save, after Review or Check |
| Save to Garnish bookmark | `importFromPage` → `{ kind: "page", html, url }` | On Save, after Review or Check |
| Upload a recipe file | `POST /api/import/file` → `{ kind: "file", file }` | On Save, after Review or Check |
| Bring in from Mealie or Tandoor (Settings › Backup) | `POST /api/import/library[?check=1]` (`src/server/import/library.ts`) | At once, unreviewed |
| MCP `import_recipe` | `importFromUrl` in `src/server/import/fromUrl.ts` | At once, unreviewed |

`/recipes/new` takes `?source=url|manual|file|paste|browser|page`, `?url=`, and `?text=`/`?title=` from a share.

`new Importer(ports).import(source)` (`src/domain/recipes/import/importer.ts`) writes nothing. Its ports are `fetchPage` (`src/server/import/fetch.ts`), optional `renderPage` (`render.ts`) and `model` (`createModelPort` in `src/server/import/importer.ts`, asking the Recipe import model chosen in Settings › AI model). The server holds one instance, `importer`.

## Limits

| Limit | Value | Constant |
|---|---|---|
| Page fetch | 15 s | `PAGE_TIMEOUT_MS` (`fetch.ts`) |
| Page size | 5,000,000 bytes | `MAX_PAGE_BYTES` (`importer.ts`) |
| Headless browser: page settles | 10 s (`--timeout`) | `RENDER_SETTLE_MS` (`render.ts`) |
| Headless browser: killed | 30 s | `RENDER_TIMEOUT_MS` |
| Readable page text kept | 40,000 characters | `MAX_PAGE_TEXT` (`page/text.ts`) |
| Text sent to the model to read | 40,000 characters | `MAX_AI_TEXT` (`model.ts`) |
| Model read | 120 s | `READ_TIMEOUT_MS` |
| Model's whole read | 180 s a call, 360 s in all; recipe, units, ingredients and tags together 40,000 characters | `RESTYLE_TIMEOUT_MS`, `RESTYLE_BUDGET_MS` (`src/server/ai/restyle.ts`), `interpretFits` |
| Picture fetch | 15 s in all, 5 redirects, 20 MB | `IMAGE_TIMEOUT_MS`, `MAX_REDIRECTS` (`imageFetch.ts`), `MAX_IMAGE_BYTES` |
| Export upload | 100 MB | `MAX_IMPORT_BYTES` (`src/server/api/importFile.ts`) |

## Stages

In order. [Importing a recipe](../understanding/import.md) follows one page through them.

| Stage | Defined in | Behaviour |
|---|---|---|
| Fetch | `src/server/import/fetch.ts`, `fetchProfiles.ts` | GET with Chrome-on-macOS headers; a 403 is retried once with Firefox-on-Windows headers. `redirect: "follow"`. The bytes are read as UTF-8, or when they are not that, in the set the `Content-Type` or the page's `<meta>` names, else as Western European (`page/charset.ts`). |
| Browser fallback | `src/server/import/render.ts` | Runs when the fetch doesn't end in a schema recipe (unreachable, any non-2xx but 404 and 410, no recipe, or only a stub) and `renderPage` exists. `chromium-headless-shell` at `CHROMIUM_PATH` (default `/usr/bin/chromium-headless-shell`; the port is absent when the file isn't there): `--dump-dom`, a fresh profile each time, one render at a time. Never run for a 404, a 410, a non-http(s) address or an oversized page. |
| Rules | `extract.ts` (`extractRecipe`), `page/jsonLd.ts`, `page/microdata.ts`, `page/openGraph.ts`, `scraped/schemaOrg.ts` | JSON-LD (`@graph` and top-level arrays; one malformed block doesn't stop the rest), then microdata, then the OpenGraph stub (name, description, picture, empty lists). A Recipe node with no lines and no steps is a miss. A `HowToSection` becomes a named part. Result `from`: `schema`, `stub`, `ai`, `mealie` or `tandoor`. |
| Recipe card | `page/recipeCard.ts`; `withPlacedSteps` in `readWhole.ts` over `placeSteps.ts` | WP Recipe Maker's ingredient groups laid over the JSON-LD lines when the counts and ingredient names agree. Main-body steps moved to the part whose ingredients they name, by `readWhole` against the household's ingredients, when the read says `stepsToPlace` and there is no model. |
| Recipe notes | `page/recipeNotes.ts` (`recipeNotes`), called by `extractRecipe` | The text of the first `wprm-recipe-notes` (WP Recipe Maker) or `tasty-recipes-notes-body` (Tasty Recipes) on the page, as one note with no title, in `ScrapedRecipe.notes`. Other plugins: none. A model's read of a page's text or a paste, and a Mealie export, fill the same field. |
| House terms | `houseLines.ts`, called by `readWhole` | Only with no model, on a `schema` result: with one, the model is given the page's own words. Pounds, ounces, fluid ounces, pints, quarts, gallons, inches and °F (a bare "350F" too) with no metric amount within 14 characters are converted, every side of a size ("9x13-inch") and both ends of a range. "a + b" lines are split when each side names an ingredient, and "1/2 tsp each a and b" is a line for each; "1 cup plus 2 tablespoons flour" is one amount and stays. The sums are `form/metric.ts`'s, shared with the restyle. |
| Whole read | `readWhole.ts` (`readWhole`), `model.ts` (`readPrompt`, `SCRAPED_JSON_SCHEMA`, `parseAiAnswer`) | One order for the screen (with its progress and Skip as hooks) and for `fromUrl.ts`: with no model, the placing; with one, the read of a `stub`'s page text (`recipe`); then the one question over the whole recipe (`interpret`, answered as `interpreted`). `fromUrl.ts` leaves `interpret` out, which stops the read at the page's own words, and `readSaved` runs it afterwards. Only a `schema` or `ai` read is asked about, never a stub or a file. Answers `rows`, `description` and `notes`. Parts are never asked about by themselves: the form decides them. |
| Whole question | `src/server/ai/interpret.ts` (`interpret`), `interpretPrompt.ts` (`interpretPrompt`, `amendPrompt`, `rowsOf`); `interpretImport`, `readSaved` | Sends the author's recipe, its lines numbered, with the household's units, ingredients and tags, and the author's notes, after the rules it shares with the restyle (`PURPOSE`, `formRules`) and one worked recipe (`INTERPRET_EXAMPLE`). Answers the form, with each ingredient read whole in the part that uses it (an `id` of the model's own, which the steps name it by, and its `line`), `notes` (what is left of the author's, `{ id, title, text }[]`, the `id` a number of the model's own that an ingredient's or an action's `seeNotes` names; `rowsOf` turns both into the ids they are saved under) and `dish`. A correction is the same question with the answer and the problems after it (`amendment`). `rowsOf` turns the ingredients and the dish into what the next two rows say, and ids into rows. `checkForm` then reads the whole, labels and alternatives included, against the author's own introduction, lines, steps and notes, and the lines' faults are added to what it finds. `corrected` sends back what it finds, up to `MAX_REVISIONS`. A correction is taken when less is wrong with it, what the reader had `overlooked` in the version before counting against both. Skip or a failure: the rules' rows, `INTERPRET_NOTE`; after a failure Review asks for the form alone (`restyleDraft`), after Skip nothing. `onStage` tells `interpret`, `check`, `fix` and `recheck` as each starts; `interpretImport` keeps the latest under the screen's `wait` id (`src/server/import/stages.ts`, in memory), and the screen asks `importStage` for it every 1.5 s. For the connector, see *Background read*. |
| Reading of lines | `settle.ts` (`LINE_RULES`, `readLines`) | The answer's ingredients as rows, an entry a row. An entry is a whole reading (`amount`, `amountMax`, `unit`, `ingredient`, `isNew`, `note`, `alternatives`) of a line, with the line copied in `text`. It is taken as given: the note in the model's words, a new ingredient under the name it gives, several entries for a line as several rows with the line repeated in its part (`from`). Names are looked up among the household's by name, plural and other names. A fluid ounce, pint, quart or gallon the household lacks is converted to millilitres or litres; any other unit it lacks leads the note. 0.33 is stored as ⅓. `alternatives` is what the author says can be used instead, each with one or more `items`: they become the line's alternatives, never picked by the plan. An item with amount 0 takes the line's, and its ounces are converted at once. One whose item names nothing is dropped, and so is one that only repeats the ingredient, with no other amount and no note; the same ingredient in another amount or kind (2 small onions for a large one) is kept. No ingredient: a text line. `faults`: a line with no entry, an entry whose `text` isn't its line's words (case, accents, marks, plurals and ½ for 1/2 aside), and an `ingredient`, or an alternative's, not on the household's list and not marked `isNew`. A line with no good entry is a text line, never the rules' reading. `faultFindings` in `interpret.ts` makes each a finding on its line, which `corrected` sends back. |
| Description | `describe.ts` (`describeJsonSchema`, `dishRules`, `dishOf`, `labelsOf`, `withoutLabels`) | What the answer's `dish` says. The page's labels (`ScrapedRecipe.tags`) are sent as a hint. Each layer but week is an `enum`. Kept: values on their list, and tags the household has, in its spelling. The reader is given them as labels ("diet: vegan", "tag: Curry") and names the wrong ones in `wrongLabels`; those are taken off with nothing more asked. No model: nothing set. Never makes or offers a tag. |
| Paste | `importer.ts`, `page/text.ts` (`looksLikeHtml`) | HTML goes through `extractRecipe` alone and comes back as a page's result, which the screen then takes through `readWhole` as it does a fetched page; markup the rules can make nothing of, and prose, go to the model's read; with no model, Check opens with the text in the ingredient box (`PASTE_NOTE`). |
| Check | `RecipeForm` with `isImport`; `linesToCheck` in `src/domain/recipes/draft/importCheck.ts` | A line whose ingredient and unit match comes in linked and isn't flagged, even when the match is the wrong ingredient. An unknown ingredient or unit is asked about (**Add**, **Pick**, **Keep as text**). A line with no ingredient read is flagged as kept as written. New ingredients, units and tags are placeholders by name until Save. The same-address warning (`recipeBySource`) doesn't block. Stages shown: Source, Check, Save. With a model this is the editor behind Review's **Edit details**. |
| Review | `ImportReview`, `DecidedCard` over `decidedOf` (`components/new/`) | With a model: Source, Review, Save. Opens on the Style space with the form the read brought. Above it: labels, new ingredients, lines with no ingredient, notes, a duplicate. An ingredient line of the finished recipe opens `QuickEditIngredientSheet`, in metric and with the form's note, and saves to the draft. The form and the choices made over it are kept, across a visit to the editor too, while the parts' names, which lines they hold, the steps, equipment and keeping are unchanged; a line's own contents may change (`linesChanged`, `withChangedNotes`). Otherwise the form is filled again (`restyleDraft`). The author's side, and **Save as written**, have the lines as they were when the form was filled; beside the rewrite each is shown as the page's own words (`inPageWords`). What a line can be made with instead is under it (`swapsOf`). Each side has its notes; ones changed since the form was filled are kept as changed (`sameNotes`), and the form's are dropped. A word that is no unit goes to the note (`keepUnitWords`). A read with no lines and no steps opens the editor first. |
| Files | `src/server/api/importFile.ts`, `sources/fileRecipe.ts`; `src/server/import/library.ts` | `POST /api/import/file` (multipart field `file`) answers `{ recipes }` and writes nothing; Mealie and Tandoor told apart by shape; the screen takes one recipe per file. `POST /api/import/library` saves every recipe not already here (by source address, then name), nested Tandoor recipes first, through `saveRead` with `namedDefinitions`: every ingredient the export names is made, no unit is. `?check=1` only counts. A Mealie or Tandoor export keeps its own tags, and `facetsFromWords` reads layers from its categories. |
| Unreviewed save | `src/server/import/fromUrl.ts` (over `readWhole`), `save.ts` (`saveRead`, shared with `library.ts` and `practice.ts`), `review.ts` (`acceptUnattended`) | Runs `readWhole` without `interpret`, then `saveRead` and `keepImage`. Per row: never a new unit (the word stays in the note). With a model, no new ingredient (`newDefinitions: "none"`), layer or tag, since the rules' misreading would leave the household one it doesn't have. With none, a new ingredient only where the line was [read plainly](recipes.md#read-plainly), named by `singularDefinition` ("green peppercorns" → "green peppercorn"); otherwise a text-only line. The same address, before or after redirects: `duplicate`. A stub with no model: `no-recipe`; with a model, its read of the text is saved. With no model the MCP tool returns the unmatched lines; with one it starts the background read. |
| Background read | `src/server/import/readSaved.ts` (`readSaved`), run by `styleInBackground` (`src/server/ai/houseStyle.ts`) as its `read` | `interpret` over the read the recipe was saved from, with the Recipe import model. Writes the parts through `documentOfRead` and `replace`, the layers that are empty and the assistant didn't send, and the tags; then the form through `restyle`, unless the check isn't ok, which leaves the author's method and notes. Notes changed meanwhile stay, with the form saved. A line, a step, a step photo or a restyle changed meanwhile: only layers and tags are written, and the method is restyled over the change. The model can't answer: the rows as with no model, a Diagnostics warning, and `styleSaved`. `underWay(id)` is `reading` meanwhile; the recipe page asks for it (`recipeUnderWay`, every 4 s), shows `UnderWayNote` and reloads when it is over, but not under an open dialog or while cooking. Held in memory, so a server restart ends it. |
| Logging | `src/api/rpc/import.ts` | `importFromUrl` writes host, via (`fetch`, `render` or `none`) and seconds to stdout. A `blocked` import records the Diagnostics warning "Every way of reading *host* was walled off". |

## Addresses the server fetches

| Fetch | Fence |
|---|---|
| The picture (`fetchImage`, `fetchImageBytes` in `src/server/import/imageFetch.ts`) | http(s) only. Every address the host resolves to is checked first; loopback, unspecified, private, link-local, CGNAT, unique-local, multicast and reserved space, IPv4-mapped and NAT64 addresses are refused (`isInternalAddress`), so a picture on the household's own network is refused too. Redirects followed by hand and each rechecked. Size checked against Content-Length and again while reading. PNG, JPEG, WebP or GIF by sniffing. Not covered: DNS rebinding, since the fetch resolves the name again. |
| The page (`fetch.ts`) and the headless browser (`render.ts`) | None. Any http(s) address is requested, and redirects are followed wherever they lead. Through MCP `import_recipe`, which faces the internet, a connected client can make the server request addresses on the household's network. |

## Error messages

Every failure is an `ImportError` (`errors.ts`) of kind `failed`, `blocked`, `unavailable` (no model), `timeout` or `malformed`.

| Cause | Message |
|---|---|
| Not an http(s) address | Enter an http or https address |
| Host unreachable | Could not reach *host* |
| 404 or 410 (browser not tried) | *host* returned 404 |
| 403 and no browser | *host* is blocking automated requests. |
| Refused, and the browser found no recipe or failed | Couldn't get this recipe from *host*. (`blocked`) |
| Empty answer | *host* returned an empty page |
| Over 5,000,000 bytes | That page is too large to read |
| No recipe data and no OpenGraph tags | No recipe data on that page. You can still start a blank recipe and type it in. |
| Stub opened on Check (`STUB_NOTE`) | That page has no recipe data, so this is just its title and picture. The rest is yours to type in. |
| The whole read failed or was skipped (`INTERPRET_NOTE`) | Couldn't read this with the model. Look over its amounts and ingredients, and set its course, cuisine and tags yourself. |
| Empty paste | Paste the recipe first. |
| Over `MAX_AI_TEXT` | That is too much text to read in one go. Paste one recipe at a time. |
| Picture on a private address | *host* is on a private network; garnish only fetches images from the public internet |
| File neither JSON nor zip | That file is not JSON or a zip (400) |
| File with several recipes, on the screen | That file holds *N* recipes. Bring a whole export in from Settings › Backup. |
