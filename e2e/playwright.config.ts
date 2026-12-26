// The e2e project: the production build, served the way the image serves it,
// driven by a real browser. vitest proves the parts; this
// proves they were assembled — a client bundle that throws as it loads
// (v1.4.1's createRequire) passes every vitest file and fails here.
//
// Each worker has a server and a database of its own, so what one spec does to
// the shopping list, this week's plan or, restoring a backup, the whole
// database never lands under another's feet. The files a worker runs share its
// database one after the other, so each still makes the names it reads unique.
import { type AddressInfo, createServer } from "node:net";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

/** How many specs' files run at once: each is a browser and a server, so half the machine's cores, and no more than four. */
const WORKERS = Math.min(4, Math.max(1, Math.floor(availableParallelism() / 2)));

/** `count` different ports nothing is using. All are held until all are known. */
async function freePorts(count: number): Promise<string[]> {
  const probes = Array.from({ length: count }, () => createServer());
  for (const probe of probes)
    await new Promise<void>((resolve, reject) => {
      probe.once("error", reject);
      probe.listen(0, resolve);
    });
  const ports = probes.map((probe) => String((probe.address() as AddressInfo).port));
  await Promise.all(probes.map((probe) => new Promise((resolve) => probe.close(resolve))));
  return ports;
}

// Each run takes free ports, so nothing has to be stopped first. Playwright loads this file again in every
// worker, which takes this process's environment: the ports are kept there, so all of them agree.
process.env.GARNISH_E2E_PORTS ??= (await freePorts(WORKERS + 1)).join(",");
const [MODEL_APP_PORT, ...PORTS] = process.env.GARNISH_E2E_PORTS.split(",") as [string, ...string[]];

/** Where each worker's own server answers, by its index (`fixtures.ts`). */
export const BASE_URLS = PORTS.map((port) => `http://localhost:${port}`);

// Fixed paths, emptied by the command, so a failed run's databases are still
// there to open afterwards.
const DATA_DIR = join(tmpdir(), "garnish-e2e");

// The same build served once more, over its own database: the specs of
// what a model does go there (`MODEL_BASE_URL`) and set a provider up in its
// Settings › AI model, so the rest see the app without one. The model
// is a fake the spec serves itself.
export const MODEL_BASE_URL = `http://localhost:${MODEL_APP_PORT}`;

/**
 * One server over an empty database. `--no-env-file`: Bun would otherwise load
 * the developer's .env, and the specs would run under the developer's settings.
 * No real model can be asked either way: the provider's key is in the database,
 * and this one starts empty.
 */
const server = (port: string, name: string, build = "") => {
  const dir = join(DATA_DIR, name);
  return {
    command: `rm -rf ${dir} && mkdir -p ${dir} && ${build}bun --no-env-file run .output/server/index.mjs`,
    cwd: "..",
    url: `http://localhost:${port}/api/health`,
    // Never another server: one already running has a database these specs did not make.
    reuseExistingServer: false,
    timeout: build === "" ? 30_000 : 120_000,
    env: { PORT: port, DATA_DIR: dir },
    stdout: "ignore" as const,
    stderr: "pipe" as const,
  };
};

export default defineConfig({
  testDir: ".",
  fullyParallel: false,
  workers: WORKERS,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never", outputFolder: "../playwright-report" }]] : "list",
  outputDir: "../test-results",
  use: {
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  // Phone-first (CLAUDE.md): the household's browser is a phone's.
  projects: [{ name: "phone", use: { ...devices["Pixel 7"] } }],
  // Started in turn, each once the one before answers, so the rest find the first's build.
  webServer: [server(MODEL_APP_PORT, "model", "bun run build && "), ...PORTS.map((port, i) => server(port, `worker-${i}`))],
});
