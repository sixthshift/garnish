# Importing a recipe

Garnish reads a recipe page with fixed rules. Most recipe sites carry a hidden, machine-readable copy of the recipe for search engines, and that copy is what Garnish takes. A model, when one is set up, does the rest in two passes. The first reads the author's whole recipe and gives the whole of it back in the household's format: its ingredients, its method and what kind of dish it is. Garnish converts the measures to metric. The second pass is a fresh question that compares the result with the author's words and sends back what is wrong. Then a person reviews the finished recipe once. Without a model, fixed rules read the lines and convert imperial amounts.

On the import screen nothing is saved until someone presses **Save**. An assistant importing through the MCP connector has nobody to review it, so its import is saved at once in the page's own words, and what the model makes of it is saved over them when it has been checked.

## One page, from address to Review

The household pastes `https://example.test/char-siu` into **Import from a web page**, or shares the page to Garnish from a phone's browser, which starts reading at once. Its hidden recipe data reads:

```json
{"@type": "Recipe", "name": "Char siu", "recipeYield": "4",
 "recipeIngredient": ["2 lb pork shoulder, cut into strips", "3 tbsp hoisin sauce", "2 tbsp maltose",
                      "1 tbsp soy sauce", "steamed rice, to serve"],
 "recipeInstructions": [{"@type":"HowToStep","text":"Mix the hoisin sauce, maltose and soy sauce, and marinate the pork overnight."},
                        {"@type":"HowToStep","text":"Roast at 400°F for 30 minutes, basting twice."},
                        {"@type":"HowToStep","text":"Slice and serve with rice."}]}
```

The page people read shows the same lines under three headings: *Marinade*, *Pork* and *To serve*. The hidden copy has nowhere to put a heading, so it has lost them.

```
fetch the page ──(refused, or no recipe found)──▶ open it in a headless browser
      │                                                   │
      ▼                                                   ▼
read the hidden recipe data with rules  ◀─────────────────┘
      │
      ▼
model: the whole recipe in the household's format, its measures as the author gave them  ◀──┐
      │                                                                                     │ what was wrong,
      ▼                                                                                     │ up to three times
code: keep only the household's ingredients, units and labels; put the measures in metric        │
      │                                                                                     │
      ▼                                                                                     │
model, asked afresh: does this say what the author's recipe says?  ──(no)───────────────────┘
      │
      ▼
Review (the finished recipe beside the author's) ──▶ Save
```

### Getting the page

A browser can't fetch another site's page for a script, so the server does it. It asks for the page as Chrome would, sending the same headers, the notes a browser attaches to say what it is. A site that answers 403 gets one more try with Firefox's headers, because a fixed set of headers is itself something a site can learn to block.

If the fetch doesn't end in a recipe, Garnish opens the address in a headless browser and reads the page as the browser drew it. A headless browser is a copy of Chromium, the browser Chrome is built on, running on the server with no window. The Garnish Docker image includes one, and a server without one stops at the fetch.

The browser gets past a site that inspects requests more closely than headers can fake, and a site whose recipe is drawn by a script after the page loads. A 404 or a 410 stops at once, since a browser would only draw the same "Page not found", and so does an oversized page. Pages are opened one at a time because each costs a few hundred MB.

Some sites wall off even the headless browser. For those, the **Save to Garnish** bookmark runs on the recipe page in the household's own browser, which is already past the wall, and posts the page's markup to Garnish. From there it is read exactly as a fetched page is.

### Reading it with rules

The rules look for the recipe in three places, in order: the hidden copy most recipe sites carry (a JSON-LD block), the same vocabulary written as HTML attributes (microdata), and finally the link-preview tags every page has. The last gives only a stub: a name, a picture and no lines. A recipe block with no ingredients and no steps counts as a miss, because some sites add an empty one for search engines. Garnish has no rules written for one site's markup, because those break whenever the site changes ([How much can an import decide?](../design/import.md)).

The rules also keep the page's readable text, with its headings marked. They don't use it themselves. The model reads a page with no recipe data from it, and a desktop's editor shows it beside the recipe.

For char siu, everything lands in the recipe's main body, the unnamed part. A page that groups its method into sections (`HowToSection`) gives named parts already.

### Ounces, inches and °F

With a model, nothing rewrites the page before the model reads it. `2 lb pork shoulder` and *Roast at 400°F* reach it as the author wrote them, and the second reading compares the form with those same words. The work is then divided. The model says what each measure is, because that takes understanding: "bake at 425 degrees" on an American page is Fahrenheit, "9x13" is a tin's two sides, and "drop the temperature by 25 degrees" is a change and not a temperature. It writes the author's figure and its unit in braces where they go in the sentence, and Garnish does the sums, because a model can get them wrong. So the house style's version reads `910 g pork shoulder` and *204°C*, and **As written** still reads `2 lb` and *400°F*.

