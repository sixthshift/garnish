# garnish

A personal recipe manager. Single household, runs on the LAN; the one public door is the MCP connector, behind OAuth.

## Docs

The handbook is `docs/`, served by Docsify (`bun run docs`); its entry is [`docs/README.md`](docs/README.md) and its navigation [`docs/_sidebar.md`](docs/_sidebar.md). A first change starts at [`docs/development/local.md`](docs/development/local.md).

- [`docs/design/principles.md`](docs/design/principles.md) — the ten principles for design and review; read before designing a change
- [`docs/design/philosophy.md`](docs/design/philosophy.md) — Intent: who Garnish is for, what it won't do, what is open
- [`docs/design/architecture.md`](docs/design/architecture.md) — who talks to Garnish, what crosses each boundary and where it is checked
- [`docs/understanding/`](docs/understanding/) — how the household can predict what each feature will do
- [`docs/reference/`](docs/reference/README.md) — exact names, limits, defaults and formats, one subject a page
- [`docs/guides/`](docs/guides/) and [`docs/getting-started/`](docs/getting-started/) — the household's and the operator's tasks: install, use, back up, update, AI, the assistant connector
- [`docs/development/`](docs/development/) — local development and its common changes, testing, writing the library
- [Design](docs/design/README.md) explains current product and engineering choices. Update the relevant page in place when the reasoning changes. Cite the subject or heading. Keep evidence beside the design choice or development check it supports.
- [`docs/development/plan.md`](docs/development/plan.md) — the loop protocol, the next tasks and the open questions; not part of the published handbook

Keep the argument in `docs/`; keep operating constraints here.

## Constraints

