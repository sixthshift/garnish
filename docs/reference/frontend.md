# Frontend

The browser app's addresses, search params, error screens, what it keeps on the device, and the facts each screen holds that no other page does. The two layouts are in [Adaptive](adaptive.md), the offline rules and the queues in [PWA](pwa.md#offline), and how a page loads in [How Garnish runs](../design/runtime.md).

## Routes

Each section's routes are in its `routes/` folder, put together in `src/routes/tree.ts`. Every page is lazy (`lazyPage`, `src/lib/lazyPage.ts`).

| Address | Page | Search params |
|---|---|---|
| `/` | Home | — |
| `/recipes` | The recipe list | `q`, `tag`, `tags`, `match`, `ingredients`, `favourite`, `shelf`, one param per facet layer (`course`, `meal`, `week`, `cuisine`, `diet`, `mainIngredient`, `method`, `season`), `sort`, `dir`, `seed` |
| `/recipes/new` | New recipe: the chooser, then the stage `source` names | `source` (`url`, `manual`, `file`, `paste`, `browser`, `page`), `url`, and the share target's `text` and `title`, read in `beforeLoad` and never passed to the page |
| `/recipes/$slug` | The recipe | `servings`, `choices` (a line's id to the id of the ingredient chosen for it), `cooking` |
| `/recipes/$slug/edit` | The editor | `servings` |
| `/recipes/$slug/style` | Restyle | — |
| `/recipes/$slug/review` | The review after cooking | — |
| `/plan` | The week | `week` |
| `/plan/fill` | Plan the week | `week` |
| `/shopping` | The shopping list | — |
| `/library` | The Library's contents | `q`, `view` (`az`) |
| `/library/chapters/$chapter`, `/library/sources/$work`, `/library/$slug` | A chapter, a source, an entry | — |
| `/notebook` | The notebook | — |
| `/settings` | Settings | `section`: `ingredients`, `units`, `aisles`, `tags`, `planner`, `backup`, `ai`, `mcp`, `appearance`, `alerts`, `diagnostics` |
| any | The root | `panel`: a desktop's side panel, `{ slug, choices?, servings? }` (`src/app/model/panel.ts`) |

`test/docs/frontendReference.test.ts` fails when a route validates a parameter this table doesn't name, or the table names one the route doesn't validate.

- Search params are zod schemas in `validateSearch` on the leaf that owns them, so the address is the state. Only the recipe list and the two plan pages feed theirs to the loader (`loaderDeps`); every other page reads its params straight from the search, so changing one doesn't reload the page's data.
- On `/recipes`, every param has its own `.catch`, so a value that doesn't parse is dropped and the rest still apply. A tag or ingredient deleted since the link was made is taken out of the address by a `replace` redirect. `loaderDeps` maps `shelf=try` to `neverMade` and the layer params to `facets`, and `beforeLoad` redirects `shelf=rotation|weekend` to `week=[…]`. `panel` and `section` also `.catch` to nothing.
- `/` takes no params of its own: an old link carrying the recipe list's params (`/?tag=weeknight`, from when `/` was the list) is redirected to `/recipes` with them.
- A page that holds state seeded from its item remounts on the param naming it (`remountDeps`): the recipe pages and the review on `slug`, Plan the week on `week`. The router otherwise keeps a page mounted when only its params or search change.
- `staticData.hideNav` and `staticData.fullscreen` hide the bars ([Adaptive › Hiding the bars](adaptive.md#the-frames)). The recipe page is fullscreen while `cooking` is true.

## Error and loading screens

Router-wide, from `src/app/pages/RouteStates.tsx`, set in `src/router.tsx`:

| Component | When | What it shows |
|---|---|---|
| `RoutePending` | The first load, and a navigation whose loader outlasts `pendingMs` | A loading animation in the page's place |
| `ErrorView` (as `RouteError`, and `AppErrorFallback` for the design system's `ErrorBoundary` round the shell) | A loader or render throws | The title and detail `describeError` (`src/lib/errors.ts`) chooses, with **Retry** and the build label (`Garnish 1.11.0 (7cd02ae)`) |
| `ConnectionLost`, inside `ErrorView` | A network failure | A cloud struck through, the title, the detail, **Retry**, and **Go back** when there is history. It retries by itself when the browser comes back online |
| `RouteNotFound` | No route, or a loader's not-found | **Not found**, "There is nothing at this address.", and **Back to recipes** |

`describeError(error, online)`:

| Error | Browser's flag | Title | Detail |
|---|---|---|---|
| A failed `fetch` (`isNetworkError`) | offline | This page needs a connection | "Pages opened since garnish started still work. This one comes from the server, and loads when you are back online." |
| A failed `fetch` | online | Can't reach garnish | "The server is not answering. Check it is running, then retry." |
| Anything else | either | Something went wrong | The error's message, or "No details were given." |

- Every error view sends its error to the server's diagnostics as it renders (`reportError`, `src/app/model/reportError.ts`), as the window's `error` and `unhandledrejection` handlers do for what no boundary catches: once per message and place, at most `REPORTS_PER_LOAD` (10) a page load, never for a network failure, a redirect or a not-found.
- Saves, deletes and upload failures report through the design system's `toast` (`toastError` in `src/lib/toast.ts` for a failure), from one toast stack in `src/app/pages/Root.tsx`.

## On the device

Every read and write is wrapped in try/catch (`src/lib/storage.ts`), so a blocked or full storage falls back to the default, or keeps the value for the page's life only.

| Key | Storage | Holds | Gone when |
|---|---|---|---|
| `theme` | local | `"light"`, `"dark"` or `"system"`, JSON-encoded: the design system's own key, so its `bootstrapTheme` and the head script paint it before React | Changed in Settings › Appearance |
| `garnish.viewMode` | local | A desktop's recipe list as `grid` or `list`, default `grid`. Only a desktop's list reads it | Changed |
| `garnish.ingredientMode` | local | The recipe page's ingredients as `structured` (per part) or `summary` (one merged list) | Changed |
| `garnish.planner.servings` | local | How many Plan the week cooks for, default 4 (`src/domain/plan/components/fill/plannerPrefs.ts`) | Changed |
| `garnish.draft.<recipeId>` | local | An existing recipe's unsaved edit, with `savedAt` and `hadImage` | Saved or discarded |
| `garnish.draft.new.<tab>` | local | A new recipe's unsaved edit, one per tab. `garnish.draft.new` is the shared key used with no session storage, and the key older versions wrote | Saved or discarded |
| `garnish.draft.tab` | session | This tab's id for its new-recipe draft (`newDraftId`) | The tab closes |
| `garnish.outbox.shopping`, `garnish.outbox.generation` | local | The shopping queue and the restore generation it last saw ([PWA › The queues](pwa.md#the-queues)) | Sent, or dropped after a restore ([Backup › After a restore](backup.md#after-a-restore)) |
| `garnish.outbox.notebook`, `garnish.outbox.notebook.generation` | local | The notebook's queue and the restore generation it last saw ([Notebook › The queue on the device](notebook.md#the-queue-on-the-device)) | Sent, or dropped after a restore ([Backup › After a restore](backup.md#after-a-restore)) |
| `garnish.ticks.<recipeId>` | session | Ticked ingredient and step ids (`src/lib/ticks.ts`), shared by the recipe page cooking or not | The tab closes, or the cook is saved or discarded |
| `garnish.timers.<recipeId>` | session | The recipe's timers (`src/lib/timers.ts`) | The tab closes, or the cook is saved or discarded |
| `garnish:trail` | session | The address at each history depth ([History](#history)) | The tab closes |
| `garnish.staleBuildReload` | session | When the page last reloaded onto a new build ([PWA › Deploys](pwa.md#deploys)) | The tab closes |

`test/docs/frontendReference.test.ts` fails when the code keeps a key this table doesn't list, or the table lists one the code no longer keeps.

- The preferences are one table, `prefs` in `src/lib/prefs.ts`, read through `usePref`. A preference is the device's own and never reaches the server. `garnish.shoppingView` is no longer read; a device that saved it keeps the key.
- A draft is written on every change while the editor is dirty. A new recipe offers this tab's draft, else the newest another tab or the shared key left (`findNewDraft`), which is then written under this tab's id. A save or Discard removes the draft only if it still holds what this tab wrote, so a later write from another tab survives.
- Pages seen since the app opened are remembered in memory, not storage ([PWA › Offline](pwa.md#offline)).

## History

Why Back behaves this way, and what a new screen must do, is in [Back and the history](../design/navigation.md). The pure functions are in `src/lib/backStack.ts` and the hooks in `src/lib/useBackStack.ts`. The tables below are copied from those files and the screens that use them, and nothing checks them: where they disagree, the code is right.

| Term | What it is |
|---|---|
| Depth | `__TSR_index` (`INDEX_KEY`), which TanStack Router writes into every entry's state, read by `depthOf`: 0 for the visit's first entry, one more for each push, unchanged by a replace |
| Trail | `sessionStorage` `garnish:trail`: the address each depth last held, updated on every move the router makes (`recordEntry`). A push forgets what was above the new entry. It survives a reload and lasts as long as the tab |
| Overlay entry | An entry an open local `Sheet` or `Modal` pushes: the same address and router state plus `garnishOverlay: <id>` (`OVERLAY_KEY`). It's written through `History.prototype.pushState`, under the router's own wrapper, so the router never sees it |

### Moves

| Move | Used by | Does |
|---|---|---|
| `toPlace(to)` | `PlaceLink` (the phone's tab bar and the desktop's top bar), the desktop logo, a place chosen in **Plan, add or find** or **Search, plan or add anything…** | 1. Asks the page's blockers (`router.history._getBlockers()`); if one keeps the page, nothing moves. 2. Takes off any overlay entries. 3. Steps back to depth 0 with `history.go(-depth)`, ignoring blockers, repeating up to 8 times while the depth is above 0. 4. Replaces that entry with `to`, unless it already is exactly `to`. A modified click (⌘, Ctrl or the middle button, `isPlainClick` false) is left to the link |
| `returnTo(options, { exact?, below? })` | The editor's Save and Cancel, an import's save, a restyle, the review after cooking, a delete, Add on Plan the week, every ‹ (the recipe page's, Settings', the library's reading bar), the side panel's Close | `returnMove` compares the trail's entry at depth − 1 with the target's path, or with `below` (a renamed recipe's old address). When they match, it steps back; then, if `exact` asks for the target's own search or `below` named another address, it replaces with the target. Otherwise it navigates to the target with `replace`. If a blocker keeps the page during the step, it stays there |
| Navigate with `replace` | The recipe list's sort, shelf, filters and search; `WeekArrow`; the library's pager and chapter links; a desktop's Settings menu; `RecipeLink` while the panel is open | Changes the view without adding an entry |
| An ordinary link | Going deeper: a recipe from a list, a sub-recipe, a plan day, the editor | Pushes an entry |

### Overlays

| Piece | Where | Does |
|---|---|---|
| `useBackCloses(open, close, dismissable)` | `src/lib/useBackStack.ts`, used by `Sheet` and `Modal` in `src/components/ui/` | Pushes an overlay entry while open |
| `guardPops` | `src/lib/backStack.ts`, called by `getRouter` (`src/router.tsx`) before `createRouter` | Adds the `popstate` listener before the router's, so it hears Back first (Chromium runs a window's listeners in the order they were added) |
| `useInstallBackStack` | Called once by `AppShell` | Wraps `window.history.pushState` and `replaceState`, and keeps the trail |

| Event | Result |
|---|---|
| Back with an overlay open | The overlay's close runs (`onOpenChange(false)`, as Escape) and the event is stopped before the router hears it. A busy overlay (`dismissable` false) has its entry pushed back instead |
| The overlay closed by its own controls | Its entry is popped silently in a microtask, unless something has replaced it first |
| A navigation pushed from an open overlay | Turned into a replace of the overlay's entry, so the destination takes its place |
| A replace from an open overlay (a filter set in the Filters sheet) | Keeps the marker. When the sheet closes, the page's entry below is rewritten to match the router |
| A blocker's own question ("Discard changes?", "Discard this import?") | `Modal backCloses={false}`: no entry of its own |
| A reload while an overlay was open | The app starts on the overlay's entry and steps off it |

### Limits

- A reset (`toPlace`) drops the Forward entries, in a browser tab as in the installed app.
- Where the trail doesn't know an entry below (a visit begun midway, cleared session storage), `returnTo` replaces rather than steps back. The history then holds one more entry than needed, and the page is the right one.
- An overlay entry left behind (two sheets open, the inner closed first) is stepped past in the direction the move was going.
- The reset relies on the router's `history._getBlockers()`, and the wrappers sit on top of the router's own `pushState` and `replaceState` patch. A router upgrade can change either.

## Screens

What each screen holds that the walkthroughs don't list, copied from each section's `components/` and unchecked: where this disagrees with the code, the code is right. The layouts of each are in [Adaptive › Page by page](adaptive.md#page-by-page).

### The recipe list

- Every card carries the image, the name, a total-time chip, up to three tags with `+N` (`MAX_CARD_TAGS`; the phone's photo cards show no tags), and a favourite heart that writes through `setFavourite` optimistically. Rating stars are on the desktop's list rows only. Scroll position is restored on Back.
- Filters: tag chips with an any/all switch (the top 8 by use, plus any selected, `TOP_TAGS`), an ingredient picker, favourites, and one filter per facet layer offering only values some recipe carries (`offeredValues`). The search box writes the address 300 ms after you pause (`SEARCH_DEBOUNCE_MS`, [Finding a recipe](../understanding/search.md)).
- The loader makes five reads: `listRecipes`, `listTagUsage`, `listDefinitionSummaries`, `recipeShelfCounts`, `recipeFacetCounts`. The last four don't depend on the filters, so a change of filters on the open page reuses them.
- Home's To try is never-made, newest first, at most 12. Haven't made in a while is weeknight recipes only, leaving out the last 14 days, 3 on a phone and 4 on a desktop.

### The recipe page

- Ingredient rows follow Mealie: quantity, unit, the ingredient in bold, a dimmed note, a `fixed` marker, and a tick box. The Structured/Summary switch shows per-part blocks or one merged list (`mergeIngredients`, `src/domain/recipes/recipe/mergeIngredients.ts`).
- A step in the house style is drawn from its actions (`StepWords`), a line each with its notes under it. `MethodLead` draws **Start ahead** and **You'll need** above the method, and `Keeping` the section after it ([the print](recipes.md#the-print)).
- A step in words renders through a safe markdown subset (`src/lib/markdown.ts`: paragraphs, bold, italics, lists, no raw HTML). A step's duration chips come from `durationsIn`: a range starts at its lower bound, a bare "m" is not minutes, "1 hour 30 minutes" is one duration, ½ ¼ ¾ are read, and chips are deduplicated by length (`stepDurations`).
- The menu holds Duplicate, Make this an ingredient, Plan, Fix a line, Restyle steps ("Restore original steps" when no model is set up and the recipe was restyled), Copy link, Copy ingredients, Copy as Cooklang, Download JSON, Download Cooklang (from `/api/recipes/<slug>.json` and `.cook`), Print and Delete. Print is a `@media print` block in `styles.css`.
- Quick edits (Edit step; the ingredient pencil) send the whole document through `updateRecipe` after `validateDraft` (`saveQuickEdit`). For a step in words, Edit step has the label, text and supporting line, and is the only place the label and supporting line are typed by hand. For a step in the house style it has `StepFormEditor`.
- The page holds a screen wake lock, cooking or not.

### Made this and cooking

- Made this is a sheet beside last made: a date (the device's local date by default, `todayIso`), a servings stepper defaulting to the page's scale, a comment and an optional photo. Saving writes the entry, then uploads the photo, then clears ticks, timers and their server alarms (`saveCookAndClear` → `clearCook`). A photo that fails after the entry was written throws `CookPhotoError` carrying the entry, and Save again uploads onto it rather than logging twice.
- A cooking session (`cook_session`, `src/domain/recipes/cooking/`, `src/api/rpc/cooking.ts`) is stale after 2 days (`STALE_SESSION_MS`), offering Review it or Start again. Discard, like Save, clears ticks, timers and alarms.
- The review saves in order: log the cook, clear ticks, timers and alarms, the rating, `finishCooking`. A retry doesn't log again. Its defaults are Keep for an amount, step or tip, and Just this time for a swap or a left-out line. A taken adjustment the model leaves out is put back.
- The assistant offers at most 3 adjustments an answer, and the review at most 6 suggestions. Its timeouts and what it sends are in [AI](ai.md#uses). Timer labels sent with a question are cut to 200 characters with "…".
- Voice stops after 5 quiet minutes or 4 failures in a row, and says "Listening." first. `speakable` reads ranges as "3 to 5" and °C as "degrees".
- [Cooking from a recipe](../understanding/cooking.md) follows an evening through.

### The editor

- The order is the recipe page's. Rating and last made aren't in the form; they belong to the recipe page and the cook log.
- A recipe with one unnamed part shows its two lists bare, with no name field, card, heading or reorder handle. **Add part** gives every part its chrome. An empty part shows "No ingredients of its own" or "No steps of its own".
- Unit and ingredient fields autocomplete with find-or-create. Enter in either takes the typed name as a new reference when the list is closed. Enter on an ingredient row's last field, and ⌘ or Ctrl+Enter in a step, add a row from the last row and move to the next from any earlier one (`src/lib/rowKeys.ts`).
- A step in the house style is `StepFormEditor` (`src/domain/recipes/components/form/`), shared with Edit step and the Style page: its label, its lines drawn as the page draws them, **Add line** and **Edit as plain text**. A line opens `ActionFields`: **What to do**, **Heat** (a box and the five stove words), **Until**, **For how long**, **Notes** (**Add warning**, **Add tip or note**), and under **More**, **Meanwhile**, **Only if / while**, **Repeat** and **Waiting**. Each line has moves, **Add line below**, **Remove line** and, in the editor only, **Split step here**. Removing the last line leaves an empty step in words.
- **Equipment** and **Keeping** are lists of one box a line (`LinesEditor`), before the first part's steps and after the last part's. A blank line isn't saved.
- **Split by paragraph** and **Split all** are for steps in words. Merging a step in words with one in the house style asks first, since the result is in words (`MergeAsWords`).
- Row actions are in one ⋮ per row, list actions once in the section header. A part where nothing has resolved to an ingredient heads its list with **Parse all**.
- The photo field takes a file only. The photo uploads after the save (`POST /api/recipes/:id/image`); a failure turns the toast into a warning and doesn't undo the save.
- **Edit as JSON** swaps the form for the document, applied through `recipeInputSchema`.
- The editor and quick edits send the `updatedAt` they loaded as `expectedUpdatedAt`, and a recipe saved since is refused with "This recipe changed elsewhere — reload". Leaving with unsaved changes asks first (`useBlocker`, and `beforeunload`).
- [Writing and editing a recipe](../understanding/recipe.md) walks through a save.

### Settings

- Four groups, chosen by `section`: Library (Ingredients, Units, Aisles, Tags), Cooking (Planner), Connections (AI model, Assistants), App (Appearance, Alerts, Backup, Diagnostics), as `SettingsMenu` on a desktop and `SettingsList` on a phone (`src/app/features/settings/pages/SettingsPage.tsx`).
- Units and Tags are the local `DataTable`: search, sortable columns, an edit sheet, and a delete confirm listing the recipes it touches. Ingredients and Units merge into a target; Aisles reorder by drag. Tags show how many recipes carry each, select for a bulk delete, and offer to merge when renamed onto another tag's name.
- Backup downloads `/api/backup.zip`. A restore checks the file on the server first, and only one that passes opens the restore sheet, which holds **Restore** until "I understand this replaces everything" is ticked. What a restore does to each device's queues is in [Backup › After a restore](backup.md#after-a-restore).

### Dates and fonts

- The root wraps the app in the design system's `DesignSystemProvider` with locale `en-AU` (`LOCALE`, `src/lib/dates.ts`), so the date picker types day first and starts the week on Monday. Every date shown goes through `src/lib/dates.ts` ("11 Sept 2026", "11 Sept, 3:04 pm", "11 September", "3:04 pm"). No other file formats a date itself, with two exceptions: the plan's day labels, written out so "Sep" doesn't turn into "Sept" between ICU builds, and a Diagnostics event's time to the second.
- Fonts are in [The look › Fonts](#fonts).

## The look

The rules these serve are in [Design language](../design/design-language.md).

### The design system

`@sixthshift/design-system` supplies the tokens and the components. Its guide ships with the installed version, `node_modules/@sixthshift/design-system/docs/guide/README.md`, its component list is `reference/components.md` beside the guide, and its page patterns are in `node_modules/@sixthshift/design-system/src/stories/patterns/` (start at `Overview.mdx`).

- Every component is imported from its own path, `import { Button } from "@sixthshift/design-system/button"`. The package has no root export.
- The library ships no stylesheet. `src/styles.css` imports Tailwind, then the library's Linen theme, then `@source`s the package so Tailwind generates the classes its components use, then imports Garnish's `src/styles/theme.css`. The order matters: Garnish's token blocks win by coming later.
- `src/styles.css` moves the library's `narrow` line from 40rem to 64rem, so a `Modal` becomes a bottom sheet and a `Sheet` fills the screen where Garnish's phone layout starts.

### Theme

`src/styles/theme.css`:

| Part | What it sets |
|---|---|
| Ramps | `brand` is teal (`#2c666c` fills in light, `#4ba5a9` in dark). `neutral` is earth, with an extra step `--color-neutral-925` (`#2f2520`) for a dark card. `success`, `warning` and `danger` stay Linen's |
| Departures from the library's mapping | Re-declared semantic tokens, one block for light and one for dark. In light the neutrals sit a step darker; in dark `--bg-normal` is `neutral-925`, half a step off the page, and the brand fill is lighter with dark text. `--bg-surface` is pointed at `--bg-normal` in both |
| Component tokens, in `@layer overrides` | The off switch's track (`--switch-bg`), the neutral soft badge's fill (`--badge-bg`), the selected tab (`--tabs-trigger-*`), a pressed single toggle (`--toggle-*`) and the progress bar's track (`--progress-bar-track-bg`). The layer comes after `utilities`, so these beat the components without `!important` |
| Middle ink | `text-fg-mid`: earth 800 in light, 300 in dark |

### Dark mode

| Piece | Where | Does |
|---|---|---|
| The choice | `localStorage` `theme`, JSON `"light"`, `"dark"` or `"system"` (the library's own key and format); set in Settings › Appearance (`ThemeToggle`) | `ThemeToggle` writes it through Garnish's preference and through the library's `setTheme`, so both readers update and the page repaints at once |
| The attribute | `data-theme` on `<html>`, `light` or `dark` | What the colours switch on. Unset reads as light |
| Head script | `themeScript` in `src/routes/root.tsx` | Sets `data-theme` before the body is parsed, resolving `system` from `prefers-color-scheme`. Wrapped in `try`; blocked storage leaves the attribute unset. `<html>` carries `suppressHydrationWarning` |
| `bootstrapTheme()` | The library's hooks, run once in `AppShell` | Follows later changes: the OS switching while `system` is chosen, or the choice changed in another tab |
| Browser chrome | `theme-color` metas in `src/app/pages/Document.tsx` and the manifest | Literal hex ([PWA › Install](pwa.md#install)) |

### Fonts

Self-hosted through fontsource packages imported at the top of `src/styles/theme.css`, so nothing is fetched from a font service.

| Font | Token | Used for |
|---|---|---|
| Fraunces | `--font-display` | Every `h1`; anything else only with `font-display` |
| Inter | the default | The interface |
| Source Serif 4 | `--font-reading` | The library's article bodies, standfirsts and intros |
| JetBrains Mono | the monospace | The JSON editor |

### Where components live

| Where | What | Examples |
|---|---|---|
| `src/components/ui/` | Primitives Garnish built from the library's pieces, shared by unrelated sections | `SwipeRow`, `Menu`, `ReorderList`, `SaveBar`, `ConfirmDialog`, `EditSheet`, `DataTable`, `NumberStepper`, `Markdown`, `Disclosure` |
| `src/components/ui/Sheet.tsx`, `Modal.tsx` | Thin wrappers round the library's, giving a sheet its side for the layout and both a history entry ([History](#history)). Import these, not the library's | — |
| `src/lib/ui/` | The logic behind those primitives, with no React drawing | `swipeRow.ts`, `menu.ts`, `reorder.ts`, `dataTable.ts`, `keys.ts` |
| `src/components/` (outside `ui/`) | Parts several sections or the shell share | `Page`, `recipe/RecipeLink`, `shopping/AddToShoppingSheet` |
| A section's `components/` | Parts only that section uses | `domain/shopping/components/ShoppingRow` |

Six of the local primitives replace a component the library also ships. What each adds:

| Component | What Garnish adds |
|---|---|
| `DataTable` | Row selection with a bulk Delete, search across every name a row answers to, a ⋯ menu per row, tap to open, and a virtual list |
| `NumberStepper` | Decimals (1.5 servings). The library's takes whole numbers and opens a phone's numeric keypad, which has no decimal point |
| `Markdown` | A parser with no HTML output and no `react-markdown`: paragraphs, lists, bold and italic |
| `Menu` | Opens upward when below would run under the tab bar or a stuck Save bar, which `DropdownMenu`'s flip can't see |
| `Disclosure` | One boxed section with a hint beside its title ("Added 3"), where `Accordion` is a borderless stack of rows |
| `SaveBar` | The form's own standing submit above the tab bar, where the library's floats in only while there are unsaved changes |

