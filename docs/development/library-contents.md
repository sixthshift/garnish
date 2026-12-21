# Writing the library

Every article in the library is an object in a file under `src/domain/library/library/content/`, shipped with the build and never stored in the database. To write or change one you edit that file, put the article in the table of contents and regenerate the index. This page sets how an article is written, which books it may cite, how a lesson is shaped, and which checks fail when something is wrong.

## How an article is written

- Each article is original prose, written fresh in Garnish's words from what the reputable books teach. It ends with its sources: the book and the chapter, never a page number, because a page number nobody can check is worse than none. Quote only a short phrase, and only where the wording itself matters. Where books disagree, the article says so and says who holds what.
- Facts that hurt when wrong are checked against the authority, not memory: food safety against FSANZ, cut names against AUS-MEAT and MLA, fish names against the Australian Fish Names Standard, seasons against Australian growers. No test can check that the prose is true, so this rule is the only check. The figures still waiting for that check are listed in [Library claims to check](library-unverified.md).
- An article is prose, not a form. Each entry is a lead and then prose under headings chosen for its subject. Only what the app uses (other names, family, months, substitutes, what a technique suits, a drawing, a table's rows) is fixed data beside it.
- The voice is a professional text's: measured, precise and declarative, as McGee or *The Professional Chef* read. Use plain descriptive headings ("How it works", "Care and safety"), continuous prose, lists only for a true sequence of steps, figures with their conditions, and a term defined where it first appears. Avoid the tics of machine writing: punchy fragments and set-ups ("It sounds small. But…"), aphorisms to close a paragraph, clever headings, bold lead-ins on list items, colon reveals, reflexive groups of three, and drama aimed at the reader.
- The body is a small subset of Markdown: paragraphs, bulleted and numbered lists, bold, italic, and `## ` to start a section. A link or a smaller heading (`###`) shows up on the page as literal text, and no test catches it.
- An article is as long as it needs to be. A term is a paragraph; an essay on heat may run to a few thousand words with its own headings.
- Write for Australia: metric, en-AU names first (capsicum, coriander, eggplant, rump) with the other names under "also called", and southern-hemisphere seasons.
- Where the subject is studied rather than looked up, the article is a lesson ending in practice recipes ([Writing a lesson](#writing-a-lesson)).
- A picture of an animal, a hand or a food is traced from a public-domain engraving, as the cut maps are from Mrs Beeton. Don't build one as SVG by hand: typed geometry reads as machine-made. Only a chart meant to look exact, such as a temperature scale or a timeline, may be drawn in code. Most articles have no picture.

## The bibliography

The works an article may cite are `WORKS` in `src/domain/library/library/works.ts`: each with its key, author, title, the edition cited and a sentence on why the library leans on it. Each has its own page in the app, `/library/sources/<key>`, listing every entry that cites it. An entry's `sources` name works by key (`{ work: "mcgee", where: "Chapter 3, Meat" }`), and TypeScript refuses a key that isn't in `WORKS`.

To add a work, add it to `WORKS` with the edition you actually read. A work goes in only once an article has been checked against it.

## The table of contents

`CONTENTS` in `src/domain/library/library/contents.ts` is the table of contents: sixteen chapters, each with its introduction and its articles in reading order. An article's number, and its **Previous** and **Next**, follow from where it sits there ([how the number is worked out](../understanding/library.md#where-does-lesson-313-come-from)). An item marked `drawing: "still"` or `drawing: "moving"` is a subject where a picture, or a moving one, would teach. So far only the beef, lamb and pork cut maps exist.

To read the contents as a list, run this from the repository root:

```bash
bun -e 'import { CONTENTS } from "./src/domain/library/library/contents"; for (const c of CONTENTS) { console.log(`${c.number}. ${c.title}`); for (const i of c.items) console.log(`   ${i.name} · ${i.kind}${i.drawing ? ` · ${i.drawing} drawing` : ""}`); }'
```

It prints each chapter's number and title, then each item's name and kind, and any drawing it wants. Which books an article draws on is in its own `sources`. To count entries, lessons and practice recipes, see [reference › Library](../reference/library.md#counting-it).

## Adding an article

Say you add an entry on pot-roasting. Run these from the repository root.

1. Write the entry in the content file for its subject, as an object of the right kind. Its slug is both its address (`/library/pot-roasting`) and the name other entries use to point at it; the fields each kind allows are in [reference › Library › Entries](../reference/library.md#entries). `bun run check` (TypeScript) rejects a missing `summary`, a field the kind doesn't allow (`months` on a technique), a `serves` written as text, or a source key not in `WORKS`.
2. Put it in the contents. Add `written("Pot-roasting", "technique", "pot-roasting")` to the right chapter in `CONTENTS`, where it should be read. Everything after it in that chapter renumbers itself.
3. Regenerate the index with `bun run library:index`. The index is every entry without its text, and the app finds an article's file through it, so until then a new article's address is Not found and it is missing from the contents and the search, and a changed name or summary isn't seen there either. The build doesn't regenerate it for you.
4. Run the library's tests: `bun run test test/domain/library`. Each problem is one line naming the entry and the field:
   - `check.test.ts` runs `libraryProblems` over the real content. It catches a slug used twice or not written as lower-case words joined by hyphens; a `related`, `suits`, `see`, `parent` or substitute slug that leads nowhere ("braising: related "stew" is not an entry"); a parent that is not a family, or a family its own ancestor; a group holding a non-member; a table row with the wrong number of cells; a blank name, summary, section, glance row or source location; no source, an unknown work, or the same work and place cited twice; a month outside 1–12; a practice recipe with no ingredients or steps, or not serving a whole number; and a dish already practised in another lesson, compared by its letters only.
   - The same file runs `contentsProblems`: an entry that no chapter reaches, directly or through a family above it, fails with "pot-roasting: not in the contents". So does a slug in the contents twice, or an entry written as a different kind from the one planned. It also requires every planned article to be written, and every ingredient's names to belong to it alone.
   - `index.test.ts` fails while the index is behind the content.
   - If the entry is a cut on a family with a map, `test/domain/library/pages/LibraryPages.test.tsx` requires it on the map, as a numbered region or a line in the key.
5. Read it in the app. `bun run dev` serves Garnish on http://localhost:9988. Open `/library/pot-roasting` and check what no test can: an unsupported piece of Markdown (a link, a `###` heading) shows as literal text, and the article's number and **Previous** and **Next** follow from where you put it in `CONTENTS`.

A new content file is added to `CONTENT_FILES` in `content/index.ts` and to `CONTENT_BY_FILE` in `content/all.ts`, then the index is regenerated. `index.test.ts` fails if a file in the folder is missing from `CONTENT_FILES`.

A change to the library's pages, rather than its content, is also checked by `bun run e2e library.spec.ts desktop-library.spec.ts`, which drives both layouts over the production build ([Testing](testing.md)).

## Writing a lesson

A lesson takes its shape from *Good Eats*, Alton Brown's television series, and its episode write-ups. Each episode took one subject, an ingredient, a dish or a method, and saw it whole: why it behaves as it does, where it comes from, how to buy it, what to cook it in, and then two or three recipes that put the principle to work. The library keeps the textbook's voice and takes from the show only the shape and the completeness. Nothing in the library cites *Good Eats* yet, and nothing from the show goes in on memory alone.

A lesson has the sections below, in this order, each where the subject has something to say. Leave out a heading with nothing behind it rather than pad it.

1. The opening: what it is, in a paragraph.
2. *Why it works*: the science, in the terms chapter 1 sets, with figures and their conditions.
3. *A short history*: where the dish, food or method comes from, and its relatives in other cuisines. A paragraph or two, not a chronicle.
4. *Choosing* (or *Buying*, *Cuts for…*, *Varieties*): what to look for, in Australian terms, and how much to buy.
5. *The gear*: what to cook it in and why, and what is not worth buying.
6. *Method*: the general method, as numbered steps.
7. *Judging when it is done*, *Common faults* and *Variations*, where they apply.
8. *At a glance* (`glance` on the entry): the figures a reader comes back for, a label and a value each, taken only from the article's own text. Only Braising has it so far.
9. *Practice*: one to three recipes, held as data beside the prose (`Practice` in `library/entry.ts`): a name, what it serves, a sentence on what it shows of the lesson, ingredient lines and steps. Usually one shows the method plainly and one shows its range, as Braising pairs beef shin in red wine with braised fennel, which has no collagen to convert.
10. *Sources*.

Write each ingredient line the way a household types one ("1.5 kg beef shin, cut into 5 cm pieces"). **Save to my recipes** reads the lines against the household's own foods and units, and the page splits each into its amount and food with the same parser. What a save keeps and what it drops is explained in [What does Save to my recipes do?](../understanding/library.md#what-does-save-to-my-recipes-do), with the values in [reference › Library](../reference/library.md#save-to-my-recipes).

A lesson is held to the same checks as any article ([Adding an article](#adding-an-article)). For practice recipes, `libraryProblems` refuses one with no ingredients or steps, one that doesn't serve a whole number, and a dish already practised in another lesson. No test can tell whether a line reads well as a recipe, so save each one on a development database: run `bun run dev`, open the lesson, press **Save to my recipes** and open the saved recipe. A word such as "stick" or "sprig" that names no unit the household has ends up in the line's note, so check that the line still reads cleanly against the starter units and foods.

The library's pictures are traced from public-domain plates ([why](../design/library.md#why-the-drawings-are-traced)). Where a lesson wants a cutaway of the kind the show built, a plate has to be found for it. The traced cut maps in `src/domain/library/components/diagrams/traced/` are generated from the scans and shouldn't be edited by hand, and the script that traced them isn't in the repository.
