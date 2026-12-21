# What Garnish asks a model to do

When a household has set up a model, Garnish asks it five kinds of question: how an imported recipe's lines fall into parts, what the recipe is when it arrives as pasted prose or a page with no recipe data, what kind of dish an imported recipe is, how the method reads in the household's house style, and, at the stove, what to do now. Garnish checks every answer against what it already holds before anything uses it. On the screens, a person then sees the result and decides what to keep. Through the MCP connector nobody is there to look, so an import and its house-style rewrite are saved without review if they pass Garnish's checks. With no model set up, Garnish asks none of them, and everything else works.

## One recipe through every use

Garlic butter mushrooms, serving two:

```
40 g butter
400 g button mushrooms, sliced

1. So first you'll want to melt the butter in a big frying pan over a medium-high heat.
2. Add the mushrooms and cook for 8 minutes, stirring now and then, until golden. Season and serve.
```

### Importing it

If it came from a page with hidden recipe data, the model is asked only to sort those known lines into parts. Garnish then compares the answer's lines with the page's. If the model "improved" `400 g button mushrooms, sliced` into anything else, the sort is thrown away and the page's own reading is kept. At the same time, the model is asked what the dish is: perhaps course *side*, diet *vegetarian*, method *stovetop*. Garnish keeps only values from its fixed lists, and only those of the household's own tags for which the model quoted words that the recipe really contains. If the recipe was pasted as plain prose, the model reads it out of the text with nothing to compare against. [Importing a recipe](import.md) has the whole story.

### Restyling it

The model rewrites the method in the house style. Step 1's chatter goes: *Melt the butter in a large frying pan over a medium-high heat.* Then Garnish checks the rewrite against the original. Every number, every food the steps named and every condition such as "until golden" must still be there, and nothing may be added that the author never said. If the rewrite dropped "8 minutes" and "until golden", Garnish sends it back with exactly those two problems listed. A revision replaces the first rewrite only if the check finds less wrong with it. The Style page shows both versions side by side, and the household chooses. [House style and restyle](restyle.md) covers the house style and the Style page.

### Cooking it

At the stove, for four people, the cook asks: *They're going grey, not golden. What now?* The model replies in a sentence or two and may offer up to three adjustments, such as "cook in two batches" or "butter → 100 g". Each adjustment must name a line or step the recipe really has and a real amount, or it is dropped. The cook taps one to use it tonight. An amount given at tonight's four servings is kept at the recipe's own two, so 100 g is stored as 50 g. At **Finish**, the review lists what to keep in the recipe, and only what the cook keeps is written. [Cooking from a recipe](cooking.md) covers the cooking session.

Each of these is one question with a fixed answer format. The next sections are about what all four share.

## What does Garnish check, and who has the last word?

A model is asked to answer in a fixed format: JSON, a plain text layout for data, matching a description of each field that Garnish supplies (a schema). Every answer is checked against that description before anything looks at it, and an answer in any other shape is an error. Each use then checks the content against what Garnish already holds:

| Use | Checked against | If it fails | Then |
|---|---|---|---|
| Sorting an imported page | The page's own lines and steps, word for word | The sort is thrown away; the page's reading stays | A person reviews it on Check, or the connector saves it |
| Reading pasted prose, or a page with no recipe data | Nothing but the format | — | A person reviews it on Check, or the connector saves it |
| Saying what the dish is | Each layer's fixed list; the household's tags; a quote from the recipe for each tag | That value or tag is dropped | A person reviews it on Check, or the connector saves it |
| Restyling | The original's numbers, foods and conditions | Sent back up to three times, then shown with the findings marked | A person chooses on the Style page, or, through the connector, a rewrite that passes is saved and one that fails is not |
| The cooking assistant | The recipe's own lines and steps | That adjustment is dropped | The cook chooses what to keep at Finish |

So the rule is: Garnish checks every answer, a person reviews it on the screens, and the connector saves it unreviewed if it passes.

Two things the connector saves have weaker checks than the rest. An import's facets and tags pass the checks in the table: each value is on its layer's list, and each tag is one the household has, backed by a quote the recipe contains. Nothing checks that they're right, so a vegetarian label on a dish with fish sauce would be saved. And the model's reading of a page that had no recipe data has only the format check, because there is nothing to compare it with.

The household's restyle prompt is meant to need no edits, and the facts check is the safety net for the background rewrite. A rewrite that the check flags isn't written, and the author's version is kept for the Style page's **Restore original steps**.

## Choosing the provider and the model

`AI_PROVIDER` decides how Garnish reaches a model, and nothing else does. It has two values and no default: `api`, for any model API that speaks the OpenAI request format, and `claude-code`, for Claude Code on a Claude subscription. Each reads only its own variables, so an environment holding both a key and a token is not ambiguous. Unset, or set to anything else, there is no AI, and Settings › AI says why. There is no default because a deployment should say in one deliberate line which AI it uses and where its recipes go.

The server reads these variables on every call, so a change to the server process's own environment applies to the next question. A container's environment is fixed when Docker creates the container, so after editing `.env` or `docker-compose.yml`, run `docker compose up -d` ([Turn on AI](../guides/turn-on-ai.md) has the steps).

