# How recipe import works

A walkthrough of garnish's recipe import for someone who has to read, run or change it: what happens between "here is a web page, some pasted text or a file" and "a recipe is saved", step by step. Its decisions are rows 58, 76, 179, 200 to 205, 227, 235, 238, 240 and 275 of [decisions.md](../decisions.md); the exact limits and file lists are in [architecture.md](../architecture.md). This page explains how the parts fit together. How an ingredient line is read into an amount, a unit and a food is a separate story, told in [ingredients.md](ingredients.md); how garnish talks to a model at all is in [ai.md](ai.md).

Each section describes the idea in plain words first and then points to the code. The examples below were captured from a real run of the importer with a fake page fetch and a fake model (the same way the tests under `test/domain/recipes/import/` and `test/server/import/` drive it), against a throwaway database. Long output is cut short where marked.

---

## 1. The idea in one paragraph

A recipe on a web page is usually written twice: once for people, as the page you read, and once for search engines, as a block of structured data (schema.org's `Recipe`) hidden in the page's source. garnish reads the structured copy with fixed rules, because rules give the same answer every time and need no model. That copy has one gap: it is a flat list, so a heading such as "For the marinade" is lost. If a model is configured, garnish then asks it one narrow question: *which heading did each of these lines sit under?* The model may only sort the lines it is given. A check compares its answer with the page's own lines, and if a single word was changed, added or dropped, the answer's sorting is thrown away and the page's version is kept. Only then does the recipe appear on screen, in the recipe editor, for the household to check and fix. Nothing is written to the database until they press Save.

Everything below is detail on that paragraph.

---

## 2. Who and what is involved

```
  Import screen (/recipes/new)                       MCP connector (import_recipe)
  ─ an address, a paste, a file,                     ─ an address, sent by an assistant
    or a page sent by the bookmark                              │
        │ server functions (src/api/rpc/import.ts)              │ src/server/import/fromUrl.ts
        │ or POST /api/import/file                              │
        ▼                                                       ▼
  ┌────────────────────────────────────────────────────────────────────────────┐
  │ The Importer (src/domain/recipes/import/)                                  │
  │   chooses the sequence for each kind of input; touches the world only     │
  │   through three injected ports:                                            │
  │     fetchPage  ─▶ a plain HTTP GET           (src/server/import/fetch.ts)  │
  │     renderPage ─▶ a headless Chromium        (src/server/import/render.ts) │
  │     model      ─▶ the configured AI model    (src/server/import/importer.ts)│
  └────────────────────────────────────────────────────────────────────────────┘
        │ an ImportedRecipe: the recipe as plain lines, where it came from,
        │ the page's readable text, and the check's verdict if a model read it
        ▼
  Check (the recipe editor)  ──▶  Style (only with a model)  ──▶  Save
        or, with nobody to review it: save.ts makes what it read plainly and saves
```

| What | In plain words | In the code |
|---|---|---|
| **The Importer** | The one object that knows the order of things: fetch, read, fall back, ask the model, check. It writes nothing. | `Importer` in `src/domain/recipes/import/importer.ts`, built as `new Importer(ports)` and called as `importer.import(source)` |
| **The ports** | The three ways it reaches outside itself, handed in by whoever builds it. A test hands in fakes; the server hands in the real ones. | `Ports` in `importer.ts`; the server's wiring is `createImporter` in `src/server/import/importer.ts` |
| **The rules** | Fixed code that reads a page's structured data. No model, no guessing. | `extract.ts`, `page/`, `scraped/` |
| **The model** | An AI model, optional. It sorts lines into parts, or reads plain text that has no structure at all. | `model.ts` (what it is asked), `sort.ts` (when) |
| **The check** | The comparison that keeps the model honest. | `check.ts` |
| **Check, the stage** | The recipe editor opened on the import, where a person fixes what came through. | `src/domain/recipes/pages/NewRecipePage.tsx`, `RecipeForm` |
| **The save** | Writing the recipe, and the foods and units it needs, to the database. | the editor's `createRecipe`; for the connector and the whole-library import, `src/server/import/save.ts` |

The importer lives in the domain (`src/domain/recipes/import/`) and has no idea how a page is fetched or which model answers. That split is CLAUDE.md's rule for this module: `new Importer(ports).import(source)` chooses the sequence, and the page fetch and the model are injected so that the whole pipeline runs in a test with two fakes.

---

## 3. One web page, end to end

The household pastes `https://example.test/char-siu` into "Import from a web page" (or shares it from the phone's browser, which lands on `/recipes/new?url=…` and starts reading at once). The page's source carries this structured data:

```json
{"@type": "Recipe", "name": "Char siu", "recipeYield": "4",
 "recipeIngredient": ["2 lb pork shoulder, cut into strips", "3 tbsp hoisin sauce", "2 tbsp maltose",
                      "1 tbsp soy sauce", "steamed rice, to serve"],
 "recipeInstructions": [{"@type":"HowToStep","text":"Mix the hoisin sauce, maltose and soy sauce, and marinate the pork overnight."},
                        {"@type":"HowToStep","text":"Roast at 400°F for 30 minutes, basting twice."},
                        {"@type":"HowToStep","text":"Slice and serve with rice."}]}
```

and, for people, the same lines under the headings *Marinade*, *Pork* and *To serve*.

### ① The screen asks the server

The browser cannot fetch another site's page itself (the browser's cross-origin rules forbid it), so the screen calls the server function `importFromUrl` (`src/api/rpc/import.ts`), which calls `importer.import({ kind: "url", url })`. While it waits, the screen shows a wait card that fills in with the recipe's name, picture and line counts as they become known (`ImportWait`).

### ② Getting the page: a plain fetch first, a browser if that fails

The **fetch** (`src/server/import/fetch.ts`) is an ordinary GET dressed as a real browser: the full set of headers Chrome on a Mac sends. Some sites refuse anything that looks automated, and a fixed header set is itself a fingerprint, so a `403 Forbidden` gets one retry dressed as Firefox on Windows (`fetchProfiles.ts`). The fetch gives up after 15 seconds, and a page over 5 MB is refused, since a page that size is not a recipe.

What happens next depends on the answer (`fromUrl` and `fetchOnce` in `importer.ts`):

```
 fetch answers…                                    then
 ───────────────────────────────────────────────   ─────────────────────────────────────────
 a page with structured recipe data                 done: read it (step ③)
 404 or 410, not http(s), or over 5 MB              stop with an error; a browser would only
                                                    draw the same page ("Page not found" would
                                                    read as a recipe of that name)
 anything else: no answer, a refusal, 500,          open it in the headless browser, if the
 a page with no recipe, or only a title and photo   server has one, and read what it draws
```

The **browser** (`render.ts`, decisions.md row 202) is Chromium's headless shell, run as one command that loads the page, lets its scripts run for up to 10 seconds, and prints the page as drawn. It is killed at 30 seconds, gets a fresh profile each time, and runs one at a time, because each costs a few hundred MB on a home server. It exists for two cases the fetch cannot handle: a site that checks headers more closely than the fetch can fake, and a site whose recipe is drawn by a script after the page loads. When the server has no Chromium (`CHROMIUM_PATH`, or the Docker image's `/usr/bin/chromium-headless-shell`), the port is absent and the import stops where the fetch did.

