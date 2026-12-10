# How a recipe is kept and edited

A walkthrough of what a recipe is inside garnish and what happens between typing one in and finding it stored: the shape of the recipe, the editor that changes it, the save that writes it, and the tables it ends up in. It is written for someone who has to read, run or change the code. The exact tables and columns are in [reference › Data model](../reference/data-model.md), the server functions in [reference › API](../reference/api.md), and the editor's screens in [reference › Frontend](../reference/frontend.md). [decisions.md](../decisions.md) records why, chiefly rows 49 (every step belongs to a part), 53 and 54 (the editor's parts and menus), 89 (the repository and the record), 211 (the editor is the recipe page's shape), 228 (a step may use any part's ingredients), 246 (a save never overwrites a newer one) and 247 (photo files go once nothing names them).

Three neighbouring stories are told elsewhere: how an ingredient line such as "2 cloves garlic, crushed" is understood is [ingredients.md](ingredients.md); how servings, sub-recipes and alternatives work is [scaling.md](scaling.md); how a recipe is read in from a web page is [import.md](import.md). This page mentions them only where they touch the recipe.

Each section describes the idea in plain words first and then names the code. The examples were captured from a real run: a scratch vitest file that built a draft with the editor's own functions, saved it through the real server functions against a throwaway database seeded with the starter foods, and read the tables back. Ids are cut to their first eight characters and long output is trimmed where marked.

---

## 1. The idea in one paragraph

A recipe in garnish is one document: a name, a few facts (servings, times, a source), and an ordered list of **parts**. Each part owns its own ingredients and its own steps. Most recipes have a single part with no name, which is simply "the recipe"; a recipe with a sauce has the unnamed main body and a part called "Sauce". A step can point at the ingredients it uses, from any part. The editor works on a copy of that document held in the browser, called the **draft**, and changes it with small pure functions (add a part, move a row, merge two steps). Nothing reaches the server until Save. Save checks the draft against the same rules the server uses, sends the whole document with the time of the copy it was edited from, and the server, unless someone else saved the recipe in between, replaces everything the recipe owns in one transaction: it deletes the old parts, ingredients, steps and links and writes the new ones, keeping every id the document carries. So the document is the unit: there is no "save this one step" on the server, only "here is the whole recipe now".

Everything below is detail on that paragraph.

---

## 2. What is involved

```
  Browser                                                    Server
  ───────                                                    ──────
  /recipes/new?source=manual   ┐
  /recipes/$slug/edit          ├─▶ RecipeForm ─┐
                               ┘   (the editor)│  the draft: a RecipeDraft in React state,
                                               │  also copied to localStorage while unsaved
  draft functions (src/domain/recipes/draft/)  │
   addPart, addStep, linkIngredient, …  ◀──────┤
                                               │ Save: validateDraft (zod, recipeInputSchema)
                                               ▼
                                     createRecipe / updateRecipe   ──▶  server function
                                     (src/api/rpc/recipes.ts)            validates again (zod)
                                               │                              │
                                               │                              ▼
                                               │                  recipes repository (repo.ts)
                                               │                   create(doc) / ref(id).replace(doc)
                                               │                   one transaction:
                                               │                   recipe row, tags, facets, notes,
                                               │                   parts → ingredients → steps → links
                                               │                              │
                                               ◀──────── the stored Recipe ───┘
                                     then, if a photo was picked:
                                     POST /api/recipes/:id/image
```

| What | In plain words | In the code |
|---|---|---|
| **The recipe document** | The recipe as one nested object: facts, notes, tags, facets, parts, and inside each part its ingredients and steps. What the server sends and receives. | `recipeSchema` (read) and `recipeInputSchema` (write) in `src/domain/recipes/recipe/recipe.ts` |
| **The draft** | The editor's working copy. The write shape with every field filled in, so each box on screen has a value. | `RecipeDraft` in `src/domain/recipes/draft/types.ts` |
| **The draft functions** | Small functions that take a draft and return a changed copy: add a step, rename a part, link an ingredient. They never touch the network. | `src/domain/recipes/draft/` (`parts.ts`, `ingredients.ts`, `steps.ts`, `links.ts`, `notes.ts`, `review.ts`) |
| **The editor** | The screens: three columns on a desktop, a scrolling page with two tabs on a phone. | `src/domain/recipes/components/editor/` (`RecipeForm.tsx`, `useRecipeForm.ts`, `desktop/EditorColumns.tsx`, `mobile/PhoneEditor.tsx`) |
| **The server functions** | The calls the browser makes to read, create, change, copy and delete a recipe. | `src/api/rpc/recipes.ts` |
| **The repository** | The code that turns the document into table rows and back. | `src/db/models/recipe/repo.ts` (the collection) and `record.ts` (one recipe) |
| **The tables** | Where it ends up: one row per recipe, part, ingredient, step, link, note, tag link and facet value. | `src/db/models/recipe/schema.ts`; built by `src/db/migrations/*.sql` |

