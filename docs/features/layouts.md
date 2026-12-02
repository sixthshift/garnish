# How garnish draws itself on a phone and on a desktop

A walkthrough of how garnish decides what a screen looks like: why a phone and a desktop get two different apps from the same code, how one page is drawn both ways, how the frame around every page is put together, and where the look itself comes from (the design system, the theme, the fonts). It is written for someone who has to read, change or judge the screens without reading the code first. [reference › Frontend](../reference/frontend.md) (its Adaptive bullet) is the reference, page by page; [decisions.md](../decisions.md) rows 206, 207 and 208 record why it was built this way; the six visual rules (surfaces, cards, density, measure, colour, phone-first) are in [design-language.md](../design-language.md) and are not repeated here. How a page is loaded and kept offline is [runtime.md](runtime.md); this page picks up where its section 7 stops.

Each section describes the idea in plain words first and then names the code. The rendered markup and the resize below were captured from a scratch vitest run over the real components (`renderToString` under each layout, and a happy-dom window resized across the line), with long output cut short.

---

## 1. The idea in one paragraph

garnish is used in two different ways: standing in a shop or at the stove with a phone in one hand, and sitting at a laptop planning the week. Rather than one layout stretched to fit both, garnish has **two experiences** split at one width, 64rem (1024 pixels). Narrower than that is a **phone's**: a tab bar at the bottom under the thumb, one thing at a time, choices that rise from the bottom as sheets. As wide or wider is a **desktop's**: a bar along the top, things side by side, a side panel for a recipe. Both draw the same pages from the same data; only the arrangement differs. Where the two differ in *what is on the screen*, the code picks one arrangement and draws only that one. Where they differ only in *spacing or size*, a pair of CSS switches (`mobile:` and `desktop:`) adjusts the same markup. The look on top of both (colours, type, buttons, dialogs) comes from the owner's own design system, `@sixthshift/design-system`, re-skinned by a garnish theme.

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

   ┌──────────────── AppShell (the frame) ─────────────────┐
   │  phone:   MobileLayout  = page + TabBar at the foot   │
   │  desktop: DesktopLayout = TopBar + page + side panel  │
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
| **The frame** | The bars around every page. | `src/app/components/layout/AppShell.tsx`, `src/app/mobile/components/`, `src/app/desktop/components/` |
| **The design system** | The owner's component library: buttons, dialogs, inputs, the tokens for colour and spacing. | `@sixthshift/design-system/<part>` |
| **The theme** | garnish's own colours and fonts laid over the design system. | `src/styles/theme.css` |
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

It asks the browser whether the window is at least 64rem wide, writes the answer onto the `<html>` element as `data-layout`, and keeps it current as the window is resized. Because it runs from the head, before the body is parsed, the attribute is in place before anything is painted. The theme's script sits beside it for the same reason (section 9).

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

Two things are visible here. The data survives: the lines are props from the loader, so both drawings show the same list. But **what one drawing was doing does not**: the phone's chosen dish was the phone component's own state, the component was replaced by the desktop's, and coming back makes a fresh phone component that opens on All. The same holds one level up: `AppShell` swaps `MobileLayout` for `DesktopLayout`, so the page inside is mounted again. Anything that must outlive a resize belongs in the address (the search params), the loader, or storage, and the shopping list's offline queue is in storage for that reason, among others.

### How the tests draw each one

- A node test renders a page under a fixed layout: `renderRoute("/shopping", "desktop")` wraps the router in `LayoutContext` (`test/helpers/routes.tsx`). Left out, it draws a phone's, as the server would.
- A DOM test's window is a phone's (390 × 844, `vite.config.ts`); `atDesktop()` in `test/helpers/layout.ts` resizes it to 1440 for a file and sets `data-layout` as the boot script would. The phone's presses are in `test/domain/shopping/components/ShoppingList.dom.test.tsx`, the desktop's in `ShoppingStoreWalk.dom.test.tsx`.
- e2e runs a phone by default; `e2e/desktop.spec.ts` loads every page at 1440, and each area has `e2e/phone-<area>.spec.ts` and `e2e/desktop-<area>.spec.ts` ([testing.md](../testing.md)).

---

## 5. The frame around every page

### The two layouts

`AppShell` (`src/app/components/layout/AppShell.tsx`) is the frame, and its last lines are the choice:

```tsx
if (!hydrated) return <ShellBeforeHydration />;
return (
  <>
    <NavigationProgress />
    {layout === "desktop" ? <DesktopLayout /> : <MobileLayout hideNav={hideNavRoute} />}
  </>
);
```

- **A phone's** (`src/app/mobile/components/MobileLayout.tsx`): the page, then the tab bar fixed to the foot. The tab bar (`TabBar.tsx`) has seven slots: Home, Plan, Shopping, a raised round brand button bearing garnish's sprig (row 218), Recipes, Library, and an empty slot that keeps the sprig in the middle (row 231). The sprig opens the command sheet, which plans a recipe on a day, adds to the list, opens a recipe or goes to a page. Settings is not on the bar; a phone reaches it from Home's gear or the sprig's sheet (row 208).
- **A desktop's** (`src/app/desktop/components/DesktopLayout.tsx`): the top bar (`TopBar.tsx`: the logo, the five places, the command bar, Settings at the far end), then the page, with the side panel (`RecipePanel`) beside it when a recipe is open in it. A recipe link (`src/components/recipe/RecipeLink.tsx`) asks `useLayout()` too: on a desktop it opens the panel by adding `?panel=…` to the address, so Back closes it; on a phone it goes to the recipe's page.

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

**Choices open as sheets from the bottom.** A sheet is a panel that slides up over the page, holds one choice or one small task, and goes away. On a phone garnish uses the design system's `Modal` for these: on a screen narrower than 640px, `Modal` turns itself into a full-width panel anchored to the bottom that slides up. `TrolleySheet`, the plan's add sheet, the library's filters and the command sheet are all `Modal`s. Each adds its own padding to clear the phone's home indicator (`max-sm:pb-[max(1.5rem,env(safe-area-inset-bottom))]` on its last part); section 12 comes back to that. On a desktop, something to do and be done with (an add, a confirm) stays a dialog; a recipe opened to read goes in the side panel instead.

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
                    and draws DesktopLayout with the page in it
```

`useHydrated()` (`src/lib/useHydrated.ts`) is a three-line hook that is false while React is matching the server's markup and true from the render after. The page itself was never drawn on the server, so `useLayout()`'s server answer (`"mobile"`) is only ever seen by markup that does not ask for it. Because the boot script has already set `data-layout`, step 4 draws the same bar that was already showing: what changes is the page arriving in place of the sprig, and the current place being marked.

The bars in the shell do change in one case: a route that hides the bar or is fullscreen (the editor, a recipe while cooking) shows the bar under the sprig on a cold load and drops it at step 4. That is the price of one cached shell for every address.

---

## 8. The design system

### What it is

`@sixthshift/design-system` (0.11.0) is the owner's own component library. It is shadcn-style React components styled with Tailwind 4 classes, with Floating UI for positioning and CVA for variants. It provides:

- **primitives**: `button`, `input`, `textarea`, `select`, `checkbox`, `switch`, `toggle-group`, `tabs`, `badge`, `tag-chip`, `progress-bar`, `spinner`, `steps`, and typography (`heading`, `muted`, `section-title`, `caption`);
- **containers and overlays**: `card`, `modal`, `sheet`, `popover`, `tooltip`, and `overlay` (the toast stack);
- **plumbing**: `error-boundary`, `empty-boundary`, `hooks` (among them `bootstrapTheme` and `useTheme`), `utils` (`cn`, which merges class names so a later one wins);
- **the token pipeline**: a theme CSS file (`themes/linen.css`) that replaces Tailwind's palette with semantic tokens such as `--bg-subtle`, `--fg-normal`, `--bg-brand`.

It ships about seventy subpaths; garnish uses about thirty-five. `button`, `utils` and `muted` are the most used, each imported in eighty files or more.

### Subpath imports only

Every component is imported from its own path:

```ts
import { Button } from "@sixthshift/design-system/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@sixthshift/design-system/modal";
```

The package has no root export at all, so `import { Button } from "@sixthshift/design-system"` does not resolve. Each subpath is bundled on its own, so using a button does not pull in the date picker.

### How it is wired into the CSS

`src/styles.css` starts:

```css
@import "tailwindcss";
@import "@sixthshift/design-system/themes/linen.css";
@source "../node_modules/@sixthshift/design-system";
@import "./styles/theme.css";
```

The design system ships no stylesheet of its own: its components are Tailwind classes, so the `@source` line tells Tailwind to read the package's files and generate the classes they use. `linen.css` supplies the tokens; garnish's `theme.css` comes after it and repoints them (section 9).

### When the design system does not have it

The rule (CLAUDE.md) is to check the design system's exports before writing any UI element, and to build what is missing locally **from its pieces**, so a local component looks like it belongs. Where things go:

| Where | What | Examples |
|---|---|---|
| `src/components/ui/` | Generic primitives garnish built, shared by unrelated sections | `SwipeRow`, `Menu` (a WAI-ARIA menu button, row 148), `ReorderList`, `SaveBar`, `ConfirmDialog`, `EditSheet`, `DataTable`, `NumberStepper`, `Markdown`, `Rating`, `Disclosure` |
| `src/lib/ui/` | The logic behind those primitives, pure and without React drawing, so it can be tested on its own | `swipeRow.ts`, `menu.ts`, `reorder.ts`, `dataTable.ts`, `keys.ts`, `scrollClearance.ts` |
| `src/components/` (outside `ui/`) | Parts several sections or the shell share | `Page`, `recipe/RecipeLink`, `shopping/AddToShoppingSheet` |
| a section's `components/` | Parts only that section uses | `domain/shopping/components/ShoppingRow` |

A local primitive is made of design-system parts: `ConfirmDialog` is the design system's `Modal` with its `Button`s; `EditSheet` is its `Sheet` with its `FormField`, `Input` and `Select`; `SwipeRow` uses only its `cn`. Three local components duplicate ones the design system also ships, `DataTable`, `NumberStepper` and `Markdown`, because the design system's versions do less than garnish needs (row 180; design-language.md, Known divergences): the table lacks row selection, search across a row's other names and a virtual list, and the stepper takes only whole numbers where garnish wants 1.5 servings.

---

## 9. Theme, dark mode and fonts

### Colours: three tiers, one file

The design system's colours come in three tiers: a **palette** (scales of named colours), **semantic tokens** that say what a colour is for (`--bg-subtle` is the page, `--bg-normal` a card, `--bg-brand` the primary action), and **component tokens** (`--button-bg`). Components use only the semantic and component tiers. garnish's `src/styles/theme.css` re-skins the app by changing what the semantic tokens point at:

- it declares two palette scales of its own, **teal** for the brand (`#2c666c` in light, `#4ba5a9` in dark; row 140) and **earth**, a warm paper, for the neutrals, because the design system's current Linen theme no longer ships them;
- it points every semantic token at those scales, once for light and once for dark;
- it overrides five component tokens where the design system's choice looked wrong in garnish (section 12).