A page the fetch was refused that comes back from the browser:

```json
{ "from": "schema", "via": "render" }
```

`via` says which way the markup came. Nothing after this point reads it except the log line `importFromUrl` writes for each import (host, `fetch`/`render`/`none`, seconds). From here on, the road is the same either way.

### ③ Reading the page with rules

`extractRecipe` (`extract.ts`) tries three readers in order, and the first that finds a recipe wins:

1. **JSON-LD** (`page/jsonLd.ts`): the `<script type="application/ld+json">` block most recipe sites carry. It copes with `@graph` lists and with a malformed block.
2. **Microdata** (`page/microdata.ts`, row 179): the same schema.org vocabulary written as HTML attributes instead of a script block. Older sites use it.
3. **OpenGraph** (`page/openGraph.ts`): the `og:title`, `og:description` and `og:image` tags any page has for link previews. This gives only a **stub**: a name, a picture and empty lists.

A schema.org recipe with no ingredients and no steps counts as a miss, because some sites put an empty `Recipe` in for search engines. Either of the first two readers gives a result with `from: "schema"`; the third gives `from: "stub"`. If none finds anything, the import fails with *"No recipe data on that page. You can still start a blank recipe and type it in."* garnish has no per-site scrapers (row 58): rules written for one site's markup break when that site changes, which is one of the problems this project exists to avoid ([intent.md](../intent.md)).

