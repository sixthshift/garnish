# How the library works

A walkthrough of the library, garnish's built-in field guide, for someone who has to read, run or change its code: where an article is written, how it reaches the screen, how it is found, how it reads offline, and how the household's own recipes appear beside it. [reference › Library](../reference/library.md) is the reference. Its decisions are rows 231 to 234, 236 and 237 of [decisions.md](../decisions.md). What the library *teaches*, its chapters, sources and voice, is in [library-contents.md](../library-contents.md) and [library-lessons.md](../library-lessons.md), and this page does not repeat it.

Each section describes the idea in plain words first and then points to the code. The counts and outputs below were captured by running the real code in a scratch test against the content as it stands (2 December 2026), with long output cut short where marked.

A note on the word: elsewhere in garnish "library" also means the household's own collection of recipes (the Recipes page's components live in `src/domain/recipes/components/library/`, and `POST /api/import/library` brings in a whole Mealie or Tandoor export, row 201, see [import.md](import.md)). Neither has anything to do with this page. Here "the library" is only the field guide under `/library`.

---

## 1. The idea in one paragraph

garnish ships with a cookery textbook: 690 articles on how cooking works, the ingredients, the methods, the equipment and the reference tables, arranged in sixteen chapters. Most of the articles that teach a method end in one to three **practice recipes**. The household reads it; nobody edits it. Because it never changes at home, it is not kept in the database at all. **Every article is a piece of TypeScript in the source code**, bundled into the app like any other code, so it arrives with an update, is never backed up or restored, and reads offline once the app is installed (row 231). The one place the library touches household data is the reverse direction: an article about a food, such as beef shin, lists the household's recipes that use that food.

---

## 2. What is involved

```
  src/domain/library/library/content/*.ts     the articles, one file per subject, as TypeScript data
              │  collected in order by content/index.ts → CONTENT
              ▼
  library = catalogue(CONTENT)                 lookup by address, families, search, seasons, food matching
  CONTENTS (contents.ts), PARTS (reading.ts)   the table of contents: 16 chapters in 4 parts
  WORKS (works.ts)                             the bibliography
              │
              ▼
  routes: /library  /library/chapters/$chapter  /library/sources/$work  /library/$slug
              │  the loader imports the library lazily: its own chunk of the build
              ▼
  pages + components                           the contents, a chapter, a work, an article
              │
              └── for a food article only: ask the server for the household's foods,
                  its hand-made links (food_library), and the recipes using the matched foods
```

