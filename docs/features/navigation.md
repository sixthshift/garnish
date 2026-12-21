# Back and the history

How garnish shapes the browser's history so Back behaves like an app's rather than a website's. It covers the places in the tab bar, a finished task, a change of view, the ‹ buttons, and an open sheet. It is written for someone who has to read, run or change the code. The stated facts are in [reference › Frontend](../reference/frontend.md) (the **History** entry); [decisions.md](../decisions.md) rows 273 and 274 record why.

---

## 1. The idea in one paragraph

A website adds an entry to the history at every tap, and people accept that Back walks through them all, because the browser's own Back button is in front of them. Installed on a phone, garnish has no address bar and no browser button. On Android the system Back still walks the history, and people expect it to behave as it does in their other apps: **Back undoes where you went, not every tap.** So garnish treats the history as a short pile of cards. Each place's main page (Home, Plan, Shopping, Recipes, Library, Notebook) is the bottom of the pile, with nothing under it: there is no Back from it, and on Android Back leaves the app. Going deeper adds a card. Changing what is on screen, or finishing a task, swaps the top card instead of adding one. An open sheet is a card of its own, so Back closes it.

---

## 2. What is involved

- **The router's numbering.** TanStack Router stamps every entry it writes with `__TSR_index`: 0 for the first entry of the visit, one more for each push, the same for a replace. That number is a card's **depth**, and garnish reads it rather than keeping its own.
- **The trail.** A web page cannot read the entries below it, so garnish remembers what each depth last held: a list of addresses kept in session storage (`garnish:trail`), updated on every move of the router's. A push forgets what was above the new card, as the browser does.
- **Two moves**, in `src/lib/useBackStack.ts`:
  - `toPlace(to)` goes to a place with the pile reset under it.
  - `returnTo(target)` goes to the end of a task, or up: it steps back when the card below is the target, and otherwise replaces the current card with it.
- **Overlay cards**, in `src/lib/backStack.ts`: the local `Sheet` and `Modal` push an entry of their own while open. The router never sees these entries.
- **`replace` on a change of view**: the recipe list's filters, sort and search, the week arrows, the library's next lesson, a desktop's Settings menu, the next recipe in a desktop's side panel.

---

## 3. One evening, followed card by card

These are the trail's states as the pure functions record them (`recordEntry`, `returnMove`), run on this sequence:

```
opens on Home                        ["/"]
Recipes in the tab bar               ["/recipes"]
taps the Quick filter                ["/recipes?tags=quick"]
opens Chicken pie                    ["/recipes?tags=quick","/recipes/chicken-pie"]
Edit                                 ["/recipes?tags=quick","/recipes/chicken-pie","/recipes/chicken-pie/edit"]
Save → returnMove: back
‹ Back to recipes → returnMove: back
```

Read it as cards:

1. **Recipes in the tab bar** replaces Home with `/recipes`. A place's root has nothing under it, so there is no Back yet.
2. **The Quick filter** replaces that card with `/recipes?tags=quick`. It does not add one, so there is still no Back, not even to the list without the filter.
3. **Chicken pie** and **Edit** each go deeper, so each adds a card.
4. **Save** asks `returnTo` for the recipe. The card below is `/recipes/chicken-pie`, so it steps back to it instead of pushing a second copy. The editor is now *above* the current card, where only Forward reaches it, and Back from the recipe goes to the filtered list, not into the editor again.
5. **‹ Back to recipes** asks `returnTo` for `/recipes`. The card below is `/recipes?tags=quick`, the same page, so it steps back and the list keeps the filter it was left with.

Had the recipe been opened from Home's Tonight card, the card below in step 5 would be Home, not the list. Then ‹ would replace the recipe's card with `/recipes`, and the system Back from there would go Home. The arrow says "Back to recipes", and it goes there.

If Plan is tapped in the tab bar at any point, `toPlace` steps back to depth 0 and replaces it with `/plan`: the pile is `["/plan"]` whatever was on it before.

---

## 4. The places: resetting the pile

A web page cannot delete history. It can only step back and replace the entry it is on. So `toPlace(to)`:

1. asks the page's **blockers** first, the editor's "Discard changes?" among them, since the steps that follow ignore them. If the person stays, nothing moves;
2. takes off any overlay entries;
3. steps back to depth 0 (`history.go(-depth)`), repeating if a leftover overlay entry made the count fall short;
4. replaces that first entry with the place, unless it already is exactly the place. A visit can begin anywhere (a notification opens Plan the week, a shared link opens a recipe), and the place takes that entry too.

Pressing the place you are on runs the same steps, so it comes back to the place's root (the recipe list without its filters, today's week). A modified click (⌘ or Ctrl, the middle button) is left to the link, which keeps its address so it can still open a tab.