The reader also keeps the page's **readable text** (`page/text.ts`): the page with its scripts, menus, headers, footers and asides removed, headings marked with `#`, and cut at 40,000 characters. The rules do not use it. It is kept for the model, which needs to see where the headings were. For the char siu page the result is:

```json
{
  "from": "schema",
  "url": "https://example.test/char-siu",
  "recipe": {
    "name": "Char siu", "servings": 4, "image": null, "tags": [], …,
    "parts": [{ "name": "",
      "ingredients": ["910 g pork shoulder, cut into strips", "3 tbsp hoisin sauce", "2 tbsp maltose",
                      "1 tbsp soy sauce", "steamed rice, to serve"],
      "steps": ["Mix the hoisin sauce, maltose and soy sauce, and marinate the pork overnight.",
                "Roast at 204°C for 30 minutes, basting twice.",
                "Slice and serve with rice."] }]
  },
  "pageText": "# Char siu\nSticky, sweet roast pork.\n# Marinade\n3 tbsp hoisin sauce\n2 tbsp maltose\n1 tbsp soy sauce\n# Pork\n2 lb pork shoulder, cut into strips\n# To serve\nsteamed rice, to serve\n# Method\n…",
  "via": "fetch"
}
```

(Some fields cut.) Everything is in one unnamed part, the recipe's main body, because the structured data has nowhere to say *Marinade*. When the structured data does have sections in its method (`HowToSection`), those become named parts already.

### ④ Put in the household's terms

Notice `910 g` and `204°C` above, where the page said `2 lb` and `400°F`. Before the result leaves the importer, `houseLines` (`houseLines.ts`, row 227) converts any imperial amount that has no metric version written beside it (pounds, ounces, fluid ounces, pints, quarts, gallons, inches, °F), rounding as a cook would, and splits a line such as "1 large egg + 1 egg yolk" into two. An amount already written beside its metric twin ("1 lb / 500 g") is left alone. Cups and spoons are not touched. This is arithmetic and pattern-matching, so it behaves the same with or without a model. The readable text is not converted: it is the page as it was.

### ⑤ A recipe card that says where the lines go

Many WordPress recipe sites use one plugin, WP Recipe Maker, whose markup does show ingredient groups. `page/recipeCard.ts` (row 204) reads those groups and lays them over the structured data's lines, but only if the counts agree and each line names the food the card says it should. Otherwise the page is read as before. When the card groups the ingredients but not the method, `placeSteps` (row 205) moves each step to the part whose ingredients it mentions. A page captured with two groups, *Cajun seasoning* and *Chicken*, came out of the rules with every step in the main body, and after `withPlacedSteps` (run against the household's foods) read:

```json
{ "partsFromPage": "complete",
  "parts": [
    { "name": "Cajun seasoning", "ingredients": ["1 tsp paprika", "1 tsp garlic powder"],
      "steps": ["Combine the ingredients for the Cajun seasoning."] },
    { "name": "Chicken", "ingredients": ["500 g chicken thighs", "1 tbsp olive oil"],
      "steps": ["Toss the chicken in the seasoning.", "Heat the olive oil and fry the chicken for 6 minutes a side."] } ] }
```

The first step names its part outright. The second and third name the chicken's foods. `complete` means the page itself has said where everything goes, so the model is not asked (step ⑥ is skipped), which saves a wait of 15 to 35 seconds. A step that names two parts' foods equally stays put and leaves the read `ingredients`, and the model then sorts it as usual.

This step runs on the screen and in the connector, not in the importer, because it needs the household's list of foods to recognise "the chicken" in "chicken thighs".

### ⑥ The model sorts the lines into parts

`shouldReadWithModel` (`sort.ts`) decides whether to ask: only when a model is configured, only for a web page's result (`schema` or `stub`), only when there is readable text, and not when the page already placed everything. For the char siu page the answer is yes.

The screen then calls the server function `importFromText` with the readable text and the rules' result, which it already holds, so nothing is fetched twice. On the server that is `importer.import({ kind: "text", text, anchor })`. The rules' result is called the **anchor**: the version the model's answer is held to. The model is sent this prompt (the rules shortened here, the text and anchor as sent):

