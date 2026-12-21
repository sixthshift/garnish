# One app, two layouts

A phone and a desktop get two different layouts of Garnish, split at one width, 64rem (1024px). Drag a browser window across that width and the bars swap while the page stays where it was. A piece of the page that each layout draws its own way is replaced, though, and forgets what you'd done in it. On a phone's shopping list you can pick a dish from the chips at the top. Widen the window past the line and the desktop's list takes over; narrow it again and the chips are back on **All**.

Garnish is used in two ways: standing in a shop or at the stove with a phone in one hand, and sitting at a laptop planning the week. Narrower than the line is a **phone's** layout: a tab bar at the bottom under the thumb, one thing at a time, choices that rise from the bottom as sheets. At the line or wider is a **desktop's**: a bar along the top, things side by side, a side panel for a recipe. There is no tablet layout. An iPad held upright gets a phone's layout in a centred column, and turned sideways it gets a desktop's. Both draw the same pages from the same data. Only the arrangement differs.

In what follows, a **part** means one React component and what it draws: a button, a list, a whole page. The exact names, sizes and page-by-page differences are in [reference › Adaptive](../reference/adaptive.md).

## How does a page know which layout it is in?

One width, 64rem, is read three ways: by a small script in the page head before anything is painted, so the first paint already shows the right bar; by CSS, through the `mobile:` and `desktop:` variants, for the same markup spaced or sized differently; and by React, through `useLayout()`, where the two layouts differ in what is on the screen. The exact names are in [reference › Adaptive › How the layout is known](../reference/adaptive.md#how-the-layout-is-known).

Tailwind's own `md:` and `lg:` breakpoints are not used. They would add a third width that neither layout was designed for. Before the split, one stretched layout with a sidebar from 768px kept needing patches for columns starved between 768 and 1023px. A tablet layout of its own was turned down because everything would have to be built three times.

## Why never draw both and hide one?

The simple way to make a part differ between layouts is to draw both versions and hide one with CSS. Garnish doesn't do it. The hidden version is still mounted: its effects run, its data is fetched, its timers tick, and a screen reader may still reach its controls. So where the structure differs, the part asks `useLayout()` and draws one.

There are two deliberate exceptions. Before React takes over the page, the frame the server sends draws both bars, each hidden by its variant. That frame is the same for every address and screen, and it has nothing to run ([How Garnish runs](runtime.md#what-does-the-server-send-when-you-open-the-shopping-list) explains why). The phone's recipe page draws both its Ingredients and Method tabs and hides the one not chosen, so a printout has the whole recipe.

What only one layout has lives in a `mobile/` or `desktop/` folder beside the part that chooses between them, and neither folder imports the other. A change to one layout then can't quietly change the other.

## The shopping list, drawn both ways

The shopping list shows the split most clearly, because the two layouts are designed for different jobs. A phone's is for walking round the shop, and a desktop's is for reading the whole list at once.

Everything up to the drawing is shared. `/shopping` has one route and one loader, which reads the lines, the foods' pack sizes and the units. `ShoppingPage` sets up the writes (tick, remove, add, clear) and the offline queue, and hands everything to `ShoppingListView`. That is the only place that asks about the layout, and it is one line:

```tsx
return useLayout() === "desktop" ? <ShoppingStoreWalk {...props} /> : <ShoppingList {...props} />;
```

Both take exactly the same props, so neither can need data the other lacks. Both are built from the same shared parts (`ShoppingRow`, `AddItemForm`, `ClearTickedDialog`) and the shopping module's pure functions.

Take a list with a lemon for a lemon tart, butter for a roast chicken, and the butter already ticked.

| | A phone (`components/mobile/ShoppingList`) | A desktop (`components/desktop/ShoppingStoreWalk`) |
|---|---|---|
| The page | One column read top to bottom (`Page width="focus"`) | Laid out to whatever width it has (`Page width="full"`) |
| The aisles | One under another, each aisle's name held at the top while you scroll it | Newspaper columns about 250px wide |
| The ticked butter | Gone from the aisles. A bar at the foot says one line is in the trolley and opens a sheet of them | In a trolley column beside the aisles, from 85rem. Narrower than that, a button opens it above the aisles |
| The two dishes | Chips at the top: **All**, **Lemon tart**, **Roast chicken**. Pressing one narrows the list to that dish's lines | A meals key beside the aisles. Pointing at a dish lights its lines and leaves the others in place, and pressing it keeps them lit |

The 85rem trolley column is a choice inside the desktop layout, with its own media query. It has nothing to do with the line.

## What does a resize keep?

Each layout fills the same frame with its own bars: a phone's tab bar at the foot, or a desktop's top bar and side panel. The page sits at the same place in the frame either way, so crossing the line swaps the bars and leaves the page mounted. Any page keeps an open sheet or typed text. When each layout wrapped the page in its own frame, turning a tablet or dragging a window edge threw away a half-typed recipe and closed whatever sheet was open.

A part that `useLayout()` swaps is a different matter. On a phone at 390px, press the **Roast chicken** chip, and the list narrows to the butter. Widen the window past 1024px. The phone's list is replaced by the desktop's, which has no chips and shows every line. Narrow it again. A fresh phone list is drawn, and it opens on **All**, because the chosen dish was the phone list's own state and went with it.

The lines themselves survive, since they are props from the loader. What a swapped part is doing does not. Anything that must outlive a resize belongs above the split: in the page, the address, the loader or storage. On real devices this rarely matters, since a phone never crosses the line and an iPad does only when it is turned.

Two changes still mount the page afresh. Starting or leaving cooking (`?cooking`) draws the page with no frame at all, and the first render in the browser replaces the frame the server sent.

## Why are a phone's pages shaped as they are?

Each phone page was redesigned for one hand, which explains shapes that can look odd in the code. What is pressed most sits in the thumb's half: Start cooking, the trolley bar, the library's search and the round button in the middle of the tab bar, which opens **Plan, add or find**. Choices open as sheets that rise from the bottom. On a desktop, something to do and be done with (an add, a confirm) stays a dialog, and a recipe opened to read goes in the side panel.

A sideways drag on a row (`SwipeRow`) is a shortcut, never the only way. Every swiped action is also a button or a menu item on the row, for a mouse, a keyboard and a screen reader. A shopping line's swipe left only reveals a red Delete, which then has to be pressed, so no single gesture removes a line.

## What can go wrong

- A part draws both layouts and hides one with CSS. It looks right, but the hidden half mounts, runs its effects and may fetch. No test can catch this in general, so review has to.
- Someone writes `md:` or `lg:`, or a `mobile/` file imports from `desktop/`. `test/app/layout.test.ts` fails, naming the file and the class or import.
- The frame reads the address or the screen before hydration. The shell would then differ by address, which would make the shell depend on the route. Anything the frame decides from the address waits for `useHydrated()`.
- The layout flashes. If the head script were removed or failed, the first paint would show both bars until React ran. It is wrapped in `try`, so a failure leaves the attribute unset rather than throwing.
- Something stuck to the foot hides under the tab bar. It should place itself from the `--app-bar` variable (and `--app-bar-rise`, the 1.25rem the round button stands above the bar), never from a hard-coded height. The tab bar grows while the connection strip shows, and `--app-bar` grows with it.

## Before you split a page

The principle at stake is [Design for the moment of use](principles.md): a desktop gets its own layout, not a stretched phone's. A new page that differs between the layouts gets one parent that asks `useLayout()` and a `mobile/` and `desktop/` child that take the same props. Each layout's version of every page is listed in [reference › Adaptive › Page by page](../reference/adaptive.md#page-by-page), and the checks that catch a mistake are in [Checks by feature › Layouts](../development/checks.md#layouts).

How the look itself (colours, type, the design system) is decided is [Design language](design-language.md).