- **Store:** SQLite via `bun:sqlite` is the only store. Recipes are mastered in the DB. Backup and restore are the whole database and a restore replaces it; export and import are one recipe and an import only adds.
- **Queries:** Drizzle ORM over that same `bun:sqlite` handle. `src/db/models/` is one folder per domain: `schema.ts` declares that domain's tables, `repo.ts` is its repository: it exports the factory by name (`tagRepository(db)`: a constructor in all but syntax, for tests and the CLIs, which bring their own handle) and the repository over the application database as its default export (`import tags from "…/tag/repo"; tags.list()`), which is what server code uses — server code never calls `getDb()` itself. No barrel — repositories import the tables they touch directly. Repositories use the query builder, not SQL strings. `src/db/migrations/*.sql`, applied by `src/db/migrations/migrate.ts`, still build the database — drizzle-kit only *generates* SQL to review (`bun run db:generate`), it never applies it.
- **Modules:** `src/domain/` is the app's sections — `home/`, `plan/`, `shopping/`, `recipes/`, `library/`, `notebook/` — and each holds its logic as modules one level down, beside its screens: `recipes/` (recipe, ingredient, reference, form, draft, import, style, cooking; `form` is a step as a list of actions and the one printer of it, so the look of a method is changed there; `style` is a restyle's answer and what code can say of it, its numbers and its shape, while whether it still says what the author said is a model's to judge, `src/server/ai/formCheck.ts`; `reference` holds the default units, `DEFAULT_UNITS`, which `src/db/seed/units.ts` re-exports), `plan/` (plan, planner), `home/home`, `shopping/shopping`, `notebook/notebook` (a note and the device's queue of changes to the notebook), `library/library` (the read-only field guide, its content in `library/library/content/` as code, never in the database; it ships as the generated `content/index.gen.ts` plus a lazy file a chapter, so `bun run library:index` is rerun after any content edit, and a test fails when it is stale). Settings is not a section but a feature of the app itself, `src/app/features/settings/`, with the same `pages/`, `components/` and `routes/`, and its logic in `model/`, a module a folder: `model/backup`, the backup's format, which the server and the db import as expecting's db imports its settings' model. A module is a folder with an `index.ts`; a section's `pages/` (one file per page, `PlanPage.tsx`), `components/` (the React parts only that section uses) and `routes/` (its addresses) are not modules, and no module imports them, `app/`, `routes/` or `components/` (`test/modules.test.ts`). Its `index.ts` is its only entry: it exports a chosen surface, not everything the folder has, and nothing outside the folder imports a deeper path (`test/modules.test.ts` enforces it). This is not a barrel, and the no-barrel rule for `src/db/models/` stands. Dependencies run one way (reference ← ingredient ← recipe ← shopping ← plan, form ← recipe, form ← style, and planner ← plan, since the plan labels an entry with the meal the planner owns; draft, import, cooking, backup (`src/app/features/settings/model/backup`), home and library sit on top, so the library section may use ingredient and reference (its lessons read their lines with `parseIngredient` over `DEFAULT_UNITS`)); never make two modules import each other. `import`'s surface is an `Importer` object — `new Importer(ports).import(source)` — that chooses the sequence for a URL, a paste or a file, with the page fetch and the model as injected ports so the whole pipeline runs in a test with two fakes. The recipe editor's model is `src/domain/recipes/draft/`; its screens are `src/domain/recipes/components/editor/`. `src/lib/` holds generic utilities (id, lists, numbers, dates, urls, errors, search, zip, storage) and the browser plumbing more than one section shares (the shopping outbox, timers and ticks, push, voice, the wake lock, preferences), and, in `lib/ui/`, the logic behind the generic primitives; what one section alone uses lives in that section, and a pure function that serves one component stays in that component. `src/lib/` never imports anything that renders (`test/modules.test.ts`), and a domain module may import a lib file only if it is a library, one that imports nothing of the app.
- **Schema:** Mealie's shapes outside recipe internals, minus users and groups. `https://demo.mealie.io/openapi.json` is the reference.
- **Tie-breaker:** when unsure about any product or schema question, do what Mealie does.
- **Recipe internals:** a recipe is an ordered list of named parts; each owns its ingredients and its steps, and the unnamed part (`name = ''`) is the recipe's main body. Sub-recipes hang off `food.recipe_id`: a row whose food is made by a recipe links to it and derives the child's servings from the row's amount (`subRecipeScale`). One level only, and a parent follows its child's edits live; neither is to be extended. A step is in words or in the form (`step.actions`), never both: a form step's words are printed on read, and a save whose words differ from the print keeps the words (`storedWords`); every step is written by `insertStep`.
- **Auth:** none in the app. No users table, no sessions. The MCP connector alone is behind OAuth 2.1 (`src/server/mcp/`): the consent page asks for the pairing code garnish makes itself (Settings › Assistants, replaced on every Allow), and what it lets in is a client, never a person.
- **MCP:** the connector (`src/server/mcp/`, explained in `docs/understanding/mcp.md`) stays stateless: each request builds its server from the token's scopes, and nothing but the database outlives it. A model writes names and ingredient lines, never an id it did not read, and garnish's parser decides the rest. Nothing in it is particular to one assistant: no "Claude" in a tool, the instructions or a file name. Only `/.well-known/oauth-*`, `/api/oauth/*` and `/api/mcp` are public; a new route under them faces the internet, and nothing else does.
- **AI:** optional, and the app works without it. The provider (any OpenAI-compatible endpoint with a key, the one kind there is) is set in Settings › AI model and nowhere else: its endpoint and key are one row of `ai_connection`, no environment variable is read, the key is never returned to a browser and every save asks for it again, and a backup leaves it out; each use's model (import, restyle, cooking assistant) is chosen there too; the week is planned by the household's rules with no model. Where a question turns on meaning (a line's food, a method's steps, whether a rewrite kept what its author said) the model answers it, and code holds the answer to what the household has; don't write word-matching rules in its place. A model reads a page's own words: no rule rewrites them first (`houseLines` runs only with no model), it lists the author's measures in fields and code does the sums (`form/metric.ts`). An import on the screen is one question over the whole recipe and a fresh review of the whole result (`src/server/ai/interpret.ts`); the connector asks smaller ones, since its call can't wait. Every model answer is validated into the same documents the editor saves, and a screen offers a model only when one is available (`src/server/ai/`).
- **Framework:** TanStack Start (React 19). Routing is code, not file names, laid out as in expecting: each section has a `routes/` folder of definitions only, nested as their paths are — a file per route, named for its own path within the section, exporting its `createRoute` by name with its search schema (`validateSearch` on the leaf that owns it), its loader and its page from the section's `pages/` via `lazyPage` (`src/lib/lazyPage.ts`; `test/lib/lazyPage.test.ts` fails a route that calls `lazyRouteComponent` directly). A section with several routes has a path-only route (`src/domain/plan/routes/plan.ts`, `path: "plan"`, no component, so nothing wraps its pages), its pages as children (`planIndex.ts` at `/`, `fill.ts`), and an `index.ts` that puts its subtree together (`planRoutes`; `recipesRoutes` puts `recipesIndex.ts` and `new.ts` under `recipes.ts`, and nests `recipe.ts` at `$slug` over `recipeIndex.ts`, `edit.ts`, `style.ts`, `review.ts`); one route alone needs no `index.ts` (`home`, `shopping`, and settings' `src/app/features/settings/routes/settings.ts`). Loaders stay on the leaves. `src/routes/` keeps only `root.tsx` (the root route, which keeps the export name `Route` because Start's generator owns it, drawing `Document` and `Root`) and `tree.ts` (the subtrees in the nav's order, and nothing else). A route's id is its path, an index's ending in `/`: a page reads its route through `getRouteApi("/plan/")`, and nothing imports a route but other routes and `tree.ts` (`test/modules.test.ts`). Server routes (`createRoute` with `server.handlers`) sit with their owner too, in its `routes/api/` (`src/domain/recipes/routes/api/`: export, images, the import of one file; `src/app/features/settings/routes/api/`: backup, restore, the library import), and the app's own in `src/api/rest/` (health, the MCP connector and its OAuth door, as in expecting), whose `index.ts` (`restRoutes`) is the one list `tree.ts` adds on the server only. A route file only wires a path to its handler; the Request-to-Response handlers themselves are in `src/server/api/`, where a test calls them directly; nothing but the tree and another server route imports one (`test/modules.test.ts`). A component only one section's pages use sits in that section's `components/` (`domain/recipes/components/editor/` is the editor); `src/components/` keeps only what unrelated sections or the shell share. `src/app/` is the app itself, not a domain: `pages/` (`Document`, `Root`, `RouteStates`), `components/layout/` (`AppShell`, the shared nav), `model/` (no React) and `features/` (what is the app's rather than a section's: `settings/`). Start's generator still runs for its asset manifest (root only, output gitignored under `.tanstack/`); nothing imports it. No `createFileRoute`. Vite is its build tool, run via `bun --bun vite`. This overrides the generic Bun guidance below about HTML imports and avoiding Vite. Server functions (`createServerFn`, one file per resource in `src/api/rpc/`, as in expecting) for the app's own data calls; server routes only for `/api/*` endpoints that outside callers need (health, images, import, the MCP connector and its OAuth server), plus the two OAuth metadata documents RFC 9728 and 8414 fix under `/.well-known/`.
- **Rendering:** SPA mode (`spa.enabled`), in production as in dev: every page request gets the shell — the document, the frame, the pending spinner — and the browser draws the page (`src/server/shellMode.ts` sets `TSS_SHELL`, imported first in `src/server.ts`). No SEO need; the PWA shell caches cleanly. The shell reads the same for every address. To keep it independent of the route, anything the address decides in the root waits for `useHydrated` (`src/lib/useHydrated.ts`). Pages are not drawn on the server; don't give a route `ssr`.
- **Frontend:** React 19 + Tailwind 4 via `@tailwindcss/vite`. Phone-first PWA. Adaptive (as expecting): two experiences split at 64rem, a phone's (tab bar) and a desktop's (top bar, side panel). `useLayout()` (`src/lib/useLayout.ts`) chooses where the structure differs, never drawing both and hiding one, and `AppShell` draws one `Frame` (`src/app/components/layout/Frame.tsx`) whose slots each layout fills, so a resize across the line keeps the page mounted; the `mobile:` and `desktop:` variants for spacing; no `md:` or `lg:` (a test keeps them out); what is only one layout's lives in `mobile/` or `desktop/` beside what it splits, neither importing the other. A desktop's width goes on more columns, not longer lines: each desktop page is its own design, from `docs/mockups/desktop.html`. A phone's pages are designed for a hand: the thumb's half, sheets from the bottom, `SwipeRow` as a shortcut only. See `docs/reference/adaptive.md`, explained in `docs/design/adaptive.md`.
- **UI kit:** `@sixthshift/design-system` (Jason's personal system). Subpath imports only, e.g. `@sixthshift/design-system/button`. Check its exports before writing any UI element. Missing primitives are built locally from its pieces. Before building UI, read its guide, `node_modules/@sixthshift/design-system/docs/guide/README.md` (it ships with the installed version), and its patterns in `src/stories/patterns/` beside it.
- **Locale:** metric, en-AU spelling. UUID ids, zod validation, images on disk.
- **Tests:** vitest via `bun run test`. Not `bun test`. `bun run check` (tsc) and `bun run lint` (Biome, a11y included) are part of the gate too. Two projects in one command: everything runs in `node` and renders with `renderToString`, except `*.dom.test.tsx`, which gets happy-dom and Testing Library so an interaction can be driven. Name a file `.dom.test.tsx` only when it presses something; a DOM for a file that just checks markup costs the whole suite. `bun run e2e` is the third layer and part of the gate: Playwright over the production build, specs in `e2e/` importing `e2e/fixtures.ts` (not `@playwright/test`), navigating with `open`, selecting by role and name.
- **Deploy:** one Docker container, SQLite file on a volume.
- **Cooklang:** borrow sections, `=` fixed quantities, servings scaling, aisle config. Do not adopt the file format.

## Conventions

Copy decisions from the incumbents by default; diverge only where this file says to. Both are AGPL-3.0 — this project is not distributed, so the licenses don't bind, but do not paste their source in.


Default to using Bun instead of Node.js.

- Use `bun <file>` instead of `node <file>` or `ts-node <file>`
- Tests use vitest, run as `bun run test`. Never `bun test`. This overrides the generic Bun guidance.
- Use `bun build <file.html|file.ts|file.css>` instead of `webpack` or `esbuild`
- Use `bun install` instead of `npm install` or `yarn install` or `pnpm install`
- Use `bun run <script>` instead of `npm run <script>` or `yarn run <script>` or `pnpm run <script>`
- Use `bunx <package> <command>` instead of `npx <package> <command>`
- Bun automatically loads .env, so don't use dotenv.

## APIs

- HTTP is handled by TanStack Start's server (Nitro, Bun preset). Don't add `express` or a second server.
- `bun:sqlite` for SQLite, with Drizzle (`drizzle-orm/bun-sqlite`) as the query builder over it. Don't use `better-sqlite3`.
- `Bun.redis` for Redis. Don't use `ioredis`.
- `Bun.sql` for Postgres. Don't use `pg` or `postgres.js`.
- `WebSocket` is built-in. Don't use `ws`.
- Prefer `Bun.file` over `node:fs`'s readFile/writeFile
- Bun.$`ls` instead of execa.

## Testing

vitest, always through the script: `bun run test`. Never call `bun test` directly; the two runners have different semantics and the gate must be one command everywhere.

```ts
import { test, expect } from "vitest";

test("hello world", () => {
  expect(1).toBe(1);
});
```

## Frontend

This project uses TanStack Start, not Bun HTML imports. Vite is run through Bun:

```json
{ "dev": "bun --bun vite dev", "build": "bun --bun vite build", "start": "bun run .output/server/index.mjs" }
```

`vite.config.ts` plugins: `tanstackStart({ spa: { enabled: true } })`, `nitro({ preset: "bun" })`, `viteReact()`, `tailwindcss()`. Routes live in their section's `routes/` (the root and the tree in `src/routes/`); server routes in a section's `routes/api/` or `src/api/rest/`. Server functions via `createServerFn`, validated with zod. `bun:sqlite` is still the store and is imported only from server code.

For more information, read the Bun API docs in `node_modules/bun-types/docs/**.mdx`.
