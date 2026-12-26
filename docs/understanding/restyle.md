# House style and restyle

A recipe imported from a web page arrives in its author's words. One author writes a paragraph a step, another numbers every stir of the spoon, and the oven temperature can be anywhere. The restyle puts them all in one shape. A model reads the author's method and sorts it into a form: what to do, over what heat, until when, for how long, and what to watch out for. Garnish then prints the recipe page from that form.

Garnish checks the printed method against the original for anything lost or invented, and the household sees the two side by side and chooses one. The author's version is kept on the recipe, so **Restore original steps** can bring it back, until a backup is restored. A backup doesn't carry the kept original.

## What is the house style?

The house style is the way Garnish prints a method. Garnish itself does the printing, not a model, so the order of a line, the way a time is written and where a warning sits are the same in every recipe that is in it. There is nothing to set. Changing how it looks is a change to Garnish, and every recipe in the house style then reads the new way without being restyled.

A step in the house style has a label and a list of lines, one line for each thing the cook does:

- **The line** says what to do, then the heat, what goes on meanwhile, the cue and the time, always in that order: "Simmer the curry over low heat, covered, until the beef is tender, 40 minutes."
- **A warning** has a line of its own with a warning mark, after the line it is about.
- **Any other note** sits under its line in quieter type: a tip, a reason, what to expect, what to use instead.

Three things stand outside the steps. **Start ahead** is a banner above the method when something has to wait an hour or more. **You'll need** names special gear, such as a Dutch oven. **Keeping**, after the last step, says how the ingredient stores, how long it keeps and how much it makes.

The words are fixed too. An ingredient goes by the household's own name for the ingredient, a stove's heat is low, medium-low, medium, medium-high or high, and the kitchen words are Australian. Measures are metric. Where the author gave both systems and the two agree, only the metric one is printed. Where the author gave only ounces, inches or °F, the model writes down the author's figure and Garnish converts it, in the steps and in the ingredient lines.

A step that hasn't been through the restyle is a step in words, and Garnish shows it as it was written. One recipe can hold both kinds. Recipes you had before stay in words until each one is restyled, and with no model set up every recipe does. [Why the method is a form](../design/recipes.md#why-the-method-is-a-form) has the reasons.

## One recipe, from import to restore

A household member imports a slow-roasted lamb shoulder from a blog. It is an Australian blog, so its amounts are already metric. They save the recipe as written:

```
2 kg lamb shoulder, bone in
6 cloves garlic
1 bunch rosemary
250 ml white wine
1 tbsp olive oil

1. Heat the oven to 160°C. Rub the lamb shoulder all over with the olive oil and season well.
2. So next you'll want to slice the garlic, make little cuts all over the lamb and push in the garlic and rosemary. Pour the white wine into the tin.
3. Cover tightly with foil and roast for 4 hours, or until the meat pulls away from the bone easily. DON'T lift the foil to peek, or the meat will dry out!
4. Rest for 20 minutes before pulling apart with two forks. Leftovers keep for 3 days in the fridge. Enjoy!!
```

### Filling the form

Later, **Restyle steps** in the recipe's ⋯ menu opens its Style page, which starts straight away. The model is sent the steps and the ingredient lines by number, with the same instructions every recipe gets. It answers with each ingredient line's number and a note, and each step's label and lines, every fact in a box of its own. It is never given a quantity, unit or ingredient to rewrite, so it can move a line between parts or reword its note, but it can't change the line itself.

For the roasting step it fills the boxes like this:

| Box | What the model puts in it |
|---|---|
| What to do | Cover the tin tightly with foil and roast |
| Until | until the meat pulls away from the bone easily |
| For how long | 4 hours |
| Waiting | Walk away |
| A warning | Do not lift the foil to peek, or the meat will dry out |

A good answer prints as:

```
Start ahead: cover the tin tightly with foil and roast, 4 hours.

1  Prepare the ingredients
   • Slice the garlic.
2  Season the lamb
   • Heat the oven to 160°C.
   • Rub the lamb shoulder all over with the olive oil and season well.
   • Make little cuts all over the lamb shoulder and push in the garlic and rosemary.
   • Pour the white wine into the tin.
3  Roast the lamb
   • Cover the tin tightly with foil and roast until the meat pulls away from the bone easily, 4 hours.
   ⚠ Do not lift the foil to peek, or the meat will dry out.
4  Rest and pull apart
   • Rest the lamb, 20 minutes.
   • Pull the lamb apart with two forks.

Keeping
   • Leftovers keep for 3 days in the fridge.
```

