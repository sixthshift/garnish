# Adaptive design: one app, phone and desktop

A walkthrough of garnish's adaptive design: why a phone and a desktop get two different apps from the same code, split at one width, how one page is drawn both ways, how the frame around every page is put together, and how a phone's pages are shaped for a hand. It is written for someone who has to read, change or judge the screens without reading the code first. [reference › Adaptive](../reference/adaptive.md) holds the facts, page by page; [decisions.md](../decisions.md) rows 206, 207 and 208 record why it was built this way, and row 252 why a resize keeps the page. Where the look itself comes from (the design system, the theme, the fonts) is [look.md](look.md); the six visual rules are in [design-language.md](../design-language.md). How a page is loaded and kept offline is [runtime.md](runtime.md); this page picks up where its section 7 stops.

Each section describes the idea in plain words first and then names the code. The rendered markup and the resize below were captured from a scratch vitest run over the real components (`renderToString` under each layout, and a happy-dom window resized across the line), with long output cut short.

---

## 1. The idea in one paragraph

garnish is used in two different ways: standing in a shop or at the stove with a phone in one hand, and sitting at a laptop planning the week. Rather than one layout stretched to fit both, garnish has **two experiences** split at one width, 64rem (1024 pixels). Narrower than that is a **phone's**: a tab bar at the bottom under the thumb, one thing at a time, choices that rise from the bottom as sheets. As wide or wider is a **desktop's**: a bar along the top, things side by side, a side panel for a recipe. Both draw the same pages from the same data; only the arrangement differs. Where the two differ in *what is on the screen*, the code picks one arrangement and draws only that one. Where they differ only in *spacing or size*, a pair of CSS switches (`mobile:` and `desktop:`) adjusts the same markup. The look on top of both, colours, type, buttons and dialogs, is the same on both and is [look.md](look.md)'s subject.

Everything below is detail on that paragraph.

---

## 2. What is involved

```
                     the browser window's width
          0 ──────────────────────── 1024px (64rem) ──────────────────────── 2560px
          │      a phone's layout          │           a desktop's layout           │
          │  (every phone, an iPad upright)│ (laptops, monitors, an iPad sideways)  │

   asked three ways, all against the same line (DESKTOP_MEDIA, src/lib/layout.ts):

   ① before anything is painted      a tiny script in <head> writes <html data-layout="mobile|desktop">
                                      and rewrites it on every resize across the line
   ② by the CSS                      `mobile:` / `desktop:` classes read that attribute (src/styles.css)
   ③ by React, once it runs          useLayout() → "mobile" | "desktop", re-rendering on a resize

   ┌──────────────── AppShell → Frame ─────────────────────┐
   │  one Frame, its slots filled by the layout:           │
   │  phone:   mobileFrame  = page + TabBar at the foot    │
   │  desktop: desktopFrame = TopBar + page + side panel   │
   │  before React owns the page: both bars, one hidden    │
   └──────────────────────┬────────────────────────────────┘
                          │  <Outlet/>: the page for the address
   ┌──────────────────────▼────────────────────────────────┐
   │  one route, one loader, one page component            │
   │  ShoppingListView: useLayout() → one of               │
   │     components/mobile/ShoppingList                    │
   │     components/desktop/ShoppingStoreWalk              │
   │  both built from shared parts (ShoppingRow, …)        │
   │  and from the design system's primitives              │
   └───────────────────────────────────────────────────────┘
```

| What | In plain words | In the code |
|---|---|---|
| **The line** | The one width where a phone's layout ends and a desktop's begins. | `DESKTOP_MEDIA = "(min-width: 64rem)"`, `src/lib/layout.ts` |
| **The boot script** | A one-line script that runs before the page is painted and labels the page "phone" or "desktop". | `LAYOUT_BOOT_SCRIPT`, placed in the head by `src/routes/root.tsx` |
| **The variants** | CSS switches for "only on a phone" and "only on a desktop", for small differences of spacing or size. | `@custom-variant mobile` / `desktop` in `src/styles.css` |
| **`useLayout()`** | The question a React part asks, "which am I drawing for?", answered afresh when the window crosses the line. | `src/lib/useLayout.ts` |
| **The mirror folders** | What only one layout has lives in a `mobile/` or `desktop/` folder beside what it splits; the two never import each other. | e.g. `src/domain/shopping/components/mobile/`, `…/desktop/` |
| **The frame** | The bars around every page: one frame, whose slots each layout fills with its own bars. | `src/app/components/layout/AppShell.tsx` and `Frame.tsx`, `src/app/mobile/components/`, `src/app/desktop/components/` |
| **Local primitives** | Components the design system lacks or does too little in, built here from its pieces. | `src/components/ui/`, their logic in `src/lib/ui/` |

