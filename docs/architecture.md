# Architecture

How garnish is built. Decisions and their alternatives are in [decisions.md](decisions.md); what ships when is in [scope.md](scope.md).

## Shape

- One Bun process. TanStack Start on Nitro's Bun preset serves the app, server functions and `/api/*` routes. The server entry (`src/server.ts`) creates `DATA_DIR`, opens, migrates and seeds the database and arms the timer alarms when it loads, which Nitro does lazily, on the first request that is not a static file: in Docker that is usually the health check. Before migrating an existing database it copies it to `backups/`, and it refuses a database a newer build migrated (decisions.md row 242). A failed start is tried again on a later request, at most every 10 seconds, with every request answering 503 and the reason meanwhile; after five failures in a row the process exits for Docker to restart it (row 241). How a request runs is walked through in [runtime.md](features/runtime.md).
- One SQLite file. `bun:sqlite`, WAL mode, foreign keys on.
- One Docker container. The SQLite file lives on a mounted volume.
- LAN only, with one door out: the MCP connector, behind OAuth ([MCP](reference/mcp.md)). No auth in the app, no users, no accounts.

```
browser (PWA) ──server fns / HTTP──▶ TanStack Start (Nitro, Bun) ──▶ bun:sqlite ──▶ garnish.db (volume)
```

## Layout

One line per folder; `ls` gives the files. Module and route rules are in `CLAUDE.md`, and `test/modules.test.ts` enforces them.

```
src/
  routes/          root.tsx (the root route) and tree.ts (every section's subtree, in the nav's order) — nothing else
  api/rpc/         server functions (createServerFn), one file per resource; what the app's own screens call
  api/rest/        the app's own server routes: health, the MCP connector and its OAuth door; index.ts is restRoutes
  server/core/     boot (DATA_DIR, backupsDir, createBooter), startup (the one start), db (the handle), backups (naming and pruning backups/), images (imageDir, storeImage), imageRefs (which photos rows name), errors, fn and middleware, diagnostics
  server/api/      the Request → Response handlers the server routes wire up: images, export, importFile, backup, mcp
  server/ai/       the AI client and its two providers (provider/), and each use: import (in server/import), restyle, cooking; the restyle lab
  server/import/   the importer's ports: the page fetch, its second profile, the headless browser (render.ts), image fetch, the library import
  server/mcp/      the MCP server: its tools, instructions and recipe document, the safety backup before a delete, and oauth/ (the door)
  server/backup/   take (the household as a zip), restore (check, snapshot, replace), and the two CLIs
  server/push/     timer alerts by Web Push; server/plan/ the choice a new plan entry rotates to (row 198), what the planner reads from the database (planInput.ts), and the planner's simulator (rows 264 and 265)
  db/connection/   open.ts (WAL, foreign keys) and client.ts (the Drizzle handle)
  db/models/       one folder per domain: schema.ts (its tables) and repo.ts (its repository); backup/ is one repository over every table
  db/migrations/   the *.sql that build the database, and migrate.ts that applies them
  db/seed/         the units, foods, aisles and guides a fresh database starts with
  db/dev/          dev-only: the twenty-recipe library and its week (`bun run dev:seed`), never shipped
  db/diagram/      draws the schema as an HTML page (`bun run db:diagram`)
  domain/          the six sections — home/, recipes/, plan/, shopping/, library/, notebook/ — each with its modules, pages/, components/ and routes/
  app/             the app itself: pages/ (Document, Root, RouteStates), components/layout/ (AppShell, Frame, Nav), mobile/ and desktop/ fillings for the frame's slots, model/, and features/settings/
  components/      what unrelated sections or the shell share: Page, recipe/, shopping/, ui/ (local primitives and icons)
  lib/             generic utilities and shared browser plumbing; lib/ui/ the logic behind components/ui
  sw/              the service worker (timer notifications), the push payload the server shares with it, and its Vite plugin
  styles/          theme.css, the Garnish theme over the design system's tokens
  router.tsx, server.ts (shell mode first, then boot, then Start), start.ts (request middleware)
public/            manifest.webmanifest (with the share target), icons
test/              mirrors src/; *.dom.test.tsx run in happy-dom, everything else in node (docs/testing.md)
e2e/               Playwright over the production build (docs/testing.md)
data/              runtime volume: garnish.db, images/, backups/ (gitignored)
```