---

## 3. The recipe document

Before following a recipe through the editor it helps to know what the editor is building. This is the shape, with what each piece is for.

```
Recipe
├── name, description, servings (recipeServings), yield, prep and cook minutes,
│   source address, image (a file name), rating, last made, favourite
├── facets      what it is, layer by layer: course, meal, week, cuisine, diet, …
├── tags        free labels for whatever fits no facet
├── notes       [ { title, text } ]                      the cook's notes, in order
└── parts       [ at least one ]
    └── part { name }                                    '' is the main body
        ├── ingredients [ { quantity, quantityMax, unit, food, note,
        │                   originalText, fixed, alternatives } ]
        └── steps       [ { title, text, summary, ingredientIds, image } ]
```

**Parts.** A part is something the recipe makes or a stage of it: "Marinade", "Sauce", "To serve". It owns its ingredients (where they are listed and bought) and its steps (where they are done). The part whose name is empty is the recipe's main body, printed without a heading, so a recipe with one sauce does not need to invent a heading such as "To assemble" for everything else (row 49). A recipe always has at least one part; the schema refuses a recipe with none, and the editor will not remove the last one. The same food in two parts is two separate rows.

**Ingredients.** Each row keeps the line as it was typed (`originalText`) beside what was read from it: an amount (or a range, `quantity` to `quantityMax`), a unit, a food, and a note ("crushed"). A row with no food is a **text-only** line: it prints its typed text and nothing more, and it will not scale or merge on the shopping list. `fixed` marks an amount that does not scale (one egg for an egg wash). How a line is read into these fields is [ingredients.md](ingredients.md); how amounts scale and what `alternatives` are is [scaling.md](scaling.md). The unit and food are references to the household's own unit and food rows.

**Steps.** A step has three pieces of prose: `text`, the instruction itself; `title`, an optional short label naming what the step achieves ("Make the sauce"); and `summary`, an optional supporting line for what is not an instruction (why, what to expect, what to do if it goes wrong). Title and summary follow Mealie's `RecipeStep` fields and were added for the house style (row 112). A step may also carry one photo, held as a file name.

**Links.** A step's `ingredientIds` are the ingredient rows it uses, in order. These are what put "200 g button mushrooms" beside the step that fries them on the recipe page and in cooking. A step may link a row of **any** part (row 228): a "Prepare the ingredients" step in the main body can link the garlic listed under "Sauce". Ownership still says where a row is listed and bought; a link says only which steps use it. Links are stored, not worked out each time the page is drawn, so a link made by hand stays.

**Notes, tags and facets.** Notes are a list of titled paragraphs. Tags are free labels shared across recipes. Facets are fixed lists, layer by layer (course, meal, week, cuisine, diet, main ingredient, method, season; row 209); the editor sets them as fields of the draft, and the recipe page can also set them on their own (`setFacets`). Their values are listed in [reference › Data model](../reference/data-model.md).

**Images.** The recipe's photo and each step's photo are files on disk. The document holds only the file name (`<id>.<ext>`), never the picture.

The **read shape** (`recipeSchema`) has every id, plus the slug and the created, updated and restyled times, which only the server sets. The **write shape** (`recipeInputSchema`) is the same document without those, and with every id optional: a new part or step may arrive without one and the server gives it one. This is why the editor can send back exactly what it read, and why an id the editor keeps is an id the database keeps.

---

## 4. One recipe, end to end

The household types in "Chicken schnitzel with mushroom sauce" by hand: a main body and a sauce part. Then they open the saved recipe and give the sauce step a label and a supporting line.

### ① Opening a blank editor

From the new-recipe chooser, "Start from scratch" opens `/recipes/new?source=manual`. Its loader fetches the household's units and tags, and the page builds a blank draft once (`emptyDraft`), so the editor has a fixed starting point to compare against when it decides whether anything has changed:

```json
{
  "name": "", "description": "", "image": null, "rating": null, "lastMade": null,
  "recipeServings": 0, "recipeYieldQuantity": 0, "yieldUnit": null, "recipeYield": "",
  "prepTime": null, "performTime": null, "sourceUrl": null, "favourite": false,
  "facets": { "course": [], "meal": [], "week": [], "cuisine": [], "diet": [],
              "mainIngredient": [], "method": [], "season": [] },
  "notes": [], "tags": [],
  "parts": [ { "id": "c2759e62-…", "name": "", "ingredients": [], "steps": [] } ]
}
```

