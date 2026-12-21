# House style and restyle

A recipe imported from a web page arrives in its author's words. The only changes on the way in are mechanical: imperial amounts and temperatures become metric, and a line joining two ingredients with "+" becomes two lines. Rewriting the method in the household's own voice is a second, separate pass, the restyle. A model does the rewriting, Garnish checks the rewrite against the original for anything lost or invented, and the household sees both versions side by side and chooses one. The household's voice the model follows is the house style.

The author's version is kept on the recipe, so **Restore original steps** can bring it back, until a backup is restored. A backup doesn't carry the kept original, so after a restore every restyled recipe has only its restyled steps.

## What is the house style?

The house style is a list of short statements in **Settings › Style**, such as "One stage per step, and a stage ends at a wait…" or a statement asking for Australian kitchen words. Each statement is one whole sentence, and that sentence is exactly what the model reads. Nothing in Garnish's code looks at a statement's wording, so the household can reword any statement and the pass follows the new words. Statements can be added, reordered, deleted and switched on or off. A statement's switch is only the default for a run, because the Style page can tick or untick any of them for one recipe.

A new database starts with a seeded guide, one statement per theme, all on. [From a recipe to the shopping list](../design/recipes.md#the-house-style-as-statements) explains why the guide is a list of single sentences.

None of the statements says to *keep* anything. Keeping is the job of a fixed line above every house style that can't be switched off: temperatures, times and quantities keep their values, and nothing else the recipe says may be lost. Settings › Style says the same under its heading: "Temperatures, times and quantities are never changed, whatever the guide says." A statement asks for a shape, the fixed line says what may not be lost, and the check enforces it whatever the model did.

## One recipe, from import to restore

A household member imports a slow-roasted lamb shoulder from a blog. Before anyone sees it, the import puts the lines in the household's terms: an imperial amount with no metric twin beside it is converted, and a line joining two ingredients with "+" is split, so `4 1/2 pounds lamb shoulder, bone in` arrives as `2 kg lamb shoulder, bone in`. The conversion happens at import because the restyle may never change a quantity. They save the recipe as written:

```
2 kg lamb shoulder, bone in
6 cloves garlic, sliced
1 bunch rosemary
250 ml white wine
1 tbsp olive oil

1. Heat the oven to 160°C. Rub the lamb shoulder all over with the olive oil and season well.
2. So next you'll want to make little cuts all over the lamb and push in the garlic and rosemary. Pour the white wine into the tin.
3. Cover tightly with foil and roast for 4 hours, or until the meat pulls away from the bone easily.
4. Rest for 20 minutes before pulling apart with two forks. Enjoy!!
```

### The rewrite

Later, **Restyle steps** in the recipe's ⋯ menu opens its Style page, which starts the rewrite straight away with the statements that are on. The model is sent the steps and the ingredient lines by number. It answers with each line's number and a note, and each step's label, text and supporting line. It is never given a quantity, unit or food to rewrite, so it can move a line between parts or reword its note, but it can't change the line itself.

Suppose it answers with a label on every step, the chatter gone and the cue before the time, but step 1 now reads "Heat the oven. Rub the lamb shoulder…". The oven temperature is gone.

### What the check catches

The check compares the rewrite with the original the way a cook reads them, part by part, including step labels, supporting lines and ingredient notes. Here it fails on one thing: the fact "160°C" is in the original and nowhere in the rewrite. It reports the fact as the author wrote it, so the household reads "160°C", whether the author wrote "160°C", "160 C" or "160c".

Nothing else fails it. Every food the method named is still named. "Roast for 4 hours, or until the meat pulls away" became "roast until the meat pulls away from the bone easily, 4 hours", the house style's order of cue then time, and the time is still there. The words the rewrite no longer uses, such as "you'll", "little" and "enjoy", are reported but never fail the check, because a house style rewords by design.

Because the check found something, the rewrite is sent back to the model with the finding. This can happen up to three times. Each revision is checked again and replaces the last one only if it fails on less. It stops sooner when the check finds nothing more, when a revision is no better or the model fails to answer, or when the restyle's time runs out ([What Garnish asks a model to do](ai.md#one-recipe-through-every-use)). Whatever is left over is what the household sees. A failed check isn't an error, but it is recorded in **Settings › Diagnostics** as a warning.

What fails the check, what it only reports, and where it deliberately forgives (an imperial figure beside its metric twin, a pointer such as "(Note 5)", a lost "(if using)" on an ingredient marked optional) are listed in [reference › House style](../reference/recipes.md#house-style).

### Choosing

The Style page shows the recipe twice, as **As written** and **In your house style**: side by side on a desktop, stacked on a phone with the house style first. Each heading is a radio button choosing which version to save, the whole recipe at once. The page always starts on the house style, even when the check found something. A finding is shown on the card, but it never chooses for the household. Here the house style card reads "4 steps · 1 to check", and the footer runs the check over exactly what Save would write and warns: Saving this drops "160°C".

While the house style is chosen, each step has **Edit**. The household retypes step 1 with the temperature back in, the footer's warning disappears, and they press **Save in house style**. Had they chosen **As written**, the button would read **Keep as written** and save nothing.

### What Save changes

Save rearranges the recipe's existing ingredient lines and rewrites its steps. It never changes a line's amount, unit or food:

- It refuses any layout that doesn't place every one of the recipe's lines exactly once, and changes nothing.
- On the first restyle only, it copies the recipe as it stood, with its parts, lines, notes and steps, into the recipe's kept original. A later restyle never overwrites that copy, so "the original" always means the author's.
- The lines keep their ids, so their amounts, alternatives and shopping history are untouched.
- Each step of the rewrite is matched against the old steps to decide what it keeps:
  - A step whose text is word for word an old step's, anywhere in the recipe, keeps that step's photo and links.
  - A rewritten step keeps the photo of the step it replaces when it stands in the same place: the same position, in a part with the same name, and that part has as many steps as before. Its links are made afresh from the food names in its new text.
  - Any other step is new.
- The recipe page shows a quiet "Restyled" with the date beside the source link.

For the lamb, all four steps were rewritten in place, so each kept any photo it had. A photo that only a dropped step had is deleted from the disk after the save.

### Getting the original back

Once a recipe is restyled, its Style page offers **Restore original steps**. Restoring asks no model, so it's offered with or without one. Without a model, the recipe's ⋯ menu shows **Restore original steps** in place of **Restyle steps**. Restore puts back the author's part names, lines, notes and steps from the kept copy, by the same rule for keeping a step's photo, then clears the copy and the "Restyled" mark. A line deleted since the restyle stays deleted, and a line added since stays in the recipe.

After a backup is restored, a restyled recipe has nothing to restore, because the backup carried its restyled steps and not the kept original ([reference › Backup](../reference/backup.md)).

## When the rewrite isn't on the Style page

An import with a model has a Style stage between Check and Save, using the same side-by-side screen over a recipe not yet saved. **Skip, save as written** is there while the rewrite runs. Saving the house style creates the author's recipe first and applies the rewrite over it, so Restore has the original from the start. If applying it fails, the new recipe is removed.

A recipe already restyled can be restyled again. The new run is shown the current steps but checked against the author's kept original, so a second rewrite that drops something the author said is caught even if the first rewrite had kept it.

An assistant through the MCP connector is told to read the house style with `get_house_style` and follow it before writing a recipe. No check runs on what an assistant writes itself, and no original is kept, so a recipe an assistant rewrote with `update_recipe` has nothing to restore.

A recipe the assistant *imports* is different. Once every line has a food, Garnish restyles it itself, in the background, with the household's statements, so the assistant's call doesn't wait. Nobody compares the versions, so the check decides: a rewrite it flags isn't written, and one it passes is saved with the author's version kept, so Restore works. If the recipe was saved by someone else while the rewrite ran, that save wins and the rewrite is dropped. An assistant can start the same background pass on any saved recipe with `style_recipe`. A rewrite that isn't saved for any reason is noted in Settings › Diagnostics.

## What the check can't see

The check reads words and numbers, not meaning. It can't see a cue built from words the recipe already uses elsewhere, a step moved into the wrong order, or an instruction reworded into a different one that keeps the same numbers, foods and conditions. The side-by-side cards are there for those. An ingredient note isn't checked on its own either. A note that loses words is caught only if those words were a number, a food or a condition.

The restyle never fixes a line. A recipe typed in the editor with "3 pounds" keeps it, because converting is the import's job, done once on arrival. The restyle can only report the amount as still imperial.

[Checks for contributors](../development/checks.md#house-style)