Scripts in `package.json`: `dev`, `build`, `start`, `check`, `lint`, `format`, `test`, `e2e`, `migrate`, `seed`, `dev:seed`, `dev:sample`, `db:generate`, `db:diagram`, `bench:ingredients`, `backup`, `restore`, `icons`, `restyle`, `plan:simulate`, `version:next`, `docs`, `library:index`. README.md and [development.md](development.md) say how to use them. `lint` and `format` are Biome (`biome.json`, the design system's configuration: two spaces, double quotes, semicolons, a 160-column line, imports organised); the devcontainer sets it as the editor's formatter on save.

## Stack

| Layer | Choice |
|---|---|
| Runtime | Bun 1.4 or newer (1.3 cannot parse the built server, decisions.md row 32) |
| Framework | TanStack Start in SPA mode, in production as in dev: every page request gets the shell and the browser draws the page (`TSS_SHELL`, set in `src/server/shellMode.ts`; decisions.md row 169), as Mealie, Tandoor, Sonarr and Radarr do. Routes declared in code in `src/routes/`, pages in each section's `src/domain/<section>/pages/` |
| Build | Vite via `bun --bun vite`, `NODE_ENV=production` set by the build script; Nitro Bun preset for production; the service worker is emitted by a small Vite plugin in the client build |
| Frontend | React 19 + Tailwind 4 via `@tailwindcss/vite` |
| UI kit | `@sixthshift/design-system`, subpath imports (`sheet`, `toast`, `popover`, `tabs`, `search-input`, `switch`, `badge`, `tooltip`, `modal`). Gaps built locally from its primitives under `src/components/ui/`: `Rating`, `NumberStepper`, `ReorderList`, `ImageUpload`, `ConfirmDialog`, `UsageConfirmDialog`, `Menu`, `DataTable`, `EditSheet`, `BulkAddSheet`, `SaveBar`, `Disclosure`, `EditorToolbar` |
| Storage | SQLite (`bun:sqlite`) |
| Queries | Drizzle ORM over that same `bun:sqlite` handle; tables in `src/db/models/<domain>/schema.ts` (decisions.md row 46) |
| Validation | zod, one schema per document, shared by API and editor |
| IDs | UUID, plus slug on recipe (Mealie) |
| Tests | vitest, run as `bun run test` (`bun --bun vitest run`, so `bun:sqlite` resolves). The nitro plugin is left out of the config under vitest. Two projects: `node` for everything, `dom` (happy-dom, Testing Library, `vitest.setup.ts`) for `*.dom.test.tsx`. Beside it, `bun run e2e`: Playwright over the production build in Chromium (decisions.md row 168). Which layer a test belongs in: `docs/testing.md` |
| Deploy | Docker, single container, one volume |

## Reference

What is true of each part, stated tersely: the facts, names, limits and decisions rows, one file a subject, in `reference/`.

| File | Holds |
|---|---|
| [Data model](reference/data-model.md) | Data model, Scaling |
| [Ingredient lines and house style](reference/recipes.md) | Ingredient lines, House style |
| [Import](reference/import.md) | Import |
| [AI](reference/ai.md) | AI |
| [Shopping list, meal plan and planner](reference/plan-and-shop.md) | Shopping list, Meal plan, Planner |
| [Backup and restore](reference/backup.md) | Backup and restore |
| [Library](reference/library.md) | Library |
| [API](reference/api.md) | API |
| [MCP](reference/mcp.md) | MCP |
| [Frontend](reference/frontend.md) | Frontend |
| [Adaptive](reference/adaptive.md) | The phone and desktop layouts, page by page |
| [PWA](reference/pwa.md) | PWA |
| [Persistence and deploy](reference/persistence.md) | Persistence rules, Deploy |

## How each feature works

One walkthrough a feature in [features/](features/README.md), explained in plain words and followed through one real case each, read top to bottom:

- **The recipe:** [the recipe and its editor](features/recipe.md), [ingredient lines](features/ingredients.md), [scaling, sub-recipes and choices](features/scaling.md), [foods, units, aisles and tags](features/vocabulary.md), [house style and restyle](features/restyle.md).
- **Getting recipes in and out:** [recipe import](features/import.md), [backup, restore and export](features/backup.md), [finding recipes](features/search.md).
- **The week:** [meal plan and planner](features/planning.md), [the shopping list](features/shopping.md), [cooking](features/cooking.md), [cook log and photos](features/timeline.md).
- **The library:** [the library](features/library.md).
- **The machinery:** [how the app runs](features/runtime.md), [adaptive design](features/adaptive.md), [back and the history](features/navigation.md), [how it looks](features/look.md), [the phone app](features/pwa.md), [the AI layer](features/ai.md), [the MCP connector](features/mcp.md), [shipping and running it](features/shipping.md).

## Non-goals

Inventory, nutrition, costing, native app, multi-tenancy, a public instance (the MCP connector, behind OAuth, is the one door out: decisions.md row 181). See [intent.md](intent.md).
