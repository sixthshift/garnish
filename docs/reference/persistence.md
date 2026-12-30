# Persistence and deploy

Where Garnish keeps its data, how the database is built and seeded, and what the image, the compose file, the workflow and the health check contain. [How Garnish runs](../design/runtime.md) and [Shipping and running it](../design/shipping.md) explain them. [Updates and troubleshooting](../guides/maintenance.md) has the household's commands.

## Persistence rules

### Data directory

- `DATA_DIR` (default `./data`, `/data` in the image) holds `garnish.db` with its `-wal` and `-shm` sidecars, `images/` (with `images/steps/`, `images/timeline/` and `images/ingredients/`) and `backups/`. The server creates `DATA_DIR` on its start if it's missing. `images/` and `backups/` are created on first write.
- The database is the only store. A backup and a restore move all of it. An export moves one recipe ([Backup and restore](backup.md)).
- `bun run backup` writes `DATA_DIR/backups/garnish-backup-YYYYMMDD-HHmmss.zip` (UTC). `bun run restore <zip>` replaces the household with one, first keeping the database as `backups/garnish-pre-restore-YYYYMMDD-HHmmss.db` (a `VACUUM INTO` copy). The files Garnish writes into `backups/` itself are pruned to fixed counts, and the household's own never are ([Backup and restore](backup.md)).

### Database and migrations

