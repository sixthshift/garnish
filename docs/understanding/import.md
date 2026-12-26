# Importing a recipe

An import is a translation. Someone else's recipe goes in, with its ounces, its "(Note 1)" and its long paragraphs, and it comes out written the way your household cooks from it. The author's own words are kept beside it.

A model does the understanding, so this page is mostly about an import with [AI turned on](../guides/turn-on-ai.md). Garnish can import [without one](#with-no-model) too. Fixed rules then do what they can, and the method stays in the author's words.

## What does an import change?

Say you find this char siu on an American site and paste its address into **Import from a web page**.

```
2 lb pork shoulder, cut into strips (Note 1)
3 tbsp hoisin sauce
2 tbsp maltose (or honey)
1 tbsp soy sauce
steamed rice, to serve

1. Mix the hoisin sauce, maltose and soy sauce. Add the pork and marinate overnight.
2. Roast at 400°F for 30 minutes, basting twice.
3. Slice and serve with rice.

Notes
1. Pork: ask for shoulder with some fat through it. Leaner cuts dry out.
2. Watch the last 5 minutes, because the glaze burns quickly.
3. Leftovers keep for 3 days in the fridge.
```

A minute or so later, Garnish shows you both versions and asks which to save:

![Review, with the author's char siu on the left as three paragraphs and a list of notes. On the right is the finished recipe in two parts, Marinade and Pork, with metric amounts, a Start ahead banner, a warning under the roasting line, and one note left at the end.](../screenshots/import-review.png)

*A made-up page, and a model's answer written by hand to show a good result. Garnish did the rest as it would for any import.*

| The author wrote | You get | Why |
|---|---|---|
| 2 lb, 400°F | 910 g, 204°C | The household cooks in metric. Cups and spoons stay as they are. |
| maltose (or honey) | maltose, with *or 2 tbsp honey* under it | The swap scales with the servings, and only the maltose goes on the shopping list. |
| One list of ingredients | **Marinade** and **Pork** | The model reads the method and sees what is made on its own. |
| marinate overnight | A **Start ahead** banner | You want to know that before the day you cook. |
| steamed rice, to serve | white rice, *steamed, to serve* | The line now names an ingredient on your own list. |
| Nothing about what kind of dish it is | Main, Chinese, Pork, Oven | Your filters and the planner use these. |
| Three notes | A warning, a **Keeping** line and one note | Each thing is said [where you need it](#the-authors-notes). |

A line that holds two ingredients, such as "1 large egg + 1 egg yolk", becomes two lines. The method's wording follows the [house style](restyle.md#what-is-the-house-style), the same one a restyle uses.

## Who does what?

Each part of the job goes to whoever is good at it. Understanding a sentence takes a model. Arithmetic doesn't, and a model can get it wrong, so Garnish does the sums itself.

```mermaid
flowchart TD
  accTitle: How an import is made
  accDescr: Fixed rules find the recipe on the page. A model rewrites it. Garnish converts the measures. A model asked afresh compares the result with the author's words, and sends it back up to three times. Then you review it and save.
  page([The recipe page]) --> rules
  rules["<b>Fixed rules</b><br/>find the author's recipe on the page"]:::code --> read
  read["<b>The model</b><br/>rewrites the whole recipe<br/>in your household's format"]:::model --> sums
  sums["<b>Garnish</b><br/>puts the measures in metric and<br/>links each ingredient to your own"]:::code --> check
  check["<b>The model, asked afresh</b><br/>does this still say what the author said?"]:::model
  check -- "no, and here is what's wrong<br/>(up to three times)" --> read
  check -- "yes, or out of tries" --> you
  you["<b>You</b><br/>compare the two and choose"]:::person --> saved([Saved])
```

- **The rules** look for the hidden copy of the recipe that most sites carry for search engines. It holds the author's exact words. The rules also know where two common WordPress recipe plugins put the author's notes, because the hidden copy has no place for them.
- **The first reading** answers for the whole recipe at once: every ingredient, the parts, the method and what kind of dish it is. It is given the names of your ingredients, units and tags to choose from.
- **Garnish** does what needs no judgement. It converts pounds, inches and °F. It drops any label that isn't on its own list or among your tags. It also notices when a line was skipped or two were mixed up, and sends that back to the model. It never swaps in a guess of its own.
- **The second reading** starts with no memory of the first. It gets the author's recipe and the finished one, and says what was lost, changed or added. A label it calls wrong is taken off.

While you wait, the screen says which of these it is on. It takes a minute to three. **Skip, and keep the author's words** ends the wait.

## The author's notes

Notes at the bottom of a page are easy to miss at the stove, so the model moves what they say to where it is useful:

```mermaid
flowchart LR
  accTitle: Where the author's notes go
  accDescr: A swap goes under its ingredient. A tip or warning goes under its line of the step. Storing and reheating goes to Keeping. Anything else stays a note, with a number on the line it is about.
  swap["Something to<br/>use instead"] --> ingredient["Under the ingredient"]:::code
  tip["A tip or warning about<br/>one thing you do"] --> step["Under that line<br/>of the step"]:::code
  store["How to store, reheat<br/>or make ahead"] --> keeping["Keeping"]:::code
  other["Anything else:<br/>which cut to buy, a variation"] --> note["Notes, with a number<br/>on the line it is about"]:::code
```

So a note that is left is one worth turning to. The pork line carries a small **1** in place of the author's "(Note 1)", and pressing it opens the note right there ([how the numbers work](recipe.md#pointing-at-a-note)). A note about the whole dish has no number.

Garnish can miss a page's notes. It finds them on sites that use WP Recipe Maker or Tasty Recipes. On another site that has the hidden copy, they don't come across, and Review shows none on either side. If you remember notes on the page, look for them on Review.

## Review

Everything is on one screen, and nothing is saved until you press **Save recipe**.

- At the top is **what Garnish decided by itself**: the kind of dish, the ingredients it will add to your list, and any line where it found no ingredient. If you already have a recipe from the same address, it says so.
- Below are **the two versions**. The finished one is chosen. Pick **As written** to keep the author's method instead.
- **Marks** show anything the second reading still objects to, on the ingredient or step it is about.

To fix something, press the ingredient, or **Edit** under the step. **Edit details** opens the full editor for the name, the picture, the tags and everything else.

### What should I check?

The second reading catches most slips, such as a dropped spoonful of sugar or an amount ten times too big. It is still a model, though, and a mistake that both readings miss reaches you with no mark on it. Three places are worth a look:

- **The amounts**, against the author's on the left. That is where a mistake costs you a dinner.
- **New ingredients** at the top. If one is another name for something you already have, press its line and pick yours. Garnish won't remember that for next time unless you [add the name to your ingredient](vocabulary.md#one-name-two-ingredients).
- **The kind of dish**, if you filter or plan by it. *Vegetarian* on a dish with fish sauce matters more than *Chinese* on one that isn't. An import never says whether a dish suits a weeknight, because only you know that.

Read the whole recipe when the author's side didn't come from the hidden copy. That happens with a recipe you pasted as plain text, or a page with no recipe data. A model wrote down the author's side too, so the second reading had nothing independent to compare with. Check it against the page or your own text.

## When it goes differently

### The site won't hand over the page

Some sites turn away anything that isn't a person with a browser. Garnish tries harder in steps, and the last one is yours:

```mermaid
flowchart TD
  accTitle: How Garnish gets a page
  accDescr: Garnish asks for the page as a browser would. If that brings no recipe, it opens the page in a browser of its own. If that fails too, you use the Save to Garnish bookmark. A page that doesn't exist stops at once.
  ask["<b>Garnish asks for the page</b><br/>the way Chrome would, then Firefox"]:::code
  ask -- "recipe found" --> go([Carry on])
  ask -- "page doesn't exist" --> stop([Stop, and say so])
  ask -- "refused, or no recipe" --> open["<b>Garnish opens it in a browser of its own</b><br/>and reads what is drawn"]:::code
  open -- "recipe found" --> go
  open -- "still refused" --> mark["<b>You press Save to Garnish</b><br/>on the page, in your own browser"]:::person
  mark --> go
```

The **Save to Garnish** bookmark works because your browser is already past the wall. It sends Garnish the page you are looking at, and the import carries on as usual. Garnish's own browser comes with the Docker image. A server without one skips that step.

### With no model

The import stops at **Check** instead of Review. Check is the recipe editor, filled in from the page. Fixed rules have converted pounds, inches and °F and matched each line to your ingredients by its words. The method keeps the author's words, the notes are saved whole, and the kind of dish is yours to fill in.

Where a line names an ingredient or unit you don't have, Check asks: **Add**, **Pick** one of yours, or **Keep as text**. It asks nothing about a line it matched, and a match can be wrong:

| The page says | The rules read |
|---|---|
| 680 g lean, skin-on pork belly | 680 g of an ingredient called "lean" |
| 1/4 tsp onion or garlic powder | ¼ tsp onion |
| a third of a cup flour | 1, and no ingredient |

So read every line, including the ones it doesn't ask about. **Where's this from?** in a line's menu finds it in the page's text, on a desktop. [How Garnish reads an ingredient line](ingredients.md) explains the matching.

### The model can't answer, or you skip it

Review opens with the author's method and the lines as the rules read them, and says so. If the model failed, Garnish then asks it for the method alone, which is a smaller question. If you skipped it, nothing more is asked. You can use **Restyle steps** on the saved recipe later.

### You have text or a file

- **Paste the recipe** takes a page's source or plain text. A page's source is read just as the page would be. Plain text needs a model. With none, it lands in the editor's ingredient box for you to sort out.
- **Upload a recipe file** takes one recipe from Mealie or Tandoor. That app has already sorted the lines and tags, so no model reads them again. With a model, the method is still put in the house style.
- **Bring in from Mealie or Tandoor**, in **Settings › Backup**, saves a whole collection at once, with no Review. It skips the recipes you already have.

### An assistant, through the MCP connector

When [an assistant](mcp.md) imports a page for you, it can't wait minutes for an answer, and nobody is looking at Review. So Garnish saves first and reads afterwards:

```mermaid
sequenceDiagram
  accTitle: An assistant's import
  accDescr: The assistant sends an address. Garnish saves the recipe in the page's own words and answers. Then the model reads and checks it, and Garnish saves the finished recipe over the first version.
  actor A as Assistant
  participant G as Garnish
  participant M as Model
  A->>G: Import this address
  Note over G: Saves it in the page's own words
  G-->>A: Saved, still being read
  G->>M: Rewrite the whole recipe
  M-->>G: The finished recipe
  G->>M: Does it say what the author said?
  M-->>G: Yes, or what's wrong
  Note over G: Saves the finished recipe over the first
```

For a few minutes the recipe looks rough, with ounces and one long list, and its page says **Still being read**. The model and the checks are the same as on the screen. What differs is what happens when something goes wrong:

- **If the second reading still objects** after three corrections, the author's method stays. The ingredients and the kind of dish are saved all the same.
- **If someone changes a line or a step meanwhile**, their change wins and the ingredients stay as they are. The method is then put in the house style on its own.
- **If the model can't answer**, the rules read the lines, and the method is tried alone.
- **If the server restarts meanwhile**, the reading is lost and the recipe stays in the page's words. **Restyle steps** still works on it.

An assistant can hand Garnish any address, including one on your home network. [What that exposes](../reference/import.md#addresses-the-server-fetches) is worth knowing before you connect one.

## What is always kept?

The author's recipe stays behind the finished one: the steps, the notes and the amounts as they were. **Restore original steps** in the recipe's ⋯ menu [brings it back](restyle.md#getting-the-original-back). Each ingredient also keeps the line it came from.

A backup is the exception. It carries the finished recipe and not the author's version behind it, so once you restore a backup, there is no original to go back to. The recipe still links to the page it came from.

---

Why it works this way is in [How much can an import decide?](../design/import.md). Limits, error messages and where each stage lives in the code are in [Import](../reference/import.md), and what a change must not break is in [Checks](../development/checks.md#import).
