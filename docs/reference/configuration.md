# Configuration

Every variable Garnish or its Compose file reads: what it changes, its default and where to set it. Garnish runs with only `DATA_DIR`, which the installation example already sets. The AI and a public address for the MCP connector are the usual reasons to add more.

## Where variables go

There are two kinds, set in different places.

Garnish's own variables go under `environment:` in `docker-compose.yml`. After changing one, run `docker compose up -d` again in the folder that holds that file. Docker fixes a container's environment when it creates the container, so a running Garnish doesn't see the change until then.

Compose's variables choose the image and the data folder. Docker Compose reads them itself, from your shell or from a file named `.env` beside `docker-compose.yml`.

The two compose files differ:

- The [installation example](../getting-started/install.md) passes only `DATA_DIR`. Add any other variable to its `environment:` section yourself.
- The repository's `docker/docker-compose.yml` already passes `AI_PROVIDER`, `AI_API_KEY`, `AI_BASE_URL`, `CLAUDE_CODE_OAUTH_TOKEN`, `PUSH_CONTACT` and `GARNISH_PUBLIC_URL` through from your shell or `.env`. With that file, set them in `.env` alone.

To keep a key out of `docker-compose.yml`, put it in `.env` as `AI_API_KEY=your-key` and write `AI_API_KEY: ${AI_API_KEY}` under `environment:`. Compose fills it in.

## Garnish's variables

All of these go under `environment:` in `docker-compose.yml`, or in `.env` when the compose file passes them through.

| Variable | Default | What it does |
|---|---|---|
| `DATA_DIR` | `/data` in the image, `./data` outside it | Where the database, `images/` and `backups/` live inside the container. Leave it at `/data`, which the volume maps to the data folder. |
| `AI_PROVIDER` | unset: no AI | `api` or `claude-code`. Any other value turns the AI off, and Settings › AI says why. See [AI](#ai). |
| `AI_API_KEY` | unset | The key for `AI_PROVIDER=api`. Without it, the AI is off. |
| `AI_BASE_URL` | `https://generativelanguage.googleapis.com/v1beta/openai`, Google Gemini's OpenAI-compatible address | The model API's address for `AI_PROVIDER=api`. |
| `CLAUDE_CODE_OAUTH_TOKEN` | unset | The token for `AI_PROVIDER=claude-code`, printed by `claude setup-token`. |
| `GARNISH_PUBLIC_URL` | unset: each request's own address | Pins the MCP connector to one https origin, such as `https://garnish.example.com`. Once set, every MCP client has to use that address, including clients at home. See [MCP](#mcp). |
| `CHROMIUM_PATH` | `/usr/bin/chromium-headless-shell`, which the image has | The headless browser an import falls back to when a site refuses a plain fetch. A path where no browser exists turns the fallback off. |
| `PUSH_CONTACT` | `https://github.com/sixthshift/garnish` | The `mailto:` or `https:` address that phone push services see for timer alerts. |

Each AI provider reads only its own variables, so both sets can be present and `AI_PROVIDER` alone decides.

## Set by the image

`docker/Dockerfile` sets these, and the image depends on them. Leave them alone. To serve Garnish on another port, change the left-hand number of the `ports:` line instead ([installation](../getting-started/install.md#if-it-wont-open)).

| Variable | Value in the image | What it does |
|---|---|---|
| `DATA_DIR` | `/data` | As above. The compose files set it again. |
| `PORT` | `9988` | The port the server listens on inside the container, and the one the health check calls. Outside Docker it also defaults to 9988. |
| `HOST` | `0.0.0.0` | Listens on every network the container has, not only its own loopback. |
| `NODE_ENV` | `production` | Marks a production server. `bun run dev:seed`, which wipes the database, refuses to run under it. |
| `BUN_JSC_useJIT` | `0` | Turns off Bun's just-in-time compiler, which roughly halves the server's memory ([why](../design/shipping.md#the-jit-is-off)). |
| `CLAUDE_CODE_EXECUTABLE` | `/usr/local/bin/claude` | Where the `claude-code` provider finds the Claude Code program the image carries. |
| `CHROMIUM_PATH` | `/usr/bin/chromium-headless-shell` | As above. |

## Compose's variables

These go in your shell or in `.env` beside `docker-compose.yml`, never under `environment:`.

| Variable | Default | What it does |
|---|---|---|
| `GARNISH_DATA_DIR` | `./data` beside `docker-compose.yml` | The folder on the host that holds the household's data. See [where your data lives](../guides/backup.md#where-your-data-lives). |
| `GARNISH_IMAGE` | `ghcr.io/sixthshift/garnish:latest` | The image to run. Only the repository's `docker/docker-compose.yml` reads it. With the installation example, change the `image:` line instead ([pinning a version](../guides/maintenance.md#updating)). |

## AI

`AI_PROVIDER` has no default. `api` reaches any model API that accepts OpenAI-style chat requests, using `AI_API_KEY` and `AI_BASE_URL`. `claude-code` uses a Claude subscription through Claude Code, using `CLAUDE_CODE_OAUTH_TOKEN`. The model for each use is chosen in Settings › AI, not by a variable.

Choosing a provider, setting it up and checking that it answers are in [Turn on AI](../guides/turn-on-ai.md), which also lists what each use sends to the provider. Timeouts and the details of each provider are in the [AI reference](ai.md).

## MCP

The connector needs no variable. It builds its addresses from each request: the `Host` or `X-Forwarded-Host` header, and https when `X-Forwarded-Proto: https` says so. A request through a tunnel is answered with the tunnel's address, and one on your network with the address it used.

`GARNISH_PUBLIC_URL` replaces that with one fixed origin. Set it only when your tunnel doesn't send `X-Forwarded-Proto: https`. It must be an https origin with nothing after the host (http is accepted only for `localhost` and `127.0.0.1`). A value that fails is ignored, and Settings › MCP shows a warning, **GARNISH_PUBLIC_URL is not used**, with the reason.

Once it is set, Garnish answers every client as that address, and Settings › MCP shows that address. A client at home pointed at `http://192.168.1.20:9988/api/mcp` can't sign in: the client itself may stop with a message that the protected resource doesn't match the address it expected, or Garnish refuses it with `invalid_target`. Give every client the public address. To keep the LAN address working for clients at home, leave the variable unset and make the tunnel send the header.

Setting up the tunnel, connecting an assistant and disconnecting it are in [Connect an assistant](../guides/connect-an-assistant.md).