---

## 3. One line, followed three ways

### Why two experiences and not one stretchy one

Before row 206, garnish had one layout that grew a sidebar from 768px and widened from there. The band between 768 and 1023 pixels, a sidebar eating a quarter of a small screen, kept needing patches (rows 132, 142, 145). Row 206 replaced that with what the owner's other app, expecting, already did: two designs and one line, with no tablet layout. An iPad held upright gets a phone's layout stretched to a centred column; an iPad turned sideways (1180px or more) gets a desktop's. A third, tablet layout was rejected because everything would then be built three times.

Each experience still flows within itself. A phone's layout between 640 and 1023px uses Tailwind's `sm:` to hold its content in a centred column, and a desktop's uses `xl:` and `2xl:` and container queries to add columns as it widens (row 207: "a desktop's width goes on more columns, not longer lines").

### ① The boot script

This is the whole of it, as the root route puts it in the page head:

```js
try{var l=matchMedia("(min-width: 64rem)"),s=function(){document.documentElement.dataset.layout=l.matches?"desktop":"mobile"};s();l.addEventListener("change",s)}catch(e){}
```

It asks the browser whether the window is at least 64rem wide, writes the answer onto the `<html>` element as `data-layout`, and keeps it current as the window is resized. Because it runs from the head, before the body is parsed, the attribute is in place before anything is painted. The theme's script sits beside it for the same reason ([look.md](look.md#3-theme-dark-mode-and-fonts)).

### ② The variants: same parts, different spacing

`src/styles.css` defines two custom Tailwind variants that read that attribute:

```css
@custom-variant mobile {
  &:where([data-layout="mobile"] *) { @slot; }
  @media print { @slot; }            /* a printed page is a phone's width */
}
@custom-variant desktop {
  @media not print {
    &:where([data-layout="desktop"] *) { @slot; }
  }
}
```

So `p-4 desktop:p-6` means "padding 4, or 6 on a desktop". This is what `Page` (`src/components/Page.tsx`), the container every page sits in, does. The variants are for adjusting one structure. They are used in about thirty source files, mostly for padding, gaps and the odd grid (`desktop:grid-cols-2`, `mobile:hidden`).

Two details follow from how they are built. Printing always counts as a phone, whatever screen it is printed from, so a printed recipe is one column. And because a variant is an attribute selector, it outranks a bare breakpoint on the same property; a width inside one layout is therefore stacked after it: `desktop:xl:table-cell`.

**There is no `md:` or `lg:`.** Tailwind's own breakpoints would introduce a third width neither layout was designed for. `test/app/layout.test.ts` reads every `.ts`, `.tsx` and `.css` file under `src/` and fails if it finds one (it leaves container queries such as `@md:` and token names such as `--radius-md:` alone).

### ③ `useLayout()`: different parts

Where the two layouts differ in *what is there*, a part asks `useLayout()` and draws one thing:

```ts
export function useLayout(): Layout {
  const fixed = useContext(LayoutContext);
  const followed = useSyncExternalStore(follow, layoutNow, () => "mobile" as const);
  return fixed ?? followed;
}
```

In plain words: it listens to the same media query as the boot script, returns `"mobile"` or `"desktop"`, and makes the part re-render when the window crosses the line. On the server, where there is no window, the answer is `"mobile"`. `LayoutContext` lets a test fix the answer, so a test with no window can still draw a desktop's markup.

The rule (row 206) is **never draw both and hide one**. Drawing both with CSS hiding one would mount the hidden one too: its effects would run, its data would be fetched, its timers would tick, and its controls might still be reached by a screen reader. About twenty source files ask `useLayout()`.

### The mirror rule

What only a phone has goes in a `mobile/` folder, what only a desktop has in a `desktop/` folder, each beside the shared part that chooses between them. What both use stays outside both. The same test checks every relative import and fails if a `mobile/` file imports a `desktop/` one or the other way round. That keeps a change to one layout from quietly changing the other.

---

## 4. One page drawn both ways: the shopping list

