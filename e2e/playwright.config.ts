// The e2e project: the production build, served the way the image serves it,
// driven by a real browser. vitest proves the parts; this
// proves they were assembled — a client bundle that throws as it loads
// (v1.4.1's createRequire) passes every vitest file and fails here.
//
// One server, one database, one worker. Every spec shares the database, so
// each makes the names it reads unique, and the backup spec's restore — which
// replaces the whole database — cannot land under another spec's feet.
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

// Not 9988: that is the dev server's, and it is strictPort.
const PORT = 9989;

// A fixed path, emptied by the command, so a failed run's database is still
// there to open afterwards.
export const DATA_DIR = join(tmpdir(), "garnish-e2e");

// The same build served a second time, over its own database: the specs of
// what a model does go there (`MODEL_BASE_URL`) and set a provider up in its
// Settings › AI model, so the rest, on the first, see the app without one. The model
// is a fake the spec serves on `MODEL_PORT`.
const MODEL_APP_PORT = 9983;
const MODEL_DATA_DIR = join(tmpdir(), "garnish-e2e-model");
export const MODEL_BASE_URL = `http://localhost:${MODEL_APP_PORT}`;
export const MODEL_PORT = 9984;

export default defineConfig({
  testDir: ".",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never", outputFolder: "../playwright-report" }]] : "list",
  outputDir: "../test-results",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  // Phone-first (CLAUDE.md): the household's browser is a phone's.
  projects: [{ name: "phone", use: { ...devices["Pixel 7"] } }],
  // Started in turn, each once the one before answers, so the second finds the first's build.
  webServer: [
    {
      // --no-env-file: Bun would otherwise load the developer's .env, and the
      // specs would run under the developer's settings. No real model can be
      // asked either way: the provider's key is in the database, and this one starts empty.
      command: `rm -rf ${DATA_DIR} && mkdir -p ${DATA_DIR} && bun run build && bun --no-env-file run .output/server/index.mjs`,
      cwd: "..",
      url: `http://localhost:${PORT}/api/health`,
      // Never another server: one already running has a database these specs did not make.
      reuseExistingServer: false,
      timeout: 120_000,
      env: { PORT: String(PORT), DATA_DIR },
      stdout: "ignore",
      stderr: "pipe",
    },
    {
      command: `rm -rf ${MODEL_DATA_DIR} && mkdir -p ${MODEL_DATA_DIR} && bun --no-env-file run .output/server/index.mjs`,
      cwd: "..",
      url: `${MODEL_BASE_URL}/api/health`,
      reuseExistingServer: false,
      timeout: 30_000,
      env: { PORT: String(MODEL_APP_PORT), DATA_DIR: MODEL_DATA_DIR },
      stdout: "ignore",
      stderr: "pipe",
    },
  ],
});