Suppose, though, that step 2 came back with "Heat the oven." The temperature is gone.

### What the second reading catches

The model is then asked again, in a fresh question: here is the author's recipe, and here is the rewrite as it prints, so would a cook following only the rewrite do what the author said? It reads the step labels, the notes, **You'll need** and **Keeping** as well as the lines. Here it finds one thing: the oven has no temperature.

It finds nothing else. "Roast for 4 hours, or until the meat pulls away" became the cue and then the time, and both are there. The three days in the fridge moved to **Keeping**. The chat around the method is gone, and it's told that losing it is the point.

A finding is one of four kinds: something **lost**, **changed** or **added**, or a line that only **reads** badly. Any of the first three sends the form back to be corrected, up to three times. Each correction is read again and replaces the last form only if less is wrong with it. It stops sooner when nothing more is found, when a correction is no better or the model fails to answer, or when the restyle's six minutes run out. Whatever is left over is what the household sees. That isn't an error, but it is recorded in **Settings › Diagnostics** as a warning.

If the model can't answer the second question, the page says **Not checked against the original** and why, and lists any of the author's numbers Garnish couldn't find by itself.

The details are in [reference › House style](../reference/recipes.md#the-check).

### Choosing

The Style page shows the recipe twice, as **As written** and **In your house style**: side by side on a desktop, stacked on a phone with the house style first. Both are drawn as the recipe page will draw them. Each heading is a radio button choosing which version to save, the whole recipe at once. The page always starts on the house style, even when something was found. A finding is marked on the step or ingredient it is about, or above the recipe when it is about the whole, but it never chooses for the household. Here the house style card reads "4 steps · 1 to check", the finding says `The original’s “160°C” is not in the rewrite.`, and the footer warns `Saving this drops “160°C”.`

While the house style is chosen, each step has **Edit**. The household opens step 2, presses the line "Heat the oven." and adds "to 160°C" under **What to do**. Editing a step is the household's answer to what was found on it, so the finding and the warning go, and they press **Save in house style**. Had they chosen **As written**, the button would read **Keep as written** and save nothing.

### What Save changes

Save rearranges the recipe's existing ingredient lines and replaces its steps, its equipment and its keeping lines. It never changes a line's amount, unit or ingredient:

- It refuses any layout that doesn't place every one of the recipe's lines exactly once, and changes nothing.
- It refuses to save over a recipe that was saved since the restyle read it, and says "This recipe changed elsewhere — reload". The page stays as it was, with **Run it again** to start from the recipe as it is now. Any step you had edited there starts over.
- On the first restyle only, it copies the recipe as it stood, with its parts, lines, notes, steps, equipment and keeping, into the recipe's kept original. A later restyle never overwrites that copy, so "the original" always means the version from before the first restyle.
- The lines keep their ids, so their amounts, alternatives and shopping history are untouched.
- Each step links the ingredient lines the model said it uses.
- Each new step is matched against the old steps to decide whether it keeps a photo. A step that prints word for word what an old one said keeps that step's photo and links. Otherwise it takes the photo of the step in the same place, if the part has the same name and as many steps as before. Any other step has none.
- The recipe page shows a quiet "Restyled" with the date beside the source link.

The lamb had four steps and still has four, so each photo stays at its number. That is a match by place, not by meaning. A photo of the author's step 1, the lamb being rubbed with oil, now sits on "Prepare the ingredients". When the number of steps changes, the photos go, and their files are deleted after the save.

### Getting the original back

Once a recipe is restyled, its Style page offers **Restore original steps**. Restoring asks no model, so it's offered with or without one. Without a model, the recipe's ⋯ menu shows **Restore original steps** in place of **Restyle steps**. Restore puts back the author's part names, lines, notes, steps, equipment and keeping from the kept copy, by the same rule for keeping a step's photo, then clears the copy and the "Restyled" mark. Anything you changed in the steps since the restyle goes with it. A line deleted since the restyle stays deleted, and a line added since stays in the recipe.

If an import [shared out the author's notes](import.md#the-authors-notes) among the recipe, Restore brings them back whole, ahead of any note you have added since. Any other recipe's notes are never touched by a restyle or a restore. What an ingredient points at stays too, and a restyle asks the model to point its new lines at the notes the old ones did.

After a backup is restored, a restyled recipe has nothing to restore. The backup carried its steps in the house style and not the kept original ([reference › Backup](../reference/backup.md#what-a-backup-leaves-out)).

## Editing a step in the house style

The editor, **Edit step** on the recipe page and **Edit** on the Style page all open a step in the house style as its lines. Press a line to open its boxes: **What to do**, **Heat**, **Until**, **For how long** and its notes, with **Meanwhile**, **Only if / while**, **Repeat** and **Waiting** under **More**. The line above the boxes is the line as it will print, so you type "low" and see "over low heat". Lines can be added, removed and moved. In the full editor, **Split step here** starts a new step at a line.

The **Start ahead** banner has no box of its own. Garnish makes it from the longest wait marked **Walk away** that may take an hour or more. It fires for a long cook you can leave as well as for a marinade, which is why the lamb has one for its four hours in the oven. To take it off, open that line and set **Waiting** to **Wait and watch**. The change also lets the next longest **Walk away** wait take its place.

Which ingredient lines a line uses can't be changed. The step's own ingredient links can be, in the full editor.

### When a step goes back to words

A step is either lines or words, never both. These turn its lines back into words:

- **Edit as plain text**, which asks first. The step keeps everything it said, as one block of text with its notes in the supporting line.
- Merging it with a step in words, which also asks first.
- Keeping new words for the step after cooking ([What does Finish keep?](cooking.md#what-does-finish-keep)).
- An assistant changing the step's words. Garnish then puts the recipe in the house style again by itself, if a model is set up.

A step in words stays that way until the recipe is restyled. Restyling puts the whole recipe through the form again, not one step.

### Restyling again

A recipe already restyled can be restyled again. The Style page then heads the left version **As it is now**. The model is shown the steps as they stand, but the second reading is still against the author's kept original. That catches a second form that drops something the author said, even if the first had kept it.

It also means your own edits look wrong to it. If you took a step out on purpose, it is reported as lost. If you added "until golden" and the author never said golden, it is reported as added. Read those findings as your edits. The exception is **Equipment** and **Keeping**. The answer is read against the lines there now as well as the author's, so one you added can't disappear without a finding.

## When the restyle isn't on the Style page

An import with a model has one review before Save, using the same side-by-side screen over a recipe not yet saved ([Review](import.md#review)). **Skip, keep the author's words** is there while the model works, and shows the recipe as written. **Save recipe** creates the author's recipe first and applies the form over it, so Restore has the original from the start. If applying it fails, the new recipe is removed.

An assistant through the [MCP connector](mcp.md) never writes the house style itself. It imports a recipe or writes one in plain steps. Garnish fills the form in the background, with the rest of an import, or once every line of a written recipe has an ingredient, so the assistant's call doesn't wait. No person compares the versions, so the second reading decides: a form it finds something lost, changed or added in isn't saved, nor one it couldn't read, and one that passes is saved with the earlier version kept, so Restore works. If someone changed the ingredients or the method while the model worked, the change wins, the form is dropped, and Garnish fills it again from the recipe as it now stands. A rating, a photo or a tag changes nothing the model read, so the form is still saved. Restoring or restyling the recipe yourself in the meantime ends the pass. An assistant can start the same background pass on any saved recipe with `style_recipe`. A form that isn't saved for any reason is noted in **Settings › Diagnostics**.

When an assistant changes the words of a step in a recipe that is in the house style, the change is saved first, in the assistant's words. Garnish then fills the form again in the background. This time it is read against the recipe with the change in it, not to the author's version, because the author never said what the assistant was asked to add. If something is found in that form, the step stays in the assistant's words. Restore still goes back to the author.

## What the second reading can miss

It is a reading, not a proof. In trials it caught 60 of 63 mistakes planted in real recipes with a large model, and as large a share with smaller ones, which also objected to more forms that were fine ([Who checks the form](../design/recipes.md#who-checks-the-form)). The same form read twice can be judged differently. It also reads what the author wrote, not what the author meant, so a mistake in the original passes.

The side-by-side cards are there for that. Look hardest at what a cook can't recover from: times, temperatures, the order of the steps and the warnings.

The form is always in English, whatever language the author wrote in, because Garnish joins its boxes with English words. The author's version stays as it was.

A restyle changes an amount in one way only: it puts it in metric. A recipe typed in the editor with "3 pounds" becomes 1.4 kg when it is put in the house style, and Restore brings the pounds back, unless you have changed that amount since. The numbers are rounded as a cook would round them, so 350°F is 177°C and 8 oz is 230 g. The second reading is shown both, "177°C (author's 350°F)", so it compares the author's figure with the author's and reads the line as you will.

[Checks for contributors](../development/checks.md#house-style)
