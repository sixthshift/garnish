# Back and the history

Back takes you to the screen you came from. It doesn't undo every tap. Change a filter on the recipe list, step through the weeks on the plan or turn to the next lesson in the Library, and Back skips all of it: it goes to the screen before, not to the previous filter or week.

The six places in the tab bar (Home, Plan, Shopping, Recipes, Library and Notebook) are each a starting point. Tap one and whatever you were doing is no longer behind you. There is no Back from a place's main page, and on Android, Back from there leaves the app. Go deeper, say from Recipes into a recipe, and Back returns to the list with its filters as you left them.

When you finish something, such as saving or cancelling a recipe edit or adding a planned week, the screen you finished on leaves the history. Save an edit and Back from the recipe goes to the list, not into the editor again. An open sheet or dialog is closed by Back before Back leaves the page.

## Why Back works like an app's

Installed on a phone, Garnish has no address bar and no browser Back button. On Android the system Back still walks the browser's history, and people expect it to behave as it does in their other apps. Left as a website's, the history kept every filter, every week and every saved form, so Back walked through all of them and, after Save, went into the editor again. Installed, that felt like a website rather than an app, so the history is shaped as a native app's would be.

Two shapes were considered and turned down. A separate history for each place, as iOS tab bars keep, had more to explain than it gave back. Back arrows that always meant the browser's Back would have left the app from a recipe opened from a notification. An earlier version kept Home under every place, so Back from Recipes went to Home. That read as history where there should be none, so a place's main page now has nothing under it.

## What each kind of move does

A web page can't delete or read the history entries below the one it's on. It can add an entry, replace the current one, or step back some number of entries. Every rule below is built from those three moves, and each kind of move on a screen uses one of them.

| The cook… | The history | Example |
|---|---|---|
| Goes deeper | Adds an entry | A recipe from a list, a sub-recipe, a plan day, the editor |
| Changes what the page shows | Replaces the current entry | The recipe list's filters, sort and search; the week arrows; the next lesson or chapter; a desktop's Settings menu; the next recipe in a desktop's side panel |
| Finishes a task, or presses ‹ | Steps back if the entry below is where it leads, otherwise replaces the current entry with it | The editor's Save and Cancel, an import's save, a restyle, the review after cooking, a delete, Add on Plan the week, every ‹, the side panel's Close |
| Taps a place | Steps back to the visit's first entry and replaces it with the place | The tab bar, a desktop's top bar and logo, a place chosen in **Plan, add or find** |
| Opens a sheet or dialog | Adds an entry of its own while open, so Back closes it as Escape does | The Filters sheet, a confirm |

Because a page can't read the entries below it, Garnish keeps its own note of what each depth held for the tab's visit. Stepping back is only safe when that note says the entry below is the right page. Otherwise it replaces, which leaves one entry more than needed but always lands on the right page. A deleted recipe's entry is replaced by the list, so Back can't land on a page that no longer exists.

The exact moves, their names and their limits are in [reference › Frontend › History](../reference/frontend.md#history).

## One evening

Open Garnish on Home, tap **Recipes**, then the **Quick** filter. Tapping Recipes replaced Home's entry, and the filter replaced that, so there's still no Back, not even to the list without the filter. Open Chicken pie and press **Edit**: each goes deeper and adds an entry.

Press **Save**. The entry below the editor is Chicken pie, so Garnish steps back to it rather than adding a second copy. The editor's entry is now above, where only Forward reaches it. Press **‹ Back to recipes**. The entry below is the filtered list, so it steps back again, and the list still shows Quick.

Had Chicken pie been opened from Home's Tonight card, the entry below in that last step would be Home. Then ‹ replaces the recipe's entry with the recipe list, and the system Back from there goes to Home. The button says "Back to recipes", and it goes there.

Tap **Plan** at any point and Garnish steps back to the first entry and replaces it with the plan. Nothing is left under it.

## Why Back closes a sheet first

On a phone, a sheet covers most of the screen, and Back is the natural way out. Without an entry of its own, Back would leave the page under the sheet, and with unsaved changes it would ask "Discard changes?" when the cook only meant to close the sheet. So a sheet or dialog pushes an entry the router never sees, and Garnish hears Back before the router does. A blocker's own question, such as "Discard changes?", takes no entry: it appears because the router is holding a Back, and an entry of its own would fight that Back.

## Before you add a screen

A new screen chooses one of the moves above. Going deeper is an ordinary link. A change of what is on the page replaces. The end of a task, or a ‹, returns rather than pushing its result. A new sheet or dialog uses Garnish's own `Sheet` or `Modal` wrappers, not the design system's, or Back will leave the page under it. [Checks by feature › Back and the history](../development/checks.md#back-and-the-history) says what catches a mistake.
