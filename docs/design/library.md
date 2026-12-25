# Why the library is built this way

The library is a cookery textbook that ships with Garnish. A recipe manager can tell a cook what to do tonight. The library is there so the cook learns why it works, the way a kitchen shelf keeps a reference book beside the household's own recipes. A proposed change should leave the household knowing more, not just holding a longer index.

## Why the household can't edit it

Every article is written once and shipped as part of Garnish's code. None of it is in the database, a backup or a migration, and no screen edits it. If articles lived in the database and the household could change them, a later release could not safely correct or extend an article without overwriting the household's edits. Keeping the content read-only also keeps it out of the backup and the recipe editor entirely. The cost is that a wrong figure stays wrong until the next release, which is why the facts are checked before they ship ([Writing the library](../development/library-contents.md#how-an-article-is-written)).

## How it reaches the household's recipes

An article about an ingredient lists the household's recipes that use it, matched through the household's ingredients by name. The library's own ingredient articles are not entries in the household's list. A seeded ingredient for every article would flood the ingredients list, the ingredient parser and the shopping list's merging, all of which work today exactly as they would without a library.

Names sometimes mean another cut in a particular kitchen, or match nothing. So a household can correct the match on an ingredient's sheet, and that correction is the household's data: it goes in the backup and goes with the ingredient when the ingredient is deleted or merged. A correction that only repeats what the names already say isn't kept, so the ingredient keeps following its names if they change. [The library](../understanding/library.md#which-of-your-recipes-appear-beside-an-article) shows what the household sees.

## Why every entry is an article with sources

An entry is written prose under headings chosen for its subject, not a form with fixed sections for each kind. Fixed sections made every page read like a settings panel, and a subject could not be told the way it needs. Only what the app itself uses stays as fixed data beside the prose: other names, family, months, substitutes, what a method suits, a drawing, a table's rows.

Each article names the works it draws on, by book and chapter. A page number nobody can check is worse than none, so pages are never cited. Facts that hurt when wrong, such as food safety, grading and labelling, are checked against the Australian authority and cited to it rather than left out. A textbook that can't say how hot chicken must be is not one.

## Why lessons end in recipes

Where a subject is studied rather than looked up, its article is a lesson that sees the subject whole and ends in one to three practice recipes, on the model of Alton Brown's *Good Eats*. A principle is learnt by cooking it once. The practice recipes are held as data, with ingredient lines written as a person would type them, so **Save to my recipes** can make one the household's own.

A lesson does not link to the household's own recipes in place of practice recipes. The library ships with Garnish and cannot know them, and a lesson has to teach before the household has cooked anything. A dish is practised in one lesson only.

## Why the drawings are traced

A picture of an animal, a hand or an ingredient starts from art a person made. The cut maps are traced from the hanging sides in Isabella Beeton's *Book of Household Management*, a public-domain book with one engraver for beef, lamb and pork. Drawings built in code, in several styles, all read as machine-made: typed geometry is too even. A real engraver's line, with its unevenness, tells the reader a person drew it. Tracing keeps that line and still gives the app regions to press and tint. Taking every animal from one book keeps the maps a set; a better single steer from another source was rejected because it had no lamb or pork to match. A chart meant to look exact, such as a temperature scale or a timeline, may still be drawn in code.

## Why it loads in pieces

The whole library is several megabytes, most of the app's download, for a page most visits never open. So the build ships a small index for the contents, search and ingredient matching, and each article's text loads with its subject's file when first opened. A change that makes the app's first page load every article undoes this.

## Checking a change

A change to an article follows [Writing the library](../development/library-contents.md). A change to the library's pages or to how it meets household data is covered by [Checks by feature › Library](../development/checks.md#library). The reading layout, the book serif and the article on the page rather than in a card are explained in the [design language](design-language.md).
