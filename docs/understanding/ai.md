# What Garnish asks a model to do

When a household has set up a model, Garnish asks it five kinds of question: what the recipe is when it arrives as pasted prose or a page with no recipe data, how a whole imported recipe reads in the household's format, how a saved recipe's method sorts into the house style's form, whether either still says what the author said, and, at the stove, what to do now. Garnish checks every answer against what it already holds before anything uses it. On the screens, a person then sees the result and decides what to keep. Through the MCP connector nobody is there to look, so an import and its house style are saved without review if they pass Garnish's checks. With no model set up, Garnish asks none of them, and everything else works.

## One recipe through every use

Garlic butter mushrooms, serving two:

```
40 g butter
400 g button mushrooms, sliced

1. So first you'll want to melt the butter in a big frying pan over a medium-high heat.
2. Add the mushrooms and cook for 8 minutes, stirring now and then, until golden. Season and serve.
```

### Importing it

If it came from a page with hidden recipe data, Garnish already has its words, and the model is asked for the whole recipe in the household's format. It gives each line as an amount, a unit and an ingredient: 400 g of mushrooms, sliced. Garnish keeps an ingredient or a unit only if the household has it, or for a new ingredient if the line itself names it. It says what the dish is, perhaps course *side*, diet *vegetarian*, method *stovetop*. Garnish keeps only values from its fixed lists, and only those of the household's own tags for which the model quoted words that the recipe really contains. And it sorts the method as a restyle does, below. Then the whole result is read back against the author's recipe. If the recipe was pasted as plain prose, the model first reads it out of the text, with nothing to compare against. [Importing a recipe](import.md) has the whole story.

### Restyling it

The model sorts the method into boxes: what to do, the heat, the cue, the time. For step 1 it answers "Melt the butter in a large frying pan" and "medium-high", and Garnish prints *Melt the butter in a large frying pan over medium-high heat.* The chatter has no box, so it goes. Then the model is asked a second question, with no memory of the first: here is the author's recipe and here is the rewrite, so what was lost, changed or added? If the form dropped "8 minutes" and "until golden", it says so, and the form goes back to be corrected with those two findings. A correction replaces the first form only if less is found wrong with it.

The instructions are the same for every recipe and are part of Garnish. There is no wording to set. The Style page shows both versions side by side, and the household chooses. [House style and restyle](restyle.md) covers the house style and the Style page.

### Cooking it

At the stove, for four people, the cook asks: *They're going grey, not golden. What now?* The model replies in a sentence or two and may offer up to three adjustments, such as "cook in two batches" or "butter → 100 g". Each adjustment must name a line or step the recipe really has and a real amount, or it is dropped. The cook taps one to use it tonight. An amount given at tonight's four servings is kept at the recipe's own two, so 100 g is stored as 50 g. At **Finish**, the review lists what to keep in the recipe, and only what the cook keeps is written. [Cooking from a recipe](cooking.md) covers the cooking session.

Each of these is one question with a fixed answer format. The next sections are about what they share.

## What does Garnish check, and who has the last word?

A model is asked to answer in a fixed format: JSON, a plain text layout for data, matching a description of each field that Garnish supplies (a schema). Every answer is checked against that description before anything looks at it, and an answer in any other shape is an error. Each use then checks the content against what Garnish already holds:

| Use | Checked against | If it fails | Then |
|---|---|---|---|
| Reading an ingredient line | The line it copied; the household's ingredients and units; for a new ingredient or a note, the line's own words; and the author's line, by the second question | An answer that isn't about that line is dropped, and the line stays as the rules read it; one the second question objects to is sent back | A person reviews it, or the connector saves it |
| Reading pasted prose, or a page with no recipe data | Nothing but the format | — | A person reviews it, or the connector saves it |
| Saying what the dish is | Each layer's fixed list; the household's tags; a quote from the recipe for each tag | That value or tag is dropped | A person reviews it, or the connector saves it |
| Restyling | The author's recipe, by a second question to the model |  Sent back up to three times, then shown with the findings marked | A person chooses on Review or the Style page, or, through the connector, a form that passes is saved and one that fails is not |
| The cooking assistant | The recipe's own lines and steps | That adjustment is dropped | The cook chooses what to keep at Finish |

So the rule is: Garnish checks every answer, a person reviews it on the screens, and the connector saves it unreviewed if it passes.

Three things the connector saves have weaker checks than the rest. An import's facets and tags pass the checks in the table: each value is on its layer's list, and each tag is one the household has, backed by a quote the recipe contains. Nothing checks that they're right, so a vegetarian label on a dish with fish sauce would be saved. A line's ingredient is checked by the second question, but if that still objects after three corrections, the ingredients are saved and only the method is held back. And the model's reading of a page that had no recipe data has only the format check, because there is nothing to compare it with.

The second reading is the safety net for a method nobody looks at. There is one for a recipe an assistant imports or creates, and again when an assistant changes a step's words in a recipe already in the house style. A form it finds something in isn't saved, nor one the model couldn't read back, and the recipe stays as it was. One that passes is saved with the first version kept for the Style page's **Restore original steps**.

## Choosing the provider and the model

Settings › AI model decides how Garnish reaches a model, and nothing else does. The household enters two things there: the provider's address (the endpoint) and its API key. Garnish reaches any model API that speaks the OpenAI request format, so the address alone says which provider it is, and the page has no list of providers to choose from. With nothing saved there is no AI, and every model-backed action is hidden. A Claude subscription can't be used directly; Claude is reachable through a gateway that speaks the OpenAI format. No environment variable is read, so nothing is restarted: a save applies to the next question ([Turn on AI](../guides/turn-on-ai.md) has the steps).

