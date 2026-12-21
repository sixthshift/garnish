# Importing a recipe

Garnish reads a recipe page with fixed rules. Most recipe sites carry a hidden, machine-readable copy of the recipe for search engines, and that copy is what Garnish takes. Garnish then puts the lines in the household's terms itself, converting imperial amounts to metric by arithmetic. A model, when one is set up, is asked two narrow questions: which heading each line sat under, and what kind of dish this is. Its answer to the first is held to Garnish's own lines. If the sorting changes a single word of them, it is thrown away and Garnish's reading is kept.

On the import screen nothing is saved until someone presses **Save**. An assistant importing through the MCP connector has nobody to review it, so its import is saved as soon as it passes Garnish's checks.

## One page, from address to Check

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
convert imperial amounts and split joined lines
      │
      ├──▶ model: sort the lines into parts ──▶ check: same lines? if not, keep the page's
      └──▶ model: what kind of dish is it?  ──▶ keep only values on the lists
      │
      ▼
Check (the recipe editor) ──▶ Style (with a model) ──▶ Save
```

### Getting the page

A browser can't fetch another site's page for a script, so the server does it. It asks for the page as Chrome would, sending the same headers, the notes a browser attaches to say what it is. A site that answers 403 gets one more try with Firefox's headers, because a fixed set of headers is itself something a site can learn to block.

If the fetch doesn't end in a recipe, Garnish opens the address in a headless browser and reads the page as the browser drew it. A headless browser is a copy of Chromium, the browser Chrome is built on, running on the server with no window. The Garnish Docker image includes one, and a server without one stops at the fetch.

The browser gets past a site that inspects requests more closely than headers can fake, and a site whose recipe is drawn by a script after the page loads. A 404 or a 410 stops at once, since a browser would only draw the same "Page not found", and so does an oversized page. Pages are opened one at a time because each costs a few hundred MB.

Some sites wall off even the headless browser. For those, the **Save to Garnish** bookmark runs on the recipe page in the household's own browser, which is already past the wall, and posts the page's markup to Garnish. From there it is read exactly as a fetched page is.

### Reading it with rules

The rules look for the recipe in three places, in order: the hidden copy most recipe sites carry (a JSON-LD block), the same vocabulary written as HTML attributes (microdata), and finally the link-preview tags every page has. The last gives only a stub: a name, a picture and no lines. A recipe block with no ingredients and no steps counts as a miss, because some sites add an empty one for search engines. Garnish has no rules written for one site's markup, because those break whenever the site changes ([How much can an import decide?](../design/import.md)).

The rules also keep the page's readable text, with its headings marked. They don't use it themselves. It is there so the model can see that *3 tbsp hoisin sauce* sat under *Marinade*.

For char siu, everything lands in the recipe's main body, the unnamed part. A page that groups its method into sections (`HowToSection`) gives named parts already.

### Putting it in the household's terms

Before the result leaves the importer, imperial amounts with no metric version written beside them are converted and rounded as a cook would. `2 lb pork shoulder` becomes `910 g pork shoulder`, and *Roast at 400°F* becomes *Roast at 204°C*. A line such as "1 large egg + 1 egg yolk" is split into two lines. Cups and spoons are left alone, and so is an amount already written beside its metric twin ("1 lb / 500 g"). This is arithmetic, so it happens with or without a model. The readable text is not converted, because it is the page as it was.

### When the page groups its own ingredients

Many WordPress recipe sites use one plugin, WP Recipe Maker, whose markup does show ingredient groups. Garnish lays those groups over the hidden lines, but only when the counts agree and the names line up. If the card groups the ingredients and not the method, each step is moved to the part whose ingredients it names. Moving steps uses the household's list of foods, to see which foods a step names. When that places everything, the model isn't asked to sort, and the household doesn't wait for it.

### What the model is asked, and how it is kept honest

With a model set up, Garnish asks it to sort the lines it already has into parts, using the page's text to see the headings. The rules' reading is sent with the question as the anchor: the version the answer is held to. The prompt is blunt: copy every line and step byte for byte, exactly once, and never add, drop, merge or reword one.

It can be blunt because the answer is checked mechanically. Garnish collects every ingredient line from the anchor and every one from the answer, ignoring which part each is in, and compares them as two bags of lines. It does the same with the steps. HTML entities, runs of spaces and the ends of lines are tidied first. Otherwise the comparison is exact, down to the case. Part names aren't compared, since naming the parts is the model's job.

A good answer for char siu puts the hoisin, maltose and soy under *Marinade*, the rice under *To serve*, and the pork and the steps in the main body. Every line is the anchor's, so it passes.

Now suppose the model wrote `3 tablespoons hoisin sauce` where the page said `3 tbsp`. The bags no longer match. Garnish throws away the model's sorting and keeps the page's content, all in the main body again. It records a warning in **Settings › Diagnostics** listing the missing and added lines, and Check opens with one line: *Couldn't sort this into parts. You can add parts yourself.* A failed or timed-out model call ends the same way. The rejected answer isn't offered, because anything the sort could have done can be done by hand on Check.

The check compares lines, not where they went. A model that files the rice under *Marinade* passes, and Check is where someone moves it back.

While the model works, the screen offers **Skip sorting into parts**, which stops the waiting and opens Check on the rules' version. During the description it offers **Skip, and set its course and tags yourself**. The request already sent is not cancelled, and its answer is ignored when it arrives.

### What kind of dish it is

A recipe's facets (course, meal, cuisine, diet, main ingredient, method, season) and its tags drive the library's filters and the planner. A page's own labels are a poor guide to them. A site may label every recipe "Western", and its keywords are written for search engines. So an import never takes facets or tags from a page's words.

With a model, Garnish asks a second question at the same time as the sort. It sends the whole recipe and the household's tag names, with the site's labels as a hint only, and asks for each layer from its fixed list and for any of the household's tags the recipe's own words support, quoting those words. A value not on its layer's list is dropped. A tag the household doesn't have is dropped, and so is one whose quote isn't in the recipe. Week (weeknight or weekend) is never asked, because only the household knows how it cooks a dish. For char siu the model might answer course *main*, cuisine *chinese*, main ingredient *pork* and method *oven*. Check opens with those set, so a wrong one is a tap to remove.

If the model can't answer, Check opens with every layer empty and says *Couldn't work out its course, cuisine and tags. Set them yourself.* With no model, every layer and tag starts empty. An import never creates or offers a tag.

### Check

Check is the recipe editor itself, opened on the import. Each ingredient line is matched against the household's units and foods:

- A line whose food and unit the household has comes in linked, and Check asks nothing about it.
- A line naming a food or unit the household lacks comes in as its words, and Check asks about it: **Add** it as a new food, **Pick** an existing one, or **Keep as text**.
- A line with no food read from it is listed as kept as written.
- A new food or unit is only a name in the draft until Save, so a cancelled import leaves nothing behind.

Check also warns, without blocking, when a recipe from the same address is already here. It fetches the page's picture through the server, and the readable text sits beside the editor on a desktop. With a model, **Continue** goes to **Style**, where the method is rewritten in the house style and where Save is ([House style and restyle](restyle.md)). Without a model, Check has the Save button.

### A line that came in wrong

Linked doesn't mean right. Check trusts every match, and some matches are the wrong food. For char siu, `steamed rice, to serve` comes in linked as white rice, and "steamed" is gone from the line Check shows. Other lines go further wrong: `1/4 tsp onion or garlic powder` is read as onion, and `1 chicken or beef stock cube` as chicken stock ([more of these](ingredients.md#lines-that-read-differently-than-you-might-expect)).

So read the linked lines too. Compare each one Check shows with the line the page gave: on a desktop the page's text sits beside the editor, and **Where's this from?** in a line's menu finds it there. Where the food is wrong, pick the right one for the line. Check won't remember the choice for the next recipe. To teach Garnish the name, add it to the right food's other names in **Settings › Foods**, or merge a wrongly made food into the right one ([One name, two foods](vocabulary.md#one-name-two-foods)).

### Save

Save validates the draft with the same schema every recipe save uses. Foods and units named by the draft are created then. The picture is uploaded after the recipe is stored, and if that fails the recipe is kept and a notice says so.

## Other ways in

Every way in ends on the same Check, except two that save with nobody reviewing: **Bring in from Mealie or Tandoor** and an assistant's `import_recipe`.

### Paste the recipe

If the pasted text is a page's HTML (someone used view-source on a site that blocks the fetch), it is read exactly as a fetched page is: the same rules, the page's own groups, the model's sort with its check, **Skip**, and the same note on Check when the sort doesn't land. Markup the rules can make nothing of is read by the model, with no anchor. Plain prose can only be read by a model, with no anchor: it is asked to copy lines verbatim and never invent a line, a time or a quantity, but there is nothing to check its answer against. Check, where every line is in front of the household, is the safeguard. With no model, prose isn't sent anywhere. Check opens on an empty recipe with the pasted text in the ingredient box.

### A file from Mealie or Tandoor

**Upload a recipe file** reads one recipe from another app's export, telling the two apps apart by the file's shape. The other app has already parsed the lines, so no model is asked, and its tags and categories are the household's own from that app, so they are kept. A file holding several recipes is sent to **Settings › Backup › Bring in from Mealie or Tandoor**, which saves every recipe not already here, by address and then by name, with no review.

### An assistant, through the MCP connector

`import_recipe` runs the screen's sequence up to Check: the fetch, the browser, the rules, the page's own groups, the model's sort and the model's description. Layers the assistant sends with the address replace the model's. Then, with nobody to answer Check's questions, it saves. No unit is ever made, and a food is made only for a line that reads plainly ([how that is decided](ingredients.md#what-if-a-word-isnt-a-unit-or-a-food)). Anything else is kept as its own text. A page imported before, from the same address, is not saved again. The lines Garnish couldn't tie to a food go back to the assistant to settle, and Garnish then rewrites the method in the house style in the background. That rewrite is written without anyone looking, if it passes the same facts check the Style page uses. A page with only a stub isn't saved without a model. With a model, the model reads the page's text and that reading is saved, with no anchor to check it against. [The MCP connector](mcp.md) covers the connector.

## Can an import reach the household's own network?

Fetching the recipe's picture can't reach it. Fetching the page itself can.

Fetching the picture is fenced, because its address comes from a page nobody in the household wrote. Every address the host resolves to is checked first, and anything on the server's own machine or a private network is refused. Each redirect is checked again, and only image formats are accepted. A picture hosted on the household's own network is refused too, which is deliberate. The check doesn't pin the address it looked up, so a DNS server that answers differently the second time can get round it.

The page fetch and the headless browser have no such fence. The fetch follows redirects on its own, and neither it nor the browser checks where an address points. On the import screen that matters little, since whoever is using it is already on the household's network. Through the connector it does matter: `/api/mcp` faces the internet, and a connected client can hand `import_recipe` any address, such as a router's admin page or `http://localhost`. The server will request it from inside the household's network. The client learns whether the address answered and with what status. If the page has a title or recipe data, the answer or the saved recipe carries what it said, and with a model set up, the model's reading of the page's text is saved as a recipe. This is a current limit.

Design · [How much can an import decide?](../design/import.md) · [Checks for contributors](../development/checks.md#import)