The author's version is the one with ounces in it, wherever it is shown: on Review, in a recipe saved as written, and after a [Restore](restyle.md). Only a pint, a quart, a gallon or a fluid ounce of an ingredient is in millilitres from the start, unless the household has that unit, because a line needs a unit to be scaled and shopped for. The page's line is kept with it.

A line that is two ingredients, such as "1 large egg + 1 egg yolk" or "1/2 tsp each thyme and oregano", becomes a line for each, because the model says it is two. "1 cup plus 2 tablespoons flour" is one amount and stays one line.

With no model, fixed rules do this as the page is read. They convert an imperial amount that has no metric version beside it and split a joined line. They match patterns, so a line they can't be sure of is left as it is. Cups and spoons are left alone either way.

### When the page groups its own ingredients

Many WordPress recipe sites use one plugin, WP Recipe Maker, whose markup does show ingredient groups. Garnish lays those groups over the hidden lines, but only when the counts agree and the names line up. If the card groups the ingredients and not the method, and no model is set up to decide the parts, each step is moved to the part whose ingredients it names. Moving steps uses the household's list of ingredients to see which ones a step names.

### What can be used instead

A swap the author offers is kept as an alternative of its ingredient, not as words in the note. "2 tsp garlic powder (or onion powder)" is garlic powder, with onion powder under it as *or 2 tsp onion powder*. An alternative can be several ingredients together, such as milk and lemon juice for buttermilk, and it scales with the servings ([Scaling, sub-recipes and choices](scaling.md)). It can also be the same ingredient in another size or amount: "1 large onion (or 2 small)" keeps *or 2 onions · small*. When the author says to serve with rice, corn chips or tortillas, the rice is the ingredient and the others are its alternatives, so only the rice goes on the shopping list.

The model records only what the author offers. A swap that names no particular ingredient, such as "or other beans", stays in the note. The meal plan doesn't choose between imported alternatives until the household lets it, in the recipe editor. With no model, a swap stays in the note.

### The author's notes

Many recipes end with notes, and their lines point at them: "2 tsp garam masala (Note 1)". The hidden recipe data has no place for notes, so Garnish reads them from the page itself. It can do that for the two recipe plugins whose markup it knows, WP Recipe Maker and Tasty Recipes. On a page with recipe data from anything else, the notes are missed. A page with no recipe data, or a pasted recipe, is read whole by the model, notes included.

With a model, the notes are part of the recipe it reads, and it puts each thing they say where a cook needs it:

| The note says | It goes to |
|---|---|
| Something to use instead | the ingredient's alternatives |
| A tip or a warning about one thing you do | under that line of the step |
| How to store, reheat or make ahead | **Keeping** |
| Anything else: which cut to buy, a variation | **Notes**, with a short title |

A note that is left is one worth turning to. If it is about one ingredient or one thing you do, that line points at it with a number, in place of the author's "(Note 1)" ([how the numbers work](recipe.md#pointing-at-a-note)). One about the whole dish has no number. The second reading has the author's notes beside the result and reports anything that got lost on the way.

Review shows both: the author's side has the notes whole, and the finished recipe has what is left of them. **Save as written** keeps them whole, and so does a finished recipe whose notes you changed in the editor first. [Restore](restyle.md#getting-the-original-back) brings them back. With no model, they are saved whole, as one note.

### Who decides the parts

The page's reading keeps the parts the page gave, and a page that gave none is one part. The model decides the final parts, because it reads the whole method and can see what is made on its own. For char siu it puts the hoisin, maltose and soy under *Marinade*. Garnish used to ask a model to sort the lines into parts before that, and the form then laid them out again ([why it stopped](../design/import.md#one-model-stage-one-review)).

A recipe saved as its author wrote it keeps the page's own parts.

### What kind of dish it is

A recipe's facets (course, meal, cuisine, diet, main ingredient, method, season) and its tags drive the library's filters and the planner. A page's own labels are a poor guide to them. A site may label every recipe "Western", and its keywords are written for search engines. So an import never takes facets or tags from a page's words.

With a model, the first pass also says what the dish is. It has the household's tag names and, as a hint only, the site's labels, and it answers each layer from its fixed list, with any of the household's tags that fit. A value not on its layer's list is dropped, and so is a tag the household doesn't have. Week (weeknight or weekend) is never asked, because only the household knows how it cooks a dish. For char siu the model might answer course *main*, cuisine *chinese*, main ingredient *pork* and method *oven*. Review shows them above the recipe, so a wrong one is seen before it is saved.