That is the smallest document that passes the rules, apart from the name. It already has one part, unnamed, with its own id. Because there is one unnamed part, the editor shows no part chrome at all, just "Ingredients" and "Method", exactly as the recipe page prints a flat recipe (row 53).

On a desktop the editor is the recipe page's three columns, each scrolling on its own: what the recipe is on the left (photo, name, times, servings, facets, description, tags, source, notes), the ingredients in the middle, the method on the right. On a phone it is the phone's recipe page: the photo, the tags, the name and the facts, then Ingredients and Method as two tabs, then the notes and the source, with Cancel, Preview and Save in a bar at the foot. Both draw the same pieces of form over the same draft; `useLayout()` chooses which arrangement (row 211).

### ② Typing the ingredients

An empty ingredient list shows a paste box rather than one empty row. The household types five lines into it. On a phone each line is read back under the box as it is typed (`lineRead`), so a misread shows before anything is added. These are the real readings against the starter foods:

```
"4 chicken thigh fillets"            → amount "4",     food "chicken thigh",     note "fillets"
"100 g plain flour"                  → amount "100 g", food "plain flour"
"2 eggs, lightly beaten"             → amount "2",     food "egg",               note "lightly beaten"
"150 g panko breadcrumbs"            → amount "150 g", food "panko breadcrumbs"
"vegetable oil, for shallow frying"  → no amount,      food "vegetable oil",     note "for shallow frying"
```

Confirming the box runs every line through the ingredient parser and turns each into a draft row (`addReviewedIngredients`), each with a fresh id made in the browser. This is the same review that **Bulk add** opens in a sheet, and it is described in [ingredients.md](ingredients.md). Here every food was already known, so nothing had to be created.

### ③ Adding the sauce part

"Add part" appends a second, empty part (`addPart`). The recipe now has two parts, so every part gets its chrome: a name box above its steps in the method column, its name heading its ingredients in the middle column, and a menu to move it up or down or remove it. The household names it "Mushroom sauce" (`renamePart`). Once a recipe has parts, an empty part shows a quiet "No ingredients of its own" rather than a paste box, since a part may well have none, so the household presses **Bulk add** in the part's header and pastes four lines into the same review in a sheet:

```
"200 g button mushrooms, sliced"   → button mushroom, note "sliced"
"2 cloves garlic, crushed"         → garlic, unit clove, note "crushed"
"300 ml thickened cream"           → thickened cream
"1 tbsp green peppercorns"         → unit tablespoon, food words "green peppercorns", which the library lacks
```

The last line's food is unknown. The review starts such a proposal **declined**, so a paste confirmed without a second look creates nothing. The household presses its chip to create "green peppercorns". That does not create anything yet: the draft row gets a **placeholder** food with a made-up id and the name "green peppercorns" (`placeholders`). The real food row is made only when the recipe is saved, so removing the row before saving leaves nothing behind (row 203).

### ④ Writing the steps and linking them

Each part has its own method. The household types three steps into the main body's empty method box, which splits what is pasted or typed into one step per paragraph ("The method, a blank line between steps"), and presses Add step under the sauce for its one step (`addStep`, then `updateStep` as the card is typed into). ⌘/Ctrl+Enter in a step appends the next one. The method's header has **Suggest links**, which runs the matcher over the part's steps (`suggestPartLinks`, which calls `suggestLinks`): for each step that links nothing yet, it looks for the names of the recipe's foods in the step's text, at word boundaries, the step's own part first and then the other parts. It reported 3 steps filled in the main body and 1 in the sauce:

```
Main body
  1 "Slice the mushrooms and crush the garlic."
      → button mushroom (Mushroom sauce), garlic (Mushroom sauce)
  2 "Dust the chicken in the flour, dip in the eggs, then press into the panko breadcrumbs."
      → plain flour, egg, panko breadcrumbs
  3 "Shallow-fry in the vegetable oil for 4 minutes each side."
      → vegetable oil
Mushroom sauce
  1 "Fry the mushrooms and garlic until golden, then add the cream and simmer for 3 minutes."
      → button mushroom, garlic
```

Two things show here. The first step sits in the main body but links two rows of the sauce part, which is what row 228 allows. And "chicken" and "cream" were not linked: the matcher looks for a food's whole name, plural or other name ("mushrooms" is one of button mushroom's other names; "chicken" is not one of chicken thigh's, and "cream" is not one of thickened cream's). Any link can be added by hand from the step's ingredient picker, which offers the step's own part's rows first and then the others, each labelled with its part; a linked row shows as a chip with an × to unlink it.