The shopping list is the clearest case, because the two layouts are designed for different jobs (rows 207 and 208): a phone's is for walking round the shop, a desktop's for reading the whole list at once.

### What the two share: everything up to the drawing

The address, the route and the data are the same on both:

```
/shopping
  └─ src/domain/shopping/routes/shopping.ts        the route: path, loader, the page (lazy)
       loader → { items, packs, units }            three server functions in parallel
  └─ src/domain/shopping/pages/ShoppingPage.tsx    the wiring: the writes, the offline queue
  └─ src/domain/shopping/components/ShoppingListView.tsx
       useLayout() === "desktop" ? <ShoppingStoreWalk …/> : <ShoppingList …/>
```

`ShoppingPage` reads the loader's data, sets up the writes (tick, remove, add, clear) and the offline queue, and hands all of it to `ShoppingListView` as props. It never asks which layout it is in. `ShoppingListView` is the only place that does, and it is one line:

```tsx
export function ShoppingListView(props: ShoppingListViewProps) {
  return useLayout() === "desktop" ? <ShoppingStoreWalk {...props} /> : <ShoppingList {...props} />;
}
```

Both components take exactly the same props, `ShoppingListViewProps`, so neither can need data the other lacks. Both are built from the same shared parts beside them: `ShoppingRow` (one line on the list), `AddItemForm` (the box to type a line), `ClearTickedDialog` (the confirm), and the shopping module's pure functions (`groupByAisle`, `shoppingMeals`, `sizesByFood`).

### What differs: the drawing

The phone's `ShoppingList` (`components/mobile/`) is one column for a thumb: the progress at the top, the add box, the dishes as chips that narrow the list to one dish, the aisles with each aisle's name held at the top while you scroll it, big rows, and a bar at the foot saying how many lines are in the trolley, which opens a sheet of them (`TrolleySheet`). The desktop's `ShoppingStoreWalk` (`components/desktop/`) is the whole walk round the shop at once: the aisles in newspaper columns about 250px wide, a trolley column of what is ticked, and a meals key whose dish lights its lines across the aisles rather than hiding the others.

The same two lines, a lemon for a lemon tart and some butter already ticked, rendered under each layout. The outlines below are the landmarks in each render, in order (trimmed to the tags that show structure):

```
phone (6,181 characters)                     desktop (9,317 characters)
─────────────────────────────                ─────────────────────────────
h1 Shopping                                  h1 Shopping
button "All"                    ← a chip     button "Clear the trolley"
button "Lemon tart: 1 to buy"   ← a chip     section "Produce"
section "Produce"                              h2, ul, the lemon's row
  h2, ul, the lemon's row                    aside "In the trolley"         ← a column
button  testid=shopping-trolley-bar ← a bar    h2, ul, the butter's row
                                             aside "Meals"                  ← the key
                                               h2, ul, button "Lemon tart: 1 to buy"

container: max-w-3xl  ("focus" width)        container: max-w-none desktop:px-8 ("full" width)
trolley bar yes, meal chips yes,             trolley bar no, meal chips no,
"Swipe right, or tap…" hint yes              swipe hint no
```

The ticked butter is absent from the phone's render: on a phone a ticked line leaves the aisles for the trolley sheet, which is not open. On the desktop it sits in the trolley column. The phone's page uses `Page width="focus"` (one column read top to bottom); the desktop's uses `Page width="full"`, which lets the page lay itself out to whatever width it has (row 207).

Within the desktop's own layout there is a second, finer width: from 85rem the trolley is a column of its own, under it a button that opens it above the aisles. This is a choice inside one experience, so it follows its own media query (`TROLLEY_COLUMN_MEDIA` in `ShoppingStoreWalk.tsx`) and has nothing to do with the line.

### What a resize does

`useLayout()` follows the window, so dragging a browser window across 1024px swaps the drawing live. This was captured in a happy-dom window starting at a phone's 390px, with two lines for two dishes:

```
390:   meal chips? true  | meals key? false | data-layout: (unset in the test window)
       press the "Roast chicken" chip  →  Butter (for the lemon tart) hidden
1440:  meal chips? false | meals key? true  | Butter shown | data-layout: desktop
390:   chosen chip: "All · 2"                | Butter shown
```

Two things are visible here. The data survives: the lines are props from the loader, so both drawings show the same list. But **what one drawing was doing does not**: the phone's chosen dish was the phone component's own state, the component was replaced by the desktop's, and coming back makes a fresh phone component that opens on All.