The callers are `PlaceLink` (both the phone's tab bar and the desktop's top bar), the desktop logo, and a place chosen in the command sheet or bar.

---

## 5. Finishing a task, and going up

`returnTo(target, { exact?, below? })` replaces "push the result" wherever a task ends: the editor's Save and Cancel, an import's save, a restyle, the review after cooking, a delete, Add on Plan the week. It also serves every ‹ button (the recipe page's, Settings', the library's reading bar) and the desktop side panel's Close.

- If the card below has the target's path, it steps back. The card keeps its own search: a list keeps its filters.
- `exact` sets the target's own search after the step when it differs. Plan the week uses it, so Add lands on the week just planned rather than the week the plan was showing.
- `below` names a different address to look for. The editor uses it because a rename changes the recipe's slug. The recipe below is still at its old address, and the saved one replaces it after the step.
- Otherwise it navigates to the target with `replace`.

So the editor's card turns into the recipe. A deleted recipe's card turns into the list, and Back never lands on a page that no longer exists.

---

## 6. Sheets and dialogs: a card while open

When a `Sheet` opens (or a `Modal` mounts), `useBackCloses` pushes an entry with the same address and the same router state, plus a marker (`garnishOverlay: <id>`). It pushes through `History.prototype.pushState`, beneath the router's own wrapper, so the router is not told.

- **Back pressed while it is open.** The browser lands on the page's entry. A `popstate` listener on `window` runs before the router's, because `getRouter` registers it (`guardPops`) before `createRouter` makes the router's history: Chromium runs a window's listeners in the order they were added, whether they capture or not. It sees an open overlay whose entry is no longer current, calls its close (`onOpenChange(false)`, as Escape does), and stops the event, so the router never hears of it. A busy dialog (`dismissable` false) has its entry pushed back instead.
- **Closed by its own controls.** Its entry is popped silently in the same way, in a microtask rather than at once. A sheet that closes and navigates in one handler (a command run from the sprig) has its navigation written first, and a write that comes after waits for the step back to land.
- **A navigation made from it.** The router's push is turned into a replace of the overlay's entry (`window.history.pushState` is wrapped), so the destination takes the sheet's card. A replace made from it, such as a filter changed in the Filters sheet, keeps the marker. When the sheet then closes, the page's entry below is rewritten to match the router, so the filter sticks.
- **A blocker's own question** (the editor's "Discard changes?", "Discard this import?") passes `backCloses={false}`. It appears because the router is holding a Back, so a card of its own would fight that Back.

A reload while a sheet was open lands on its entry with no sheet, so on start the app steps off it.

---

## 7. What is kept where

| What | Where | For how long |
|---|---|---|
| A card's depth | the router's `__TSR_index` in each history entry | the history's life |
| The trail | `sessionStorage["garnish:trail"]` | the tab's visit; survives a reload |
| An overlay's marker | `garnishOverlay` in its entry's state | until it is popped or skipped |
| Open overlays | a list in `backStack.ts`'s module | the page's life |

---

## 8. What can go wrong

- **Forward is lost on a reset.** Stepping back to depth 0 and pushing drops the entries above, in a browser tab as in the app.
- **A trail that does not know.** After a visit begins mid-way, or once session storage is cleared, the trail has gaps. `returnTo` then replaces rather than steps back, which is never wrong, only one card longer.
- **Leftover overlay entries.** A sheet closed while it was not the current entry (two open at once, the inner closed first) leaves an entry behind. The listener steps past it in the direction the move was going, so it is never shown.
- **The router's private parts.** The reset asks blockers through `history._getBlockers()`, and the wrappers sit on top of the router's own `pushState`/`replaceState` patch. A router upgrade that changes either shows in `e2e/back-stack.spec.ts`.
- **The listener's order.** If the pop listener were registered after the router's, a sheet's own entry would reach the router. In a page with unsaved changes, closing a sheet would then ask "Discard changes?". The e2e spec checks exactly that.

---

## 9. Map of the code

| File | What it holds |
|---|---|
| `src/lib/backStack.ts` | The pure functions (`depthOf`, `recordEntry`, `returnMove`, `isPlainClick`), the trail, the overlay entries, the pop listener and the write wrappers |
| `src/lib/useBackStack.ts` | `useInstallBackStack` (called by `AppShell`), `useBackStack` (`toPlace`, `returnTo`), `onPlainClick`, `useBackCloses` |
| `src/components/ui/Sheet.tsx`, `src/components/ui/Modal.tsx` | The design system's `Sheet` and `Modal`, each taking a card while open |
| `src/app/components/layout/Nav.tsx` | `PlaceLink`, the places of both bars |
| `test/lib/backStack.test.ts` | The pure functions |
| `e2e/back-stack.spec.ts` | Back pressed in a real browser: places, Save, the sprig's sheet, the week arrows, a desktop's top bar |