The file is deliberately left outside any CSS layer. The design system's rules are in layers, and in CSS any rule outside a layer beats any rule inside one, so garnish's theme wins without `!important`.

### Light, dark, or the system's

The choice is per device: Light, Dark or System, in Settings › Appearance (`ThemeToggle`). It is stored in `localStorage` under the key `theme`, the design system's own key and format, so the design system and garnish read the same value (`prefs.theme` in `src/lib/prefs.ts`). The colours switch on one attribute, `<html data-theme="light|dark">`: `theme.css` has a block for `:root[data-theme="light"]` (and for no attribute at all) and one for `:root[data-theme="dark"]`.

Three pieces keep that attribute right:

1. **The inline script** in the root route's head (`themeScript` in `src/routes/root.tsx`, row 155) reads the saved choice before the body is parsed and sets `data-theme`, resolving System from the OS's `prefers-color-scheme`. Without it a dark-mode phone would paint the shell light and then flip. The server cannot know the choice, so `<html>` carries `suppressHydrationWarning` for its own attributes.
2. **`bootstrapTheme()`**, from the design system's hooks, runs once in `AppShell`'s effect. From then on it follows changes: the OS switching to dark while System is chosen, or the choice being changed in another tab.
3. **The toggle** writes the choice twice on purpose: through garnish's preference (so `usePref` readers update) and through the design system's `setTheme` (so the page repaints at once).

In dark mode the page is the darkest surface and a card sits half a step lighter (`earth-925`, row 139), as in the real world a raised surface catches more light. The browser's own chrome colour (`theme-color`) is set twice in `Document.tsx`, once per scheme, and in the web manifest, as literal hex, because neither can read CSS.

### Fonts

Four typefaces, all self-hosted through fontsource packages imported at the top of `theme.css`, so nothing is fetched from a font service and they work offline:

- **Inter** for the interface;
- **Fraunces**, a warm serif, for page and recipe titles: every `h1` and nothing below it (row 152);
- **Source Serif 4** for long reading, the library's articles (row 237);
- **JetBrains Mono** for the JSON editor.

Where each is used, and why, is in [design-language.md › Typography](../design-language.md#typography).

---

## 10. What is kept where

| What | Where | Lifetime |
|---|---|---|
| Which layout this screen gets | Nowhere: read from the window's width every time (`data-layout`, `useLayout()`) | Changes as the window is resized |
| Light, dark or system | `localStorage["theme"]` | This device, until changed |
| The recipe list's grid or list view | `localStorage["garnish.viewMode"]`; unset, a phone shows a list and a desktop a grid (`defaultViewMode`, checked against the same 64rem line) | This device |
| Structured or merged ingredients | `localStorage["garnish.ingredientMode"]` | This device |
| The recipe open in a desktop's side panel | The address (`?panel=…`, the root route's search) | The history entry; Back closes it |
| A phone's chosen dish on the shopping list, an open sheet | The component's own state | Until the component unmounts, a resize across the line included |

All the storage reads are wrapped so a blocked or full storage falls back to the defaults ([reference › Frontend](../reference/frontend.md), Client stores).

---

## 11. What can go wrong

- **A part draws both layouts and hides one with CSS.** It works on screen, but the hidden half mounts, runs its effects and may fetch. The tests cannot catch this in general; review has to. The phone's recipe tabs are a deliberate exception of a different kind: both tabs are drawn and the other hidden so that a printout has the whole recipe.
- **Someone writes `md:` or `lg:`.** `test/app/layout.test.ts` fails, naming the file and the class.
- **A `mobile/` file imports from `desktop/`.** The same test fails, naming the import.
- **The address or the screen is read in the frame before hydration.** The shell would then differ by address, and offline the single cached copy would show the wrong thing on every page except `/`. Anything the frame decides from the address waits for `useHydrated()`; `e2e/offline.spec.ts` and `e2e/typing.spec.ts` hold this (row 169).
- **The theme or layout flashes.** If either head script were removed or failed, the first paint would use the defaults (light, and both bars visible, since neither variant would match) until React ran. Both scripts are wrapped in `try`, so a blocked `localStorage` leaves `data-theme` unset for the first paint, which the theme reads as light, rather than an error.
- **State lost on a resize.** As captured in section 4, crossing the line remounts the page. A desktop user dragging a window narrower loses an open menu, a chosen chip, typed text in a field that is not saved anywhere. This rarely matters on real devices, since a phone never crosses the line and an iPad does only when turned.
- **Something stuck to the foot hides under the tab bar.** It should position itself from `--app-bar` (and `--app-bar-rise` for the sprig), never from a hard-coded height.

---

## 12. Limits, and where the design system makes it weaker

### Limits

- **No tablet layout**, by choice (row 206). An iPad held upright gets a phone's layout in a centred column, which uses the width poorly.
- **The mockups predate the latest changes.** `docs/mockups/desktop.html` ("Garnish · concepts", a Desktop/Phone switch at the top) is the design source for rows 207 and 208, but it still shows four places, no Library, and a + where the sprig now is. Each desktop and phone page in the reference cites its half of it.
- **Two answers for "is this a desktop" exist in the design system and in garnish.** The design system's own `useDeviceFormFactor` hook has three tiers (mobile under 640, tablet to 1023, desktop from 1024) and assumes a desktop on the server. garnish does not use it, since it has two tiers and assumes a phone on the server.

### Where the design system causes a weaker look, and what would change in it

The owner wants to know where `@sixthshift/design-system` is itself the cause. These are visible from the layout code:

1. **A `Modal` becomes a bottom sheet at 640px, not at the app's line.** The switch is hard-coded in the design system as `max-sm:` classes. garnish's phone layout runs to 1023px, so on an iPad held upright, and in any window between 640 and 1023px, the sheets that row 208 says rise from the bottom appear as centred dialogs instead. *In the design system:* let the consumer choose when a modal is a sheet: a `presentation="sheet" | "dialog"` prop, or a variant name the theme defines (garnish would point it at `mobile:`).
2. **A bottom sheet does not clear the phone's home indicator by itself.** Every garnish bottom sheet adds `max-sm:pb-[max(…,env(safe-area-inset-bottom))]` to its last part, in nine files. *In the design system:* `ModalFooter`, or the last child of a modal shown as a sheet, should pad for `env(safe-area-inset-bottom)` itself.
3. **Two kinds of sheet move differently on a phone.** The design system's `Sheet` is a side drawer that slides in from the right and fills a phone's screen; its `Modal` slides up from the bottom. garnish uses `Sheet` for edit forms (`EditSheet`, `MadeThisSheet`, the restore and food sheets) and `Modal` for choices, so on a phone some panels come from the right as full pages and others rise from the bottom. *In the design system:* give `Sheet` a `side="bottom"` (or let it fall back to the modal's bottom sheet on a narrow screen), so an app can make every phone sheet rise the same way.
4. **Five component colours had to be overridden** (the end of `theme.css`), each because a token pointed at a surface that is the page itself or at the brand: the off `Switch`'s track and the neutral soft `Badge`'s fill were `--bg-subtle`, the page colour, so they vanished on the page; the selected `Tab` was brand, against the one-selected-look rule; the `ProgressBar`'s track was `--bg-strong`, so in dark the part still to buy was the brightest thing on the shopping page; and a disabled brand `Button` went to a muddy half-opacity teal. *In the design system:* point these at a step one past the page (`--bg-subtle-pressed`) by default, and give a disabled primary button a neutral fill rather than opacity.
5. **The palette garnish's tokens name is no longer shipped.** Linen 0.6.0 dropped the teal (shipped as `emerald`) and the earth scales, so `theme.css` redeclares both. That is fine for a re-skin, but it means the theme carries its own palette and must be kept by hand.
6. **The two-layout machinery lives in each app.** `DESKTOP_MEDIA`, the boot script, `useLayout`, `LayoutContext` and the `mobile:`/`desktop:` variants are copied from expecting into garnish. *In the design system:* ship them (a `layout` subpath with the hook, the boot script and the variants, the line configurable), and retire or align `useDeviceFormFactor`, so both apps share one tested copy and the design system's own components could follow the same line.

---

## 13. Map of the code

```
src/lib/layout.ts                        the line (DESKTOP_MEDIA), layoutNow, followMedia, the boot script
src/lib/useLayout.ts                     useLayout() and LayoutContext
src/lib/useHydrated.ts                   false until React owns the page
src/styles.css                           the design system's theme import, the mobile:/desktop: variants, --top-bar, print
src/styles/theme.css                     garnish's palette, semantic tokens (light, dark), fonts, the five overrides
src/routes/root.tsx                      the head: viewport, the theme script, the layout boot script
src/app/pages/Document.tsx               <html suppressHydrationWarning>, theme-color metas, the body's colours
src/app/pages/Root.tsx                   the toast stack and the last-resort error boundary around AppShell
src/app/components/layout/AppShell.tsx   the frame: the shell before hydration, then a phone's or a desktop's;
                                         hideNav and fullscreen; bootstrapTheme
src/app/components/layout/Nav.tsx        navItems (the places), PlaceLink, the desktop's Nav
src/app/mobile/components/               MobileLayout, TabBar (APP_BAR_HEIGHT, the sprig), command/CommandSheet
src/app/desktop/components/              DesktopLayout, TopBar, command/CommandBar, panel/RecipePanel
src/components/Page.tsx                  Page (page | focus | full widths) and PageHeader
src/components/ui/                       local primitives: SwipeRow, Menu, SaveBar, DataTable, EditSheet, …
src/lib/ui/                              their pure logic: swipeRow.ts, menu.ts, dataTable.ts, …
src/lib/prefs.ts                         per-device preferences: theme, view mode, ingredient mode
src/app/features/settings/components/ThemeToggle.tsx   Light / Dark / System

src/domain/shopping/routes/shopping.ts               the worked example: one route, one loader
src/domain/shopping/pages/ShoppingPage.tsx           the writes and the offline queue
src/domain/shopping/components/ShoppingListView.tsx  useLayout() chooses
src/domain/shopping/components/mobile/               ShoppingList, MealChips, TrolleySheet
src/domain/shopping/components/desktop/              ShoppingStoreWalk
src/domain/shopping/components/ShoppingRow.tsx       shared by both

test/app/layout.test.ts                  the line, the boot script, no md:/lg:, no mobile↔desktop imports
test/helpers/layout.ts                   resizeTo, atDesktop for DOM tests
test/helpers/routes.tsx                  renderRoute(path, layout)
docs/mockups/desktop.html                the design source for rows 207 and 208
```
