# Garnish handbook

Garnish keeps one household's recipes, meal plan, shopping list and notes on a computer at home. Everyone in the house opens the same collection from a phone or a laptop.

This handbook describes the release after 1.13.3. Where 1.13.3, the version published now, behaves differently in a way that could cost you data, the page says so.

## Will it suit your household?

Check these limits before you install. They are the ones most likely to rule Garnish out.

- **There is no sign-in.** Anyone who can reach Garnish can change or delete anything in it, and Garnish can't tell one person from another. That is why it stays on the home network, with no port forwarding.
- **It needs a computer that stays on.** That computer runs Garnish in Docker and holds the collection. The image runs on ordinary x86 computers and on 64-bit ARM ones such as an Apple-silicon Mac.
- **Away from home, a phone can't open it.** Garnish doesn't come with a way in from outside. If you already run a private route to your home network, such as your own VPN, a phone on it reaches Garnish as it would at home. This handbook doesn't cover setting one up.
- **A phone keeps no copy.** Every page comes from the server at home. A phone that loses the connection keeps what it already has open, and can't open anything new ([The phone app](understanding/pwa.md#what-the-phone-keeps)).
- **Some phone features need HTTPS.** Over the plain home address you can read, cook, plan and shop. Keeping the screen awake, timer alerts with the screen off and copying a recipe need a secure address, which means running a reverse proxy ([What HTTPS adds](getting-started/phone.md#what-https-adds)).

AI is optional, and so is letting an assistant reach the collection. Everything else works without them.

## How the pieces fit together

Save a recipe on the kitchen laptop and the phone reads it from the same server the next time it loads the page. The household shares one collection, one meal plan, one shopping list and one notebook.

A recipe can be made of parts. A pie can have a filling and a pastry, each with its own ingredients and steps, and changing the servings scales both together. Put the pie on the meal plan by hand, or press **Plan the week** to fill the empty nights by rules the household sets, with no AI involved. Adding the week to the shopping list combines the same ingredient from every dish, so the butter for the pastry and the butter for another recipe become one line.

Everything the household makes lives in one data folder on that computer: one database for the recipes, plan, list and notes, and the photos beside it. A [backup](guides/backup.md) is that whole household in one file.

## Get it running

1. [Run Garnish at home](getting-started/install.md) with Docker Compose.
2. [Add and cook your first recipe](getting-started/first-recipe.md), and try doubling the servings.
3. [Use Garnish on your phone](getting-started/phone.md), including what needs HTTPS.

Then [find your way around](guides/kitchen.md): every everyday task, and where to find it.

## When something goes wrong

| What you see | Where to go |
|---|---|
| **This page needs a connection** | The phone can't reach Garnish. [The phone app](understanding/pwa.md#what-the-phone-keeps) explains what still opens. |
| A note shows on one phone only | [Can the household see my note?](guides/notebook.md) |
| A recipe was deleted by mistake | [A recipe was deleted](guides/backup.md#a-recipe-was-deleted). Only a backup that holds it brings it back, and restoring one replaces all the household's data since. |
| You restored the wrong backup | [Undo a restore](guides/backup.md#undo-a-restore) |
| Garnish won't start, or an update broke it | [Updates and troubleshooting](guides/maintenance.md) |
| The planner keeps choosing the same dish | [How Garnish plans a week](understanding/planning.md#why-does-fish-keep-landing-on-friday) |

## Add AI or an assistant

[Turn on AI](guides/turn-on-ai.md) to sort imported recipes, put methods in your house style and ask questions while you cook. [Connect an assistant](guides/connect-an-assistant.md) such as Claude to read and change your recipes, plan and list. An assistant on the web or a phone needs a tunnel that puts the connector, and only the connector, on the internet. It is the one part of Garnish that faces the internet.

## Why does Garnish do that?

[Understanding Garnish](understanding/README.md) explains each feature by the question that usually brings people to it. [Intent](design/philosophy.md) says who Garnish is for and what it won't do.

## Changing Garnish

Start with [Local development](development/local.md). It takes you from a fresh clone to a tested change, and on through the [principles](design/principles.md) a change is judged by, the [architecture](design/architecture.md), [testing](development/testing.md) and the [design choices](design/README.md) behind each feature. Exact names and limits are in the [reference](reference/README.md).