### ⑤ What is kept while typing

From the first change, the editor writes the draft to the browser's `localStorage` on every edit (`putDraft` in `draft/stored.ts`), with the time it was written: under `garnish.draft.<recipe id>` for an existing recipe, and for a new one under `garnish.draft.new.<tab>`, where the tab's own id is kept in that tab's session storage (`newDraftId`), so two tabs typing two new recipes keep a draft each and a reload finds its own. If the tab is closed or the phone kills the page, opening the editor again shows "You have unsaved changes from …" with Resume and Discard (`DraftNotice`). A new-recipe form with no draft of its own offers the newest one another tab left behind, or one under the plain `garnish.draft.new` key older versions wrote for every tab (`findNewDraft`); resuming it moves it under this tab's id, and Discard removes it. A picked photo is not kept this way, because a file handle is not text; the notice says to pick it again.

Leaving the page with unsaved changes asks first: inside the app with a "Discard changes?" dialog, and on closing the tab with the browser's own prompt.

### ⑥ Save: the check in the browser

Save first checks the draft with `validateDraft`, which runs `recipeInputSchema` (zod) over it and turns each failure into one message per field. Sending a blank name and a negative prep time gives:

```json
{ "ok": false, "errors": { "name": "Name is required", "prepTime": "Minutes cannot be negative" } }
```

The keys are field paths ("name", "parts.1.ingredients.3.quantity"), which is how each message lands beside its own box. The schema also fills every default, so what comes out is a complete document. Nothing is sent while there are errors, and nothing is sent at all offline: Save is disabled and a notice says why.

### ⑦ Save: the server function

A new recipe goes to `createRecipe`; an existing one to `updateRecipe({ id, doc, expectedUpdatedAt })`, where `expectedUpdatedAt` is the `updatedAt` of the recipe the editor was opened on. Both are `POST` server functions whose input is validated again by the same `recipeInputSchema` on the server, so a client that skips the browser check gets the same answer. Both also check every photo the document names (`checkRecipeImages` in `src/server/core/imageRefs.ts`): it must be a bare stored name, `<uuid>.<ext>`, whose file is in its folder, or a name the recipe already has (kept even if its file has gone missing); anything else, a path or `..` among it, is refused. `createRecipe` hands the parsed document to `recipes.create(doc)`.

### ⑧ Into the tables

The repository writes the whole recipe in **one transaction**, so a failure part-way leaves nothing half-written:

1. The `recipe` row, with a slug made from the name ("Chicken schnitzel with mushroom sauce" → `chicken-schnitzel-with-mushroom-sauce`; see § 5).
2. The children (`writeChildren`): tags, facets, notes, then **every part with all its ingredients**, and only then **every step with its links**. The order matters: a step may link a row in a later part, so every row has to exist before the first link is written.
3. Each reference is resolved as it goes. A unit or food is looked up by id, then by name ignoring case, and created only if neither finds it. The green peppercorns placeholder was not found by its made-up id or by name, so a real `green peppercorns` food was created with a new id of the server's choosing (the draft's placeholder id was `f0c5377a-…`; the stored food's is `67d9985f-…`). Tags resolve the same way, so a tag typed in the editor that does not exist yet is created here. Existing units, foods and tags are never changed by a recipe save.
4. Every row keeps the id the draft gave it. A row that arrives without one gets a fresh id.
5. A link is written only if it names an ingredient row of this recipe, and only once per step; anything else is silently dropped rather than failing the save.

The tables afterwards (columns trimmed):

```
part            position  name
76148485-…      0         ''
d6a0f385-…      1         'Mushroom sauce'

ingredient      part             pos  quantity  unit?  food               note                  original_text
                ''               0    4         –      chicken thigh      fillets               4 chicken thigh fillets
                ''               1    100       g      plain flour                              100 g plain flour
                ''               2    2         –      egg                lightly beaten        2 eggs, lightly beaten
                ''               3    150       g      panko breadcrumbs                        150 g panko breadcrumbs
                ''               4    NULL      –      vegetable oil      for shallow frying    vegetable oil, for shallow frying
                Mushroom sauce   0    200       g      button mushroom    sliced                200 g button mushrooms, sliced
                Mushroom sauce   1    2         clove  garlic             crushed               2 cloves garlic, crushed
                Mushroom sauce   2    300       ml     thickened cream                          300 ml thickened cream
                Mushroom sauce   3    1         tbsp   green peppercorns                        1 tbsp green peppercorns

step            part             pos  title  text                                            summary
f93d6d55-…      ''               0    ''     Slice the mushrooms and crush the garlic.        ''
92b6a4b3-…      ''               1    ''     Dust the chicken in the flour, …                 ''
d926a26e-…      ''               2    ''     Shallow-fry in the vegetable oil …               ''
ee86a9d3-…      Mushroom sauce   0    ''     Fry the mushrooms and garlic until golden, …     ''

step_ingredient step         ingredient            position
                f93d6d55-…   e636f24d-… (mushroom)  0
                f93d6d55-…   3b3d4945-… (garlic)    1
                92b6a4b3-…   aead050e-… (flour)     0     … and so on: 8 links in all
```