One level up, nothing is lost. `AppShell` draws a single frame whose bars change with the layout, and the page sits at the same place in it either way (section 5), so `ShoppingPage` itself stays mounted across the resize: its writes, its offline queue and anything it holds are untouched. What is lost is only what lives inside a part that `useLayout()` swaps, like the chip above. Anything that must outlive that belongs in the page above the split, the address (the search params), the loader, or storage.

### How the tests draw each one

- A node test renders a page under a fixed layout: `renderRoute("/shopping", "desktop")` wraps the router in `LayoutContext` (`test/helpers/routes.tsx`). Left out, it draws a phone's, as the server would.
- A DOM test's window is a phone's (390 × 844, `vite.config.ts`); `atDesktop()` in `test/helpers/layout.ts` resizes it to 1440 for a file and sets `data-layout` as the boot script would. The phone's presses are in `test/domain/shopping/components/ShoppingList.dom.test.tsx`, the desktop's in `ShoppingStoreWalk.dom.test.tsx`.
- e2e runs a phone by default; `e2e/desktop.spec.ts` loads every page at 1440, and each area has `e2e/phone-<area>.spec.ts` and `e2e/desktop-<area>.spec.ts` ([testing.md](../testing.md)).

---

## 5. The frame around every page

### The two layouts

`AppShell` (`src/app/components/layout/AppShell.tsx`) chooses, and its last lines are the choice:

```tsx
if (!hydrated) return <ShellBeforeHydration />;
return (
  <>
    <NavigationProgress />
    <Frame {...(layout === "desktop" ? desktopFrame() : mobileFrame(hideNavRoute))} />
  </>
);
```

There is one `Frame` (`src/app/components/layout/Frame.tsx`), not one per layout. It has slots: something above the page (`top`), beside it (`side`), under it (`foot`), and the classes that set the bar variables. Each layout fills the slots (`desktopFrame()`, `mobileFrame(hideNav)`), and the page's `<Outlet />` sits at the same place in the tree whichever fills them. So when the window crosses the line, React swaps the bars and leaves the page mounted (row 252), with its open sheets and typed text (`test/routes/shell.dom.test.tsx` checks it is the same element after a resize both ways). Two changes still mount the page afresh: going into or out of fullscreen (cooking, below), which draws no frame at all, and the first render after hydration, which replaces the shell (section 7).

- **A phone's** (`mobileFrame` in `src/app/mobile/components/MobileLayout.tsx`): the page, then the tab bar fixed to the foot. The tab bar (`TabBar.tsx`) has seven slots: Home, Plan, Shopping, a raised round brand button bearing garnish's sprig (row 218), Recipes, Library, and an empty slot that keeps the sprig in the middle (row 231). The sprig opens the command sheet, which plans a recipe on a day, adds to the list, opens a recipe or goes to a page. Settings is not on the bar; a phone reaches it from Home's gear or the sprig's sheet (row 208).
- **A desktop's** (`desktopFrame` in `src/app/desktop/components/DesktopLayout.tsx`): the top bar (`TopBar.tsx`: the logo, the five places, the command bar, Settings at the far end), then the page, with the side panel (`RecipePanel`) beside it when a recipe is open in it. A recipe link (`src/components/recipe/RecipeLink.tsx`) asks `useLayout()` too: on a desktop it opens the panel by adding `?panel=…` to the address, so Back closes it; on a phone it goes to the recipe's page.

The list of places is one array, `navItems` in `Nav.tsx`. Both bars read it, so a place added there appears in both, and the tab bar works out the empty slot by itself.

### How much room the bars take

The page must not slide under the bars, and anything stuck to the foot (a save bar, the trolley bar) must sit above the tab bar. Two CSS variables carry the bars' sizes so nothing has to guess:

- `--app-bar` is the tab bar's real height, including the strip for the phone's home indicator: `calc(3.25rem + 1px + max(0.375rem, env(safe-area-inset-bottom)))` (`APP_BAR_HEIGHT` in `TabBar.tsx`). It is `0px` on a desktop and wherever the bar is hidden. A phone's page also pads `--app-bar-rise` (1.25rem) more, because the sprig rises above the bar. The trolley bar's sticky position is built from both: `bottom-[calc(var(--app-bar)+var(--app-bar-rise,0px)+0.75rem)]`.
- `--top-bar` is the desktop's top bar height, `3.5rem` when `data-layout="desktop"` and `0px` otherwise (`src/styles.css`), so what sticks while a desktop page scrolls (the trolley column, for one) sticks under the bar.

