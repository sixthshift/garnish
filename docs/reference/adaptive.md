# Adaptive

The phone and desktop layouts: the line between them, how code asks which it is in, the frames, and each page's two versions. [One app, two layouts](../design/adaptive.md) explains why, following the shopping list through both.

## The line

| | |
|---|---|
| Where | `DESKTOP_MEDIA = "(min-width: 64rem)"`, 1024px, `src/lib/layout.ts` |
| Under it | A phone's layout: every phone, an iPad held upright. Pages are centred in their `Page` width, and a few parts adjust from 640px with `sm:` (more grid columns, the tab bar's places held to a centred row) |
| On and over it | A desktop's layout: laptops, monitors, an iPad turned sideways (1180px or wider) |
| A tablet layout | None ([why](../design/adaptive.md#how-does-a-page-know-which-layout-it-is-in)) |
| Within one layout | Each still flows: a phone's with `sm:`, a desktop's with `xl:`, `2xl:` and container queries. |

## How the layout is known

| Asked by | How | Answer before React |
|---|---|---|
| The page, before the first paint | `LAYOUT_BOOT_SCRIPT`, beside the theme's in the root route's head: `matchMedia(DESKTOP_MEDIA)`, written to `data-layout` on `<html>` (`mobile` or `desktop`) and rewritten on every change | Set from the window's width |
| The CSS | `@custom-variant mobile` and `desktop` in `src/styles.css`, over `[data-layout]`. Print counts as `mobile`; `desktop` excludes print | Matches once the attribute is set |
| React | `useLayout()` (`src/lib/useLayout.ts`), `useSyncExternalStore` over the same query, re-rendering on a crossing | `"mobile"` on the server |
| A test | `LayoutContext` fixes the answer for a render (`renderRoute(path, "desktop")`) | — |

## The rules

- Structure with `useLayout()`: Where the two differ in what is there, a part chooses with `useLayout()` and draws one. Examples:
  - the editor's save in the toolbar or a footer;
  - an ingredient's inline fields or a tappable line;
  - the library's filters inline or in a sheet;
  - the plan's picker or its sheet.
- Never draw both and hide one ([why](../design/adaptive.md#why-never-draw-both-and-hide-one)). Two exceptions:
  - the shell before hydration draws both bars, each hidden by its variant;
  - the phone recipe page's two tabs are both drawn, so a printout has the whole recipe.
- Adjustments with the variants: the same parts spaced or sized differently use `mobile:` and `desktop:` (`p-4 desktop:p-6`). A variant outranks a bare breakpoint, so a width inside one layout is stacked after it: `desktop:xl:table-cell`.
- No `md:` or `lg:` anywhere under `src/` (`.ts`, `.tsx`, `.css`). Container queries (`@md:`) and token names (`--radius-md`) are allowed.
- The mirror: what only one layout has goes in a `mobile/` or `desktop/` folder beside what it splits; what both draw stays outside both. Neither imports the other. Examples:
  - `src/app/mobile/` and `src/app/desktop/`;
  - `domain/plan/components/week/mobile/PlanAddSheet` and `desktop/PlanBoard`;
  - `domain/recipes/components/desktop/RecipeInset`.
- What survives a resize: crossing the line keeps the frame and the page mounted (one `Frame`, below): open sheets and typed text in the page stay. A part chosen by `useLayout()` is swapped, so its own state is lost (the phone's chosen dish on the shopping list); what must outlive that belongs in the page above the split, the address, the loader or storage. Entering or leaving fullscreen (`?cooking`) and the first render after hydration still mount the page afresh.

## The frames

`AppShell` (`src/app/components/layout/AppShell.tsx`): `ShellBeforeHydration` until `useHydrated()`, then one `Frame` (`src/app/components/layout/Frame.tsx`) whose slots (`top`, `side`, `foot`, and the classes for the bar variables) the layout fills. The page's `<Outlet />` sits at the same place in the tree under either, so a resize across the line swaps the bars only. A fullscreen route gets no frame: a bare `<div>` around the outlet with both bar variables `0px`.

| | A phone's | A desktop's |
|---|---|---|
| Slots | `mobileFrame(hideNav, status)`, `src/app/mobile/components/MobileLayout.tsx`: `foot` is the tab bar, or with `hideNav` only the connection strip while it shows | `desktopFrame(status)`, `src/app/desktop/components/DesktopLayout.tsx`: `top` is the top bar, `side` the side panel |
| Bar | `TabBar`, fixed at the foot, seven slots: Home, Plan, Shopping, the round button in the middle (raised, in the brand colour, labelled **Plan, add or find**), Recipes, Library, Notebook: three places either side of it | `TopBar`: the logo, the six places, **Search, plan or add anything…**, Settings at the far end, and beside it a connection pill while offline (`ConnectionPill`) |
| Settings | Not on the bar: Home's gear, or **Plan, add or find** | On the bar |
| Commands | The round button opens **Plan, add or find**, `CommandSheet` (`app/mobile/components/command/`) | **Search, plan or add anything…**, a pill in the top bar (`CommandBar`); Ctrl K or ⌘ K anywhere, `/` outside a field, opens `CommandPalette` (`app/desktop/components/command/`) |
| A recipe link | Goes to the recipe's page | Opens the side panel (`RecipeLink`) |
| Bar size | `--app-bar` = `calc(3.25rem + 1px + var(--app-bar-strip,0px) + max(0.375rem, env(safe-area-inset-bottom)))` (`APP_BAR_HEIGHT`, `TabBar.tsx`), where `--app-bar-strip` is 1.5rem while the connection strip shows (`STRIP_HEIGHT`, `ConnectionStrip.tsx`), plus `--app-bar-rise` 1.25rem for the round button, which stands above the bar. With the bar hidden it is `0px`, or the bare strip's height while that shows (`MobileLayout.tsx`). `0px` on a desktop | `--top-bar` = `3.5rem` under `data-layout="desktop"`, else `0px`; what sticks sticks under it |

- The places are one array, `navItems` in `Nav.tsx`, which both bars read.
- The command reading is shared: `app/components/command/` holds `commands.ts` (parse and build the options and the example chips), `useCommands` (reads, searches, runs a choice through `useMutate`) and `CommandList`.
  - Empty, it offers what is on tonight, planning next week, importing, and the places.
  - Typed words offer the matching recipes and the places the first word starts.
  - A query ending in a day word (a weekday, today, tonight or tomorrow: the next such date, today or later) also offers to put the top matching recipes on that day.
  - Without a day word, or when no recipe matches, the whole line can be added to the shopping list and then, last, to the notebook.
  - A query starting "jot" or "note" offers only the note.
- The side panel (`RecipePanel`) is opened by any recipe link (`RecipeLink`): from Home, the plan, the shopping list, the recipe list and the Library's entries.
  - It is kept in the address, as `?panel={slug, choices?, servings?}` (the root's search), so Back closes it and the page beside it stays put. Opening the next recipe while it is open replaces the entry.
  - Close and Esc take it off, stepping back when the entry below is the page without it.
  - Something to do and be done with (an add, a confirm) stays a sheet or dialog on both layouts.

**Hiding the bars**, by `staticData` on any matched route:

| Route | Static data | Effect |
|---|---|---|
| Editor, Style, the review after cooking, `/plan/fill` | `hideNav: true` | The phone's tab bar goes; the desktop's top bar stays |
| `/recipes/new` | `hideNav: (search) => search.source !== undefined` | The chooser keeps the bar; the stages after it hide it |
| Recipe page | `fullscreen: (search) => search.cooking === true` | No bars on either layout; the page draws its own header |

## A phone's habits

- What is pressed most sits in the thumb's half: Start cooking, the trolley bar, the library's search, the round button.
- Choices open as sheets from the bottom, using `Modal` (`src/components/ui/Modal.tsx`, the design system's with a history entry of its own), which becomes a bottom sheet below the library's `narrow` line (64rem, set once in `src/styles.css`) and pads itself for `env(safe-area-inset-bottom)`. Edit forms use `Sheet` (`src/components/ui/Sheet.tsx`): from the bottom on a phone, a right-hand drawer on a desktop (`sheetSide`). A class that changes with the sheet is `narrow:` or `not-narrow:`.
- `SwipeRow` (`src/components/ui/SwipeRow.tsx`, logic in `src/lib/ui/swipeRow.ts`):
  - a drag counts after 8px, and only when it moved more across than down (`swipeAxis`);
  - the row follows the finger only towards a side with an action (`swipeOffset`);
  - let go past 90px and that side's action runs (`swipeOutcome`);
  - right does the kind thing, left removes;
  - it is a shortcut only: every swiped action is also on the row's button or menu, and a drag never also counts as a tap;
  - the shopping row's swipe left only reveals Delete, which must then be pressed.

## Page by page

This section is copied from each section's `components/mobile/` and `components/desktop/` folders, and nothing checks it. Where it disagrees with them, the code is right; correct this page in the same change.

**A desktop's pages**: the width goes on more columns, never longer lines. Each page lays out to the width it has (`Page width="full"`, or its own full-height grid, with container queries where the page's own width decides). Prose keeps a reading measure (the method at 62ch).

**A phone's pages**: one column for a thumb, `Page width="focus"` where it reads top to bottom.

| Page | A phone's | A desktop's |
|---|---|---|
| **Home** | `domain/home/components/mobile/PhoneHome`. The date over the weekday, and a gear to Settings. Tonight is a 4:5 photo card with Cook, Recipe and Swap; Swap is the plan's add sheet for today, which puts the choice in the entry's place and closes after one choice. The week is a strip opening at today; an empty day to come is a "+" into the same sheet. Then a shopping card with a ring and Start, a call to plan next week (at the weekend with next week empty, or while a week planned on its own waits to be added; otherwise a line for next week), To try as circles, and Haven't made in a while | `domain/home/components/desktop/HomeBento`. Tiles in a dense grid (`repeat(auto-fill, minmax(290px, 1fr))`, 118px rows). The week is seven picture cards across the top. Then Tonight (2×4, the photo edge to edge), Shopping (a ring and the next lines, ticked in place), next week's slots or, on the same condition as a phone's, Plan next week, Haven't made in a while (weeknight recipes longest uncooked, `longestSinceMade`), To try as a sideways strip, and Recently added |
| **Plan** | `domain/plan/components/week/mobile/PlanPhone`. The chosen week, then the next, under a sticky header of seven day buttons; it opens at today unless the scroll was restored. Each entry is a `SwipeRow`: right pushes it a day, left removes it, and there is no right on a past day. Its menu holds Push, Move to any day, Move up and Move down, and Remove. Adding is `PlanAddSheet`, a tall sheet with the add form, the shelf's four tabs and photo tiles that tick as they are added; it stays open until Done. A pill links to `/plan/fill` when next week has empty nights | `domain/plan/components/week/desktop/PlanBoard`. The chosen week and the next (the loader's `nextDays`), as seven day columns from a 1280px board and as rows under it. Beside it, a shelf (`PlanShelf`: the add form's search and note, then Weeknight, Weekend, To try, All) that adds to the chosen day on a click and to any day on a drop. Entries drag between and within days (native drag); their menu moves them to any day of either week, for a keyboard. The shelf's tabs are shared with the phone's (`week/shelf.ts`) |
| **Shopping** | `domain/shopping/components/mobile/ShoppingList`. The add box, the slices (`SliceTabs`), then the cards (`SliceCards`) one under another, each name held at the top while its rows scroll. In Meal the next dinner is open and the rest fold. Big rows go into the trolley on a tap, the box, or a swipe right. The cupboard (`CupboardCard`) comes after them. A sticky bar with the trip's progress opens `TrolleySheet`: tap to take a thing out, and Clear asks first | `domain/shopping/components/desktop/ShoppingDesk`. The same cards in columns about 17rem wide, none broken across two, every dinner open. Beside them the trolley, then the cupboard |
| **Recipes** (the list) | `domain/recipes/components/library/mobile/PhoneLibrary`. Collections as chips, then two columns of 4:5 photo cards. The search is held at the foot, with a Filters button opening `FiltersSheet` (tags, Match all, what a recipe is a layer at a time, ingredient, favourites, the order, a random recipe) | `domain/recipes/components/library/desktop/`. Three panes: a filters column (`FiltersColumn`, the same search params, shelf counts from `recipes.shelfCounts()`); a photo wall in CSS columns (`PhotoWall`, each photo's shape chosen from the recipe's id so filtering never reshuffles it); and the side panel, `clamp(26.25rem, 34%, 45rem)` wide, its ingredients beside its method once it is 36rem. With a recipe open, ←/→ and j/k flip through the wall (replacing the address) and Enter opens the page (`useFlipKeys`; `lib/ui/keys.ts` leaves fields, dialogs and roving-focus controls their keys). The grid/list view mode is a desktop's only |
| **The recipe page** | `domain/recipes/components/mobile/PhoneRecipe`. The photo held while the page slides over it, with round buttons on it. Ingredients and Method are two tabs held at the top (`RecipeTabs`; both drawn, for print). Notes, history and source come after both. Start cooking, the list and the plan sit in `CookBar` above the tab bar | `domain/recipes/components/desktop/RecipeSpread`. Three columns, each a screen tall from a 1250px page: the left page (the photo, then the header), the ingredients, and the method. Notes and history become a fourth column from 1800px; under 1250px the left page goes across the top. Every layout class is under `desktop:`, so a printout stays one column. `StepLinksProvider` lights a step's ingredients and an ingredient's steps on pointer and focus |
| **The editor** | `domain/recipes/components/editor/mobile/PhoneEditor`. Edit or Preview over the form (`DraftPreview` from `previewRecipe`). The form follows the phone page's shape: photo, tags, name, words, times and servings, kind and facets, then Ingredients and Method as tabs, then notes and source. Equipment and Keeping are in the Method tab, before the first step and after the last. A line of a step in the house style opens in a sheet (`components/form/mobile/ActionSheet`), the line as it prints held at the top, its moves beside Done. Every ingredient line shows how it was read. On import's Check, `LinesToCheck` lists the unsure lines; each opens `LineSource`, with the page's line lit among its neighbours | `domain/recipes/components/editor/desktop/EditorColumns`. The recipe page's three columns under the toolbar, a screen tall, each scrolling on its own: about, ingredients (each line read back and opened in place into its fields), and method, the three slots `EditorColumns` takes. The editor is its own preview. Equipment and Keeping head and end the method column, and a line of a step in the house style opens in place. On import's Check with source text, the method column can turn to that text: the lines read, unused ones greyed, and the pointed-at line lit, matched word for word (`draft/sourceLines.ts`) |
| **Cooking** | `domain/recipes/components/cooking/mobile/PhoneCooking`. The recipe page with `?cooking`: no bars. The cooking header line (✕, the name, Cooking, the servings) replaces the photo and facts, over the same Ingredients and Method tabs, opening on the method. Ask (the assistant's sheet) or, with no model, Note, and Finish are held at the foot | `domain/recipes/components/cooking/desktop/CookingSpread`. The recipe page without its left page, under one header line (✕, the name, Cooking, the servings, Finish). Three columns, each a screen tall and scrolling on its own: the ingredients, the method, and the assistant (`CookingAssistant`) or, with no model, notes for the review (`CookingNotes`). Voice works the same on both layouts: `lib/voice.ts` and `lib/useVoice.ts`, with "stop" and "say that again" as its own commands (`voiceCommand`) |
| **Settings** | `app/features/settings/components/mobile/`. One grouped list whose places open at `/settings?section=<place>` with "‹ Settings". Ingredients (`DefinitionsList`) is a window-virtual list filed A–Z: the current letter held as an overlay, an A–Z scrubber down the edge, rows a `SwipeRow` left to delete, and `DefinitionSheet` for an ingredient | `app/features/settings/components/desktop/`. A menu down the left (`SettingsMenu`: Library, Cooking, Data, App; badges for MCP connections and the last week's diagnostics, where a phone's list instead counts ingredients, units, aisles and tags) and the place beside it, opening at the same `section` param. Ingredients is an editable grid (`DefinitionsGrid`: double-click or Enter edits in place, Esc puts it back, ticked rows get a floating bar; **Check in after** is a column read here and set in the pane) with a details pane (`DefinitionDetails`). The sheet, delete confirm and merge are shared through `definition/useDefinitionActions` |

The test helpers for each layout and the checks that hold these rules are in [Checks by feature › Layouts](../development/checks.md#layouts).