- One process-wide handle, `getDb()` (`src/server/core/db.ts`). It's opened on first use with WAL journaling and foreign keys on (`src/db/connection/open.ts`), migrated and seeded once. A failed open isn't kept, so the next call opens again. It's synchronous.
- Repositories (`src/db/models/<domain>/repo.ts`) export their factory by name and `lazy(getDb, <factory>)` as their default. Server code imports the default and never sees the handle. Tests and the CLIs call the factory with a handle of their own. Repositories query through Drizzle's query builder, not SQL strings.
- Migrations are numbered SQL files in `src/db/migrations/` (`NNN_name.sql`), applied in order by `migrate.ts` beside them, each in its own transaction with its `migration` row. They run on the server's start and via `bun run migrate`, and before `bun run backup`, `restore`, `seed` and the dev scripts. There are no down migrations.
- The built server has no source tree, so `bundledMigrations()` in `src/server/core/db.ts` inlines the SQL with `import.meta.glob`. The glob sits inside the function: the `seed` and `dev:seed` CLIs run under plain Bun, where `import.meta.glob` doesn't exist. `bun run migrate` reads the folder.
- Copy before migrating: before applying pending migrations to a database that already has some, the server, `migrate`, `backup` and `restore` write a `VACUUM INTO` copy to `backups/garnish-pre-migrate-<from>-to-<to>-YYYYMMDD-HHmmss.db` (the `copyTo` option), keeping the newest five. The copy is kept, and older ones pruned, only when at least one migration applied. A start that fails at its first pending migration deletes the copy it just took, since the database is unchanged, so repeated failed starts add no copies and push none out. No copy is made for a new database, in tests, or by `seed` and the dev scripts.
- A newer database is refused. `migrate()` refuses a database that records a migration numbered past the newest in its bundle: `The database has migrations this version of garnish does not know (<NNN_name>, …); it was opened by a newer version.` The message goes on to name the newest pre-migration copy this build can open, or to say that none was found and a backup made with this version should be restored instead. It then checks that every recorded migration is in the bundle under the same name: `Migration N (name) is recorded but missing from …`. The way back is in [Rolling back](../guides/maintenance.md#rolling-back).
- Schema mirror: Each domain folder under `src/db/models/` has a `schema.ts` declaring its tables for Drizzle. Repositories import the tables they touch directly. There's no barrel. `drizzle.config.ts` and the drift test find the tables with a glob. `test/db/migrations/drift.test.ts` migrates a real database and fails if the SQL and `schema.ts` disagree on tables, columns, types, nullability or primary keys.
- `bun run db:generate` writes drizzle-kit's SQL to `.drizzle/` (gitignored) for review. Generated SQL is never applied as it stands. Drizzle can't write the `COLLATE NOCASE` the name columns rely on.
- `bun run db:diagram` draws the schema the migrations build as `.drizzle/schema.html`. A reference kept in JSON goes in `SOFT_REFERENCES` (`src/db/diagram/diagram.ts`), so the page shows it as one the database doesn't hold.

### Seed data

- `seed()` runs on every start, dev or production, and via `bun run seed`. `src/db/seed/` holds only what every database gets: the data (`units.ts`, `definitions.ts`, `definitionPlurals.ts`, `packs.ts`, `checkIns.ts`) apart from the inserting (`seed.ts`, `starter.ts`) and the CLI (`cli.ts`). Recipes are never seed data.
- Each batch is applied once per database and recorded in `seed_batch`, so a seeded row the household deletes, merges or renames stays as they left it. A later addition to a list is a new batch with a new name.

| Batch | Source | What it does |
|---|---|---|
| `default-units-1` | `DEFAULT_UNITS` (`src/domain/recipes/reference/units.ts`, re-exported by `src/db/seed/units.ts`) | The metric and common imperial units. Each is skipped when a unit of that name (case-insensitive) exists. Standard links: kilogram 1000 g, litre 1000 ml, teaspoon 5 ml, tablespoon 20 ml (Australian), cup 250 ml, ounce 28.35 g, pound 453.6 g |
| `starter-foods-1` | `src/db/seed/definitions.ts` (`starter.ts`) | The starter aisles in walking order and the starter ingredients in them. An existing aisle is reused by name. A starter ingredient is skipped when an existing ingredient answers to its name, and leaves out any plural or alias an existing ingredient answers to. An existing ingredient with the starter ingredient's name gains the aliases nothing else claims. The staples marked `onHand` get the `never` check-in, so the shopping list always assumes them |
| `starter-foods-2` | `src/db/seed/definitionPlurals.ts` | Corrects the first batch's plurals, each only where the ingredient is still as that batch left it. `correctedStarterDefinitions()` is the list a new database ends up with |
| `starter-packs-1` | `src/db/seed/packs.ts` | Pack sizes for some starter ingredients, only for an ingredient still named as seeded and with no sizes of its own |
| `starter-check-ins-1` | `src/db/seed/checkIns.ts` | A check-in for the starter ingredients where one pack plainly covers many recipes, only for an ingredient still named as seeded and with no check-in of its own |
| `starter-packs-2` | `src/db/seed/packNames.ts` | Sizes a shop has a word for (a head of garlic, a bunch of mint), only for an ingredient still named as seeded and with no sizes of its own |
| `starter-food-pictures-1` | `src/db/seed/starterPictures.ts`, `definitionPictures.ts`, `pictures/` | A picture for 621 starter ingredients, copied to `images/ingredients/`, only for an ingredient still named as seeded and with none of its own. Run after `seed()`, since it needs the data directory. The build copies the files to `.output/server/definition-pictures`, where the image finds them. If they're missing the server still starts, records a Diagnostics warning, and tries again next time |

- Starter ingredient names are the Australian shelf's (caster sugar, capsicum, coriander, prawn), and aliases carry the US and UK words, other spellings and plurals. A compound is an ingredient of its own whenever its head is one (lemon juice beside lemon), because the matcher keeps the longest name a line starts with. How a line is read against them is [Ingredient lines](recipes.md#ingredient-lines).
- Locale: metric, en-AU spelling. Imperial units are available, never the default.

### Dev data

- Dev data never ships. `docker/Dockerfile.dockerignore` excludes `src/db/dev` from the build context.
- `bun run dev:seed` wipes `DATA_DIR`'s database, its WAL sidecars and `images/` (`wipe.ts`; `backups/` is left alone), migrates and runs the same `seed()` the server runs, then writes the dev library. Deleting the file rather than the rows takes the schema with it, so a migration edited in place is applied again. It refuses to run under `NODE_ENV=production`.
- The dev library (`src/db/dev/library.ts`, one file a recipe in `src/db/dev/recipes/`) is twenty hand-written recipes, with real, freely licensed photos credited in `src/db/dev/images/CREDITS.md`. Two of them, Chicken Stock and the slow-roasted lamb, have steps in the house style's form (`formStep`, `act`); the lamb mixes both kinds. The rest are in words. Ages, cook-log dates and a week of plan entries count from the day it runs.
- `bun run dev:sample` adds three demo recipes, idempotent by slug, wiping nothing.
- Dev data defines no units, aisles or ingredients of its own. It names the seed's through `src/db/dev/references.ts`, which throws for a name the seed doesn't have.
- `bun run dev` leaves the database alone, so recipes added in dev survive a restart.

## Deploy

Everything Docker is in `docker/`. The compose file there is the canonical way to run Garnish: `cd docker && docker compose up -d`.

### Image

`docker/Dockerfile`, built with the repository root as context. `test/docker/dockerfile.test.ts` holds its contract.

- Build stage, `oven/bun:1.4.2`: `bun install --frozen-lockfile`, then `bun run build`. `GARNISH_COMMIT` is an `ARG`/`ENV` declared after the install, so a new commit keeps the install layer cached.
- Runtime stage, `oven/bun:1.4.2-slim`: `.output/` and `chromium-headless-shell` from apt (about 200 MB). The Bun version must match `.devcontainer/Dockerfile` and be 1.4 or newer.
- `VOLUME /data`, `EXPOSE 9980`, `CMD ["bun", "run", ".output/server/index.mjs"]`. Runs as root.
- `HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3`, fetching `/api/health` with Bun itself, since the slim image has no curl. Docker marks the container unhealthy but doesn't restart it.
- `docker/Dockerfile.dockerignore`, which BuildKit reads because it's named after the Dockerfile, leaves out `node_modules`, `.output`, `data`, `.git`, `test`, `docs`, `src/db/dev`, `.nitro`, `.tanstack`, `.vite`, `.devcontainer`, `*.db` files and their sidecars, `docker` and `.github`.

### Compose file

`docker/docker-compose.yml`, held by `test/docker/compose.test.ts`:

- one service, `garnish`, on `image: ${GARNISH_IMAGE:-ghcr.io/sixthshift/garnish:latest}`, with no `build:` line
- port `9980:9980`
- `${GARNISH_DATA_DIR:-./data}` bind-mounted at `/data`. `./data` is relative to the compose file's folder
- `restart: unless-stopped`
- `DATA_DIR: /data`, and each household variable passed through as `${NAME:-}`, empty when the host hasn't set it

### Environment variables

Every variable, including the ones the image fixes, is listed in [Configuration](configuration.md). `GARNISH_COMMIT` is the one build-time variable: the workflow's build argument, inlined by the build and never read at run time.

### Start and health

This is the one account of what the server does when it starts, on a fresh install or after an update.

- The built server listens at once but loads Garnish's own code on the first request that isn't for a static file. Loading it runs the start. In the container, Docker's health check is usually that first request: the first check comes about 30 seconds after the container starts.
- The start (`startup` in `src/server/core/startup.ts`) runs `boot()` (create `DATA_DIR`), `getDb()` (open, copy before migrating, migrate, seed: [Database and migrations](#database-and-migrations)), `alarms.arm()` and `autoPlanner.arm()`.
- The start is made by `createBooter` (`src/server/core/boot.ts`) and never throws out of the entry (`src/server.ts`). A failure is remembered. Requests within `BOOT_RETRY_MS` (10 s) of the last try are answered from it. The next request after that tries again, so a fault that clears recovers with no restart.
- Each failure logs `garnish could not start (attempt N of 5): <reason>` to standard error. After `BOOT_MAX_FAILURES` (5) in a row it logs `garnish gave up after 5 failed starts; exiting so it can be restarted` and the process exits with 1 a quarter of a second later. The compose file's `restart: unless-stopped` starts a new process, which counts from one again. Docker doesn't restart a container that is only unhealthy.
- How fast the five tries come depends on requests. With only Docker's health check calling, one every 30 seconds, the fifth try comes about 150 seconds after the container starts, so a fault that doesn't clear shows as a restart about every two and a half minutes. With phones calling too, the tries can come as often as every 10 seconds.
- `GET /api/health` (`handleHealth`, `src/api/rest/health.ts`) answers `200 {ok: true, version, commit}` once the start has succeeded, and `503 {ok: false, version, commit, error, failures, at}` while it's failing. Every other request answers `503` with the text `garnish could not start: <reason>` and `retry-after: 10`.
- A 200 means the database opened and migrated. It doesn't check a query, the images folder, the AI or push.
- A failed start writes no diagnostic row, since the database is what failed. The log has the reason.

### Version and releases

- `.github/workflows/docker.yml` runs on every push to `main`, every `v*` tag and every pull request to `main`. Jobs `test` (`bun run check`, `bun run test`, `bun run lint`) and `e2e` (`bunx playwright install --with-deps chromium`, `bun run e2e`; the report uploaded on failure for 7 days) run on Bun 1.4.2 and gate the rest: `version`, then `build`, then `image`. Every job has a time limit. `test/docker/workflow.test.ts` holds the contract.
- On a push to `main`, `version` runs `bun run version:next` (`scripts/version.ts`): the commits since the last `v*` tag bump `package.json`'s version. `feat` is a minor change, a `!` header or a `BREAKING CHANGE` footer a major one, and anything else a patch.
- It then commits `chore(release): vX.Y.Z [skip ci]`, tags it with an annotated `vX.Y.Z`, and pushes both with `git push --atomic origin HEAD:main "refs/tags/vX.Y.Z"`, all before the build. `concurrency: docker-${{ github.ref }}` with `cancel-in-progress: false` runs one at a time.
- `build` makes `linux/amd64` on `ubuntu-latest` and `linux/arm64` on `ubuntu-24.04-arm`, each with its own GitHub Actions cache and `GARNISH_COMMIT=${{ github.sha }}`, and pushes them to `ghcr.io/<owner>/<repo>` as `X.Y.Z-amd64` and `X.Y.Z-arm64`. `image` joins the two as `latest`, `X.Y.Z` (with `priority=1000`, so the image's version label reads the number) and `sha-<7>`. A pushed `v*` tag is tagged by its version. Pull requests build without pushing.
- Then `image` runs `gh release create "vX.Y.Z" --notes-file … --generate-notes --verify-tag`. `bun run version:notes <tag>` writes the notes from the commits since the last published release, under Breaking changes, Features, Fixes and performance, and Other changes, leaving out `chore`, `test`, `ci`, `docs` and `build`.
- The version reaches the code through `vite.config.ts`'s `define` as `__GARNISH_VERSION__`, read as `VERSION` from `src/lib/version.ts`, or `0.0.0-dev` outside a Vite build. The commit is `__GARNISH_COMMIT__`, read as `COMMIT`: `GARNISH_COMMIT` if set, else `git rev-parse --short=7 HEAD`, else empty. `buildLabel()` joins them as `<version> (<commit>)`, or the version alone when the commit is empty. `/api/health`, the foot of Settings, Settings › Diagnostics and every error view show it.

### Diagnostics

- One recorder, `src/server/core/diagnostics.ts` (`record`, `failure`, `note`), writes a JSON line to standard error (the container's log) and a row in `diagnostic_event` (`src/db/models/diagnostic/`), and never throws. `note` writes an `info` line to the log only: one for each model call that answered, with how long it took.
- Recorded as errors: a server function that throws anything but a redirect or a not-found (`recordFunctionFailures`), an `/api/*` route that throws or answers 5xx (`recordApiFailures`, both registered in `src/start.ts`), a failed model call, and a browser's report (`reportClientError`, sent by `src/app/model/reportError.ts`, at most once per message and place and ten a page load, never for a network failure).
- Recorded as warnings: an import walled off from every way of reading (`urlImportLog`), and a restyle in which something was found lost, changed or added. `isExpected` treats a blocked `ImportError` as an answer, not a fault.
- A row holds a UUID, the time in UTC, the source (`server`, `browser` or `ai`), the level (`error` or `warning`), a name, the message (clipped at `MESSAGE_LIMIT`, 1,000 characters), a JSON `detail` (clipped near `DETAIL_LIMIT`, 16,000, by `fitDetail`) and the build label.
- The table keeps the newest `DIAGNOSTICS_KEPT` (500) rows, pruned after every insert. Settings › Diagnostics shows the newest `DIAGNOSTICS_SHOWN` (200). The badge in the Settings list counts those of the 200 that fall in the last 7 days (`recentCount`). **Clear** empties the table. A backup leaves it out, and a restore leaves it as it is.