### Hiding the bars for a task

Some screens are a task you finish with Save or Cancel, and a tab bar there invites leaving half-way. A route says so in its `staticData` (row 143):

| Route | Static data | Effect |
|---|---|---|
| The editor, Style, the review after cooking, filling next week | `hideNav: true` | The phone's tab bar goes; the desktop's top bar stays. |
| `/recipes/new` | `hideNav: (search) => search.source !== undefined` | The "where is it from?" chooser keeps the bar; the stages after it hide it. |
| The recipe page | `fullscreen: (search) => search.cooking === true` | While cooking, no bars at all on either layout; the page draws its own header line (row 214). |

`AppShell` reads these from every matched route with `useMatches`, so a nested route can set them.

---

## 6. Designed for a hand: sheets and swipes

Row 208 redesigned each phone page for one hand. Three habits run through all of them, and they are worth knowing because they explain shapes that look odd in the code.

**What is pressed most sits in the thumb's half.** Start cooking, the trolley bar, the library's search and the sprig are all at the foot.

**Choices open as sheets from the bottom.** A sheet is a panel that slides up over the page, holds one choice or one small task, and goes away. On a phone garnish uses the design system's `Modal` for these: on a screen narrower than 640px, `Modal` turns itself into a full-width panel anchored to the bottom that slides up. `TrolleySheet`, the plan's add sheet, the library's filters and the command sheet are all `Modal`s. Each adds its own padding to clear the phone's home indicator (`max-sm:pb-[max(1.5rem,env(safe-area-inset-bottom))]` on its last part); section 10 comes back to that. On a desktop, something to do and be done with (an add, a confirm) stays a dialog; a recipe opened to read goes in the side panel instead.

**A sideways drag on a row is a shortcut, never the only way.** `SwipeRow` (`src/components/ui/SwipeRow.tsx`) is a row a finger drags left or right. Its arithmetic is pure and lives in `src/lib/ui/swipeRow.ts`:

- a drag counts only once it has moved 8px, and it is the row's only if it moved more across than down, otherwise it is the page scrolling (`swipeAxis`);
- the row follows the finger only towards a side that has an action (`swipeOffset`);
- let go past 90px and that side's action runs; short of it, the row springs back (`swipeOutcome`).

By convention a drag right does the kind thing (push a plan entry a day, put a shopping line in the trolley) and a drag left removes. Every swiped action is also a button or a menu item on the row, for a mouse, a keyboard and a screen reader, and a drag that moved the row never also counts as a tap. The shopping row adds one thing of its own: a swipe left only reveals a red Delete, which then has to be pressed, so no single gesture removes a line (row 187).

---

## 7. Before the page is the browser's: no flash of the wrong layout

### What the server sends

garnish runs in SPA mode (row 169): for every address, the server sends the same frame with a loading sprig, and the browser draws the page. The service worker keeps one copy of that frame and, offline, answers every address with it. So the frame cannot depend on the address (which page is current, whether the bar is hidden) or on the screen. React on the server cannot know the screen anyway.

So before React has taken over the page, `AppShell` draws `ShellBeforeHydration`, the one place in the app where **both** bars are drawn, each hidden by a variant. Captured from a server render of `/shopping`:

```html
<header class="sticky top-0 z-app-bar flex h-(--top-bar) … mobile:hidden">…the top bar…</header>
<main class="min-w-0 flex-1 pb-(--app-bar)">…the loading sprig…</main>
<nav aria-label="Main" class="fixed inset-x-0 bottom-0 z-app-bar grid grid-cols-7 … desktop:hidden">…the tab bar…</nav>
```

No link carries `aria-current`: until React takes over, the places are plain links with none marked (`PlaceLink` in `Nav.tsx`), because the same copy answers every address. This is the one deliberate exception to "never draw both and hide one", and it is safe because the shell has nothing to run.

### Why there is no flash

The order of events on a cold load:

```
1  head parsed      theme script   → <html data-theme="dark">     (from the saved choice or the OS)
                    layout script  → <html data-layout="desktop"> (from the window's width)
2  first paint      CSS hides the tab bar (desktop:hidden); the top bar and the sprig show
                    in the right colours. Nothing has to be redrawn later.
3  React hydrates   AppShell still draws ShellBeforeHydration: useHydrated() is false
4  next render      useHydrated() is true → AppShell asks useLayout() and the routes,
                    and draws the Frame with a desktop's bars and the page in it
```