| In plain words | In the code |
|---|---|
| **An article.** One subject: a summary line, the text under headings, the books it draws on, and data the app uses (other names, family, months, what a method suits, a table's rows, practice recipes). | `Entry` in `src/domain/library/library/entry.ts`, one of eight kinds |
| **The content.** Every article, written as code. | `src/domain/library/library/content/`, 41 files, gathered in `content/index.ts` as `CONTENT` |
| **The catalogue.** The tool for asking questions of the content: get an article by its address, its family above and members below, search, what is in season, which household food is about which article. | `catalogue()` in `catalogue.ts`; the app's is `library` in `library/index.ts` |
| **The contents.** The table of contents: chapters, each listing its articles in reading order. | `CONTENTS` in `contents.ts`, grouped into parts by `PARTS` in `reading.ts` |
| **The bibliography.** The books and authorities articles cite. | `WORKS` in `works.ts` |
| **The checks.** Rules a test runs over the whole content so a broken cross-reference or a blank field fails the build. | `libraryProblems` (`check.ts`), `contentsProblems` (`contents.ts`), `partsProblems` (`reading.ts`) |
| **The pages.** The front page, a chapter, a source, an article. | `src/domain/library/pages/`, drawn from `components/` |
| **The household's side.** Which of its foods an article is about, and the recipes that use them. | The entry route's loader; `food_library` table (row 233) for corrections |

The library is a module in the sense CLAUDE.md uses: everything outside `src/domain/library/library/` imports it through its `index.ts` only.

---

## 3. One lesson end to end: Braising

Braising is the lesson the reshaping started from (row 236), and it is the one with every feature turned on: numbered sections, an "At a glance" card, a list of cuts it suits and two practice recipes.

### 3.1 Where it is written

Braising is the first object in `src/domain/library/library/content/techniques.ts`. A content file is just an exported array of entries, typed as `Entry`, so the editor and `bun run check` know the allowed fields for each kind. Trimmed, it reads:

```ts
export const techniques: readonly Entry[] = [
  {
    slug: "braising",
    kind: "technique",
    name: "Braising",
    summary: "Cooking a browned cut slowly in a covered pot with liquid coming partway up it, until the connective tissue has softened into gelatine.",
    body: `Braising is a moist-heat method for the tougher cuts of meat. …

## Why it works

The cuts suited to braising come from muscles the animal used constantly, …

## A short history
…
## Variations
…`,
    sources: [
      { work: "mcgee", where: "Chapter 3, Meat" },
      { work: "food-lab" },
      { work: "pro-chef" },
      { work: "modernist" },
      { work: "larousse", where: "Braising" },
    ],
    glance: [
      { label: "Oven", value: "140–160 °C, the liquid barely trembling" },
      { label: "Liquid", value: "One-half to two-thirds of the way up the meat" },
      …
    ],
    suits: ["beef-chuck", "beef-shin", "beef-brisket", "beef-short-rib", "lamb-shoulder", "lamb-shank", "pork-shoulder"],
    related: ["stewing", "slow-cooking-tough-cuts", "searing", "fond", "dutch-oven", "pressure-cooker"],
    practice: [
      {
        name: "Beef shin in red wine",
        serves: 6,
        shows: "The whole method on the cut that suits it best. …",
        ingredients: ["1.5 kg beef shin, cut into 5 cm pieces", "2 tsp salt", "2 tbsp olive oil", "1 brown onion, diced", …],
        steps: ["Salt the beef at least an hour ahead, …", …],
      },
      { name: "Braised fennel", serves: 4, … },
    ],
  },
  …
];
```

The fields, in plain words:

- **`slug`** is the article's address (`/library/braising`) and the name every other article uses to point at it. It must be lower-case words joined by hyphens and unique.
- **`kind`** decides which shelf it sits on and which extra fields it may have. A technique may have `suits`; an ingredient may have `months` and `substitutes`; a family may have `parent`, `groups` and a `diagram`; a table has `columns` and `rows`. TypeScript rejects a field the kind does not allow.
- **`body`** is the article text in a small Markdown: paragraphs, bulleted and numbered lists, bold and italic, nothing else (`src/lib/markdown.ts`). A line starting `## ` begins a section. There are no links, images or sub-headings in the prose; anything of that sort would show as literal text.
- **`sources`** are keys into the bibliography, optionally with where in the book. Never a page number (row 232).
- **`glance`** is the "At a glance" card's rows. Only Braising has them so far.
- **`related`**, **`suits`**, **`see`**, **`parent`**, **`substitutes[].slug`** and a family's **`groups`** are the cross-links. They are slugs, never URLs, and the page turns them into links.
- **`practice`** is what makes an article a *lesson*: one to three recipes held as data, with ingredient lines written the way a person types them.

### 3.2 How it gets into the app

`content/index.ts` imports every content file and spreads them into one array, `CONTENT`, in the order of the chapters. `library/index.ts` then builds the app's catalogue over it:

```ts
export const library = catalogue(CONTENT);
```

`catalogue()` is a plain function over a list of entries, which is why a test can build a small library of its own with three made-up entries. It indexes the entries by slug once, and works out the family tree (an entry names its `parent`; the catalogue finds children, descendants and the trail of families above) and which food names belong to which article (section 3.6).

Captured counts for the shipped content: 690 entries (386 ingredients, 115 techniques, 51 essays, 50 families, 50 terms, 23 pieces of equipment, 14 tables, 1 calendar), of which 236 are lessons holding 422 practice recipes.

### 3.3 Finding it from the contents

The front page (`/library`, `LibraryPage`) shows the contents: a "Begin here" link to chapter 1, what is in season this month, the sixteen chapters under four parts, then the shelves (on a phone). Two data structures drive this, both in the module:

- **`CONTENTS`** (`contents.ts`) is the table of contents as data, one object per chapter. Chapter 3 is `heat-and-its-methods`, and Braising appears in it as `written("Braising", "technique", "braising")`. The contents list every planned article; one is "written" when the catalogue holds an entry at its slug. All are written now, and a test keeps it so.
- **`PARTS`** (`reading.ts`) groups the chapter numbers: Foundations (1–3), Ingredients and what is made from them (4–10), Baking, flavour, keeping and drinks (11–13, 16), For looking up (14–15).

Each chapter tile shows a line computed from its articles (`chapterLine` in `components/Contents.tsx`, over `chapterStats`). For chapter 3 it computes:

```
16 lessons · 30 recipes · 2 h 30 min
```

Reading time is words divided by 230 a minute, counting the article and its practice recipes, at least one minute (`minutesToRead`). Chapters 14 and 15 have no lessons, so their lines say "10 articles · for looking up" and "7 articles · for looking up".

Pressing chapter 3 opens `/library/chapters/heat-and-its-methods` (`LibraryChapterPage`). Its articles are numbered in reading order, which is the chapter's list with its terms taken out; the terms sit at the end as a glossary (`readingOrder`, `numberOf`). Chapter 3's order, captured:

```
3.1 choosing-a-method   3.2 searing   3.3 sauteing   …   3.12 steaming
3.13 braising           3.14 stewing  …                  3.19 oils-and-their-smoke-points
```

That is where "Lesson 3.13" comes from. Nothing stores the number; it is the article's position, so moving an item in `CONTENTS` renumbers everything after it.

### 3.4 The address and the loader

Routes are code, as everywhere in garnish. The library's are in `src/domain/library/routes/`:

| Address | Route file | What it loads |
|---|---|---|
| `/library` and `?q=…`, `?view=az` | `libraryIndex.ts` | nothing; `validateSearch` checks `q` (any text) and `view` (only `az`) with zod |
| `/library/chapters/$chapter` | `chapter.ts` | the chapter's title, or Not found |
| `/library/sources/$work` | `work.ts` | the work's title, or Not found |
| `/library/$slug` | `entry.ts` | the entry's name and, for a food, the household's recipes |

`library.ts` is a path-only parent (`path: "library"`) and `index.ts` puts the four together as `libraryRoutes`, which `src/routes/tree.ts` adds after Recipes. The router prefers a fixed segment over a parameter, so `/library/chapters/…` and `/library/sources/…` reach their own routes rather than the article route.

Opening `/library/braising` runs the entry route's loader. Its first line is the important one:

```ts
const { library: catalogue, isFoodEntry } = await import("../library");
const entry = catalogue.get(params.slug);
if (!entry) throw notFound();
if (!isFoodEntry(entry)) return { name, foods: [], recipes: null };
```

The `await import(...)` keeps the content out of the route tree, which every page of the app loads at start-up (section 5). Braising is a technique, not a food, so the loader returns at once without asking the server for anything, and the page has no "Your recipes" section. An unknown slug throws `notFound()`, and the app's Not found page is shown.

### 3.5 How the page draws it

`LibraryEntryPage` reads the slug, takes the entry from the catalogue (already loaded by now), and works out where the entry stands: `placeOf("braising", library)` returns chapter 3, number `3.13`, the previous written article (Steaming) and the next (Stewing). On a desktop (`useLayout() === "desktop"`) it hands everything to `DesktopEntry`; on a phone it draws one column. Top to bottom on a phone:

1. **The reading bar** (`components/mobile/ReadingBar.tsx`): a slim bar fixed at the top with the entry's name, the section currently being read and a line for how far down the page you are. The current section is the last heading that has passed the top third of the window (`useCurrentSection`, an `IntersectionObserver`).
2. **The head** (`ArticleHeader` in `components/Lesson.tsx`): `LESSON 3.13 · HEAT AND ITS METHODS`, the name, the summary as an italic standfirst, and the line `10 min read · 2 recipes to practise · 5 sources` (captured from `readingLine`). An article is labelled "Lesson" whenever it has practice recipes, whatever its kind.
3. **At a glance** (`Glance`): what a technique suits, grouped by the animal so the two shoulders can be told apart, then the entry's own `glance` rows. Captured grouping for Braising:
   ```
   Beef: beef-chuck, beef-shin, beef-brisket, beef-short-rib
   Lamb: lamb-shoulder, lamb-shank
   Pork: pork-shoulder
   ```
   (shown as "Beef: chuck, shin, brisket, short rib", each a link). On a desktop the card sits in a column beside the text, above "On this page".
4. **The article** (`EntryArticle` in `components/EntryArticle.tsx`). `sectionsOf(body)` cuts the body at each `## ` line. Braising has an opening and eight sections: Why it works, A short history, Cuts for braising, The pot, Method, Judging when it is done, Common faults, Variations. The opening is drawn with a dropped first letter; each section gets a numbered heading (`3.13.1` … `3.13.8`) and an anchor id (`s-why-it-works` …) that the reading bar and the desktop's "On this page" jump to. Then come what the kind adds among the prose (a season strip, substitutes, a table; nothing extra for a technique), then **Practice** as section `3.13.9`, then **Sources**, each work linked to its page.
5. **The practice recipes** (`PracticeList` in `Lesson.tsx`), each on its own card: "Practice 1 of 2", the name, "Serves 6 · 12 ingredients · 7 steps", what it shows, then the ingredients as a two-column table beside the method. The amount column comes from a small splitter, `splitIngredient`, which only recognises a leading number and a short list of units. Captured for the first lines:
   ```
   "1.5 kg beef shin, cut into 5 cm pieces" → amount "1.5 kg", food "beef shin", preparation "cut into 5 cm pieces"
   "2 tsp salt"                             → amount "2 tsp",  food "salt"
   "1 brown onion, diced"                   → amount "1",      food "brown onion", preparation "diced"
   ```
   This is display only. It does not consult the household's foods.
6. **Read on** (`ReadOn`): Previous and Next within the chapter ("‹ Previous 3.12 Steaming", "Next › 3.14 Stewing"), then the `related` entries not already shown as chips.

A term (Fond, say) has a place in its chapter but no number and no neighbours, so its page has no Previous and Next. A cut such as Shin is not listed in the contents itself; it is reached through its family, so `placeOf` returns Beef's chapter (5, Meat) with no number.

### 3.6 Its practice recipes and the household's recipes

**There is no button that saves a practice recipe as one of the household's recipes.** Row 236 says the recipes are held as data "so one can later become the household's own", and [library-lessons.md](../library-lessons.md) lists it as "Not built until asked". No route, server function or component does it today, and `POST /api/import/library` is the unrelated whole-export import.

What the code does guarantee is that the lines are written in the form garnish's ingredient reader expects. Running Beef shin in red wine's twelve lines through the real reader (`parseIngredient`, see [ingredients.md](ingredients.md)) against a fresh database's starter units and foods gives:

```
1.5 kg beef shin, cut into 5 cm pieces → 1.5 kilogram  gravy beef     note "cut into 5 cm pieces"
2 tsp salt                             → 2 teaspoon    salt
1 brown onion, diced                   → 1             onion          note "brown, diced"
1 stick celery, diced                  → 1 (stick)     celery         note "diced"
3 cloves garlic, crushed               → 3 clove       garlic         note "crushed"
375 ml dry red wine                    → 375 millilitre red wine      note "dry"
4 sprigs thyme                         → 4 (sprigs)    thyme
… (12 lines, trimmed)
```

Every line found a food; "beef shin" matched the starter food *gravy beef* through its other names, and "stick" and "sprigs" are words the starter units lack, kept as text. Across all 422 practice recipes, 3,073 of 3,209 ingredient lines match a starter food. A future "save as my recipe" would therefore be close to what the MCP connector's `create_recipe` already does with lines of text ([mcp.md](mcp.md)): parse each line against the household's vocabulary, link steps to ingredients, and save through the same schema as the editor.

**The household's recipes beside a food article** is the part that is built (rows 231, 233). Braising has none because it is not a food. Open `/library/beef-shin` instead and the loader, after loading the content, asks the server three things in turn: every food (`listFoods`), every hand-made link (`listFoodLinks`, the `food_library` table), then the recipes using the matched foods (`listRecipes({ foods, sort: "name" })`). Matching is done in the browser by `catalogue.foodsOf`:

- For each household food, the household's own link wins if there is one: a slug, or "none" to keep it out of the library. Set in Settings › Foods, in the food's sheet under "In the library".
- Otherwise the food's name, plural and aliases are folded (lower case, accents dropped, spaces squeezed) and looked up whole against the names entries answer to. Captured: Shin answers to `shin, gravy beef, beef shin, osso buco, beef osso buco, beef shank`. A name two sibling entries share gets its family's name in front ("lamb rump"), so a food matches one article, never two.
- A family collects its members' foods too: the Beef page lists recipes made with any cut of beef.

The section is headed "Your recipes", with "Made with gravy beef, …" under it so a wrong match is visible. If any of the three requests fails (offline, the server down), the loader returns `recipes: null` and the article reads without the section.

---

## 4. Searching

The search box on the front page writes what you type into the address as `?q=`, replacing the history entry rather than adding one, so Back leaves the library instead of stepping through each letter. On a desktop `?view=az` swaps the chapter tiles for an index of every entry under its letter (`byLetter` in `components/desktop/DesktopLibrary.tsx`).

The search itself is `library.search(q)` in `catalogue.ts`, run in the browser over all 690 entries on every keystroke. It folds the query and each name the same way as food matching, and ranks:

1. the name starts with the query;
2. the name contains it;
3. one of a food's other names (`aka`) contains it;
4. the summary contains it.

Ties are sorted by name. The body text is never searched. Captured: `gravy` finds Gravy (by name) then Shin (by its other name "gravy beef"). `braising` finds Braising first, then seven entries whose summary mentions braising. Because matching is plain substring, `braise` does **not** find Braising: "braising" does not contain "braise". It finds the eighteen entries whose summaries say "braise" or "braised".

This search is separate from the recipe search in [search.md](search.md). Nothing about the library goes to the server or the database.

---

## 5. How the content is bundled, loaded lazily and kept offline

**Bundled.** The articles are ordinary modules, so Vite bundles them at build time. They are large: in the production build in `.output/` at the time of writing, the chunk that holds them (`library-<hash>.js`) was about 3.3 MB, 1.1 MB gzipped and 0.8 MB with Brotli, the compressed copies served by Nitro according to the browser's `Accept-Encoding`. The three traced engravings are another 220 KB of source (`components/diagrams/traced/`).

**Loaded lazily.** The route tree is part of the app's main bundle, so anything a route file imports at the top is downloaded by every page. Each library route therefore imports the content inside its loader with `await import("../library")`, and its page component with `lazyRouteComponent`. Vite splits a dynamic import into its own chunk, so the content is fetched only when someone first opens a library page. Two other places need it and also import it dynamically: the food sheet and food details in Settings › Foods (`useLibrary` in `src/app/features/settings/components/food/useLibrary.ts`), which show "In the library". Nothing outside `src/domain/library/` imports the content statically.

**Kept offline.** The service worker (see [runtime.md](runtime.md)) precaches every file the client build emits (`precacheList` in `src/sw/plugin.ts`), and the library's chunk is one of them. Installed, the app already has the whole library on the phone before it is first opened, and the worker answers `/assets/…` requests from that cache first. Every page address gets the same cached shell (SPA mode, row 169), so `/library/braising` opens with no connection at all. What may be missing offline is only the household's side: `listFoods`, `listFoodLinks` and `listRecipes` are GET server functions, which the worker tries on the network and falls back to its data cache for; a food article whose answers were never cached reads without "Your recipes".

A new build means a new precache: the old copy of the library is dropped when the new worker activates. The content is never "out of date" on a device for longer than the app itself is.

---

## 6. Cross-links and drawings

**Cross-links** are slugs in the data, never URLs in the prose. The page turns each into a TanStack `Link` to `/library/$slug`: `related` becomes the Read on chips, `suits` the At a glance links, `see` a term's "More in …", `substitutes` the "Instead" list, `parent` the breadcrumb trail ("Library › 5 · Meat › Beef") and a family's members list. Sources link to `/library/sources/$work`, which lists every entry citing that work (`library.citing`). Because they are data, `libraryProblems` can check that every one leads somewhere.

**Drawings** (row 234) are the three cut maps, beef, lamb and pork, traced from wood engravings in Isabella Beeton's *Book of Household Management*. The traced data is generated, not drawn: each file in `components/diagrams/traced/` holds the engraving's ink as one SVG path, a path per region (the area the engraver's lines enclose) and where each printed number stood. Its header says to regenerate it from the scan rather than edit it, though the tracing script is not in the repository. `components/diagrams/cutMaps.ts` maps each region to a name, an entry slug and a shade (fast and hot, roast, low and slow), and `CutMap.tsx` draws it: the regions as links, the ink over them, the numbers, and a key beside it listing every cut in words, so the drawing is a shortcut and never the only way in. A family names its drawing with `diagram: "beef-cuts"`; a cut under it is drawn on its family's map with itself marked (`drawingFor`).

---

## 7. The reading type and layout

Row 237 set the library for reading rather than looking up. In practice that is a few pieces of CSS and a narrow column:

- **Three faces.** Article text is set in Source Serif 4 (`@fontsource-variable/source-serif-4`, imported in `src/styles/theme.css` as `--font-reading`), headings in Fraunces (`--font-display`, as recipe titles), and everything that is interface (buttons, labels, the reading line) stays Inter.
- **`.reading`** in `src/styles.css` sets the body at 1.1875rem with a 1.62 line height (1.125rem on a phone), hyphenation on, and styles numbered lists as a method, with large numbers in the margin. `.reading-opening` drops the first letter of an article's opening paragraph.
- **A middle ink**, `fg-mid`, between the normal and subtle text colours, for the standfirst and a practice recipe's "what it shows", in light and dark themes.
- **Measure.** The phone page holds the text to a 40rem column. A desktop entry is its own design (row 207): a 42.5rem text column with a sticky side column holding At a glance and On this page, the family's drawing across both above, and Your recipes as photo tiles under both. Sections are never set side by side as columns.

---

## 8. Adding a new article

Say you add an entry on pot-roasting.

1. **Write the entry** in the content file for its subject, as an object of the right kind. TypeScript checks the shape: a missing `summary`, a `months` on a technique, a `serves` that is text, or a `sources` key not in `WORKS` (its type is `WorkKey`) fails `bun run check`.
2. **Put it in the contents.** Add an item to the right chapter in `CONTENTS`, as `written("Pot-roasting", "technique", "pot-roasting")`, where you want it read. Everything after it in that chapter renumbers itself.
3. **Run the tests.** `test/domain/library/library/check.test.ts` runs three checks over the real content, and fails with one line per problem:
   - `libraryProblems(library.all)` must be empty. It catches a slug used twice or not lower-case-hyphenated; a `related`, `suits`, `see`, `parent` or substitute slug that leads nowhere; a parent that is not a family; a family that is its own ancestor; a group holding a non-member; a ragged table row; a blank name, summary, body, section, glance row or source location; no source, or the same source and place cited twice; a month outside 1–12; a practice recipe with no ingredients or steps, or serving something other than a whole number; and a dish already practised in another lesson (compared by name, letters only, ignoring case).
   - `contentsProblems(CONTENTS, library.all)` must be empty: no slug in the contents twice, no entry written as a different kind from the one planned, and no entry that no chapter reaches either directly or through a family above it. So an article left out of `CONTENTS` fails the test, unless it hangs under a family that is in it.
   - Every ingredient entry's names must belong to it alone, so a household food cannot match two sibling cuts.
   The same file also requires every planned article to be written, and the chapters to be numbered 1, 2, 3 … in order; `reading.test.ts` holds `partsProblems` to every chapter being in exactly one part.
4. **If it is a cut on a map**, it must be on the map: a numbered region or a line in the key. `test/domain/library/pages/LibraryPages.test.tsx` holds every member of a family with a drawing to that, shaded as its group.

A new content file is imported and spread into `CONTENT` in `content/index.ts`. A new source is added to `WORKS` in `works.ts` (and to the bibliography in [library-contents.md](../library-contents.md)).

What no test can check is whether the prose is true. Row 232 handles that editorially: facts that hurt when wrong are checked against the cited authority, and [library-lessons.md](../library-lessons.md) keeps a list of what still needs checking against the books.

---

## 9. What is kept where

| Thing | Where | In a backup? | Changes how |
|---|---|---|---|
| Articles, practice recipes, glance rows, cross-links | `src/domain/library/library/content/*.ts` | no | a code change and a release |
| Table of contents, parts | `contents.ts`, `reading.ts` | no | a code change |
| Bibliography | `works.ts` | no | a code change |
| Cut maps | `components/diagrams/traced/`, `cutMaps.ts` | no | regenerated from the scan |
| Reading type | `src/styles/theme.css`, `src/styles.css`, the font package | no | a code change |
| A food's hand-made link to an article | `food_library` table, `038_food_library.sql` (row 233) | **yes**, on the food | Settings › Foods |
| Search text, view | the address, `?q=` and `?view=az` | no | typing |
| The content on a device | the service worker's precache | no | each new build |

Nothing in the database refers to an article except `food_library.entry`, a slug with no foreign key. If an article is later renamed or removed, a link to its old slug is passed over and the food falls back to matching by its names.

---

## 10. What can go wrong

| Symptom | Likely cause |
|---|---|
| A test fails with lines like `braising: related "stew" is not an entry` | A cross-link names a slug that does not exist. The check names the entry and the field. |
| `x: not in the contents` | The entry was added to a content file but not to `CONTENTS`, and no family above it is there. |
| `"Beef shin in red wine" is already practised in braising` | A practice recipe of the same name (letters only) is in another lesson. A dish is practised once (row 236). |
| An article shows `[text](…)` or `### Heading` literally | The body used Markdown the app does not support. Only paragraphs, lists, bold, italic and `## ` sections work. |
| An article's number changed | Something was inserted or removed earlier in its chapter's `CONTENTS`. Numbers are positions. |
| A food article shows the wrong recipes, or none | The food's names match a different article, or none. "Made with …" under the heading shows which foods matched. Fix it in Settings › Foods › In the library. |
| "Your recipes" is missing on a food article | The loader's requests failed (offline, or the server unreachable). The article itself still reads. |
| The first library page is slow to open on a fresh install | The content chunk is about 0.8 MB compressed; it is downloaded once, then served from the precache. |
| A search does not find an article | Search is plain substring over names, other names and summaries. A different form of the word ("braise" for "braising") or a word only in the body is not found. |

---

## 11. Limits

- **Read-only.** The household cannot correct or annotate an article. Changing a word is a code change and a release (row 231).
- **No "save as my recipe"** for practice recipes yet (section 3.6).
- **Search is simple:** no stemming, no body text, no typo tolerance.
- **The whole library is one chunk.** Opening any article downloads all 690. That is acceptable because it is downloaded once and kept, and it is what makes offline reading complete.
- **Facts are not checked by code.** The tests check structure and links, not truth.
- **Only Braising has `glance` rows.** The others show At a glance only for what a technique suits.
- **The desktop front page** is a stand-in, the contents or the A to Z index, while its own design is still being worked out (`docs/mockups/library.html`).

---

## 12. Map of the code

```
src/domain/library/
  library/                         the module (import via index.ts only)
    index.ts                       its surface, and `library = catalogue(CONTENT)`
    entry.ts                       the Entry kinds, Practice, shelves, sectionsOf
    catalogue.ts                   catalogue(): get, family tree, search, seasons, food matching
    contents.ts                    CONTENTS (16 chapters), contentsProblems, chapterGroups
    reading.ts                     placeOf, numberOf, minutesToRead, chapterStats, PARTS
    check.ts                       libraryProblems
    works.ts                       WORKS, the bibliography
    seasons.ts                     months and Australian seasons
    foods.ts                       NamedFood, FoodLink types
    content/index.ts               CONTENT: every file, in chapter order
    content/*.ts                   the articles (techniques.ts holds Braising)
  routes/                          library.ts (path only), libraryIndex.ts, chapter.ts, work.ts, entry.ts, index.ts
  pages/                           LibraryPage, LibraryChapterPage, LibraryWorkPage, LibraryEntryPage
  components/
    Contents.tsx                   front page and chapter: parts, tiles, chapter opener, numbered list
    Lesson.tsx                     article head, At a glance, practice recipes, Read on
    EntryArticle.tsx               the article: sections, kind data, sources, drawing
    YourRecipes.tsx                the household's recipes (phone)
    EntryRows.tsx, SeasonCalendar.tsx, useCurrentSection.ts
    mobile/ReadingBar.tsx          the phone's bar over an article
    desktop/                       DesktopLibrary (contents, A to Z), DesktopEntry, OnThisPage
    diagrams/                      CutMap, Diagram, cutMaps.ts, traced/{beef,lamb,pork}.ts

src/db/models/library/             food_library schema and repository (row 233)
src/api/rpc/library.ts             listFoodLinks, setFoodLink
src/app/features/settings/components/food/useLibrary.ts   lazy load for Settings › Foods
src/styles/theme.css, src/styles.css                     the reading faces and .reading

test/domain/library/library/       check, catalogue, reading, entry, foods, seasons
test/domain/library/pages/LibraryPages.test.tsx          every page through the real route tree
test/db/libraryLinks.test.ts       the food_library repository
e2e/library.spec.ts, e2e/desktop-library.spec.ts         phone and desktop in a real browser
```

The page tests render the real routes with `renderRoute` (`test/helpers/routes.tsx`) against a temporary database, with the server functions run in-process, and check the HTML: "Lesson 3.13", the At a glance figures, `3.13.1`, the practice recipe's amount column, Previous and Next links, a hand-made food link winning over the name match. The e2e specs drive Playwright over the production build: the tab bar to the library, a search for "gravy" to Shin, a cut on the map to Chuck and the recipe made with it, and from Braising's Read on to Stewing.
