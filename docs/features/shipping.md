# How garnish is shipped and kept running

A walkthrough of how a change on a laptop becomes the garnish running on the household's server, and how that server is watched once it is up: the build, the Docker image, the GitHub workflow that tests and publishes it, the version number and its release notes, the update on the server, the health check and Settings › Diagnostics. [reference › Persistence and deploy](../reference/persistence.md#deploy) is the reference, [development.md › Building the image](../development.md#building-the-image) and [› Versions and releases](../development.md#versions-and-releases) have the commands, and the README's [Quick start](../../README.md#quick-start) and [Updating](../../README.md#updating) are what the household runs. [decisions.md](../decisions.md) records why, chiefly rows 12 (one container), 38 (migrations in the bundle), 82 (the image is built by GitHub and pulled), 115, 116 and 189 (versions, tags and notes), 165 (the commit beside the version), 166 (diagnostics), 168 (the browser tests in the gate), 241 (a failed start retries, then exits), 242 (the copy before migrating) and 245 (the version reserved before publishing). What a running server does with a request is in [runtime.md](runtime.md); this page stops where that one starts.

Each section describes the idea in plain words first and then names the code. The commit messages, tags and dates are this repository's real history (`git log`). The version, the notes, the diagnostic row and the first migration error were captured by running garnish's own functions under vitest over that history and a fresh database; the healthy answer and the empty folder before the first request were captured from a real production build (`bun run build`, then `.output/server/index.mjs` over a scratch `DATA_DIR`). The failing start, its 503 and the pre-migration copy were captured by running `createBooter`, `handleHealth` and `migrate()` themselves under Bun over a scratch folder, with the scratch paths shortened. Nothing was pushed, tagged or built in Docker for this page. Long output is cut short and marked.

---

## 1. The idea in one paragraph

garnish runs as one Docker container on a computer at home, with all of its data in one folder on that computer. Nobody builds anything on that computer. When a change is pushed to GitHub's `main` branch, GitHub runs every test, and only if they all pass does it build the image (the packaged program, ready to run) for both kinds of processor, give it a version number worked out from the commit messages, and publish it to GitHub's container registry. On the home server, `docker compose pull` fetches the new image and `docker compose up -d` swaps the running container for one made from it. The data folder is not part of the image, so it carries straight over; the first request to the new container copies the database aside and brings it up to date. Phones that have garnish installed notice the new build and offer a Reload. While it runs, the container answers a health check every 30 seconds, and anything that goes wrong is written to the server's log and to a list in Settings › Diagnostics.

Everything below is detail on that paragraph.

---

## 2. Who is involved

```
 ┌──────────┐ git push  ┌──────────────── GitHub ─────────────────────────────────────┐
 │ A laptop │──────────▶│ main ──▶ Actions: .github/workflows/docker.yml               │
 │ or the   │           │           test  (check, test, lint)  ┐                       │
 │ dev      │           │           e2e   (Playwright)         ┴─▶ image               │
 │ container│◀──────────│                                           version:next         │
 └──────────┘  the bot's│                                           build amd64+arm64 ───┼──▶ ghcr.io/sixthshift/garnish
               release  │                                           commit, tag, release │      :latest  :1.11.0  :sha-…
               commit   │                                           (commit, tag, push before the build) │                │
                        └──────────────────────────────────────────────────────────────┘                │
                                                                                                         │ docker compose pull
 ┌────────────────────────────── the household's server ───────────────────────────────────────────────▼──┐
 │  docker/docker-compose.yml ──▶ container "garnish" (bun .output/server/index.mjs, port 9988)            │
 │                                   │  HEALTHCHECK: GET /api/health every 30 s                            │
 │                                   ▼                                                                    │
 │                                 /data  ◀── bind mount ──  ./data on the host (or GARNISH_DATA_DIR)      │
 │                                          garnish.db (+ -wal, -shm)   images/   backups/                 │
 └────────────────────────────────────────────────────────────────────────────────────────────────────────┘
                                   ▲ the network
                         phones and laptops (the PWA, its service worker)
```

| Who | In plain words | In the code |
|---|---|---|
| **The build** | Turns the source into the program that actually runs: one folder for the browser's files and one for the server. | `bun run build` (Vite through Bun, Nitro's Bun preset) → `.output/` |
| **The image** | A packaged, ready-to-run copy of that program with Bun and the few tools it needs, built the same way every time. | `docker/Dockerfile`, `docker/Dockerfile.dockerignore` |
| **The workflow** | GitHub's robot. On every push to `main` it tests, numbers, builds and publishes. | `.github/workflows/docker.yml`, `scripts/version.ts` |
| **The registry** | Where published images wait to be fetched. | `ghcr.io/sixthshift/garnish` (GitHub's container registry) |
| **The compose file** | The household's one instruction sheet: which image, which port, which folder holds the data. | `docker/docker-compose.yml` (the README prints a short copy) |
| **The container** | The image running on the home server. It can be thrown away and recreated at any time. | Service `garnish`, `restart: unless-stopped` |
| **The volume** | The folder on the home server that holds everything the household has made. It outlives every container. | Host `./data` (or `GARNISH_DATA_DIR`) mounted at `/data`; `DATA_DIR=/data` |
| **Diagnostics** | A written record of what went wrong, readable on a phone. | `src/server/core/diagnostics.ts`, table `diagnostic_event`, Settings › Diagnostics |

There is no deploy server, no orchestration and no outside monitoring. The workflow pushes an image; the household pulls it.

---

## 3. The build

### What `bun run build` makes

The build script is `NODE_ENV=production bun --bun vite build`. Vite is the build tool and is run through Bun rather than Node, because the server will run on Bun and garnish needs Bun 1.4 or newer to read what the bundler emits (decisions.md row 32: 1.3.9's engine could not parse a construct in the built React server code, so the server answered 500). `NODE_ENV` is set by hand because Bun otherwise defaults it to development, and Vite would then ship React's development runtime.

Vite runs twice, once for the browser and once for the server, and Nitro, the server layer under TanStack Start, packages the result for Bun (`nitro({ preset: "bun" })` in `vite.config.ts`). What comes out is `.output/`:

```
.output/public/    the browser's files: assets/ (hashed JS, CSS, fonts), icons, manifest, sw.js,
                   each with a .gz and .br copy beside it (compressPublicAssets), and _shell.html
.output/server/    index.mjs, the entry, and the server bundle
.output/nitro.json what built it ("preset": "bun") and when
```

`bun run start` runs `bun run .output/server/index.mjs`. That folder is the whole program: it needs no `node_modules`, no source tree and no `package.json` beside it.

### Three things the build bakes in

Three things are decided at build time rather than read at run time, so that `.output/` can stand alone.

**The migrations.** The SQL files that build and update the database (`src/db/migrations/NNN_name.sql`) are pulled into the server bundle as text by `import.meta.glob(..., { query: "?raw" })`, inside `bundledMigrations()` in `src/server/core/db.ts`. The running server has no migrations folder to read, and does not need one (decisions.md row 38: the alternative was copying the source folder into the image). The `bun run migrate` command, which runs from a checkout, still reads the folder.

**The version and the commit.** `vite.config.ts` reads `package.json`'s `version` and works out the commit (`GARNISH_COMMIT` if the build was handed one, otherwise `git rev-parse --short=7 HEAD`, otherwise empty), and inlines both as constants through `define`. `src/lib/version.ts` exposes them as `VERSION`, `COMMIT` and `buildLabel()`, which joins them as `1.11.0 (7cd02ae)`. Nothing reads `package.json` or `.git` at run time (decisions.md row 165).

**The service worker.** `src/sw/plugin.ts` bundles the hand-written worker during the browser build and emits it as `sw.js` among the build's own assets. It has to be emitted during the build rather than written afterwards, because Nitro serves static files from a list it makes at build time, and a file added later would be a 404 (decisions.md row 37). The worker is there for notifications alone (a timer's, a planned week's) and keeps no copy of the app, so it plays no part in a phone picking up a new build (decisions.md row 263; [runtime.md › The service worker](runtime.md#6-the-service-worker)).

---

## 4. The image

### Two stages

The Dockerfile builds in one throwaway container and copies only the result into a second, smaller one. That keeps the toolchain, `node_modules` and the source out of what runs. Trimmed to its instructions:

```dockerfile
# --- Stage 1: install and build ---
FROM oven/bun:1.4.2 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
RUN cp "$(ls -d node_modules/@anthropic-ai/claude-agent-sdk-linux-* | grep -v musl | head -n 1)/claude" /usr/local/bin/claude
COPY . .
ARG GARNISH_COMMIT=""
ENV GARNISH_COMMIT=$GARNISH_COMMIT
RUN bun run build

# --- Stage 2: runtime ---
FROM oven/bun:1.4.2-slim
WORKDIR /app
COPY --from=build /app/.output ./.output
COPY --from=build /usr/local/bin/claude /usr/local/bin/claude
RUN apt-get update \
    && apt-get install -y --no-install-recommends chromium-headless-shell \
    && rm -rf /var/lib/apt/lists/*
ENV DATA_DIR=/data \
    CLAUDE_CODE_EXECUTABLE=/usr/local/bin/claude \
    CHROMIUM_PATH=/usr/bin/chromium-headless-shell \
    NODE_ENV=production \
    PORT=9988 \
    HOST=0.0.0.0 \
    BUN_JSC_useJIT=0
VOLUME /data
EXPOSE 9988
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["bun", "-e", "fetch('http://127.0.0.1:' + (process.env.PORT || 9988) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]
CMD ["bun", "run", ".output/server/index.mjs"]
```

Line by line, in plain words:

- **The install comes before the source.** Docker reuses a step's result when nothing it depends on has changed. Copying only `package.json` and `bun.lock` first means a change to the code does not reinstall every dependency. `GARNISH_COMMIT` is declared after the install for the same reason: a new commit changes the argument, and anything below it is rebuilt, so it sits as low as it can.
- **The Claude Code program is set aside.** With `AI_PROVIDER=claude-code`, garnish talks to a Claude subscription through the Agent SDK, which drives the `claude` program (decisions.md row 163). The SDK's install brings a copy built for the build machine's processor inside `node_modules`, which the runtime stage does not have, so it is copied out to `/usr/local/bin/claude` and named by `CLAUDE_CODE_EXECUTABLE`. The `grep -v musl` picks the build for Debian's C library, which is what `-slim` is.
- **The runtime stage is Debian slim plus Bun.** SQLite is built into Bun (`bun:sqlite`), and `.output/` already bundles every JavaScript dependency, so nothing else is installed except the headless browser.
- **A headless browser.** When a recipe page refuses a plain download, or draws its recipe with JavaScript, the import opens it in Chromium (decisions.md row 202). `chromium-headless-shell` is the older, smaller headless build; the Dockerfile notes it is about 200 MB installed. `src/server/import/render.ts` finds it through `CHROMIUM_PATH`.
- **The environment** is the image's defaults: where the data lives, where the two programs are, production mode, port 9988 (garnish's port everywhere, row 118), listening on every interface rather than only inside the container (`HOST=0.0.0.0`), and Bun's JIT compiler off. With the JIT off, JavaScriptCore interprets rather than compiles, and on the household's data the server held about 111 MB instead of about 200 (row 188). An idle home server gains nothing from the speed and pays for the memory all day.
- **`VOLUME /data`** marks the one folder that must not live inside the container. **It runs as root**, as Mealie does by default, so a folder bind-mounted from the host is writable without setting owners.
- **The health check** uses Bun's own `fetch`, because the slim image has no `curl`. It is explained in section 5, step ⑨.

### What goes into the build

Docker sends the build a copy of the repository (the build context). `docker/Dockerfile.dockerignore` trims it, and BuildKit reads it because it sits beside the Dockerfile with the Dockerfile's name. It leaves out `node_modules`, `.output`, `data`, `.git`, `test`, `docs`, the dev-only data in `src/db/dev`, the framework caches, `.devcontainer`, any `*.db` files, `docker` and `.github`. Two consequences: the build cannot ask git for the commit, which is why the workflow passes it in as `GARNISH_COMMIT`; and the server entry cannot import `src/db/dev`, which is why resetting dev data is a separate script ([reference › Persistence rules](../reference/persistence.md#persistence-rules)).

### The compose file

`docker/docker-compose.yml` is the canonical way to run it (decisions.md row 82). Trimmed:

```yaml
services:
  garnish:
    image: ${GARNISH_IMAGE:-ghcr.io/sixthshift/garnish:latest}
    ports:
      - "9988:9988"
    volumes:
      - ${GARNISH_DATA_DIR:-./data}:/data
    environment:
      DATA_DIR: /data
      AI_PROVIDER: ${AI_PROVIDER:-}
      CLAUDE_CODE_OAUTH_TOKEN: ${CLAUDE_CODE_OAUTH_TOKEN:-}
      AI_API_KEY: ${AI_API_KEY:-}
      AI_BASE_URL: ${AI_BASE_URL:-}
      PUSH_CONTACT: ${PUSH_CONTACT:-}
      GARNISH_PUBLIC_URL: ${GARNISH_PUBLIC_URL:-}
    restart: unless-stopped
```

There is no `build:` line: the server only ever pulls. `restart: unless-stopped` also matters for a start that keeps failing: garnish exits after five failed tries so that Docker starts it again (section 8). Two variables belong to Compose rather than to garnish. `GARNISH_IMAGE` swaps the image, for example for one built locally with `docker build -f docker/Dockerfile -t garnish:local .`. `GARNISH_DATA_DIR` moves the data folder on the host (for example into Unraid's appdata). The `${NAME:-}` form passes a variable through from the host's environment or a `.env` file beside the compose file, and leaves it empty when the host has not set it.

### The environment variables, sorted

The variables fall into four groups. The README's [Configuration](../../README.md#configuration) table is the household's list; this is where each one is decided.

| Group | Variables | Set by |
|---|---|---|
| Fixed by the image, not for changing | `DATA_DIR=/data`, `PORT=9988`, `HOST=0.0.0.0`, `NODE_ENV=production`, `BUN_JSC_useJIT=0`, `CLAUDE_CODE_EXECUTABLE`, `CHROMIUM_PATH` | `docker/Dockerfile` (`DATA_DIR` is repeated in compose) |
| The household's choices | `AI_PROVIDER`, `AI_API_KEY`, `AI_BASE_URL`, `CLAUDE_CODE_OAUTH_TOKEN`, `GARNISH_PUBLIC_URL`, `PUSH_CONTACT` | The compose file's `environment:` passes each through from the host's shell or a `.env` beside it, empty when unset |
| Compose's own | `GARNISH_IMAGE`, `GARNISH_DATA_DIR` | The shell or `.env` where `docker compose` runs |
| Build time only | `GARNISH_COMMIT` | The workflow's build argument; inlined, never read at run time |

Outside Docker, `DATA_DIR` defaults to `./data` and `PORT` to 9988 ([development.md › Run from a build](../development.md#run-from-a-build)).

---

## 5. One release, end to end: v1.11.0

The case followed here is a real one. On 9 November 2026 (Sydney time) a batch of 38 commits was pushed to `main`. Among them were `feat(ingredient): a quantity may be a range (decisions.md row 220)` and `fix(editor): a refused prep or cook time says why`; the rest were plain sentences, as most of this repository's commits are. The tip of the push was `7cd02ae`. Eleven minutes later the workflow had published the image, committed `chore(release): v1.11.0 [skip ci]` as `b70070e`, and tagged it `v1.11.0`. At the time the version was committed after the image; the workflow now commits and pushes it first (step ④), and the outline below is today's order.

```
 push 7cd02ae ─▶ test ─┐
                e2e  ─┴▶ image: version:next → 1.11.0, notes written
                                commit package.json "chore(release): v1.11.0 [skip ci]" (b70070e)
                                tag v1.11.0, push both atomically
                                build amd64 + arm64, GARNISH_COMMIT=7cd02ae…
                                push :latest :1.11.0 :sha-7cd02ae
                                publish the GitHub release
 home server:  docker compose pull → docker compose up -d → first request → copy, migrate → healthy
 phones:       next page load → the new build; a page left open reloads when it needs a file that is gone
```

### ① The gate

The workflow starts two jobs side by side. Both install with `bun install --frozen-lockfile` on Bun 1.4.2, the same Bun the image is pinned to.

```yaml
  test:
    steps:
      - run: bun install --frozen-lockfile
      - run: bun run check     # tsc: the types hold together
      - run: bun run test      # vitest: unit and integration
      - run: bun run lint      # Biome, accessibility rules included

  e2e:
    steps:
      - run: bun install --frozen-lockfile
      - run: bunx playwright install --with-deps chromium
      - run: bun run e2e       # builds the app, serves .output/, drives it in Chromium
```

The `e2e` job is there because the unit tests never load the browser's bundle. v1.4.1 shipped two pages that crashed as their code loaded, and all 3,552 tests passed (decisions.md row 168). `bun run e2e` runs `bun run build`, starts `.output/server/index.mjs` over an empty data folder with no `.env` and no model, waits for `/api/health`, and walks the household's journeys in a phone-sized Chromium. On failure it uploads the Playwright report for seven days. The `image` job has `needs: [test, e2e]`, so it does not start unless both pass. [testing.md](../testing.md) explains the three layers.

### ② The version number

The `image` job checks out the whole history (`fetch-depth: 0`) and, on a push to `main` only, runs `bun run version:next`. In plain words: it looks at every commit since the last release tag and picks the biggest change any of them announces. A `feat:` commit announces a feature, which bumps the middle number. A `!` after the type, or a `BREAKING CHANGE:` footer, announces a breaking change, which bumps the first. Anything else, including a plain sentence, is a patch (decisions.md row 115: the household should be able to tell a fix from a feature before it pulls, and a prose commit must still ship).

`scripts/version.ts` does this with pure functions. `messagesSinceLastTag()` runs `git describe --tags --match "v*" --abbrev=0` (here `v1.10.1`) and `git log v1.10.1..HEAD`. `bumpFor` judges one message, `bumpAcross` takes the largest, and `nextVersion` applies it. Run over the real 38 messages from `v1.10.1` to `7cd02ae`:

```
COUNT 38
BUMP patch | fix(editor): a refused prep or cook time says why
BUMP minor | feat(ingredient): a quantity may be a range (decisions.md row 220)
ACROSS minor 1.11.0
```

One `feat` among 38 commits was enough to make it 1.11.0 rather than 1.10.2. The other 36 were judged patches. The script then rewrites only the `version` line of `package.json` (`withVersion`), prints the number, and writes it to the step's outputs as `version=1.11.0`, so the later steps can read it.

### ③ The release notes

The same messages become the notes (`releaseNotes`, decisions.md row 189). GitHub's own note generator lists merged pull requests, and this repository pushes straight to `main`, so until row 189 every release said only "Full Changelog". Each commit goes under one heading by its type: `feat` under Features, `fix` and `perf` under Fixes and performance, a `!` or `BREAKING CHANGE` under Breaking changes, and anything else (including a plain sentence, kept whole) under Other changes. `chore`, `test`, `ci`, `docs` and `build` are left out, which also drops the bot's own `chore(release)` commits. A scope becomes a bold prefix. The real notes for v1.11.0, cut after the fourth Other change:

```markdown
## Features

- **ingredient:** a quantity may be a range (decisions.md row 220)

## Fixes and performance

- **editor:** a refused prep or cook time says why

## Other changes

- Weeknight and weekend are a facet, the layer Week (row 219): Rotation is renamed Weeknight, …
- The reader loses no word of a line, and the connector reads the house style and lets a line name its food (rows 221, 222)
- The cooking assistant has a hands-free Voice (row 223): tap once, talk until Stop, answers read aloud
- Voice names the browser's reason when listening keeps failing, and explains a speech service it cannot reach (row 223)
… (30 more lines)
```

How single messages are sorted, from the same functions:

| Message | Bump | Goes under |
|---|---|---|
| `feat(ingredient): a quantity may be a range …` | minor | Features, as `- **ingredient:** a quantity may be a range …` |
| `fix(editor): a refused prep or cook time says why` | patch | Fixes and performance |
| `docs(import): …` | patch | left out |
| `chore(release): v1.11.0 [skip ci]` | patch | left out |
| `Backups from before the Week facet (row 219) no longer restore their kind` | patch | Other changes, whole |
| `feat!: …` | major | Breaking changes |
| `fix: …` with a `BREAKING CHANGE: …` footer | major | Breaking changes |

The notes are written to `$RUNNER_TEMP/release-notes.md`, outside the checkout, so the `git commit -am` that follows cannot pick them up. Their path is the step's second output.

Most of this repository's commits are plain sentences, so most releases are patches. v1.11.4 (30 November), from 28 such commits, came out as a patch with every line under Other changes.

### ④ The version is committed, tagged and pushed

Straight after the bump, before anything is built:

```bash
git commit -am "chore(release): v$VERSION [skip ci]"
git tag -a "v$VERSION" -m "garnish v$VERSION"
git push --atomic origin HEAD:main "refs/tags/v$VERSION"
```

- **Before the image, on purpose.** The number becomes `main`'s before anything is published under it. Earlier the push came last, and a push that lost a race left an image labelled with a number no commit recorded, which the next run then worked out again and published a second time (decisions.md row 245).
- **Atomic.** Both refs go in one push, or neither does. If someone pushed to `main` while the run was going, the branch update is not a fast-forward, the whole push is refused, and the job stops there with nothing published. That newer push started its own run, queued behind this one by the `concurrency` group, and it ships both pushes' commits.
- **The price.** A build that fails after the push has spent a version number on no image. That is harmless: the next run takes the next number. Two images under one number would not be.
- **`[skip ci]`** keeps the bot's commit from starting the workflow again. (Pushes made with the workflow's own token do not start workflows either, which covers the tag.)
- **The tag is annotated and named on the push.** `git push --follow-tags` pushes only annotated tags, and an earlier lightweight tag was silently left behind on the runner (row 116).

### ⑤ The image is built and tagged

Next come QEMU (an emulator, so the arm64 build can run on GitHub's x86 machines), Buildx and a login to `ghcr.io` with the workflow's own token. `docker/metadata-action` then works out the tags:

```yaml
tags: |
  type=raw,value=latest,enable={{is_default_branch}}
  type=raw,value=${{ steps.bump.outputs.version }},priority=1000,enable=${{ steps.bump.outputs.version != '' }}
  type=semver,pattern={{version}}
  type=sha
```

For this push that is `latest`, `1.11.0` and `sha-7cd02ae`. (`type=semver` only applies when a `v*` tag is pushed by hand.) The high `priority` makes the image's own version label read `1.11.0` rather than `latest`. `docker/build-push-action` then builds `docker/Dockerfile` for `linux/amd64` and `linux/arm64`, so one image runs on an x86 box and on an Apple-silicon Mac, passes `GARNISH_COMMIT=${{ github.sha }}`, reuses layers from GitHub's cache (`type=gha`), and pushes. On a pull request the same build runs but nothing is pushed.

The image's inlined version is `1.11.0`, from the bumped checkout. Its inlined commit is the pushed tip, `7cd02ae` (`GARNISH_COMMIT=${{ github.sha }}`), trimmed to seven characters by `vite.config.ts`, not the bot's commit `b70070e` that the tag points at. So a running 1.11.0 says `1.11.0 (7cd02ae)`, while the tag `v1.11.0` is the bot's commit one step after it, with the same code.

### ⑥ The release is published

Once the image has published:

```bash
gh release create "v$VERSION" --title "v$VERSION" --notes-file "$NOTES" --generate-notes --verify-tag
```

- **`gh release create`** publishes the notes from step ③, and `--generate-notes` adds GitHub's compare link after them.
- **`concurrency: docker-${{ github.ref }}`**, with `cancel-in-progress: false`, makes a second push to `main` wait for the first run to finish, so two runs cannot both claim the same number.

After this, `package.json` on `main`, the tag, the release page and the registry all say 1.11.0. Pulling `main` on a laptop brings the bot's commit down.

### ⑦ On the home server: pull and restart

The household runs the README's two commands from the compose file's folder:

```bash
docker compose pull      # fetch :latest, now 1.11.0, for this machine's processor
docker compose up -d     # recreate the container from it; the data folder is mounted as before
```

`up -d` stops the old container and starts a new one from the new image. The data folder is a bind mount from the host, so the new container sees exactly the files the old one left. `restart: unless-stopped` brings the container back after a reboot or a crash, unless someone stopped it by hand.

### ⑧ The first request: boot and migrations

Nitro starts listening at once, but it loads garnish's server entry (`src/server.ts`) only when the first request that is not a static file arrives ([runtime.md › The boot](runtime.md#the-boot)). Loading it sets shell mode and then runs the start (`startup.ensure()`, `src/server/core/startup.ts`): `boot()` (create `DATA_DIR` if it is missing), `getDb()` and `alarms.arm()`. A start that fails is tried again on a later request rather than given up on (section 8).

`getDb()` opens `garnish.db` and calls `migrate()` with the bundled SQL. In plain words, the database keeps a `migration` table listing every update file already applied, by number and name. The runner first refuses a database that records a migration newer than any in this build (section 8, Rolling back), and checks that every recorded migration still exists in this build with the same name. If any are pending and the database already had migrations applied, it copies the whole database to `backups/garnish-pre-migrate-<from>-to-<to>-<time>.db` with `VACUUM INTO`, the way back should the update need undoing; a brand-new database has nothing to keep. Only the newest five such copies are kept. It then applies each one not yet recorded, in number order, each file in its own transaction together with its `migration` row, so a file that fails leaves nothing of itself behind. Then `seed()` adds any reference rows (units, the starter foods) a database is missing. Only then are requests served.

Started over an empty folder, the built server printed only `➜ Listening on: http://localhost:9997/ (all interfaces)`, and the folder did not exist until the first request. After one `GET /api/health`, the folder held `garnish.db`, `garnish.db-shm` and `garnish.db-wal`, and the database recorded 38 migrations, the newest being `038_food_library` (41 today). `images/` and `backups/` are made later, when the first photo, backup or pre-migration copy is written.

A database being updated gets its copy first. Captured with a database migrated up to `040_restore_generation` and then given the build's 41 files:

```
applied [ "041_plan_entry_added_to_list.sql" ]
backups/ [ "garnish-pre-migrate-040-to-041-20261202-080000.db" ]
```

In the container, the first request is usually Docker's own health check.

### ⑨ The health check

`GET /api/health` is the liveness probe. It is also how anyone can ask a running garnish what it is. From the local build used for this page:

```http
HTTP/1.1 200 OK
Content-Type: application/json;charset=utf-8
Content-Length: 49

{"ok":true,"version":"1.11.3","commit":"259bd18"}
```

The handler (`handleHealth`, in `src/api/rest/health.ts`) answers with the inlined `VERSION` and `COMMIT` and the start's outcome. It does not touch the database itself, but it answers `200` only once the start has succeeded, so a `200` means the program is up and its database opened and migrated. While the start is failing it answers `503` with the reason (section 8).

Docker runs the `HEALTHCHECK` command every 30 seconds, gives it 5 seconds, and ignores failures during the first 10 seconds. After three failures in a row it marks the container `unhealthy`, which `docker ps` shows. Docker does not restart an unhealthy container by itself; `restart: unless-stopped` acts only when the process exits.

The same version and commit appear at the foot of Settings (`Version.tsx`), at the top of Settings › Diagnostics, and under the message of every error view (`RouteStates.tsx`), so a screenshot says which build it came from (row 165).

### ⑩ The phones pick it up

garnish keeps no copy of itself on a phone (decisions.md row 263), so there is nothing to pick up: the next page load gets the new shell from the server, and the shell names the new build's files. There is no update notice and no update check. A page left open across the deploy keeps running the old build until it reaches for a file it has not loaded yet; that file is gone, since every build names its files anew, and the page reloads itself onto the new build (`installStaleBuildReload`, `src/app/model/staleBuild.ts`). [runtime.md › After a deploy](runtime.md#after-a-deploy) has the mechanism. The browser installs a new service worker only when `sw.js` itself changes, which most releases do not.

### Timer alerts during the restart

Timer alerts are pushed by the server (decisions.md row 111). The page tells the server when each timer will end, and an in-memory alarm clock (`src/server/push/alarms.ts`) sends the push at that moment. The alarms are stored in the database, but the clock itself is a timer inside the running process. While the container is down, nothing rings. When it comes back, `alarms.arm()` (the last step of the start) sends any alarm that came due in the meantime, unless it ended more than an hour ago (`STALE_MS`), because "Timer done" for last night's pasta is noise. Because the entry loads on the first request, the clock is not running again until something asks; in the container the health check makes that happen within about half a minute.

---

## 6. Diagnostics: a real warning, recorded and shown

### What gets written down

In plain words: whenever something goes wrong that the household might later ask about, garnish writes one line to the server's log and keeps one row in the database, and Settings › Diagnostics lists the rows on any phone. There is no outside service such as Sentry, because everything should stay in the one container (decisions.md row 166).

One recorder does both: `diagnostics.record` in `src/server/core/diagnostics.ts`. It never throws, so a failure to keep the record cannot become a second failure. If the database cannot be written, the log line still appears, followed by a warning that the event could not be kept. What reaches it:

| What | Level | Recorded by |
|---|---|---|
| A server function that throws anything but a redirect or a not-found | error | `recordFunctionFailures`, middleware registered app-wide in `src/start.ts` |
| An `/api/*` route that throws or answers 5xx (a 4xx is the caller's mistake, and is only told to the caller) | error | `recordApiFailures` |
| A model call that fails | error | the AI client's wrapper in `src/server/ai/provider/` ([ai.md](ai.md)) |
| A web page every way of reading was walled off | warning | `urlImportLog` in `src/api/rpc/import.ts` |
| A model's reading of a recipe that the anchor check refused | warning | `refusedImportReport`, same file |
| A restyle whose facts check flagged the rewrite | warning | `src/server/ai/restyle.ts` |
| An error a browser caught: an error view, the shell's boundary, the window's `error` and `unhandledrejection` | error | `reportClientError`, sent by `src/app/model/reportError.ts`, at most once per message and place and ten per page load, never for a network failure |

A call that went fine, such as every model call and every web-page import, gets an `info` line on stdout only (`diagnostics.note`), so the log shows what ran and how long it took without filling the list.

### Following one warning

The case: someone imports a recipe from a site whose firewall refuses both the plain download and the headless browser with `403`. To capture it, garnish's real `Importer` was run with two fakes standing in for the fetch and the browser, both answering `403`, and the recorder was pointed at a fresh migrated database. The address is a stand-in. The importer threw:

```
ImportError blocked Couldn't get this recipe from www.example.com.
```

That is not a fault in garnish. `isExpected` treats a blocked import as an answer, not a failure, so the function middleware does not record it as an error. The import's own log step instead writes two lines to stdout, which is what `docker compose logs garnish` shows:

```json
{"at":"2026-12-02T08:30:00.000Z","level":"info","version":"1.11.4 (8192612)","name":"import","host":"www.example.com","via":"none","seconds":18.4,"message":"Couldn't get this recipe from www.example.com."}
{"at":"2026-12-02T08:30:00.000Z","level":"warning","source":"server","name":"import","message":"Every way of reading www.example.com was walled off","version":"1.11.4 (8192612)","detail":{"url":"https://www.example.com/lasagne"}}
```

and keeps one row in `diagnostic_event`:

```json
{
  "id": "30d1d818-9738-406d-b499-957158d0c8ed",
  "occurred_at": "2026-12-02T08:30:00.000Z",
  "source": "server",
  "level": "warning",
  "name": "import",
  "message": "Every way of reading www.example.com was walled off",
  "detail": "{\"url\":\"https://www.example.com/lasagne\"}",
  "version": "1.11.4 (8192612)"
}
```

(The time and build label were fixed for the capture; the server stamps the real time and `buildLabel()`.) The point of this warning is evidence: it records which sites still need the "Save to Garnish" bookmark, which sends the page from the household's own browser instead.

### The table and its limits

`diagnostic_event` (`020_diagnostics.sql`, `src/db/models/diagnostic/`) has one row per event: a UUID, the time in UTC, the source (`server`, `browser` or `ai`), the level (`error` or `warning`), a name for what failed, the message, a JSON `detail`, and the build that saw it. For a browser's report that is the browser's own build, which after a deploy can be older than the server's. Messages are cut at 1,000 characters and `detail` at about 16,000 (`fitDetail`). After every insert, `record` deletes everything but the newest 500 rows (`DIAGNOSTICS_KEPT`), so a loop that fails on every request cannot fill the disk. A backup leaves the table out and a restore starts it empty, because it is not the household's data.

### Where it shows

Settings › Diagnostics (`DiagnosticsTab.tsx`, loaded by `listDiagnostics`) shows "This build" with the version label, then "Recent problems", the newest 200, newest first. Each problem is a folded line: the message, and under it when, where from and what (`Today 7:30 pm · Server · import`). Opened, it shows a Warning or Error badge, the full time, `Garnish 1.11.4 (8192612)`, the `detail` as indented JSON and any stack on its own. **Clear** empties the table. The tab's badge in the Settings list is the number from the last seven days (`recentCount`). With nothing recorded it says "Nothing has gone wrong."

---

## 7. What is kept where

| Thing | Where | Replaced by an update? | Lost by `docker compose down`? |
|---|---|---|---|
| The program (`.output/`), Bun, Chromium, `claude` | The image | yes, that is the update | no, the image stays until pruned |
| The database: recipes, plan, list, settings, foods, OAuth grants, push alarms, diagnostics | `/data/garnish.db` (+ `-wal`, `-shm`) on the host folder | no; migrated forward on first request | no |
| Photos | `/data/images/` (`steps/`, `timeline/`) | no | no |
| Backup zips, the copies a restore keeps, the copies taken before migrating | `/data/backups/` (garnish's own automatic files pruned to the newest 10, 10 and 5) | no | no |
| The version and commit | Inlined in the bundle | yes | — |
| The migrations | Inlined in the bundle; applied ones listed in the `migration` table | the new ones arrive with the image | — |
| Credentials and choices (`AI_*`, `PUSH_CONTACT`, …) | The compose file or `.env` beside it | no | no |
| Diagnostic log lines | Docker's log for the container | no | **yes**, with the container; the rows in `garnish.db` stay |
| What each phone has cached | The browser's own HTTP cache: the build's files, named by their contents | yes: the next page load fetches the new build's files | — |

Everything worth keeping is in one host folder. Copying that folder, or a backup zip from Settings › Backup ([backup.md](backup.md)), is the whole household.

---

## 8. What can go wrong

### The gate fails

Nothing is published and no version is spent. The `image` job never starts, `main` keeps the failing commit, and the next push that passes takes every commit since the last tag into its version and notes. An e2e failure leaves its Playwright report as a workflow artifact for seven days.

### A migration fails on the server

Each migration file runs in its own transaction with its `migration` row. Run against a fresh database with the first two real files and then a broken third (one good statement, then `ALTER TABLE nope …`), `migrate()` threw `no such table: nope`. Afterwards the database recorded only `init` and `stage2`, and the good statement's table did not exist: the failed file left nothing behind. Files applied before it in the same run stay applied.

On the server, the throw happens inside `getDb()` during the start. The start is wrapped (`createBooter` in `src/server/core/boot.ts`), so the failure does not fail the entry module; it is remembered with a count. Every request asks the booter first. Within 10 seconds of the last try the remembered failure answers; after that the request tries the start again, so a volume mounted late, a lock released or a folder fixed recovers without a restart. While it fails, `/api/health` answers `503` with the reason, and every other request answers `503` with `garnish could not start: <reason>` and `retry-after: 10`.

Captured with the start pointed beneath a plain file, so creating the folder failed. The log line, and the health answer:

```
garnish could not start (attempt 1 of 5): ENOTDIR: not a directory, mkdir '…/afile/data'
```
```http
503
{"ok":false,"version":"0.0.0-dev","commit":"","error":"ENOTDIR: not a directory, mkdir '…/afile/data'","failures":1,"at":"2026-12-02T08:00:00.000Z"}
```

Three seconds later the same failure answered without a new try; ten seconds after the first, the second attempt ran and failed, and so on. After the fifth failure in a row:

```
garnish could not start (attempt 5 of 5): ENOTDIR: not a directory, mkdir '…/afile/data'
garnish gave up after 5 failed starts; exiting so it can be restarted
```

and the process exits with 1, a quarter of a second later, so the answer it was giving still goes out. Docker does not restart a container that is only unhealthy, but `restart: unless-stopped` does restart one whose process exits, so the container comes back with a fresh count. A fault that does not fix itself shows as a container restarting every minute or so, with the reason in each `503` and in the log (decisions.md row 241).

No diagnostic row is written for this, because the database is what failed to open. The log (`docker compose logs garnish`) has the message.

### A bad volume

- **The host folder is missing or the path is wrong.** Docker creates an empty folder for a bind mount whose source does not exist, so garnish starts with an empty library, as on first install. The data has not gone anywhere, but it is not where the compose file points. Check `GARNISH_DATA_DIR` and the folder the commands are run from, since `./data` is relative to the compose file.
- **The folder cannot be written** (a read-only mount, a full disk, a network share that dropped). Opening or migrating the database fails, with the retries described above.
- **No volume at all** (a compose file without the `volumes:` line). `VOLUME /data` makes Docker create an anonymous volume, so it works, but the data is in a Docker-managed volume nobody is backing up, and `docker compose down` followed by `up` starts a fresh one.

### Rolling back

To go back a version, name it in place of `latest` (`image: ghcr.io/sixthshift/garnish:1.11.3`) and run `docker compose up -d`. If the newer version added no migration, that is all. If it did, the older image will not start on the migrated database: the runner first looks for recorded migrations numbered past the newest in its own bundle (decisions.md row 242). Run on the database above, migrated to 041, by a runner that knows only up to 040, `migrate()` threw (the path as it reads in the container):

```
The database has migrations this version of garnish does not know (041_plan_entry_added_to_list); it was opened by a newer version. Run the newer version again, or: To go back to this version, stop garnish and replace garnish.db with the copy taken before those migrations: /data/backups/garnish-pre-migrate-040-to-041-20261202-080000.db (remove garnish.db-wal and garnish.db-shm too).
```

The start fails with that message, the health check answers `503` with it, and after five tries the container restarts and tries again. Migrations only go forward; none has a down step. The way back is the copy the message names, the newest one this build can open: stop the container, copy it over `garnish.db`, delete `garnish.db-wal` and `garnish.db-shm`, start the older image ([README › Rolling back](../../README.md#rolling-back) has the commands). Anything changed after the update is lost with it. When no copy is there (pruned, or the update came before copies were taken), the message says so, and the way back is a copy of the data folder made before the update. A backup zip is not a way back here, because restoring one needs the older server to start first.

### The release push loses a race

The bot's `git push --atomic origin HEAD:main …` runs before the build. If someone pushed to `main` while the tests ran, the branch update is not a fast-forward, so the whole push, tag included, is refused and the job stops with nothing built or published. That person's push started a run of its own, which the `concurrency` group holds until this one ends; it works out the number from the same last tag and ships both sets of commits. The `concurrency` group stops two workflow runs overlapping, and the atomic push covers a person's push during one.

---

## 9. The dev container

Development happens in a container too, so the laptop needs only Docker. `.devcontainer/` holds it. `Dockerfile` is Debian bookworm-slim with git, the GitHub CLI, Node 22 for tools that need it, Bun pinned to 1.4.2 (the same as the image; `test/docker/dockerfile.test.ts` checks the pin), and `chromium-headless-shell` (the same browser the image carries, so the import's fallback works in dev). `docker-compose.dev.yml` runs it under `tini`, so stray child processes are cleaned up. It mounts the repository at `/workspace` and keeps `node_modules` in a volume of its own, because macOS and Debian need different native binaries. It publishes 9988 (the dev server), 5173 and 4983 (Drizzle Studio), and carries Traefik labels so a machine-wide Traefik can serve `http://garnish.localhost`. `post-start.sh` runs on every start and refreshes the agent CLIs and global tools without ever failing the start. `devcontainer.json` adds the editor's extensions and settings and forwards 9990 for `bun run docs`.

Nothing in the dev container ships. The image is built from the repository by `docker/Dockerfile` alone, and `.devcontainer` is in `Dockerfile.dockerignore`.

---

## 10. Limits

- **The update is manual.** Nothing on the server watches the registry. `docker compose pull && docker compose up -d` is the update, run when the household chooses. The releases page says what changed.
- **There is a brief outage on every update.** One container is stopped and another started, and nothing serves in between. Pages already on a phone keep working from its cache ([runtime.md › When things go wrong](runtime.md#10-when-things-go-wrong)); shopping ticks queue.
- **No down migrations.** The way back across a migration is the copy taken before it, and only the newest five are kept. See Rolling back.
- **A start that keeps failing restarts the container** every five tries; a fault that does not clear itself loops until someone looks at the log.
- **A failed build after the version push spends a number.** The releases page then skips it.
- **arm64 is built under emulation**, which is slow. The workflow notes that native arm64 runners are the next step if it becomes too slow.
- **Release size follows the commit messages.** A feature committed with a prose subject is released as a patch.
- **The health check proves the process and the database opened (or says why not), nothing more.** It does not exercise a query, the image folder, the AI or push.
- **Diagnostics keep 500 rows and the log keeps what Docker keeps.** Neither leaves the machine.

---

## 11. Map of the code

```
package.json                        build, start, check, test, lint, e2e, version:next; the version itself
vite.config.ts                      Nitro's Bun preset, compressed assets, __GARNISH_VERSION__/__GARNISH_COMMIT__, the sw plugin
src/lib/version.ts                  VERSION, COMMIT, buildLabel()
src/sw/plugin.ts                    emits sw.js into the client build (runtime.md)

docker/Dockerfile                   two stages: install + build on oven/bun:1.4.2; run on -slim with .output, claude, Chromium
docker/Dockerfile.dockerignore      what the build context leaves out
docker/docker-compose.yml           the household's service: image, port, volume, environment, restart
test/docker/dockerfile.test.ts, compose.test.ts, workflow.test.ts   the three files' contracts, asserted as text

.github/workflows/docker.yml        test + e2e → image: version:next, commit, tag, atomic push, build amd64/arm64, push, release
scripts/version.ts                  bumpFor, bumpAcross, nextVersion, withVersion, noteFor, releaseNotes; the CLI
e2e/playwright.config.ts            builds, serves .output/ over an empty DATA_DIR, waits on /api/health

src/server.ts                       the entry: shell mode, startup.ensure(), 503 while the start fails, Start's handler
src/server/core/boot.ts             dataDir(), ensureDataDir(), backupsDir(); createBooter (retry every 10 s, exit after 5)
src/server/core/startup.ts          the one start: boot, getDb, alarms.arm
src/server/core/db.ts               getDb: open, migrate (bundledMigrations, copy to backups/), seed
src/server/core/backups.ts          uniqueBackupPath, pruneBackups (the pre-migration copies among them)
src/db/migrations/migrate.ts        the runner: refuse a newer database, check recorded, copy, apply pending, one transaction each; the migrate CLI
src/api/rest/health.ts              GET /api/health → {ok, version, commit}, or 503 with the start's error
src/server/push/alarms.ts           the alarm clock re-armed at boot

src/server/core/diagnostics.ts      record, failure, note; fitDetail, describeThrown, isExpected
src/server/core/middleware.ts       recordFunctionFailures, recordApiFailures (registered in src/start.ts)
src/db/models/diagnostic/           diagnostic_event's schema and repository (keeps the newest 500)
src/db/migrations/020_diagnostics.sql
src/api/rpc/diagnostics.ts          listDiagnostics, clearDiagnostics, reportClientError
src/app/model/reportError.ts        the browser's side: what to send, how often
src/app/features/settings/components/tabs/DiagnosticsTab.tsx   Settings › Diagnostics
src/app/features/settings/components/Version.tsx               the build label at the foot of Settings

.devcontainer/                      Dockerfile, docker-compose.dev.yml, devcontainer.json, post-start.sh
```

The release rules are pure functions so the workflow's decisions can be tested without running Actions, and the recorder takes its store, its output and its clock as arguments (`createDiagnostics`), which is how the warning above was captured against a fresh database.

---

## Glossary

| Term | Meaning |
|---|---|
| **Image** | A packaged, read-only copy of a program and everything it needs to run. |
| **Container** | An image running. Disposable: an update replaces it. |
| **Volume / bind mount** | A folder from the host made visible inside the container, so data outlives the container. |
| **Registry** | Where images are published and pulled from; here GitHub's, `ghcr.io`. |
| **Multi-stage build** | A Dockerfile that builds in one container and copies only the result into another. |
| **QEMU** | An emulator that lets an x86 machine build the arm64 image. |
| **Conventional Commits** | A convention for commit subjects (`feat:`, `fix(scope):`, `!` for breaking) that tools can read. |
| **Gate** | The checks that must pass before anything ships: check, test, lint, e2e. |
| **Migration** | One numbered SQL file that moves the database's structure forward one step. |
| **Health check** | A request Docker makes regularly to see whether the program still answers. |
| **Lazy entry** | Nitro loading garnish's server code on the first request rather than at start. |
