# How garnish looks: the design system, the theme and the fonts

A walkthrough of where garnish's look comes from: the owner's design system, `@sixthshift/design-system`, which supplies the buttons, dialogs and inputs; garnish's theme, which re-skins it in teal and warm paper, in light and dark; and the four typefaces. It is written for someone who has to change or judge the screens without reading the code first. The six visual rules (surfaces, cards, density, measure, colour, phone-first) are in [design-language.md](../design-language.md) and are not repeated here; how a screen is arranged differently on a phone and a desktop is [adaptive.md](adaptive.md). [reference › Frontend](../reference/frontend.md) holds the facts.

---

## 1. The idea in one paragraph

garnish does not style its own buttons. Every control comes from the owner's component library, imported one part at a time, and what garnish lacks it builds locally out of that library's pieces so it looks like it belongs. The library's colours are named by purpose (the page, a card, the primary action) rather than by hue, so garnish changes the whole look in one file, `src/styles/theme.css`, by pointing those names at its own two colour scales, once for light and once for dark. Two small scripts in the page head set the theme before anything is painted, so a dark-mode phone never flashes white.

Everything below is detail on that paragraph.

---

## 2. The design system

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

The design system ships no stylesheet of its own: its components are Tailwind classes, so the `@source` line tells Tailwind to read the package's files and generate the classes they use. `linen.css` supplies the tokens; garnish's `theme.css` comes after it and repoints them (section 3).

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

## 3. Theme, dark mode and fonts

### Colours: three tiers, one file

The design system's colours come in three tiers: a **palette** (scales of named colours), **semantic tokens** that say what a colour is for (`--bg-subtle` is the page, `--bg-normal` a card, `--bg-brand` the primary action), and **component tokens** (`--button-bg`). Components use only the semantic and component tiers. garnish's `src/styles/theme.css` re-skins the app by changing what the semantic tokens point at:

- it declares two palette scales of its own, **teal** for the brand (`#2c666c` in light, `#4ba5a9` in dark; row 140) and **earth**, a warm paper, for the neutrals, because the design system's current Linen theme no longer ships them;
- it points every semantic token at those scales, once for light and once for dark;
- it overrides five component tokens where the design system's choice looked wrong in garnish (section 5).

The file is deliberately left outside any CSS layer. The design system's rules are in layers, and in CSS any rule outside a layer beats any rule inside one, so garnish's theme wins without `!important`.

### Light, dark, or the system's

The choice is per device: Light, Dark or System, in Settings › Appearance (`ThemeToggle`). It is stored in `localStorage` under the key `theme`, the design system's own key and format, so the design system and garnish read the same value (`prefs.theme` in `src/lib/prefs.ts`). The colours switch on one attribute, `<html data-theme="light|dark">`: `theme.css` has a block for `:root[data-theme="light"]` (and for no attribute at all) and one for `:root[data-theme="dark"]`.

Three pieces keep that attribute right:

1. **The inline script** in the root route's head (`themeScript` in `src/routes/root.tsx`, row 155) reads the saved choice before the body is parsed and sets `data-theme`, resolving System from the OS's `prefers-color-scheme`. Without it a dark-mode phone would paint the shell light and then flip. The server cannot know the choice, so `<html>` carries `suppressHydrationWarning` for its own attributes.
2. **`bootstrapTheme()`**, from the design system's hooks, runs once in `AppShell`'s effect. From then on it follows changes: the OS switching to dark while System is chosen, or the choice being changed in another tab. It reads `localStorage` without a `try`, so where the browser blocks storage it would throw and take the whole shell down; `AppShell` calls it through `bootstrapThemeSafely`, which catches that and leaves the theme as the head script painted it.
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

## 4. What is kept where

| What | Where | Lifetime |
|---|---|---|
| Light, dark or system | `localStorage["theme"]`, the design system's own key | This device, until changed |
| The colours themselves | `src/styles/theme.css`, built into the CSS | Until the next build |
| The fonts | Self-hosted, in the build's assets and the service worker's precache | Until the next build |

---

## 5. What can go wrong, and where the design system makes it weaker

- **The theme flashes.** If the theme script in the head were removed or failed, the first paint would be light until React ran. It is wrapped in `try`, so a blocked `localStorage` leaves `data-theme` unset for the first paint, which the theme reads as light, rather than an error.
- **A colour is written as a hex value or a palette step in a component.** It would not follow dark mode. Components use the semantic tokens only.
- **A design-system upgrade renames or drops a token.** `theme.css` sets tokens by name; if a component stops reading one, garnish's setting no longer reaches it and the component quietly takes the design system's default. Check the theme after every upgrade.

The owner wants to know where `@sixthshift/design-system` is itself the cause of a weaker look. Two are about colour and one about storage; the four about sheets and the layout machinery are in [adaptive.md › Limits](adaptive.md#10-limits-and-where-the-design-system-makes-it-weaker).

1. **Six component colours had to be overridden** (the end of `theme.css`), each because a token pointed at a surface that is the page itself or at the brand, or kept a look the library had dropped elsewhere: the off `Switch`'s track and the neutral soft `Badge`'s fill were `--bg-subtle`, the page colour, so they vanished on the page; the selected `Tab` was brand, against the one-selected-look rule; a pressed `Toggle` kept the pale wash 0.13 took off `ToggleGroup`; the `ProgressBar`'s track was `--bg-strong`, so in dark the part still to buy was the brightest thing on the shopping page; and a disabled brand `Button` went to a muddy half-opacity teal. *In the design system:* point these at a step one past the page (`--bg-subtle-pressed`) by default, and give a disabled primary button a neutral fill rather than opacity.
2. **The palette garnish's tokens name is no longer shipped.** Linen 0.6.0 dropped the teal (shipped as `emerald`) and the earth scales, so `theme.css` redeclares both. That is fine for a re-skin, but it means the theme carries its own palette and must be kept by hand.
3. **`bootstrapTheme` trusts storage.** It reads `localStorage` outside a `try`, so a browser that blocks site data throws from it. garnish guards the call (`bootstrapThemeSafely` in `AppShell`, tested in `test/routes/shell.dom.test.tsx`), but every app using the hook needs the same guard. *In the design system:* wrap its storage reads and fall back to the system's scheme, as garnish's own head script does.

---

## 6. Map of the code

```
src/styles.css                           the design system's theme import and @source; then theme.css
src/styles/theme.css                     garnish's palette, semantic tokens (light, dark), fonts, the five overrides
src/routes/root.tsx                      the theme script in the head
src/app/pages/Document.tsx               <html suppressHydrationWarning>, theme-color metas, the body's colours
src/app/components/layout/AppShell.tsx   bootstrapThemeSafely: bootstrapTheme, guarded against blocked storage
src/lib/prefs.ts                         prefs.theme
src/app/features/settings/components/ThemeToggle.tsx   Light / Dark / System
src/components/ui/                       local primitives built from the design system's pieces
src/lib/ui/                              their pure logic
```