The key is kept in the database and never shown again. Settings shows a row of dots and the key's last four characters. Garnish has no accounts, so anyone on the household's network can change the provider, but nobody can read the key back, and every change asks for the key again. That last rule stops someone pointing the stored key at an address of their own. [Why the provider is set in Settings](../design/import.md#the-provider) has the reasoning.

Each use has its own model, chosen in Settings › AI model from the list the connection check found, and nowhere else. The page offers one choice that sets all three, and a dropdown for each when they should differ. Each starts on **Not selected**, because Garnish can't know which of an unknown provider's models answer well. Asked with no model selected, a use stops before anything is sent, with *No Restyle model is selected. Choose one in Settings › AI model.* The model choices, like the provider's endpoint and key, are this server's settings and not the household's recipes: a backup leaves them out, so a backup file never carries the key, and a restore keeps them. Everything an import on the screen asks uses the **Recipe import** model, its method and the reading back included. So does everything an assistant's import asks. The **Restyle** model does a saved recipe, an import edited on Review, and what an assistant writes or rewords.

The connection test spends nothing. It runs before a provider is saved, so a wrong key or address is never stored, each time Settings › AI model opens, and on **Check again**. Garnish asks for the provider's model list. An answer proves the address and which models exist. It proves the key only when the provider keeps its list behind the key, as Gemini does. A server that ignores keys, such as Ollama, answers whatever was typed.

## When does a screen offer a model?

Each time a screen that could offer a model-backed action opens, it asks the server whether a provider is chosen and has its key. That question doesn't look at the model choices, so with a provider and no model selected, the action is offered and then says which model to choose.

| Screen | With a provider | Without |
|---|---|---|
| New recipe | The recipe is read whole and put in the house style, and Review shows the finished recipe; Source, Review, Save | Check opens on the rules' reading; pasted prose lands in the ingredient box to sort by hand; Source, Check, Save |
| Recipe › ⋯ | **Restyle steps** | Not offered; a recipe restyled before shows **Restore original steps** instead |
| Cooking | **Ask about this recipe** | **Note for the review** |
| Finish › review | The model's suggested changes | Tonight's adjustments, as taken |

## What leaves the server?

Every question is text: words go out, and a structured answer comes back. Garnish never sends a picture, a page's code or the page's address. The only address that can travel is the picture's, as text on a page with no recipe data that the model is asked to read. Each question carries only the recipe in hand and, where the question needs them, the household's tag names or ingredient names.

### An import, step by step

Suppose someone imports a char siu recipe from an ingredient blog, with a model set up.

| Step | What happens | Sent to the model |
|---|---|---|
| 1. Getting the page | Garnish fetches the page and reads the recipe out of it with its own rules. | Nothing |
| 2. Reading it whole | The model gives the recipe back in the household's format. Pressing **Skip** or **Back**, or closing the page, stops it. | The recipe as read (name, description, times, every line and step), the page's own labels as a hint, and the names of all the household's units, ingredients and tags. |
| 3. Reading it back | A fresh question compares the result with the author's words. If it finds something, step 2 is asked again with what was found. | Both versions. |
| 4. Review | A person looks over what was decided and the finished recipe, and may edit it. | Nothing, unless a line or a step was changed: then the recipe's lines and steps, to put the method in the house style again. |
| 5. Save | The recipe and its picture are stored. | Nothing |

Pasting works the same way with less to go on. Pasted page source is read like a fetched page, so step 2 sends what it would for that page. Pasted prose, or the text of a page with no recipe data, goes to the model as it is, with nothing to check the answer against, and then the recipe as read goes on to step 2. With no model set up, nothing is sent at any step, and Check opens on what the rules read, or on the pasted text to sort by hand.

An assistant's import through the [MCP connector](mcp.md) asks the same questions in a different order. The recipe is saved in the page's own words after step 1, and steps 2 and 3 run in the background. What they make of it is then saved with nobody at Review.

### The other uses

- Restyling a saved recipe: the recipe's lines and steps, its equipment and its keeping lines. A form sent back for revision carries the same, with the form and what was found. The second reading carries both versions.
- The cooking assistant: the recipe as cooked tonight, what has been ticked and adjusted, the running timers and the last twelve turns of the conversation.

### Where it goes

With Google Gemini as the provider, that goes to Gemini, whose free tier may train on what it is sent. Any other provider's terms decide what it may do with what it's sent. A model on the household's own network keeps the question at home. Neither the prompt nor the answer is logged. Each call leaves a line on the server's output with the endpoint, model, use and seconds, and a failure is recorded in Settings › Diagnostics.

Exact limits on what each question may carry are in the [AI reference](../reference/ai.md#what-a-question-sends).

## When the model fails

A provider that says it is busy is tried twice more, two and then eight seconds later. After that, every failure is one of four kinds, with a sentence the screen shows: `unavailable` (no provider set up, or no model selected for this use), `timeout`, `failed` (bad key, rate limit, unknown model) and `malformed` (it answered, but not with something usable). What a failure means depends on the use:

| Use | On a failure |
|---|---|
| Reading an import | The rules' reading stands and the method is asked for alone. Review says so in a line; for an assistant's import, Diagnostics does |
| Reading pasted prose | The paste screen says why; nothing is written |
| Restyle | The message shows, the steps stay as written, and **Try again** is offered |
| Restyle, through the connector | The recipe stays as it was, and Diagnostics records why |
| Cooking assistant | The chat shows the message; the review falls back to the adjustments taken |

No failure leaves a recipe half-written. A screen writes only what a person accepts, and the connector's background restyle writes only a form that passed its check, and only over the method it read: if someone changed that meanwhile, the change stays and Garnish starts again from it.

[Checks for contributors](../development/checks.md#ai)
