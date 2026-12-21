# Garnish

Garnish is a recipe manager for one household, run with Docker on a computer at home. The recipes, the week's meal plan, the shopping list and a notebook live there, and everyone in the house opens them in a browser on a phone or a laptop.

- A recipe can come in parts. A pie is a filling and a pastry, each with its own ingredients and steps. A part can be a recipe of its own, and scales with the one that uses it.
- Paste a link and Garnish reads the recipe off the page for you to check before it is saved. Mealie and Tandoor exports come across whole.
- While you cook, the page folds to the step you are on, a time in a step becomes a timer, and at the end Garnish asks which of tonight's changes to keep.
- Garnish plans a week of dinners by your own rules (how often you want each dish, what each night is), and the shopping list is grouped by aisle and merges what the week needs.
- AI is optional and off unless you turn it on. It can read a recipe out of pasted text, rewrite a method in your household's own style, or answer questions while you cook, by voice if you like.

A few things need the phone to reach Garnish over HTTPS rather than a plain `http://` address: keeping the screen awake while you cook, a timer that rings with the screen off, installing Garnish on Android and sharing a page to it there, and copying from a recipe's ⋯ menu. [Use Garnish on your phone](docs/getting-started/phone.md) explains how to set that up. Everything else works over plain HTTP.

A phone keeps no copy of Garnish, so it needs to reach the server. If the Wi-Fi drops while you cook, the recipe already open stays on the screen, and shopping-list ticks and notes wait on the phone until it reconnects. [What happens when the Wi-Fi drops](docs/understanding/pwa.md#what-happens-when-the-wi-fi-drops) has the rest.

There are no accounts: everyone on your network shares one library, and anyone who can reach it can change it. Keep it off the internet. The one exception is the optional [assistant connector](docs/guides/connect-an-assistant.md), whose paths you can forward through a tunnel. It sits behind OAuth and a pairing code from Settings.

## Quick start

[Run Garnish at home](docs/getting-started/install.md), [add and cook your first recipe](docs/getting-started/first-recipe.md) and [open it on your phone](docs/getting-started/phone.md).

## Handbook

[Browse the handbook](docs/README.md) or run `bun run docs` from a checkout with Bun and open [the searchable edition](http://localhost:9990).

- [Find your way around](docs/guides/kitchen.md) · [Configuration](docs/reference/configuration.md) · [Turn on AI](docs/guides/turn-on-ai.md) · [Connect an assistant](docs/guides/connect-an-assistant.md)
- [Back up and restore](docs/guides/backup.md) · [Updates and troubleshooting](docs/guides/maintenance.md)
- [Local development](docs/development/local.md) · [Testing](docs/development/testing.md) · [Design](docs/design/README.md) · [Architecture](docs/design/architecture.md)
