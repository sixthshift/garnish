import { execFileSync } from "node:child_process";
import { globSync, readFileSync } from "node:fs";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { rootRoute } from "@tanstack/virtual-file-routes";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vitest/config";
import { serviceWorkerPlugin } from "./src/sw/plugin.ts";

// nitro is the deploy adapter (dev server + .output build). Under vitest it
// combines with tanstackStart to inline React's CJS build into the module
// runner ("module is not defined"), so it is left out of the test config.
const testing = Boolean(process.env.VITEST);

// package.json's version, bumped on every push to main by the release workflow
// and inlined into both bundles as __GARNISH_VERSION__ (src/lib/version.ts).
const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as { version: string };

// The commit, inlined as __GARNISH_COMMIT__ beside it: GARNISH_COMMIT when the
// build is handed one (the image's build context has no .git, so the workflow
// passes it as a build argument), else git's own answer, else "" — a build
// outside a checkout still builds.
function commit(): string {
  const given = process.env.GARNISH_COMMIT?.trim();
  if (given) return given.slice(0, 7);
  try {
    return execFileSync("git", ["rev-parse", "--short=7", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
}

// A test file that replaces a module or a global would leave it replaced for whatever ran next in the same worker.
const replacesSomething = /\bvi\.(mock|doMock|stubGlobal|stubEnv|useFakeTimers)\(|\bglobalThis\b/;

/**
 * The node project's files that can share a worker, read once and not again
 * for each: loading the app is most of what a small test file costs. Any other
 * file gets a worker of its own, which is always safe.
 */
const sharing = testing
  ? globSync("test/**/*.test.{ts,tsx}").filter((file) => !file.endsWith(".dom.test.tsx") && !replacesSomething.test(readFileSync(file, "utf8")))
  : [];

export default defineConfig({
  define: { __GARNISH_VERSION__: JSON.stringify(version), __GARNISH_COMMIT__: JSON.stringify(commit()) },
  // 9980 is garnish's port everywhere — dev, `bun run start` and the image. strictPort fails loud rather than hopping to a
  // port the devcontainer does not publish.
  server: { port: 9980, strictPort: true },
  plugins: [
    tanstackStart({
      spa: { enabled: true },
      // Routing is code: src/routes/tree.ts builds the tree with createRoute.
      // Start still runs its route generator to build the asset manifest, so
      // it is handed the root alone and an output path nothing imports.
      router: { virtualRouteConfig: rootRoute("root.tsx"), generatedRouteTree: "../.tanstack/routeTree.gen.ts" },
    }),
    // compressPublicAssets writes .gz/.br beside each built asset; Nitro's static handler serves them by Accept-Encoding.
    ...(testing ? [] : [nitro({ preset: "bun", compressPublicAssets: { gzip: true, brotli: true } })]),
    viteReact(),
    tailwindcss(),
    // Emits public/sw.js from src/sw/ during the client build; see the plugin for why it is not a post-build step.
    serviceWorkerPlugin(),
  ],
  test: {
    // Node and dom, told apart by file name. Everything is node — pure domain
    // logic, repositories, server functions, and components through
    // `renderToString` — except `*.dom.test.tsx`, which gets happy-dom and
    // Testing Library so an interaction can be driven rather than read. The
    // design system splits its suite the same way, and for the same reason
    // (its vitest.config.ts): a DOM for every file would cost every file.
    // Node's files are two projects, the ones that share a worker and the rest.
    globalSetup: ["./vitest.global.ts"],
    projects: [
      {
        extends: true,
        test: {
          name: "shared",
          include: sharing,
          isolate: false,
          environment: "node",
          setupFiles: ["./vitest.env.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "node",
          include: ["test/**/*.test.{ts,tsx}"],
          exclude: ["test/**/*.dom.test.tsx", ...sharing],
          environment: "node",
          setupFiles: ["./vitest.env.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "dom",
          include: ["test/**/*.dom.test.tsx"],
          environment: "happy-dom",
          // A phone's window, so a part drawn per layout
          // draws the phone's; a test of the desktop's resizes it
          // (`test/helpers/layout.ts`).
          environmentOptions: { happyDOM: { width: 390, height: 844 } },
          setupFiles: ["./vitest.env.ts", "./vitest.setup.ts"],
        },
      },
    ],
  },
});
