# The library

Open **Library**, go to chapter 3, *Heat and its methods*, and choose **Braising**, lesson 3.13. Everything on that page, the article, its number and its two practice recipes, came with the version of Garnish the server is running. The articles are part of Garnish itself, not part of the household's data. So an article changes only when Garnish is updated, a backup or a restore never touches one, and nobody in the household can correct a word of it from the app.

The library meets the household's own data in two places. An article about an ingredient, such as beef shin, lists the household's recipes that use it. A practice recipe at the end of a lesson can be copied into the household's recipes with **Save to my recipes**.

## What is an article made of?

Braising has a one-line summary, then the article itself, divided into sections such as *Why it works*, *A short history* and *Method*. It ends with its sources: the books it draws on, each named by chapter, never by page. Beside the text it lists the cuts the method suits (beef shin, chuck, lamb shank and others) and related articles such as Stewing and Fond, each a link.

Its last section holds two practice recipes, Beef shin in red wine and Braised fennel. Their ingredient lines are written the way a person types them ("1.5 kg beef shin, cut into 5 cm pieces"). Any article with practice recipes is shown as a *lesson*. The others are reference articles, such as an ingredient, a piece of equipment or a table, and each kind sits on its own shelf.

## Where does "Lesson 3.13" come from?

Nothing stores the number. Each chapter lists its items in reading order, and a number is an article's place in that list. Most items are articles. The rest are terms, short definitions such as Fond and Deglaze that make up the chapter's glossary, and only articles are counted. In chapter 3, Choosing a method is 3.1, Searing 3.2, and Braising is the thirteenth article, so it is 3.13. Its sections are numbered 3.13.1 onwards, and its page offers **Previous** (Steaming) and **Next** (Stewing).

Because the number is a position, an update that adds an article earlier in a chapter renumbers everything after it. A number noted down from one version may point at a different article in the next.

A term has no number and no neighbours. A cut such as Shin isn't listed in the contents at all. It is reached through its family, Beef, so its page shows Beef's chapter and has no number.

## How does search find an article?

Search runs in the browser, on every keystroke, and nothing goes to the server. It uses the same matching as the recipe search ([Finding a recipe](search.md)). Case and accents are ignored, so "creme" finds Crème fraîche. Common endings are trimmed, so "braise", "braised" and "braising" find the same articles. Every word you type must appear somewhere, in any order.

What decides the order is where the words were found. A match in an article's name comes before a match in one of an ingredient's other names, and both come before a match in the summary. Searching "gravy" finds Gravy first, because the word is its name, then Shin, because one of Shin's other names is "gravy beef". Searching "braised beef" finds only Shin, whose summary speaks of "gravy beef" and "braising", and "braised" and "braising" trim to the same word. The exact order is in [reference › Library](../reference/library.md#search).

Search reads only names, other names and summaries. The body of an article is never searched, so a word that appears only in the text finds nothing. A misspelling finds nothing either, and an irregular form ("ate" for "eat") isn't matched.

## Which of your recipes appear beside an article?

Open **Shin** and the page asks the server for the household's ingredients, the matches the household has set by hand, and then the recipes that use the matched ingredients. Braising is a technique, not an ingredient, so its page asks for nothing.

A household ingredient belongs to an article in one of two ways:

- By hand. In **Settings › Ingredients**, an ingredient's sheet has **In the library**. Choose an article, or clear it to keep the ingredient out of the library. A choice made here always wins over the name. It is the household's data, so a backup carries it with the ingredient.
- By name. Otherwise Garnish compares the ingredient's name, plural and other names, whole, with the names each article answers to, ignoring case, accents and spacing. Shin answers to "shin", "gravy beef", "beef shin", "osso buco" and a few more, so a household ingredient called *gravy beef* matches it. Each name belongs to one article only, so an ingredient can't match two sibling cuts.

A family collects its members' ingredients, so the Beef page lists recipes made with any cut of beef. The section is headed **Your recipes**, with "Made with gravy beef, …" underneath so a wrong match is easy to spot and fix in Settings › Ingredients. If the server can't be reached, the article still opens without the section.

Nothing in the household's data points at an article except those hand-made matches. If an update renames or removes the article an ingredient was matched to, Garnish ignores the old match and the ingredient goes back to matching by name.

## What does Save to my recipes do?

Each practice recipe has a **Save to my recipes** button. Garnish takes that recipe and saves it the way it saves an import nobody is there to review. The name, servings and steps are kept as written, and "what it shows" becomes the description. The source is the lesson's address, `/library/braising`, so the saved recipe links back to its lesson.

Each line is read against the household's own ingredients and units. The save makes a new ingredient only when it read the line plainly, and it never makes a unit ([reference › Ingredient lines](../reference/recipes.md#ingredient-lines)). Lessons write counts such as "1 stick celery" and "4 sprigs thyme". If the household has no unit called *stick* or *sprig*, those words end up at the front of the line's note ("celery, stick, diced"). Add the unit in Settings › Units and correct the line, or leave it.

A second press doesn't save a second copy. If a recipe already has this lesson as its source, or any recipe has the same name, the card says **Already in your recipes:** and links to it. A saved recipe is a copy. Later changes to the lesson don't reach it, and saving again doesn't update it.

## What happens without a connection?

The library is too large to download whole just to show the contents. So the phone fetches it in pieces: first a list of every article without its text, which the contents, search and ingredient matching read, and then each article's text with the others on its subject, when one of them is first opened. The phone keeps no copy of Garnish beyond what the browser has already fetched ([The phone app](pwa.md#what-happens-when-the-wi-fi-drops)). So with the connection gone:

- An article whose text was already fetched while the app was open still opens, without **Your recipes**.
- An article not yet fetched, like any page not yet visited, says **This page needs a connection**.
- **Save to my recipes** is disabled.

A page left open across an update reloads itself onto the new version the next time it reaches for a piece it hasn't loaded. So the articles on a device are never older than the version the page is running.

## Where do the drawings come from?

The cut maps for beef, lamb and pork are traced from the wood engravings in Isabella Beeton's *Book of Household Management*. A cut is shown on its family's map with itself highlighted. Each region is a link, and a key beside the drawing lists every cut in words, so the drawing is a shortcut and never the only way in. [Why the library is built this way](../design/library.md) explains the choice of engravings.

Design · [Why the library is built this way](../design/library.md) · [Checks for contributors](../development/checks.md#library)