`position` is the order within the parent (the part, or the step's list of links), taken from the array order in the document. The document itself has no position fields.

### ⑨ Back in the browser

The server function answers with the stored recipe, read back from the tables (`getById`), not an echo of what was sent. The form clears the stored draft, uploads the picked photo if there is one (`POST /api/recipes/:id/image`, a separate request after the save; a failed upload does not undo the save, and the toast turns to a warning that names it), refreshes every loader on the page, and goes to `/recipes/chicken-schnitzel-with-mushroom-sauce`.

### ⑩ Editing one step later

On the recipe page each step card has a "…" menu with **Edit step**. It opens a sheet with the step's three fields: label, text and supporting line. This is the only place the label and the supporting line are typed by hand; the full editor keeps them in the draft and shows a step's label on a phone, but has no box for them (they usually come from an import or the house-style pass). The household writes "Make the sauce" as the label and "If it splits, whisk in a splash of hot water." as the supporting line.

Saving the sheet does not send one step. It takes the stored recipe the page already holds, swaps in the changed step by its id (`withStepReplaced`), checks the whole document with the same `validateDraft` as the editor, and sends the whole of it through `updateRecipe` (`saveQuickEdit`). The sauce part came back as:

```json
{
  "id": "d6a0f385-…", "name": "Mushroom sauce",
  "ingredients": [ "… the same four rows, same ids …" ],
  "steps": [
    {
      "id": "ee86a9d3-…",
      "title": "Make the sauce",
      "text": "Fry the mushrooms and garlic until golden, then add the cream and simmer for 3 minutes.",
      "summary": "If it splits, whisk in a splash of hot water.",
      "ingredientIds": ["e636f24d-…", "3b3d4945-…"],
      "image": null
    }
  ]
}
```

`saveQuickEdit` sends the `updatedAt` of the recipe the page holds, as the editor does. On the server, `ref(id).replace(doc, expectedUpdatedAt)` first compares it with the stored row: if the recipe was saved since (on another device, or in another tab), nothing is written and the save is refused with *"This recipe changed elsewhere — reload"*. Otherwise it updates the recipe row, deletes every part (which takes the ingredients, steps and links with it, by the database's cascade) and writes them all again from the document, in the same transaction. Because the document carried every id, the step came back with the same id `ee86a9d3-…`, its two links intact, and the other three steps untouched. The slug stayed `chicken-schnitzel-with-mushroom-sauce` because the name did not change; `updatedAt` moved on. The last-made date is never written by a replace, whatever the document says: only a logged cook moves it (`timelineRepository`), so an editor open while someone pressed Made this does not put the old date back. A photo the save let go of, such as a deleted step's, is deleted from the disk once the save has committed and no row names the file any more (`releaseImages`).

The ingredient rows on the page have the same kind of quick edit (a pencil per row, `withIngredientReplaced`). The full editor is at `/recipes/$slug/edit`: its loader fetches the stored recipe, `draftFromRecipe` turns it into a draft (dropping the slug and the three times, which only the server writes), and from there it is the same form as above, with "Save changes" calling `updateRecipe`.

---

## 5. The variations

### The slug

The slug is the recipe's address (`/recipes/<slug>`). It is made from the name by `slugify` (`src/lib/names.ts`): accents removed, lower case, every run of other characters a hyphen, as python-slugify does for Mealie. If another recipe already has it, `-2`, `-3` and so on are tried in turn; a name with nothing left after cleaning becomes `untitled`. In the run, renaming the recipe to "Chicken schnitzel" moved its slug to `chicken-schnitzel`, and a new recipe named "Chicken schnitzel!" then got `chicken-schnitzel-2`.

The slug follows the name **only when the name changes**, as in Mealie. Editing anything else keeps it. Renaming changes the address, so a link copied before the rename no longer opens the recipe; the plan, the shopping list and sub-recipe links hold the recipe's id, not its slug, and are unaffected.

### Duplicate

"Duplicate" in the recipe's menu calls `duplicateRecipe({ id })`. The server reads the recipe, builds a write document from it (`duplicateInput`), and creates it as a new recipe: the name gains " (copy)", every row and step gets a new id, and the copy is not a favourite and has no last-made date. In the run the copy was `Chicken schnitzel (copy)` at `chicken-schnitzel-copy`.

The copy is whole. Each step keeps its label, supporting line and photo, and its links are carried over to the copy's own rows, mapped from each old row id to its new one, so the sauce step edited in ⑩ comes out of the copy as "Make the sauce" with its supporting line and its two links, to the copy's mushroom and garlic rows. The photos are copied too: the server copies each file under the copy's own name (`copyImage` in `src/server/core/images.ts`) before the copy is stored, so replacing or deleting one recipe's photo never takes the other's. A photo whose file is missing is left off the copy, and if the copy cannot be stored the copied files are deleted again.

### Copy to the clipboard

The same menu has three copies that write nothing: **Copy link** (the recipe's page on this host, without any servings it is scaled to; `recipeUrl`), **Copy ingredients** (the name, then each part's ingredient lines with the part's name above them; `ingredientsText`), and **Copy as Cooklang** (`toCooklang`). They live in `src/domain/recipes/recipe/copy.ts` and `cooklang.ts`.

The Cooklang text carries as much of the recipe as the format can hold: `>> title`, `>> description`, servings, `>> prep time` and `>> cook time`, the source and the tags at the head; each part as a section, a step's label before its text ("Make the sauce: Fry the mushrooms…") and its supporting line after it as a `>` note; a row no step links, or a row with no food, as an `@` reference on a line of its own at the head of its part, so the file's ingredient list still has every row; a time range left as its words, since a Cooklang timer holds one time; and the recipe's notes as `>` notes at the end. garnish never reads the format back.

Two more items save a file rather than copy text: **Download JSON** and **Download Cooklang** fetch the recipe's export from the server (`/api/recipes/<slug>.json` and `.cook`, `recipeExport`) and save it as `<slug>.json` or `<slug>.cook` (`saveFile` in `src/lib/download.ts`). The JSON is the one-recipe export another garnish imports; see [backup.md](backup.md).

### Parse all

A part whose rows are all text-only, which is what an import without matching or an old paste can leave, shows a banner "Nothing here is parsed" with **Parse all**. It reads every text-only row's typed line against the household's units and foods and shows them in one review sheet; what is applied changes the amount, unit, food and note but never the typed line. A single text-only row has its own **Parse** button. How the reading works is [ingredients.md](ingredients.md).

### Bulk add

Both lists have **Bulk add** in their header. For ingredients it is the paste-and-review of step ② in a sheet, appending to the list. For steps it appends what is pasted as new steps (`addBulkSteps`); an empty method's own box does the same, one step per paragraph.

### Working on the method

Each step's menu holds Insert above, Insert below, Move up and Move down (on a narrow column), Split by paragraph, Merge with next, Add or Replace or Remove image, a Markdown Preview of its text (row 56), and Delete. The header holds Suggest links, Split all, Merge all, Bulk add and Add step (row 54). The rules that touch links:

- **Merge** keeps the first step's id and joins the texts with a blank line; the merged step links everything either step linked.
- **Split** turns one step into one per paragraph; the first keeps the step's id and links, the rest start with none, since there is no way to know which half uses what.
- **Deleting an ingredient row** removes it from every step's links in every part, in the draft, before anything is saved.
- **Moving a row** to another part (drag, or "Move to") keeps its links.
- **Removing a part** removes its rows and steps, and any other part's step links to its rows, in the draft (`removePart`).

### Parts

A part is named, moved and removed from the method column. Removing a part that holds anything asks first ("It has 3 ingredients and 1 step, which go with it"). The last part cannot be removed. Once there are parts, a part with no ingredients or steps of its own says so quietly ("No ingredients of its own", "No steps of its own") rather than showing a paste box; Bulk add and Add step in its header fill it.

### Edit as JSON

The toolbar's "Edit as JSON" swaps the form for the draft as indented JSON (`draftToJson`). Apply parses it back through `recipeInputSchema` (`draftFromJson`); a syntax error or the first five failing fields come back as one message, and the form is not changed until the text is valid.

### An import's Check

An import opens the same editor on a draft built from what it read, with extra pieces for checking the read: the lines it is unsure of, the page's text beside the method on a desktop, and the tags it suggests. That is [import.md](import.md). The save at the end is the same `createRecipe`.

### Writers other than the editor

Three other paths write a recipe, all through the same repository and the same `recipeInputSchema`: the MCP connector's `create_recipe` and `update_recipe` ([mcp.md](mcp.md)), the import's unattended save, and the house-style restyle, which does not replace the document but lays the existing rows out again and rewrites the steps (`ref(id).restyle`, [ai.md](ai.md)). The favourite heart, the stars, the facets on the page and a new photo each change one field through its own server function (`setFavourite`, `setRating`, `setFacets`, the image upload) without sending the document.

---

## 6. What is kept where, and what survives what

| Thing | Where | Survives a reload? | Survives a save? | In a backup? |
|---|---|---|---|---|
| The draft being edited | React state | no | — | no |
| The unsaved draft copy | `localStorage`, `garnish.draft.new.<tab>` or `garnish.draft.<id>` | yes, offered back with Resume and Discard | cleared by a successful save or a Discard | no |
| A photo picked but not saved | React state | no; the notice says to pick it again | uploaded just after the save | — |
| The recipe and everything it owns | `recipe`, `part`, `ingredient`, `step`, `step_ingredient`, `recipe_note`, `recipe_tag`, `recipe_facet`, `alternative` | yes | rows replaced; ids kept where the document had them | yes |
| Ids of parts, rows and steps | in those rows | yes | kept, so what refers to a row by id (cooking's ticks, a plan entry's chosen alternatives) survives an edit | yes |
| Foods, units and tags a save created | `food`, `unit`, `tag` | yes | not touched by later saves | yes |
| Recipe photo, step photos | `DATA_DIR/images/`, `images/steps/` | yes | the file name rides in the document, so a save keeps it; a file no row names after the save is deleted | yes |
| Slug, created, updated | `recipe` row, written by the server | yes | slug changes only with the name; created never | yes |
| The author's original before a restyle | `recipe.source_parts` | yes | yes | no ([reference › Backup](../reference/backup.md)) |

A step photo is uploaded on its own (`POST /api/recipes/:id/steps/:stepId/image`) as soon as it is picked; setting it does not move the recipe's `updatedAt`, so it never makes the next save look stale. An upload is checked for size before it is read (its Content-Length) and while it is read, and one over the limit is refused with a 413. A photo replaced by an upload under another extension is deleted only if no row still names it. After the upload the draft is pointed at the stored file name; the next save writes that name back into `step.image`. So a step photo needs both the recipe and the step to exist on the server already: on a new recipe the editor says "Save the recipe first, then add photos to its steps", and on a step added since the last save the upload is refused the same way (row 130).

---

## 7. What can go wrong, and what happens then

| What happens | What the household sees | Why |
|---|---|---|
| A required field is empty or a number is out of range | The message beside the field; nothing is sent | `validateDraft` |
| A range written backwards ("6–5 tbsp") | "The second amount must be more than the first", on the amount | the schema's range rule, and a `CHECK` on the table |
| The connection drops while editing | "Offline · Saving waits for the connection" in the bar's place; Save disabled; typing continues and the draft is kept in `localStorage` | writes are never queued, only the shopping list's and the notebook's are |
| The save fails on the server | "Could not create recipe" or "Could not save changes" with the reason; the form stays as it was and the draft stays stored | the transaction rolls back, so nothing is half-written |
| The photo upload fails after the save | The recipe is saved; the toast turns to a warning, "The image did not upload: …" | the image is a second request |
| A link names a row that is no longer in the recipe | Nothing; the link is dropped on save | the repository skips it rather than failing (row 228) |
| The tab closes mid-edit | On return, "You have unsaved changes from …" with Resume and Discard | `putDraft` on every change |
| Two people edit the same recipe | The later save is refused: "This recipe changed elsewhere — reload"; the editor keeps the draft stored | the save carries the `updatedAt` it was opened on, and the repository compares it (`Conflict`) |
| A quick edit made from a page loaded before someone else's save | The same refusal in the sheet | the quick edit sends the page's `updatedAt` too |
| A document names a photo that is not a stored file | The save is refused with `"…" is not a stored recipe photo` | `checkRecipeImages` |
| A photo over the size limit | The upload is refused (413) | checked before and while the body is read |
| A food in a step's text is not linked | No ingredient beside the step | the matcher needs the food's whole name, plural or other name; link it by hand, or add the other name to the food in Settings › Foods |

In the run, a link to an id from outside the recipe was sent and dropped:

```json
{ "sent":   ["284bbeb5-…", "5be5980e-…"],
  "stored": ["284bbeb5-…"] }
```

---

## 8. Limits

- A recipe has one level of parts. A part cannot hold parts, and a sub-recipe is a separate recipe linked through a food ([scaling.md](scaling.md), row 130).
- One photo per recipe and one per step.
- The full editor has no box for a step's label or supporting line; they are typed in the recipe page's Edit step sheet.
- Suggest links fills only steps that link nothing yet. It looks through every part's rows, so it works in a part with no ingredients of its own; it is disabled only when the recipe has no ingredients at all.
- A save replaces the whole document. Two people's edits are not merged: the second is refused and has to reload, and there is no history of earlier versions beyond backups.
- The check against a newer save is the editor's and the quick edits'. The MCP connector's `update_recipe` and the cooking review's save do not send it, so they still replace whatever is there.

---

## 9. Map of the code

```
src/domain/recipes/recipe/
  recipe.ts                    the document: recipeSchema (read), recipeInputSchema (write), the types
  duplicate.ts                 duplicateInput: the write document a Duplicate creates
  copy.ts                      ingredientsText, recipeUrl: Copy ingredients, Copy link
  stepIngredients.ts           suggestLinks, ingredientsInStep: which foods a step's text names
  facets.ts                    the facet layers and their values
  index.ts                     the module's surface

src/domain/recipes/draft/      the editor's model, all pure
  types.ts                     RecipeDraft and its rows
  draft.ts                     emptyDraft, draftFromRecipe, draftFromInput, isDirty
  parts.ts                     addPart, renamePart, movePart, removePart, isBare
  ingredients.ts               add, update, move and remove rows; text-only rows
  steps.ts                     add, insert, split, merge, move and remove steps; withStepReplaced
  links.ts                     link and unlink; the picker's rows; suggestPartLinks
  notes.ts                     the notes list
  lineRead.ts                  a line or a row as read, for the phone's read-back
  review.ts                    Bulk add's and Parse all's rows into draft rows
  importCheck.ts               placeholders for foods and units to create; an import's Check
  validate.ts                  validateDraft: zod errors as one message per field
  json.ts                      Edit as JSON, both ways
  stored.ts                    the unsaved copy in localStorage: putDraft, getDraft, clearDraft, newDraftId, findNewDraft
  preview.ts                   previewRecipe: the phone's Preview

src/domain/recipes/components/editor/
  RecipeForm.tsx               the editor: toolbar, notices, layout choice, leave guards
  useRecipeForm.ts             its state: the draft, dirty, stored copy, Save
  RecipeAbout.tsx              the facts: photo, name, times, yield, facets, description, tags, source
  PartsColumns.tsx             the ingredients column and the method column; parts' menus
  IngredientsEditor.tsx        one part's ingredient list: paste box, Bulk add, Parse all
  IngredientEditRow.tsx        one row, read back and opened into its fields
  StepsEditor.tsx              one part's steps; step photos
  StepEditRow.tsx              one step card: text, links, menu
  StepsEditorActions.tsx       Suggest links, Split all, Merge all, Bulk add, Add step
  NotesEditor.tsx              the notes
  desktop/EditorColumns.tsx    the desktop's three columns
  mobile/PhoneEditor.tsx       the phone's page with two tabs

src/domain/recipes/components/recipe/
  useQuickEdit.tsx             Edit step and the ingredient pencil on the recipe page
  saveQuickEdit.ts             validate and send the whole document
  RecipeActions.tsx            Duplicate, Copy link, Copy ingredients, Copy as Cooklang, Download JSON and Cooklang, Delete

src/domain/recipes/pages/      NewRecipePage.tsx, EditRecipePage.tsx
src/domain/recipes/routes/     new.ts (/recipes/new), edit.ts (/recipes/$slug/edit)

src/api/rpc/recipes.ts         getRecipe, createRecipe, updateRecipe, duplicateRecipe, deleteRecipe,
                               setFavourite, setRating, setFacets, listRecipes and friends

src/db/models/recipe/
  schema.ts                    the tables
  repo.ts                      the collection: get, getById, query, create, remove; writeChildren
  record.ts                    one recipe, ref(id): replace, rate, setImage, facets, restyle, restore,
                               setStepImage, subRecipes
src/server/core/imageRefs.ts   checkRecipeImages, releaseImages: what a save may name, and what goes from the disk
src/server/core/images.ts      storeImage, copyImage, isStoredImage
src/db/models/image/repo.ts    inUse: whether any row names a file (no tables of its own)
src/lib/download.ts            saveFile: the recipe menu's downloads
src/lib/names.ts               slugify, uniqueSlug
```

The tests that cover this are under `test/domain/recipes/draft/`, `test/domain/recipes/recipe/`, `test/domain/recipes/components/editor/`, `test/api/rpc/recipes.test.ts`, `test/api/rpc/recipesDuplicate.test.ts` and `test/db/recipes.test.ts`.
