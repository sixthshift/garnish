# Designing Garnish

Come here with a change in mind. Find the part of Garnish your proposal touches in the tables below. The page it links to explains what the current design protects, so you can see what your change would have to keep.

Two pages apply to every proposal. [Intent](philosophy.md) describes the household Garnish serves and what it won't do. The [principles](principles.md) are ten rules a review holds a change to, and they say where to write down a trade-off between them.

## Product choices

| What are you considering? | What the design protects |
|---|---|
| [Changing the recipe model or shopping arithmetic](recipes.md) | A cook can edit a sauce once, scale it for dinner and still see how much each dish needs at the shop. |
| [Changing how dinners compete for a place](planning.md) | The household can explain a choice and change the weight of a rule. |
| [Giving a model or an assistant more discretion](import.md) | The author's words survive a failed guess. A guess about one recipe can't silently redefine a shared unit. |
| [Changing where the AI is set up or how its key is kept](import.md#the-provider) | The household sets the provider up on the screen where it chooses models, and the key can't be read back or sent to another address. |
| [Keeping more data on a device, or changing what a backup carries](household-data.md) | A phone can finish a shopping trip without undoing a restore at home. |
| [Changing how the notebook saves away from home](runtime.md#the-notebooks-queue) | A note written with no connection reaches the household, and a restore isn't undone by a phone. |
| [Changing Back, or how the recipe list keeps its filters](navigation.md) | A cook can leave a task without retracing every tap, and Back returns to the list as it was left. |
| [Changing the library](library.md) | The household learns from a read-only textbook that ships with Garnish and never touches its data. |
| [Adding a screen](adaptive.md) | The page keeps its work when the window changes size. The [design language](design-language.md) explains how to use space, type and colour. |

Cooking from a recipe has no design page of its own. Tonight's changes stay suggestions until the review at **Finish** ([The household decides](principles.md)), and cooking works with no model ([Judgement to the model, facts to code](principles.md)). [Checks by feature › Cooking](../development/checks.md#cooking) lists what a change must keep.

## Engineering choices

[Architecture](architecture.md) follows an assistant's import through the public connector to the household's data. Start there for a change to the MCP connector: a new tool, scope or route. [How Garnish runs](runtime.md) follows a shopping tick from a phone to SQLite, including a lost connection. [Shipping](shipping.md) explains how a build becomes the image a household runs.

To see what a change will feel like, start with the corresponding [product walkthrough](../understanding/README.md). [Checks by feature](../development/checks.md) lists what a change must preserve. [Testing](../development/testing.md) explains how to run the checks.
