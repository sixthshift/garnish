# garnish — one container, SQLite on a volume. See docs/design/architecture.md.
#
# Built from the repo root: `docker build -f docker/Dockerfile .`. The build
# context's ignore file is Dockerfile.dockerignore beside this file. GitHub
# Actions (.github/workflows/docker.yml) builds and publishes it to ghcr.io on
# every push to main; docker-compose.yml here pulls that image.
#
# Bun is pinned to the same version as .devcontainer/Dockerfile; the tag must
# be Bun 1.4 or newer (1.3.x cannot parse the built
# server). test/docker/dockerfile.test.ts asserts the pin and the contract below.

# --- Stage 1: install and build -------------------------------------------
FROM oven/bun:1.4.2 AS build
WORKDIR /app

# Dependencies first so the install layer is cached while source changes.
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .
# The commit this image is built from, for the build to inline beside the
# version (src/lib/version.ts): the context has no .git, so the workflow hands
# it over. Declared after the install so a new commit keeps that layer cached.
ARG GARNISH_COMMIT=""
ENV GARNISH_COMMIT=$GARNISH_COMMIT
# `build` sets NODE_ENV=production itself. The prerender step boots the server
# once, which creates ./data inside this stage; it is not copied forward.
RUN bun run build

# --- Stage 2: runtime ------------------------------------------------------
# `-slim` is Debian slim plus Bun: bun:sqlite is built into the binary and
# .output bundles every dependency, so nothing else is needed at runtime but
# the import's browser below.
FROM oven/bun:1.4.2-slim
WORKDIR /app

COPY --from=build /app/.output ./.output

# A headless browser for the import, for a page the plain fetch cannot get:
# one walled off from a bare fetch, or whose recipe a script draws. The old headless shell rather than full Chromium:
# smaller, and answered where the new headless mode was refused at connect.
# About 200 MB installed; src/server/import/render.ts finds it by CHROMIUM_PATH.
RUN apt-get update \
    && apt-get install -y --no-install-recommends chromium-headless-shell \
    && rm -rf /var/lib/apt/lists/*

# Boot (src/server.ts) creates DATA_DIR, migrates and seeds before the first
# request, so migrations run on every start; no separate step is needed.
# HOST=0.0.0.0 so the Nitro bun preset listens beyond the container loopback.
# BUN_JSC_useJIT=0 halves the memory under load.
ENV DATA_DIR=/data \
    CHROMIUM_PATH=/usr/bin/chromium-headless-shell \
    NODE_ENV=production \
    PORT=9988 \
    HOST=0.0.0.0 \
    BUN_JSC_useJIT=0

# garnish.db, images/ and backups/ all live here. Runs as root, like Mealie's
# default, so a bind-mounted host directory works without ownership setup.
VOLUME /data
EXPOSE 9988

# The slim image has no curl; Bun's own fetch probes the liveness route.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["bun", "-e", "fetch('http://127.0.0.1:' + (process.env.PORT || 9988) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]

CMD ["bun", "run", ".output/server/index.mjs"]