The second pass sees these labels too, and any it calls wrong is taken off, such as *vegetarian* on a dish with fish sauce. With no model, every layer and tag starts empty. An import never creates or offers a tag.

### How each line reads

With a model, the first pass reads every line into an amount, a unit, an ingredient and a note, with the names of the household's units and ingredients and the method in front of it. It decides what in the line matters: "crushed" on a can of tomatoes is kept, and "(Note 1)" is dropped. Garnish's own rules read the lines only when there is no model, or when it couldn't answer. They match words, so they misread a good many:

| The page says | The rules read | The model reads |
|---|---|---|
| 680 g lean, skin-on pork belly | 680 g of an ingredient called "lean" | 680 g pork belly, *lean, skin-on* |
| a third of a cup flour | 1, and no ingredient | ⅓ cup flour |
| 1,500 g flour | 1, and no ingredient | 1500 g flour |
| 1/4 tsp onion or garlic powder | ¼ tsp onion | ¼ tsp onion powder, or garlic powder instead |
| 100 g de beurre doux | 100 g, and no ingredient | 100 g unsalted butter |

Garnish takes the model's reading as it is given, and does three things to it. It converts ounces and pounds. It links each ingredient and unit to the household's own by name. And it looks for slips it can see without understanding the recipe: a line with no reading, a reading over another line's words, or an ingredient said to be on the household's list that isn't. A slip goes back to the model to be put right. If it is still there afterwards, Review marks the line. Garnish never puts its own reading there instead.

Whether a reading is *right* is for the second pass. It sees the author's own line beside the reading, and the page's introduction, where authors often put their best tips, so a spoon that was dropped or an amount ten times too big is sent back. The page's own line is always kept beside the reading.

While the model works, which takes a minute to three, the screen names what it is doing: **Reading the recipe**, **Checking it against the original** and, only when that finds something, **Fixing what it found** and **Checking it once more**. It also offers **Skip, and keep the author’s words**. The question is then called off, and Review opens on the rules' reading with the method as written. If the model can't answer, Review says *Couldn't read this with the model. Look over its amounts and ingredients, and set its course, cuisine and tags yourself.* It then tries the method alone, which is a smaller question.

### Review

With a model, the import has one stop before saving, and it opens finished. The screen shows two things.

- **What Garnish decided by itself**, above the recipe: what kind of dish it is, the ingredients it will add to the household's list, and the lines that name no ingredient. A recipe already here from the same address is linked.
- **The finished recipe beside the author's**, so that what changed can be seen at a glance. The author's ingredients are shown in the page's exact words. **Save as written** keeps the author's steps, and the ingredients as amounts and names, which scaling and the shopping list need. Anything the second reading still objects to is marked on the ingredient or the step it is about. Either version can be the one saved.

**Save recipe** keeps the finished one. **Edit details** opens the recipe editor on the import, to change its name, picture, tags, ingredients or the author's steps. **Done** there comes back to Review. If the steps changed there, or a line was added, moved or removed, the method alone is put in the house style again ([House style and restyle](restyle.md)), and steps edited on Review start over. Correcting what a line says doesn't do that. **Back** in the editor drops what was changed there.

An ingredient or a step of the finished recipe can be put right on Review itself: press the ingredient, or **Edit** under the step. That counts as the household's answer to whatever was marked there. The model isn't asked again, so a step that names the ingredient or its amount keeps its words. The author's side goes on showing the lines as the page had them, and **Save as written** saves those.

**Skip, keep the author's words** ends that wait and shows the recipe as written, to be saved like that.

A word the household has no unit for doesn't stop the line: "2 large eggs" is two eggs, with *large* in the note.

### Check, with no model

With no model set up, the import stops at Check instead: the recipe editor itself, opened on the import. Each ingredient line is matched against the household's units and ingredients:

- A line whose ingredient and unit the household has comes in linked, and Check asks nothing about it.
- A line naming an ingredient or unit the household lacks comes in as its words, and Check asks about it: **Add** it as a new ingredient, **Pick** an existing one, or **Keep as text**.
- A line with no ingredient read from it is listed as kept as written.
- A new ingredient or unit is only a name in the draft until Save, so a cancelled import leaves nothing behind.

Check also warns, without blocking, when a recipe from the same address is already here. It fetches the page's picture through the server, and the readable text sits beside the editor on a desktop. Save is on Check. With a model, the same editor and the same questions are behind Review's **Edit details**.

### A line that came in wrong

Linked doesn't mean right. With no model, Garnish trusts every match its rules make, and some are the wrong ingredient. For char siu, `steamed rice, to serve` comes in linked as white rice, and "steamed" is gone from the line shown. Other lines go further wrong: `1/4 tsp onion or garlic powder` is read as onion, and `1 chicken or beef stock cube` as chicken stock ([more of these](ingredients.md#lines-that-read-differently-than-you-might-expect)).

