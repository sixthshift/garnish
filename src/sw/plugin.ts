// Emitted as a client-bundle asset rather than written after the build: nitro serves only the files in the manifest it bakes when the server bundle is built.

import { resolve } from "node:path";
import type { Plugin } from "vite";

/** The client environment's name in a TanStack Start build. */
const CLIENT_ENVIRONMENT = "client";
export const SW_FILE = "sw.js";

/**
 * Bundle src/sw/entry.ts as one self-contained script. Runs under Bun
 * (`bun --bun vite build`). The browser compares the bytes of `/sw.js` to
 * decide whether there is a new worker, so the same source builds the same
 * file and a deploy that leaves the worker alone installs nothing.
 */
export async function buildServiceWorker(): Promise<string> {
  if (typeof Bun === "undefined") throw new Error("the service worker build needs Bun: run the build with `bun --bun vite build`");
  const result = await Bun.build({ entrypoints: [resolve(import.meta.dirname, "entry.ts")], target: "browser", format: "esm", minify: true });
  if (!result.success || result.outputs[0] === undefined) {
    throw new Error(`service worker bundle failed: ${result.logs.map((log) => log.message).join("; ")}`);
  }
  return result.outputs[0].text();
}

/** Emit `sw.js` into the client bundle. Build only; a no-op in dev, where the worker is not registered. */
export function serviceWorkerPlugin(): Plugin {
  return {
    name: "garnish:service-worker",
    apply: "build",
    async generateBundle() {
      if (this.environment.name !== CLIENT_ENVIRONMENT) return;
      this.emitFile({ type: "asset", fileName: SW_FILE, source: await buildServiceWorker() });
    },
  };
}
