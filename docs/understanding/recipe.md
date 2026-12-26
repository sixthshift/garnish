# The recipe and its editor

Garnish saves a recipe whole. Change one step and press **Save**, and the editor sends the entire recipe. The server then replaces everything the recipe owns with what it received: its parts, ingredient lines, steps and the links between them. There is no "save this one step".

So if someone else saved the recipe after you opened it, your copy doesn't have their change, and your save is refused rather than merged. An assistant's edit through the MCP connector works differently on purpose: it is an adjustment made along the way, so the latest one stands ([What if someone else saved first?](#what-if-someone-else-saved-first)).

Every ingredient line and step also carries a hidden id, a label that stays with it and that the editor sends back with the save. A line keeps its id through the replacement, so whatever points at it, such as a cook's ticks or the plan's choice of cheese, still finds it afterwards.

## What is a recipe made of?

A recipe is a name, a few facts (servings, times, a source address, a photo) and an ordered list of parts. Each part owns its own ingredient lines and its own steps. Most recipes have one part with no name, which is simply the recipe. A schnitzel with a mushroom sauce has the unnamed main body and a part called "Mushroom sauce", so the main body doesn't need an invented heading such as "To assemble".

```
Recipe: name, servings, times, source, photo, facets, tags, notes, equipment, keeping
└── parts (at least one; the part named '' is the main body)
    ├── ingredient lines: amount, unit, ingredient, note, the line as typed
    └── steps: label, words or lines, photo, the ingredient lines it uses
```

- An ingredient line keeps the text as it was typed beside what Garnish read from it. A line with no ingredient is a text-only line: it shows its typed text, and it doesn't scale or merge on the shopping list.
- A step has an optional short label ("Make the sauce") and what to do, held one of two ways. A step in words has its text and an optional supporting line for what isn't an instruction: why, what to expect, what to do if it goes wrong. A step in the house style has a list of lines, one for each thing done, with the heat, the cue, the time and any warning or tip in boxes of their own. Steps you type are in words. A restyle turns them into lines ([House style and restyle](restyle.md)).
- Equipment is the special gear the recipe needs, and keeping is how it stores, how long it keeps and how much it makes. The page shows them as **You'll need** above the method and **Keeping** after it.
- A step's links say which ingredient lines it uses. They put "200 g button mushrooms" beside the step that fries them. A step can link a line from any part, so a "Prepare the ingredients" step in the main body can link the garlic listed under the sauce. The part a line belongs to still decides where it is listed and bought.
- Notes are what is worth reading about the whole recipe: which corn to buy, how to vary it. An ingredient line, or a line of a step in the house style, can point at one or more of them ([below](#pointing-at-a-note)). A warning or tip about one thing the cook does isn't one of these; it sits under that line of the step.
- Facets say what the recipe is, in eight layers of fixed values: course, meal, week, cuisine, diet, main ingredient, method and season. Tags are free labels for whatever fits no facet.
- Photos are files on disk. The recipe holds only the file name.

### Pointing at a note

A line that points at a note shows a small number, and so does the note. Press the number on an ingredient, or the note's name under a step, and the note opens there: in a sheet on a phone, beside the number on a desktop, and while cooking too. The full list stays below the method.

Nobody types a number. The recipe keeps which note a line points at, and Garnish counts the notes that something points at, in their order, each time it draws the recipe. So moving a note renumbers the lines with it, and deleting one takes its number off them. A note that nothing points at has no number.

An import sets these itself when it has a model ([Importing](import.md#the-authors-notes)). To set one by hand, open the ingredient or the step's line in the editor and tick the note under **Points to a note**. A step in words has no lines to point from, so only its ingredients can. Turning a step into plain text loses what its lines pointed at.

## Typing one in

The household starts a schnitzel with mushroom sauce from **Recipes › New recipe › Start from scratch**. The editor opens on a blank recipe with one unnamed part. With only one part, the editor shows no part headings at all, just Ingredients and Method, the way the recipe page prints a single-part recipe. On a desktop the editor has the recipe page's three columns. On a phone it is the phone's recipe page, with Ingredients and Method as tabs.

They paste five lines into the empty ingredient list:

```
4 chicken thigh fillets
100 g plain flour
2 eggs, lightly beaten
150 g panko breadcrumbs
vegetable oil, for shallow frying
```

Every line matches a starter ingredient, so each line points at one. Then **Add part** adds a second, empty part. Now that there are two, every part gets a name box and a menu, and the household names the new one "Mushroom sauce". **Bulk add** in its header takes four more lines:

```
200 g button mushrooms, sliced
2 cloves garlic, crushed
300 ml thickened cream
1 tbsp green peppercorns
```

No starter ingredient is called "green peppercorns", so the review offers to create one and starts that offer declined. Confirming a paste without looking creates nothing. The household taps the offer to accept it. Even then nothing is created yet: the line points at a placeholder ingredient, and the real ingredient is made only when the recipe is saved, so deleting the line first leaves nothing behind.

They type three steps into the main body and one into the sauce, then press **Suggest links**. For each step that links nothing yet, it looks for the recipe's ingredient names in the step's text, trying the step's own part first and then the others. "Slice the mushrooms and crush the garlic", in the main body, links the mushroom and garlic lines from the sauce part. "Dust the chicken in the flour…" links the flour, egg and panko but not the chicken thighs. The matcher needs an ingredient's whole name, its plural or one of its other names, and "chicken" on its own is none of those for "chicken thigh". A missing link can be added by hand from the step's ingredient picker.

### What happens to links when the method is rearranged?

The editor changes the draft in the browser, and each change keeps the links sensible before anything is saved:

- **Merge with next** keeps the first step's id and links everything either step linked. Two steps in words join their text with a blank line, and two in the house style join their lines. One of each makes a step in words, so the editor asks first.
- **Split by paragraph**, for a step in words, makes one step per paragraph. The first keeps the links, and the rest start with none, because Garnish can't know which half uses what. The step's label, supporting line and photo are lost, so note them before you split.
- **Split step here**, on a line of a step in the house style, starts a new step at that line. The first step keeps its id, label and photo. Each link goes with the lines that use it.
- Moving a line to another part keeps its links, since a step may link any part's lines.
- Deleting a line removes it from every step's links, in every part.
- Removing a part removes its lines and steps, and any other part's links to those lines. The editor asks first when the part holds anything, and the last part can't be removed.

## What happens when you press Save?

1. The browser checks the recipe against the same rules the server uses. A problem shows beside its field, such as "Name is required" or "Minutes cannot be negative", and nothing is sent. Nothing is sent while the device is offline either: Save is disabled until the connection is back.
2. The server checks it again with the same rules, so a caller that skips the browser gets the same answer. It also refuses any photo name that isn't a stored photo file or a photo the recipe already has.
3. The server writes the whole recipe as one change: if any of it fails, nothing is written and the recipe stays as it was. It writes the recipe row, then every part with all its lines, and only then every step with its links. The order matters because a step can link a line in a later part. Each unit and ingredient is looked up by id, then by name ignoring case, and created only if neither finds it. So the placeholder for green peppercorns becomes a real ingredient here, with an id the server chooses. A save never changes an existing ingredient, unit or tag.
4. A link that doesn't name a line of this recipe is dropped, along with a repeat, and the rest of the save goes ahead.
5. The answer is the recipe as stored, read back from the database. The editor clears its saved draft, uploads a picked photo as a separate request, and opens `/recipes/chicken-schnitzel-with-mushroom-sauce`. If the photo upload fails, the recipe is still saved and the message says the image didn't upload.

The recipe's address, its slug, comes from the name: accents removed, lower case, other characters turned into hyphens, as Mealie does. If another recipe has the slug already, `-2`, `-3` and so on are tried. The slug changes only when the name does. Renaming breaks a link copied before the rename, but the plan, the shopping list and sub-recipe links hold the recipe's id, so they keep working.

## What survives an edit?

Later, the household opens the sauce step's **Edit step** on the recipe page and gives it the label "Make the sauce" and the supporting line "If it splits, whisk in a splash of hot water." For a step in words, that sheet is the only place a label or supporting line is typed by hand. The full editor carries them but has no box for them. A step in the house style is edited as its lines in both places, label included ([Editing a step in the house style](restyle.md#editing-a-step-in-the-house-style)).

Saving the sheet doesn't send one step. It takes the whole recipe the page already holds, swaps in the changed step, checks the whole recipe and sends it, exactly as the editor would. The server deletes every part, with its lines, steps and links, and writes them all again from what it received. Because the recipe it received carried every id, the step comes back under the same id with its two links, and the other three steps come back unchanged.

Keeping ids is what lets other things point at a line or step across edits: a cook's ticks, and a plan entry's chosen alternative. A line deleted and typed again gets a new id, and whatever pointed at the old one no longer finds it.

### What if someone else saved first?

Each saved recipe carries the time it was last saved. The editor and the quick edits send that time as it was when they opened the recipe. If the stored recipe has been saved since, on another device or in another tab, nothing is written and the save is refused with "This recipe changed elsewhere — reload". The editor keeps the draft in the browser. Garnish doesn't merge two whole recipes, so the later editor has to reload and make the change again.

Two writers don't take this check, by design: the review after cooking and the assistant, through the MCP connector. Both make adjustments along the way rather than saving a copy someone opened earlier. The review reads the recipe as stored at the moment you save it and writes only the changes you kept. An assistant's change is built the same way, from the recipe as it stands, changing only what it was asked to, and the latest change stands. One kind of assistant change replaces more than it names: when it sends back the recipe's parts, its list replaces every part, so a step you edited in the app after the assistant last read the recipe goes back to what the assistant saw. Nothing warns either side.

A save never writes the last-made date. Only logging a cook moves it, so an editor left open while someone pressed **Made this** can't put the old date back. A photo that a save stops using, such as a deleted step's, is deleted from the disk once the save is complete, unless something else still uses the file.

## What if the tab closes before I save?

From the first change, the editor writes the draft into the browser's own storage on every edit. Opening the editor again shows "You have unsaved changes from …" with **Resume** and **Discard**. A picked photo isn't kept this way, so the notice asks for it again.

An existing recipe's draft is kept under the recipe, so two tabs editing the same recipe share one draft. Saving or discarding in one tab clears it only if it still holds what that tab wrote. In 1.13.3 and earlier it didn't check, so one tab's save, discard or undo could erase a newer draft the other tab had written. A new recipe's draft is kept per browser tab, so two tabs writing two new recipes keep one draft each, and a new tab offers the newest draft another tab left behind.

The draft lives only in that browser. It isn't on the server, it isn't in a backup, and another device can't see it.

## Duplicate, copy and download

**Duplicate** in the recipe's ⋯ menu stores a whole new recipe named "… (copy)", with new ids throughout. Its steps keep their labels, their words or lines, and their links, re-pointed at the copy's own ingredient lines. The equipment and keeping are copied too. A kept original isn't, so a copy has nothing to restore. Each photo file is copied under the copy's own name, so replacing a photo on one recipe never affects the other. The copy isn't a favourite and has no last-made date.

**Copy link**, **Copy ingredients** and **Copy as Cooklang** write text to the clipboard and change nothing. **Download JSON** and **Download Cooklang** save the recipe's export. Garnish never reads Cooklang back in. [Back up and restore](../guides/backup.md#one-recipe) explains what an exported file is for.

## Who else writes a recipe?

Every other writer goes through the same checks and the same whole-recipe write:

- the MCP connector's `create_recipe`, `update_recipe` and `match_ingredients` ([The MCP connector](mcp.md))
- an import with nobody reviewing it, such as an assistant's `import_recipe` ([Importing a recipe](import.md))
- the review after cooking, which writes the changes the cook kept ([Cooking from a recipe](cooking.md))
- a restyle, which rearranges the existing ingredient lines and replaces the steps, the equipment and the keeping lines, not the whole recipe ([House style and restyle](restyle.md))

The favourite heart, the stars, the facets on the recipe page and a new photo each change one field on their own, without sending the recipe.

Design · [From a recipe to the shopping list](../design/recipes.md) · [Checks for contributors](../development/checks.md#editing-recipes)