So read the linked lines too, whether on Review or on Check. In the editor, compare each one with the line the page gave: on a desktop the page's text sits beside the editor, and **Where's this from?** in a line's menu finds it there. Where the ingredient is wrong, pick the right one for the line. Garnish won't remember the choice for the next recipe. To teach Garnish the name, add it to the right ingredient's other names in **Settings › Ingredients**, or merge a wrongly made ingredient into the right one ([One name, two ingredients](vocabulary.md#one-name-two-ingredients)).

### Save

Save validates the draft with the same schema every recipe save uses. Ingredients and units named by the draft are created then. The picture is uploaded after the recipe is stored, and if that fails the recipe is kept and a notice says so.

## Other ways in

Every way in ends on the same Review, or the same Check with no model, except two that save with nobody reviewing: **Bring in from Mealie or Tandoor** and an assistant's `import_recipe`.

### Paste the recipe

If the pasted text is a page's HTML (someone used view-source on a site that blocks the fetch), it is read exactly as a fetched page is: the same rules, the page's own groups and the same two passes. Markup the rules can make nothing of is read by the model. Plain prose can only be read by a model: it is asked to copy lines verbatim, to write the list a cookbook would where the text only names things as it goes ("a third of a cup of flour" becomes "1/3 cup flour"), and never to invent a line, a time or a quantity, but there is nothing to check its answer against. Review, where every line is in front of the household, is the safeguard. With no model, prose isn't sent anywhere. Check opens on an empty recipe with the pasted text in the ingredient box.

### A file from Mealie or Tandoor

**Upload a recipe file** reads one recipe from another app's export, telling the two apps apart by the file's shape. The other app has already parsed the lines, so no model is asked, and its tags and categories are the household's own from that app, so they are kept. A file holding several recipes is sent to **Settings › Backup › Bring in from Mealie or Tandoor**, which saves every recipe not already here, by address and then by name, with no review.

### An assistant, through the MCP connector

`import_recipe` reads a recipe exactly as the screen does, with the same two passes. Only the order of saving differs, because an assistant's call can't wait a minute for an answer.

1. Garnish gets the page and saves the recipe at once in the page's own words. A line that plainly names one of the household's ingredients is linked to it. No ingredient is made and no label is set. The assistant gets its answer here.
2. In the background, the model reads the whole recipe, Garnish does the sums, and a fresh question reviews the result against the page.
3. Garnish writes the result over the first version: the ingredients, the parts, the labels and the method in the house style. The author's version is kept for **Restore original steps**.

So for a few minutes the recipe looks rough: ounces, unlinked lines and one long part. Its page says **Still being read** and shows the finished recipe when it is ready, unless something is open over the page or it is being cooked from. Nobody reviews it before it is saved, so Garnish is more careful than on the screen. If the review still finds something lost, changed or added after three corrections, the author's method stays. The ingredients and the labels are saved all the same, and Diagnostics records what was found. Layers the assistant sends with the address are kept over the model's.

If someone changes a line or a step while Garnish is reading, the change wins. The lines then stay as they are, and only the method is put in the house style. A rating, a tag or a new name gets in nobody's way. If the model can't answer, the lines are read by the rules, as with no model, and the method is tried alone. If the server restarts in that minute, the reading is lost and the recipe stays in the page's words. Its method can still be restyled, and its lines matched in the editor.

A page imported before, from the same address, is not saved again. A page with only a stub isn't saved without a model. With a model, its text is first read into a recipe, with nothing to check that against, and the call waits for it. [The MCP connector](mcp.md) covers the connector.

## Can an import reach the household's own network?

Fetching the recipe's picture can't reach it. Fetching the page itself can.

Fetching the picture is fenced, because its address comes from a page nobody in the household wrote. Every address the host resolves to is checked first, and anything on the server's own machine or a private network is refused. Each redirect is checked again, and only image formats are accepted. A picture hosted on the household's own network is refused too, which is deliberate. The check doesn't pin the address it looked up, so a DNS server that answers differently the second time can get round it.

The page fetch and the headless browser have no such fence. The fetch follows redirects on its own, and neither it nor the browser checks where an address points. On the import screen that matters little, since whoever is using it is already on the household's network. Through the connector it does matter: `/api/mcp` faces the internet, and a connected client can hand `import_recipe` any address, such as a router's admin page or `http://localhost`. The server will request it from inside the household's network. The client learns whether the address answered and with what status. If the page has a title or recipe data, the answer or the saved recipe carries what it said, and with a model set up, the model's reading of the page's text is saved as a recipe. This is a current limit.

Design · [How much can an import decide?](../design/import.md) · [Checks for contributors](../development/checks.md#import)