```
The JSON under ANCHOR below is the recipe, taken from the page's own structured data. Your job is only to sort
its lines and steps into parts, using the text to see which heading each one sat under. Rules:
- Every ingredient line and every step in your answer must be copied from the anchor, byte for byte, exactly once
  between them all. The anchor's lines and steps are the recipe.
- Never add, drop, merge, split or reword a line or a step. …
  … (nine more rules, cut here)

TEXT:
# Char siu
Sticky, sweet roast pork.
# Marinade
3 tbsp hoisin sauce
…

ANCHOR:
{"name":"Char siu","description":"","image":null,"servings":4,…,"parts":[{"name":"","ingredients":["910 g pork shoulder, cut into strips","3 tbsp hoisin sauce",…],"steps":[…]}]}
```

The answer must fit a fixed JSON Schema (`SCRAPED_JSON_SCHEMA` in `model.ts`), and is parsed and validated with zod before anything looks at it. The model has 60 seconds. A good answer, after the check:

```json
{ "note": null, "from": "ai",
  "check": { "ok": true, "missingLines": [], "addedLines": [], "missingSteps": [], "addedSteps": [] },
  "parts": [
    { "name": "", "ingredients": ["910 g pork shoulder, cut into strips"], "steps": ["Mix the hoisin sauce…", "Roast at 204°C…", "Slice and serve with rice."] },
    { "name": "Marinade", "ingredients": ["3 tbsp hoisin sauce", "2 tbsp maltose", "1 tbsp soy sauce"], "steps": [] },
    { "name": "To serve", "ingredients": ["steamed rice, to serve"], "steps": [] } ] }
```

While the model works, the screen offers **Skip sorting into parts**, which stops waiting and opens Check on the rules' version. The request already sent is not cancelled; its answer is simply ignored when it arrives.

### ⑦ The check: faithful, no word changed

`checkAgainstAnchor` (`check.ts`, row 76) is the reason the prompt can be so blunt. It takes every ingredient line from the anchor and every one from the answer, ignoring which part each is in, and compares the two lists as bags of lines: the same lines, the same number of times each. It does the same for the steps. Before comparing it decodes HTML entities (`&amp;`), collapses runs of spaces and trims the ends; otherwise the comparison is exact, case included. Part names are not compared at all, since naming parts is the model's job.

If anything differs, the answer's **structure** is discarded and the page's **content** is kept. Here is the same import with a model that wrote "3 tablespoons" where the page said "3 tbsp":

```json
{ "from": "schema",
  "check": { "ok": false, "missingLines": ["3 tbsp hoisin sauce"], "addedLines": ["3 tablespoons hoisin sauce"],
             "missingSteps": [], "addedSteps": [] },
  "rejectedParts": ["", "Marinade", "To serve"] }
```

The result is the anchor again (`from: "schema"`), with the model's answer kept beside it under `rejected` and a warning recorded in Settings › Diagnostics (`refusedImportReport` in `src/api/rpc/import.ts`), so an import that came back unsorted can be explained later. `sortedRead` (`sort.ts`) turns either a rejection or a failed model call into the same outcome, Check opening on the rules' version with one quiet line:

```json
{ "note": "Couldn't sort this into parts. You can add parts yourself.", "from": "schema", "parts": [""] }
```

A rejected answer is not offered on Check (row 203): anything the sort could have done can be done by hand in the editor.

