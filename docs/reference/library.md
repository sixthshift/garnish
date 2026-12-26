# Library

Lookup for the field guide under `/library`: where its parts live, the checks that hold it, how to count it, and the values its pages use. The library is read-only content shipped as code, not household data. It is not in the database, a backup or a migration. The one exception is an ingredient's hand-set match to an article, which is the household's.

## Where it lives

| What | Where |
|---|---|
| The module, imported only through its `index.ts` | `src/domain/library/library/` |
| Entry kinds, `EntryInfo` (the index's shape), `Practice`, `sectionsOf` | `entry.ts` |
| Lookup by slug, family tree, search, seasons, ingredient matching (`entryOf`, `definitionsOf`) | `catalogue.ts`; the app's catalogue is `library = catalogue(INDEX)` in `index.ts` |
| Table of contents, `CONTENTS`, and `contentsProblems` | `contents.ts` |
| `PARTS`, `placeOf`, `numberOf`, `minutesToRead`, `readingTime`, `chapterStats` | `reading.ts` |
| The bibliography, `WORKS` | `works.ts` |
| `libraryProblems` | `check.ts` |
| The articles, one file a subject | `content/*.ts` |
| Each content file as its own lazy load, `CONTENT_FILES` | `content/index.ts` |
| Every content file at once, `CONTENT_BY_FILE` (tests and the generator only) | `content/all.ts` |
| The generated index, `INDEX`; never edited by hand | `content/index.gen.ts` |
| The generator | `scripts/libraryIndex.ts` over `indexSource.ts`; run as `bun run library:index` |
| Pages, components, routes | `src/domain/library/pages/`, `components/`, `routes/` |
| Cut maps | `components/diagrams/`: `traced/{beef,lamb,pork}.ts` (generated, no tracing script in the repository), `cutMaps.ts` (region → name, slug, tone), `CutMap.tsx` |
| An ingredient's hand-set match | table `definition_library` (`038_food_library.sql`), `src/db/models/library/`; `listDefinitionLinks`, `setDefinitionLink` in `src/api/rpc/library.ts` |
| Save to my recipes | `SavePractice.tsx` → `savePracticeRecipe` (`src/api/rpc/library.ts`) → `savePractice` (`src/server/import/practice.ts`) |
| Lazy index for Settings › Ingredients | `src/app/features/settings/components/definition/useLibrary.ts` |

## Routes

| Address | Route file | Loads |
|---|---|---|
| `/library`, `?q=` (any text), `?view=az` | `libraryIndex.ts` | nothing; `validateSearch` checks both |
| `/library/chapters/$chapter` | `chapter.ts` | the chapter's title, or Not found |
| `/library/sources/$work` | `work.ts` | the work's title, or Not found; the page lists every entry citing it (`library.citing`) |
| `/library/$slug` | `entry.ts` | the entry in full (`loadEntry`) and, for an ingredient entry, `listDefinitions`, `listDefinitionLinks` and `listRecipes({ definitions, sort: "name" })`; any failure there gives `recipes: null` and the page reads without **Your recipes** |

`library.ts` is the path-only parent and `index.ts` exports `libraryRoutes`. Every loader imports the module with `await import("../library")`, and every page is a `lazyPage`.

## Entries

- Kinds: essay, family, ingredient, technique, equipment, table, calendar, term. The kind decides the shelf and which fields are allowed: a family's `parent` (on its members), `groups` and `diagram` (`beef-cuts`, `lamb-cuts`, `pork-cuts`); an ingredient's other names, `substitutes` and `months`; a technique's `suits`; a table's `columns` and `rows`; a term's `see`.
- Every entry has `slug` (lower-case words joined by hyphens, unique), `name`, `summary`, `body` and `sources` (a `WorkKey` and optionally `where`, a chapter, never a page).
- Cross-links (`related`, `suits`, `see`, `parent`, `substitutes[].slug`, `groups`) are slugs, never URLs.
- `glance`, a label and a value each, fills the **At a glance** card. Braising is the only entry with it.
- `practice`: one to three recipes, each `name`, `serves` (a positive integer), `shows`, `ingredients` (lines as typed), `steps`. An entry with practice recipes is labelled a lesson.
- Body Markdown is `src/lib/markdown.ts`'s subset: paragraphs, bulleted and numbered lists, bold, italic, plus `## ` sections (`sectionsOf`). Links and `###` render as literal text, and no check catches them.

## Counting it

The index carries every entry's kind and its number of practice recipes. Counts change with every content edit, so read them from the index rather than from a document. From the repository root, after `bun run library:index`:

```bash
bun -e 'import { INDEX } from "./src/domain/library/library/content/index.gen"; const k = Object.groupBy(INDEX, (e) => e.kind); console.log(INDEX.length, "entries;", Object.entries(k).map(([n, l]) => `${l.length} ${n}`).join(", ")); const l = INDEX.filter((e) => e.practices > 0); console.log(l.length, "lessons;", l.reduce((n, e) => n + e.practices, 0), "practice recipes")'
```

It prints the entries by kind, then the lessons and their practice recipes. `bun run library:index` itself prints the entry count and the index's size. The number of chapters is fixed by `CONTENTS`, and the number of content files by `CONTENT_FILES`.

## Index and loading

- The index (`EntryInfo`) is every entry without `body` and `practice`, plus `minutes`, `practices` and `file`. The contents, shelves, search, seasons and ingredient matching read only it.
- `loadEntry(slug)` looks up the entry's `file` in the index and imports that one content file, a chunk of its own.
- The index and the content chunks are reached only by dynamic import (route loaders, `useLibrary`, `loadEntry`). Built files under `/assets/` are served `immutable`, so the browser's HTTP cache keeps a chunk once fetched until a new build renames it. Nothing is cached for offline.
- `test/domain/library/library/index.test.ts` fails while `index.gen.ts` differs from what the content generates, while a file in `content/` is missing from `CONTENT_FILES`, if the index exceeds a quarter of the content's size, or if anything in `src/` imports `content/all.ts`.

## Numbering and reading time

- An item's number is its position in `readingOrder`: the chapter's items with the terms removed. Terms, and cuts reached only through their family, have no number and no previous or next (`placeOf`).
- Sections are numbered under the entry (`3.13.1` …), with anchors `s-<heading>`. Practice is the next number after the last section.
- `PARTS`: Foundations (chapters 1–3), Ingredients and what is made from them (4–10), Baking, flavour, keeping and drinks (11–13, 16), For looking up (14–15). `partsProblems` holds every chapter to exactly one part.
- Reading time is words ÷ 230 over the body and the practice recipes, at least 1 minute (`minutesToRead`). Chapter lines use `readingTime`: minutes under an hour, otherwise hours and minutes rounded to 5. A chapter with no lessons reads "N articles · for looking up".

## Search

`library.search(q)` uses `searchTerms` and `matchesSearch` from `src/lib/search.ts`, as the recipe search does: each word folded for case and accents and lightly stemmed, every word present in any order, a word inside a longer one counting. Rank: name holds every word and begins with the first; name holds every word; an other name (`aka`) holds every word; the summary holds every word; ties by name. The body is not searched. `?q=` replaces the history entry as you type.

## Ingredient matching

- A household ingredient's hand-set link wins: a slug, or `entry` NULL for none, set from **In the library** on the ingredient's sheet in Settings › Ingredients. A slug the library no longer has is ignored.
- Otherwise the ingredient's name, plural, then aliases, each folded (case, accents, spacing) and matched whole against the names entries answer to, one owner a name (`catalogue.entryOf`).
- An entry's ingredients are those whose entry is it or one under it (`definitionsOf`).
- `definition_library` is in the backup, on the ingredient (`library`), and goes with the ingredient when it is deleted or merged away.
- `test/domain/library/library/check.test.ts` holds every ingredient name to one entry.

## Save to my recipes

- Saved through `saveRead` as an unattended import: no unit is created, and an ingredient only from a plainly read line ([reference › Ingredient lines](recipes.md#ingredient-lines)). Source is `/library/<slug>`; `shows` becomes the description; one unnamed part.
- Lines are parsed against the household's units. The page's own amount column (`splitIngredient` → `parseIngredient`) reads over `DEFAULT_UNITS` plus sprig, stick and bulb; the save does not add those.
- A second save returns `{ status: "duplicate", existing }` when a recipe has that source or the same name (`alreadyHere`), shown as "Already in your recipes:".
- The button is disabled while `useOnline` says offline.
- `POST /api/import/library` is the unrelated whole-export import from Mealie or Tandoor.

## Checks

| Test | Holds |
|---|---|
| `test/domain/library/library/check.test.ts` | `libraryProblems` empty over the shipped content (slugs, cross-links, parents, groups, tables, blank fields, sources, months, practice recipes, a dish practised in only one lesson); `contentsProblems` empty (every entry reached once, by its planned kind); every planned article written; chapters numbered in order; one owner per ingredient name |
| `test/domain/library/library/reading.test.ts` | numbering, reading time, chapter stats, `partsProblems`, `splitIngredient` |
| `test/domain/library/library/index.test.ts` | the index is current and loadable, as above |
| `test/domain/library/pages/LibraryPages.test.tsx` | every page through the real routes; every member of a family with a cut map is on it, numbered or in its key, shaded as its group |
| `test/server/import/practice.test.ts` | saving a practice recipe, and the second save |
| `test/db/models/library/repo.test.ts` | the `definition_library` repository |
| `e2e/library.spec.ts`, `e2e/desktop-library.spec.ts` | phone and desktop in a real browser |

## Reading type and layout

Set for reading:

| What | Value | Where |
|---|---|---|
| Article text | Source Serif 4, `--font-reading` (`@fontsource-variable/source-serif-4`) | `src/styles/theme.css` |
| Headings | Fraunces, `--font-display` | `src/styles/theme.css` |
| Interface | Inter | |
| `.reading` | 1.1875rem / 1.62, 1.125rem on a phone; hyphenation on; numbered lists as a method, large numbers in the margin | `src/styles.css` |
| `.reading-opening` | drops the first letter of the opening paragraph | `src/styles.css` |
| Middle ink | `--color-fg-mid`, for the standfirst and a practice recipe's "what it shows" | `src/styles/theme.css` |
| Measure | 40rem column on a phone; 42.5rem on a desktop with a sticky side column (At a glance, On this page) | `LibraryEntryPage.tsx`, `components/desktop/DesktopEntry.tsx` |

On a desktop each page is its own design: the front page is, for now, the contents as chapter tiles or every entry A to Z (`?view=az`), while its own design is worked out in `docs/mockups/library.html`. A family's drawing spans the page above the text, and **Your recipes** sits under both columns as photo tiles. Sections are never set side by side as columns.

See also [The library](../understanding/library.md) for how it behaves, [Why the library is built this way](../design/library.md) for the reasons, and [Writing the library](../development/library-contents.md) for how an article is written and added.