`useHydrated()` (`src/lib/useHydrated.ts`) is a three-line hook that is false while React is matching the server's markup and true from the render after. The page itself was never drawn on the server, so `useLayout()`'s server answer (`"mobile"`) is only ever seen by markup that does not ask for it. Because the boot script has already set `data-layout`, step 4 draws the same bar that was already showing: what changes is the page arriving in place of the sprig, and the current place being marked.

The bars in the shell do change in one case: a route that hides the bar or is fullscreen (the editor, a recipe while cooking) shows the bar under the sprig on a cold load and drops it at step 4. That is the price of one cached shell for every address.

---

## 8. What is kept where

| What | Where | Lifetime |
|---|---|---|
| Which layout this screen gets | Nowhere: read from the window's width every time (`data-layout`, `useLayout()`) | Changes as the window is resized |
| The recipe list's grid or list view | `localStorage["garnish.viewMode"]`; unset, a phone shows a list and a desktop a grid (`defaultViewMode`, checked against the same 64rem line) | This device |
| Structured or merged ingredients | `localStorage["garnish.ingredientMode"]` | This device |
| The recipe open in a desktop's side panel | The address (`?panel=…`, the root route's search) | The history entry; Back closes it |
| A phone's chosen dish on the shopping list | The phone component's own state | Until the component unmounts, a resize across the line included, since `useLayout()` swaps it for the desktop's |
| An open sheet, typed text in a page | The page's own state | Until the page unmounts; a resize across the line keeps it, going into or out of cooking does not |

All the storage reads are wrapped so a blocked or full storage falls back to the defaults ([reference › Frontend](../reference/frontend.md), Client stores).

---

## 9. What can go wrong

- **A part draws both layouts and hides one with CSS.** It works on screen, but the hidden half mounts, runs its effects and may fetch. The tests cannot catch this in general; review has to. The phone's recipe tabs are a deliberate exception of a different kind: both tabs are drawn and the other hidden so that a printout has the whole recipe.
- **Someone writes `md:` or `lg:`.** `test/app/layout.test.ts` fails, naming the file and the class.
- **A `mobile/` file imports from `desktop/`.** The same test fails, naming the import.
- **The address or the screen is read in the frame before hydration.** The shell would then differ by address, and offline the single cached copy would show the wrong thing on every page except `/`. Anything the frame decides from the address waits for `useHydrated()`; `e2e/offline.spec.ts` and `e2e/typing.spec.ts` hold this (row 169).
- **The layout flashes.** If the boot script were removed or failed, the first paint would show both bars, since neither variant would match, until React ran. It is wrapped in `try`, so a failure leaves the attribute unset rather than throwing.
- **State lost on a resize.** Crossing the line keeps the page mounted, but a part that `useLayout()` swaps is replaced, so what it held goes: the chosen chip captured in section 4, or an open menu inside the phone's list. Starting or leaving cooking remounts the whole page, since cooking draws no frame. This rarely matters on real devices, since a phone never crosses the line and an iPad does only when turned.
- **Something stuck to the foot hides under the tab bar.** It should position itself from `--app-bar` (and `--app-bar-rise` for the sprig), never from a hard-coded height.

---

## 10. Limits, and where the design system makes it weaker

### Limits

- **No tablet layout**, by choice (row 206). An iPad held upright gets a phone's layout in a centred column, which uses the width poorly.
- **The mockups predate the latest changes.** `docs/mockups/desktop.html` ("Garnish · concepts", a Desktop/Phone switch at the top) is the design source for rows 207 and 208, but it still shows four places, no Library, and a + where the sprig now is. Each desktop and phone page in the reference cites its half of it.
- **Two answers for "is this a desktop" exist in the design system and in garnish.** The design system's own `useDeviceFormFactor` hook has three tiers (mobile under 640, tablet to 1023, desktop from 1024) and assumes a desktop on the server. garnish does not use it, since it has two tiers and assumes a phone on the server.

### Where the design system causes a weaker look, and what would change in it