Each use has its own model, chosen in Settings › AI from the list the connection check found, and nowhere else. Each starts on **Not selected**, because Garnish can't know which of an unknown provider's models answer well. Asked with no model selected, a use stops before anything is sent, with *No Restyle model is selected. Choose one in Settings › AI.* The model choices, like the provider and its credential, are server settings: a backup leaves them out, and a restore keeps them. Sorting an import, reading a paste and saying what a dish is all use the **Recipe import** model.

The `claude-code` provider runs an agent, so Garnish locks it down. Claude Code can read files and run commands, and the text it is asked about comes from web pages nobody in the household wrote. Each question runs one session with no tools, no settings or instruction files read from anywhere, no MCP servers, thinking off, nothing saved, and an empty working folder of its own.

The connection test, **Test connection** in Settings › AI, spends nothing. For `api`, Garnish asks for the provider's model list, which sits behind the key, so an answer proves the key, the address and which models exist. For `claude-code`, it starts a session and asks for the account and models without sending a prompt. That proves the binary starts and found the token, but not that the token is good. The first real question proves that.

## When does a screen offer a model?

Each time a screen that could offer a model-backed action opens, it asks the server whether a provider is chosen and has its key or token. That question doesn't look at the model choices, so with a provider and no model selected, the action is offered and then says which model to choose.

| Screen | With a provider | Without |
|---|---|---|
| New recipe | A page is sorted into parts and described before Check; prose is read by the model; Style comes after Check | Check opens on the rules' reading; pasted prose lands in the ingredient box to sort by hand; Source, Check, Save |
| Recipe › ⋯ | **Restyle steps** | Not offered; a recipe restyled before shows **Restore original steps** instead |
| Cooking | **Ask about this recipe** | **Note for the review** |
| Finish › review | The model's suggested changes | Tonight's adjustments, as taken |

## What leaves the server?

Every question is text: words go out, and a structured answer comes back. Garnish never sends a picture, a page's code or the page's address. The only address that can travel is the picture's, as text inside the recipe Garnish read, so that an accepted answer keeps it. Each question carries only the recipe in hand and, where the question needs them, the household's tag names or house style.

### An import, step by step

Suppose someone imports a char siu recipe from a food blog, with a model set up.

| Step | What happens | Sent to the model |
|---|---|---|
| 1. Getting the page | Garnish fetches the page and reads the recipe out of it with its own rules. | Nothing |
| 2. Sorting into parts | Asked only when the page's own recipe card didn't already put every line and step in a part. The model sorts the lines into parts such as *Marinade* and *To serve*. Its answer must contain exactly the lines Garnish read, or it is thrown away. | The page's words with the code stripped out, and the recipe Garnish read, as the lines the model must keep. At most 40,000 characters together. |
| 3. Saying what the dish is | Asked at the same time as step 2. | The recipe as read (name, description, times, every line and step), the page's own labels as a hint, and the names of all the household's tags. |
| 4. Check | A person looks over the recipe and its parts, and decides on each unknown food or unit. | Nothing |
| 5. Style | The method is rewritten in the house style, side by side with the author's words. **Skip, save as written** sends nothing. | The recipe's lines and steps, and the house style's enabled statements. |
| 6. Save | The recipe and its picture are stored. | Nothing |

Pasting works the same way with less to go on. Pasted page source is read like a fetched page, so steps 2 and 3 send what they would for that page. Pasted prose goes to the model as it is, with nothing to check the answer against, and then the recipe as read goes to step 3. With no model set up, nothing is sent at any step, and Check opens on what the rules read, or on the pasted text to sort by hand.

An assistant's import through the [MCP connector](mcp.md) runs steps 1 to 3, saves with nobody at Check, and then restyles in the background once every line has a food.

### The other uses

- Restyling a saved recipe: the recipe's lines and steps, and the house style's enabled statements.
- The cooking assistant: the recipe as cooked tonight, what has been ticked and adjusted, the running timers and the last twelve turns of the conversation.

### Where it goes

With the default `api` endpoint, that goes to Google Gemini, whose free tier may train on what it is sent. Any other provider's terms decide what it may do with what it's sent. A model on the household's own network keeps the question at home. Neither the prompt nor the answer is logged. Each call leaves a line on the server's output with the provider, model, use and seconds, and a failure is recorded in Settings › Diagnostics.

Exact limits on what each question may carry are in the [AI reference](../reference/ai.md#what-a-question-sends).

## When the model fails

Every failure is one of four kinds, with a sentence the screen shows: `unavailable` (no provider, no credential, or no model selected for this use), `timeout`, `failed` (bad key, rate limit, unknown model) and `malformed` (it answered, but not with something usable). What a failure means depends on the use:

| Use | On a failure |
|---|---|
| Sorting or describing a page | Check opens on the rules' reading, with a one-line note |
| Reading pasted prose | The paste screen says why; nothing is written |
| Restyle | The message shows, the steps stay as written, and **Try again** is offered |
| Restyle, through the connector | The recipe stays as its author wrote it, and Diagnostics records why |
| Cooking assistant | The chat shows the message; the review falls back to the adjustments taken |

No failure leaves a recipe half-written. A screen writes only what a person accepts, and the connector's background rewrite writes only a rewrite that passed its check, and only if nobody saved the recipe meanwhile.

[Checks for contributors](../development/checks.md#ai)
