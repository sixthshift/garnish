# Design language

Six rules decide how Garnish looks, beyond what its design system already decides. They are numbered because code comments cite them by number ("design-language rule 5"). After the rules, this page lists where Garnish knowingly departs from the design system.

The design system is `@sixthshift/design-system`, the owner's own component library. It supplies the colours, spacing and type as named tokens, and the components built on them, and it documents its own rules in the guide it ships. It also ships patterns: whole example pages for each kind of screen. Garnish's pages are of four kinds there: List and detail, Forms, Settings, and Errors and status. Follow the pattern unless a rule here says otherwise, and record a deliberate divergence under [Known divergences](#known-divergences-from-the-design-system), so that nobody later "fixes" it back. Where the guide, the patterns and Garnish's theme live in the code is in [reference › Frontend › The look](../reference/frontend.md#the-look).

## 1. Two surfaces, and only two

- Page body is **base**: `bg-bg-subtle`. Set once, in the frame.
- Anything holding the document's data is **elevated**: `Card`, with tone, border and shadow together.
- In dark mode elevation is *lighter*, as in light: the page is the darkest surface (`earth-950`) and a card, sheet or menu sits half a step up (`earth-925`).
- A card never nests in a card. Group inside one with a rule, a heading or whitespace.
- Where the element cannot be a `<div>` (an `<li>` step, a `<button>` import source), borrow `cardVariants` from the primitive rather than restating the classes.

Base holds chrome, elevated holds data. The test: remove it, and if the page still works it is chrome.

| Chrome (base) | Data (elevated) |
|---|---|
| Page title, section labels, row counts | Ingredient list, step cards, notes |
| Search box, filter chips, sort and view toggles | Reference tables, style statements, aisles |
| Nav, week arrows, scale stepper | The plan's week, import source options, the editor's fields |


## 2. A card contains data or is a target, never decoration

- Data container: the ingredient list, the reference table, the plan's week.
- Target: the three other ways in on `/recipes/new`, tiles across a desktop and rows on a phone, which take `cardVariants({ interactive: true })`. The web address above them is a card holding a form, not a target.
- Not a card: a sequence of rows inside a container; a control; a form field; an empty state.

A step is the deliberate exception: one card each, so the step being cooked can be marked as one.

## 3. One density per page

The design system's three modes, assigned:

| Page | Mode |
|---|---|
| Recipe view, cook, editor, new | Read: one focus per viewport, generous padding |
| Recipes index, plan, shopping | Scan: rows with whitespace between groups |
| Settings reference tables | Browse: single-line rows, `text-sm`, minimal padding |

Mixing two on one surface is what the guide's "One density per page" (`layout/hierarchy.md`) exists to prevent. A page that needs both has two jobs.

## 4. One measure, one header

`src/components/Page.tsx` owns both, so a new page cannot invent its own width.

- `<Page>`: `max-w-6xl`, for content laid across the width.
- `<Page width="focus">`: `max-w-3xl`, for one column read top to bottom.
- `<Page width="full">`: a desktop's page that lays itself out to whatever width it has, its own columns deciding.
- `<PageHeader title actions>`: title left, actions right, wrapping on a phone.

The recipe page while cooked from is fullscreen and draws its own header line.

## 5. Colour is identity and state, nothing else

- Brand (teal: `#2c666c` fills in light, `#4ba5a9` in dark) for the primary action only. Not emphasis, not decoration. A solid brand fill is each page's one primary action, or genuine state: a checked box or switch, a running timer, the focus ring. A primary action that cannot be pressed yet takes a neutral fill until it can.
- A place you are in, or a filter in force, is one look everywhere: the neutral solid fill (`bg-bg-strong`, `text-fg-on-strong`), the one a selected `ToggleGroup` item takes. It marks the nav's current place and the tab bar's pill, a filter or a chip that is on, the phone plan's day in view, the desktop Settings menu's section, and the heading of the Style page's chosen version (whose radio, a genuine state, is brand). Never brand otherwise. A pressed single `Toggle` takes it too, through a rule in `theme.css`. A container that is the current target (the desktop plan's day being filled) keeps the pale wash, `bg-bg-subtle-pressed`: a solid fill would black out what is in it.
- A switch between views of one thing is quieter: a tinted track with the chosen side raised on it (`Segmented`, `src/components/ui/`). It is the shopping list by aisle, meal or day, the library's contents or A to Z, the recipes as a grid or a list, a recipe's ingredients or method, the theme, and the design system's `Tabs`. A solid block there outweighed the content it switched.
- Danger for the confirmation step, not for the affordance that opens it. A red delete glyph on every row of an eight-row list makes delete the loudest thing on the page, so row removal is `intent="neutral"`. An affordance that destroys saved data at once and cannot be undone asks first (Clear ticked, a cook-log entry's Delete). One that only touches a draft, or whose result is redone in a tap or two (a step in the editor, a plan entry, a shopping line), is neutral and asks nothing. A red item *inside* a ⋯ menu is fine only when it then opens a confirm: the menu already hid it behind one press. Red is otherwise the confirm's alone.
- Warm earth neutrals carry all other hierarchy.
- Two illustrations, one exception: the pot an import simmers in while it waits (`SimmerPot`) and the card a restyle rewrites line by line (`PenCard`) are drawn, not chrome. The pot's flames, their glow, a carrot's coin and a sparkle or two on each are amber. Nothing else takes amber but a warning.
- The Library's drawings are one set and take no amber. The engraver's line is in the theme's subtle ink, with the theme's neutral steps under it, deeper the longer a cut cooks, and the engraving's numbers keyed beside it in the app's type. The entry being read is brand subtle, as genuine state, the one colour in them. Why they are traced rather than drawn in code is in [The library › Why the drawings are traced](library.md#why-the-drawings-are-traced).

When two axes could say the same thing, use the quieter one: typography and whitespace before depth, depth before colour.

Corners come from the theme's scale, which ends at `xl`. A step past it (`rounded-2xl`) is no class at all and paints a square: `test/styles/tokens.test.ts` keeps them out.

## 6. Phone first, and measured

- Every page fits 390px with no horizontal scroll. This is checkable, so check it: `document.documentElement.scrollWidth` against `window.innerWidth`.
- A table wider than the phone marks its optional columns `secondary: true` (hidden below the desktop line, `hidden desktop:table-cell`, or below `xl` for `"lg"`, still sorted and searched) rather than scrolling the page sideways.
- `overflow-x-auto` on a flex child needs `min-w-0`, or its automatic minimum width is the content's and the container grows instead of scrolling. Without it, one wide table widens the whole page.
- Nowrap controls in a narrow grid track need `min-w-0` on the track, or their own container clips them.
- Action rows wrap. A row of nowrap buttons in a header will otherwise push the page past the viewport.

## Typography

Four typefaces, all self-hosted, so nothing is fetched from a font service:

- Fraunces, a warm serif, for page and recipe titles: every `h1`, and nothing below it unless it opts in with `font-display`.
- Inter for everything else in the interface.
- Source Serif 4 for long reading: the library's article bodies, standfirsts and intros. It is not for the interface, and not for a recipe's steps, which are read at the stove rather than read through.
- JetBrains Mono for the JSON editor.

Between the normal and subtle inks there is a middle ink (`text-fg-mid`), for a standfirst or an aside that is read rather than skimmed. `SectionTitle` is the small-caps, letterspaced label; use it rather than building one from `Muted` and `uppercase tracking-wide`. Dates are written in en-AU through the design system's formatters: "11 Sept 2026", "3:04 pm". The plan's day labels are the one place a date is written out ([reference › Frontend](../reference/frontend.md#dates-and-fonts)).

## Known divergences from the design system

Recorded so they are not silently "fixed".

- The library's articles sit on the page, not in a card. Rule 1 puts a document's data on an elevated surface, but a long text in a box reads as a panel of the interface, and on a phone the card's padding leaves about five words a line. A library article is set on base like a book's page, at a book's measure (42.5rem on a desktop, 40rem in a phone's layout). What is data within it (a drawing, a table's rows, a practice recipe, the glance) is still a card. Step numbers are the middle ink, not brand (rule 5).
- Columns on a desktop's recipe page. The guide's principle is one column first, adding a second only when the page has a second job. A desktop's recipe page sets the ingredients beside the method in columns of their own, each a screen tall, so the list stays beside the step being read. A printout stays one column, since every column class is under `desktop:`.
- Two experiences, not one stretched layout. The guide switches at its `narrow` line with `narrow:` and `not-narrow:`, and offers `useDeviceFormFactor()` with three form factors (mobile, tablet, desktop). Garnish moves `narrow` to 64rem in `src/styles.css`, so the library's components switch where Garnish does, and splits at that line two ways: `useLayout()` where the structure differs and the `mobile:` and `desktop:` variants where only the spacing does. There is no tablet layout and no `md:` or `lg:` ([One app, two layouts](adaptive.md)).
- From the patterns, kept on purpose.
  - A save bar that stands rather than appearing on the first edit.
  - A confirm, not an undo, for Clear the trolley and a cook-log entry's Delete, since the server has no way back for them.
  - The logo's sprig, growing, while a page loads, not skeleton rows: it shows only when a page is slow to arrive, which on a household's own network is seldom.
  - The settings Danger zone (Settings › Backup's Restore, last on the page, on its own) without the pattern's red outline and red button. Red is the confirm's (rule 5), and a restore keeps a snapshot of what it replaces, so it confirms with what the backup holds rather than by typing a name.

- Six local components in place of the library's own: `DataTable`, `NumberStepper`, `Markdown`, `Menu`, `Disclosure` and `SaveBar`. Each is built from the library's pieces because the library's does less than Garnish needs, such as decimals in a servings stepper or a menu that opens upward above the tab bar. What each adds is in [reference › Frontend](../reference/frontend.md#where-components-live). Anything else the design system ships, `Steps` among them, is used as it is.

## What a change must keep

Change a colour in Garnish's theme file, never in a component. A component given a hex value or a palette step won't follow dark mode, so components use the purpose-named tokens only.

When the design system is upgraded, look at the screens in both modes. Garnish's theme overrides the library's tokens by name, so a component that stops reading one quietly takes the library's default, and a token the upgrade adds doesn't get Garnish's adjustments. One such token, `--bg-surface`, would have put a dark card below the page's tone, so the theme points it at the card colour. The tests that hold these rules, and what they miss, are in [Checks by feature › The look](../development/checks.md#the-look).

## See also

- [One app, two layouts](adaptive.md), for how a screen is arranged differently on a phone and a desktop.
- [Back and the history](navigation.md), for why a sheet is closed by Back.
- The design system's guide: `layout/hierarchy.md` (surfaces, the type ramp, colour and the density modes), `layout/responsive.md` (the `narrow` line and the form factors) and `principles.md`, all under `node_modules/@sixthshift/design-system/docs/guide/`.