The owner wants to know where `@sixthshift/design-system` is itself the cause. These four are visible from the layout code; the two about colour are in [look.md](look.md#5-what-can-go-wrong-and-where-the-design-system-makes-it-weaker).

1. **A `Modal` becomes a bottom sheet at 640px, not at the app's line.** The switch is hard-coded in the design system as `max-sm:` classes. garnish's phone layout runs to 1023px, so on an iPad held upright, and in any window between 640 and 1023px, the sheets that row 208 says rise from the bottom appear as centred dialogs instead. *In the design system:* let the consumer choose when a modal is a sheet: a `presentation="sheet" | "dialog"` prop, or a variant name the theme defines (garnish would point it at `mobile:`).
2. **A bottom sheet does not clear the phone's home indicator by itself.** Every garnish bottom sheet adds `max-sm:pb-[max(…,env(safe-area-inset-bottom))]` to its last part, in nine files. *In the design system:* `ModalFooter`, or the last child of a modal shown as a sheet, should pad for `env(safe-area-inset-bottom)` itself.
3. **Two kinds of sheet move differently on a phone.** The design system's `Sheet` is a side drawer that slides in from the right and fills a phone's screen; its `Modal` slides up from the bottom. garnish uses `Sheet` for edit forms (`EditSheet`, `MadeThisSheet`, the restore and food sheets) and `Modal` for choices, so on a phone some panels come from the right as full pages and others rise from the bottom. *In the design system:* give `Sheet` a `side="bottom"` (or let it fall back to the modal's bottom sheet on a narrow screen), so an app can make every phone sheet rise the same way.
4. **The two-layout machinery lives in each app.** `DESKTOP_MEDIA`, the boot script, `useLayout`, `LayoutContext` and the `mobile:`/`desktop:` variants are copied from expecting into garnish. *In the design system:* ship them (a `layout` subpath with the hook, the boot script and the variants, the line configurable), and retire or align `useDeviceFormFactor`, so both apps share one tested copy and the design system's own components could follow the same line.

---

## 11. Map of the code

```
src/lib/layout.ts                        the line (DESKTOP_MEDIA), layoutNow, followMedia, the boot script
src/lib/useLayout.ts                     useLayout() and LayoutContext
src/lib/useHydrated.ts                   false until React owns the page
src/styles.css                           the mobile:/desktop: variants, --top-bar, print
src/routes/root.tsx                      the head: viewport, the layout boot script
src/app/pages/Document.tsx               <html suppressHydrationWarning>, theme-color metas, the body's colours
src/app/pages/Root.tsx                   the toast stack and the last-resort error boundary around AppShell
src/app/components/layout/AppShell.tsx   the shell before hydration, then the Frame with a phone's or a desktop's
                                         parts; hideNav, fullscreen, the guarded theme bootstrap
src/app/components/layout/Frame.tsx      the one frame: top, side and foot slots around the page's outlet
src/app/components/layout/Nav.tsx        navItems (the places), PlaceLink, the desktop's Nav
src/app/mobile/components/               MobileLayout (mobileFrame), TabBar (APP_BAR_HEIGHT, the sprig), command/CommandSheet
src/app/desktop/components/              DesktopLayout (desktopFrame), TopBar, command/CommandBar, panel/RecipePanel
src/components/Page.tsx                  Page (page | focus | full widths) and PageHeader
src/components/ui/                       local primitives: SwipeRow, Menu, SaveBar, DataTable, EditSheet, …
src/lib/ui/                              their pure logic: swipeRow.ts, menu.ts, dataTable.ts, …
src/lib/prefs.ts                         per-device preferences: view mode (its default from the line)

src/domain/shopping/routes/shopping.ts               the worked example: one route, one loader
src/domain/shopping/pages/ShoppingPage.tsx           the writes and the offline queue
src/domain/shopping/components/ShoppingListView.tsx  useLayout() chooses
src/domain/shopping/components/mobile/               ShoppingList, MealChips, TrolleySheet
src/domain/shopping/components/desktop/              ShoppingStoreWalk
src/domain/shopping/components/ShoppingRow.tsx       shared by both

test/app/layout.test.ts                  the line, the boot script, no md:/lg:, no mobile↔desktop imports
test/helpers/layout.ts                   resizeTo, atDesktop for DOM tests
test/helpers/routes.tsx                  renderRoute(path, layout)
test/routes/shell.dom.test.tsx           the shell: a resize swaps the bars and keeps the page mounted
docs/mockups/desktop.html                the design source for rows 207 and 208
```