The point of all this is that a model can tidy, guess or "correct" without saying so. Here it is given exactly one job it is good at, reading layout, and none of the content passes through it unchecked. The house style is applied later as a separate, visible pass (Style), never during import ([reference › House style](../reference/recipes.md#house-style)).

### Beside the sort: the model says what it is

A recipe's facets (course, meal, cuisine, diet, main ingredient, method, season) and its tags are what the library filters and the planner rely on, and a page says very little about them: a site's category and cuisine are one or two words, often a default ("Western" on every RecipeTin recipe, "American" on a congee), and its keywords are written for search engines. Matching those words to the layers gave a grilled chicken "dinner" and nothing else. So garnish no longer reads them for either (row 275). With a model, it asks a second question, `Importer.describe` (`describe.ts`), at the same time as the sort: here is the whole recipe, its name, times, every line and step, and the site's labels as a hint; choose each layer from its fixed list, and choose from the household's own tags those the recipe's words say, quoting the words.

What comes back is checked as everything a model says is. A value that is not on its layer's list is dropped. Week is never asked: only the household knows whether a recipe is a weeknight one. A tag must be one the household already has, and its quote must really be in the recipe: asked without that, the model put Kids and Weeknight on most recipes. Here is the RecipeTin Thai red curry, with a household whose tags include Curry, Quick, Kids and Weeknight:

```json
{ "facets": { "course": ["main"], "meal": ["dinner"], "cuisine": ["thai"], "diet": ["gluten-free", "dairy-free", "nut-free"],
              "mainIngredient": ["chicken"], "method": ["stovetop"], "season": [] },
  "tags": ["Curry", "Quick"] }
```

Check opens with these already set, so a wrong one is a tap to take off. If the model fails, Check opens with nothing set and says *"Couldn't work out its course, cuisine and tags. Set them yourself."* With no model at all, every layer and every tag starts empty, and the household sets them: no import makes or offers a tag. A file from Mealie or Tandoor is different, since its categories and tags are the household's own from that app; those are kept.

### ⑧ Matching lines to the household's foods, and Check

The screen now turns each ingredient line into a row: amount, unit, food and note, matched against the household's units and foods (`reviewRows`, from the ingredient module). How a line is read is explained in [ingredients.md](ingredients.md). For import, what matters is the outcome for each line:

- a line whose food and unit the household has comes in **linked**;
- a line naming a food or unit the household lacks comes in as its words, and Check asks about it: **Add** it as a new food, **Pick** an existing one, or keep it as **Text**, one line at a time or all at once;
- a new food or unit is only a **placeholder by name** in the draft, created when the recipe is saved, so a cancelled import leaves nothing behind (row 203).

`checkFromRead` (`src/domain/recipes/components/new/reviewFlows.ts`) builds the draft Check opens on. Alongside the lines it:

- sets the model's layers and tags (*Beside the sort*, above), or none, and keeps an export's own (row 275);
- warns, without blocking, when a recipe from the same address is already here (`recipeBySource`);
- fetches the page's picture through the server (`fetchImage` in `src/server/import/imageFetch.ts`), so it joins the same upload path as a photo picked from the phone. Since the server does the fetching on an address a web page chose, the fetch is fenced (decisions.md row 240): http(s) only; the host's every address is looked up first and one on this machine or a private network (loopback, private, link-local, carrier NAT, unique-local, multicast, and IPv4 wrapped in IPv6 or NAT64) is refused; redirects are followed by hand, at most five, each checked the same way; 15 seconds in all; 20 MB, checked against the declared length and again while reading; and only PNG, JPEG, WebP or GIF. A picture on the household's own network is refused too, which is deliberate. The check does not pin the address it looked up, so a hostile DNS server answering differently the second time (DNS rebinding) is not covered;
- keeps the readable text, which a desktop's Check shows beside the editor.

**Check** is the recipe editor itself (`RecipeForm` with `isImport`), so every line, step and part can be changed there. With a model configured, **Continue** goes to **Style**, which rewrites the steps in the household's voice and is where Save is. Without one, Check saves. The stages marker on screen shows only the stages the path will reach: Source, Check, Style, Save, or Source, Check, Save.

### ⑨ Saving

Save validates the draft with the same zod schema every recipe save uses and calls `createRecipe`. The recipe repository looks up each food and unit the document names, by id and then by name, and creates the ones it does not find. That is how a placeholder becomes a real food. The recipe is stored with its `sourceUrl`. The picture is uploaded after the recipe is stored. If the upload fails, the recipe is kept and a notice says so.

---

## 4. The other ways in

All of them end in the same `ImportedRecipe` and the same Check. They differ in how the recipe arrives and whether the model reads the content or only sorts it.

### Pasted text

**Paste the recipe** sends the text to `importFromText` with no anchor. `read` in `importer.ts` first asks whether the text is a page's HTML (`looksLikeHtml`):

- **HTML** (someone used view-source on a site that blocks the fetch): it goes through exactly the same `extractRecipe` as a fetched page. If a model is configured, the server does the anchored sort and the check right away, so the result already carries a `check` and the screen does not ask again. If the model fails or none is configured, the rules' result is returned as it stands. Captured with no model: `{ "from": "schema", "parts": [""], "check": null }`.
- **Plain prose**: only a model can read it. The model gets a different prompt, the **unanchored** one: *"Read the recipe out of the text below… Copy ingredient lines verbatim… Never invent an ingredient, a step, a time or a quantity."* There is nothing to check it against, so the result is `from: "ai"` with no `check`:

  ```json
  { "from": "ai", "check": null, "pageText": "",
    "parts": [{ "name": "", "ingredients": ["1 cup plain flour", "125 g butter"], "steps": ["Mix the dry ingredients."] }] }
  ```

  With no model at all, prose is not sent anywhere: Check opens on an empty recipe with the pasted text in the ingredient box and a note to move the method into Steps.

The text sent to a model, with its anchor if any, may be at most 40,000 characters (`MAX_AI_TEXT`). When a web page fails, the URL stage offers **Paste it instead**, which carries the page's address over as the recipe's source.

### The Save to Garnish bookmark

Some sites (News Corp's, for example) wall off even the headless browser. The **Save to Garnish** bookmark (`bookmarklet.ts`, rows 122 and 200) runs on the recipe page in the household's own browser, which has already got past the wall. It opens garnish in a new tab and posts the page's markup to it. That tab calls `importFromPage`, which is `importer.import({ kind: "page", html, url })`: the same reading as a fetched page, from step ③ on. The URL stage offers the bookmark after **Paste it instead** whenever a read fails.

### A file from Mealie or Tandoor

**Upload an export** posts the file to `POST /api/import/file` (`handleImportFile` in `src/server/api/importFile.ts`), capped at 100 MB. The importer's `file` kind reads it (`sources/fileRecipe.ts`) and tells the two apps' exports apart by their shape, not their file name: a Tandoor recipe has `steps`. Mealie's reader is in `sources/mealie/`, Tandoor's in `sources/tandoor/`. A Mealie recipe captured from `test/fixtures/mealie/lemon-tart.json`:

```json
{ "status": 200, "count": 1,
  "first": { "name": "Lemon tart", "source": "mealie",
             "keys": ["source","name","description","image","servings","yieldText","prepMinutes","cookMinutes",
                      "tags","facets","parts","notes","rating","sourceUrl","sourceId"] } }
```

A file that is neither JSON nor a zip answers `400 {"error":"That file is not JSON or a zip"}`. Nothing is written by the route. An export has already been parsed by the other app, so the model is never asked, and its rows come from the export's own amounts, units and foods (`review.rowsFromExport`) rather than from re-reading text. Its tags are the household's own from that app, so all of them are kept, with the layers its categories name (row 275). The screen takes one recipe at a time. A file holding several is turned away with *"That file holds N recipes. Bring a whole export in from Settings › Backup."*

That whole-export import is `POST /api/import/library` (row 201, `src/server/import/library.ts`). With `?check=1` it only counts what the file holds and how many are already here, for a confirm. Without it, it saves every recipe that is not already here (same address, else same name) with no review, nested Tandoor recipes first so that a parent can point at its child. A recipe that fails is reported and the rest continue.

### An assistant, through the MCP connector

`import_recipe(url)` (row 235, see [mcp.md](mcp.md)) runs `importFromUrl` in `src/server/import/fromUrl.ts`. That is the screen's sequence up to Check: the same importer, `withPlacedSteps`, `shouldReadWithModel` and `sortedRead`, and the model's reading of what it is (`describe`), whose layers any the assistant sends with the address replace. Then, since nobody is there to answer Check's questions, it saves the way the whole-library import does (`saveRead` in `save.ts`, decisions.md row 238), taking each row as `review.acceptUnattended` leaves it: no unit is ever made (a word in the unit's place the household has no unit for stays in the note), and a food is made only for a line read plainly, one to three words with nothing unknown before them, no "and" or "or", and not led by a size or state such as "large". The food is named in the singular with the line's word as its plural. Anything else is kept as its own text. Then the picture is fetched and stored (`keepImage`), through the same fenced fetch as Check's. Since row 255 the text-only lines go back to the assistant as `unmatched`, for it to tie to foods with `match_ingredients`, and garnish then puts the recipe in the house style itself, in the background (`styleInBackground`), so an assistant's import ends where a household's ends after Check and Style. The char siu page, imported this way with the sorting model:

```json
{ "status": "imported", "readBy": "ai", "note": null, "imageKept": false,
  "foodsCreated": ["pork shoulder", "hoisin sauce", "maltose", "soy sauce", "steamed rice"],
  "unitsCreated": [], "slug": "char-siu", "sourceUrl": "https://example.test/char-siu",
  "parts": [ { "name": "", "ingredients": [{ "food": "pork shoulder", "note": "cut into strips" }], "steps": [ … 3 … ] },
             { "name": "Marinade", "ingredients": [ hoisin sauce, maltose, soy sauce ] },
             { "name": "To serve", "ingredients": [{ "food": "steamed rice", "note": "to serve" }] } ] }
```

(Trimmed. This throwaway database had no starter foods, so every food was new; each line was a plain read, so each made its food. A real household's 750 starter foods would have matched most of them.) The stored first row keeps the line as it arrived, `"originalText": "910 g pork shoulder, cut into strips"`, beside its parsed `quantity: 910`, unit `g` and food. The same address a second time is not saved again:

```json
{ "status": "duplicate", "existing": { "id": "ff2b1568-…", "name": "Char siu", "slug": "char-siu" } }
```

A page that produced only a stub (a title and a picture) is not saved (`status: "no-recipe"`), and the assistant is pointed at `create_recipe`.

---

## 5. What is kept where

| Thing | Where | For how long |
|---|---|---|
| The read (`ImportedRecipe`), the draft, the page's text | The browser tab's memory, on the import screen | Until Save, Back or leaving the page. Nothing is written. |
| New foods, units and tags | Placeholders by name in the draft | Created only on Save. A cancelled import leaves none. |
| The picture | Fetched to the browser as a file when Check opens; stored under `images/` on Save | With the recipe |
| The source address | `recipe.source_url` | With the recipe. It is what the duplicate warning, and the connector's duplicate refusal, look up. |
| One line per web-page import (host, `fetch`/`render`/`none`, seconds) | The server's log (`diagnostics.note`) | Log retention |
| "Every way of reading *host* was walled off" | Settings › Diagnostics (warning) | Until cleared. It is the evidence on whether the bookmark is still needed. |
| A model answer the check refused | Settings › Diagnostics (warning, with the four difference lists) | Until cleared |
| Chromium's profile | A temporary folder | Removed after each render |

The importer itself holds no state between calls, apart from the browser port's queue of renders waiting their turn.

---

## 6. What can go wrong, and what happens then

Every failure is an `ImportError` with one of five kinds (`errors.ts`): `failed`, `blocked`, `unavailable` (no model), `timeout` (the model took too long) and `malformed` (the model's answer was not a recipe). The screen shows the message. A test checks the kind. The messages below were captured from the importer.

| What went wrong | What the household sees |
|---|---|
| Not an http(s) address | *Enter an http or https address* |
| The host cannot be reached | *Could not reach example.test* |
| 404 or 410 | *example.test returned 404* (the browser is not tried) |
| 403 and the server has no browser | *example.test is blocking automated requests.* |
| Refused by the fetch, and the browser drew no recipe either | *Couldn't get this recipe from example.test.* (kind `blocked`), with **Paste it instead** and **Send it from your browser** |
| A page with no recipe data and no OpenGraph tags | *No recipe data on that page. You can still start a blank recipe and type it in.* |
| A page with only a title and picture | Check opens on the stub with *"That page has no recipe data, so this is just its title and picture. The rest is yours to type in."* With a model, the model reads the page's text first (unanchored). |
| The model fails, times out, or its sort is refused by the check | Check opens on the rules' version with *"Couldn't sort this into parts. You can add parts yourself."* |
| Pasted prose, and the model fails | The error is shown on the paste stage; nothing else is there to fall back on |
| A paste over 40,000 characters for the model | *That is too much text to read in one go. Paste one recipe at a time.* |
| The picture cannot be fetched | The recipe saves without it, and the notice says so |
| The picture's address is on a private network | Refused like any picture that cannot be fetched, with the reason *example.lan is on a private network; garnish only fetches images from the public internet*; the recipe saves without it |

One rule holds throughout: **every model step can fail, and each failure ends on what the rules read.** The app works the same without a model, just with fewer parts and no Style stage.

---

## 7. Limits

The exact numbers (15 s fetch, 5 MB page, 10 s settle and 30 s kill for the browser, 60 s for the model, 40,000 characters of text, 20 MB picture, 100 MB export) are listed in [reference › Import](../reference/import.md). Some limits are deliberate:

- **One recipe card plugin.** Ingredient groups are read from WP Recipe Maker only, because that one plugin covered every grouped page in the sample (row 204). Pages from other plugins rely on the model for their parts.
- **Some sites cannot be read from the server at all.** That is what the bookmark is for.
- **The check compares lines, not parts.** A model that puts a line in a strange part passes the check, and Check is where a person moves it back.
- **Import does not add what the method uses but the list leaves out** ("serve with steamed rice" when rice is not in the list). That would need the model to write a line the page did not have, which the check exists to refuse (row 227).
- **Skip does not stop the server.** The model call runs to completion or until its 60 seconds are up; its answer is discarded.

---

## 8. Map of the code

```
src/domain/recipes/import/          the module; index.ts is its whole surface
  importer.ts                       Importer: the sequence for url, text, page and file; the ports; page limits
  extract.ts                        a page's markup → a result: JSON-LD, then microdata, then the OpenGraph stub
  page/
    jsonLd.ts, microdata.ts         finding the schema.org Recipe node
    openGraph.ts                    the stub
    recipeCard.ts                   WP Recipe Maker's ingredient groups (row 204)
    text.ts                         readableText, looksLikeHtml, MAX_PAGE_TEXT
  scraped/                          the node → ScrapedRecipe (lines as text): yields, durations, sections, tags, facets
  houseLines.ts                     imperial → metric, "a + b" split (row 227)
  model.ts                          the two prompts, the JSON Schema, reading the answer
  check.ts                          checkAgainstAnchor: the faithful check (row 76)
  sort.ts                           shouldReadWithModel, modelPass, sortedRead, withPlacedSteps: shared by screen and connector
  placeSteps.ts                     steps to the parts whose foods they name (row 205)
  review.ts                         rows from an export; acceptProposals (Check's Add), acceptUnattended (a save nobody reviews)
  sources/                          files: fileRecipe.ts tells Mealie from Tandoor; mealie/, tandoor/
  client.ts                         the browser's side of the file uploads
  result.ts, errors.ts              ImportedRecipe, ImportError

src/server/import/
  importer.ts                       createImporter: the real ports; the server's one importer
  fetch.ts, fetchProfiles.ts        the page fetch and its two header sets
  render.ts                         the headless Chromium port (row 202)
  imageFetch.ts                     fetchImage: a picture by address, for Check and for keepImage; isInternalAddress, the redirect and size fences
  save.ts                           saving with nobody to review: saveRead, keepImage, duplicate lookups
  fromUrl.ts                        the connector's import_recipe (row 235)
  library.ts                        a whole Mealie or Tandoor export (row 201)

src/api/rpc/import.ts               importFromUrl, importFromPage, importFromText (+ their log lines)
src/server/api/importFile.ts        POST /api/import/file and /api/import/library
src/domain/recipes/routes/new.ts    /recipes/new: ?source=url|paste|file|browser|page|manual, ?url= for a share
src/domain/recipes/pages/NewRecipePage.tsx           Source → Check → Style
src/domain/recipes/components/new/useRecipeSource.ts the source stage's logic: read, sort, skip, to Check
src/domain/recipes/components/new/reviewFlows.ts     checkFromRead: a read → the draft Check opens on
```

The tests follow the same split: `test/domain/recipes/import/` drives the `Importer` with a fake `fetchPage` and a fake `model`, `test/server/import/` covers the real ports and the saves against a temporary database, and `e2e/import.spec.ts` walks the screen. See [testing.md](../testing.md).

---

## Glossary

| Term | Meaning |
|---|---|
| **Port** | One way the importer reaches the outside world (`fetchPage`, `renderPage`, `model`), handed in when it is built so a test can hand in a fake. |
| **Rung** | One reader in the ladder the rules try in order: JSON-LD, microdata, OpenGraph. A result's `from` names the one that answered (`schema`, `stub`), or `ai`, `mealie`, `tandoor`. |
| **Stub** | What the OpenGraph rung gives: a name, a description and a picture, with no lines. |
| **Anchor** | The rules' reading of a page, which the model's sort is checked against. Its lines and steps are the recipe; the model only places them. |
| **Anchored / unanchored read** | The model sorting known lines (a page with structured data) / the model reading a recipe out of plain text (nothing to check against). |
| **Page text** | The page's readable text, kept so the model can see the headings. |
| **`partsFromPage`** | How far the page's own recipe card placed the recipe: `complete` (no sort needed) or `ingredients` (lines grouped, steps not). |
| **Check** | The stage after the read: the recipe editor, opened on the import. |
| **Style** | The stage after Check, only with a model: the steps rewritten in the house style. |
| **Save to Garnish** | The bookmark that sends a page from the household's own browser, for sites that wall off the server. |
