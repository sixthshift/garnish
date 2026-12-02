// `bun run docs`: the docs/ folder in the browser, through Docsify (docs/index.html), for whoever is
// working on garnish. A developer's reader only, not part of the app: it serves the folder's files as
// they are, the Markdown is read and drawn in the browser, and nothing is built. Refresh to see an edit.
import { resolve, sep } from "node:path";

const root = resolve(import.meta.dir, "../docs");
const port = Number(process.env.DOCS_PORT ?? 9990);

const server = Bun.serve({
  port,
  hostname: "0.0.0.0",
  async fetch(request) {
    const path = decodeURIComponent(new URL(request.url).pathname);
    const target = resolve(root, `.${path.endsWith("/") ? `${path}index.html` : path}`);
    // Only what is inside docs/.
    if (target !== root && !target.startsWith(root + sep)) return new Response("Not found", { status: 404 });
    const file = Bun.file(target);
    return (await file.exists()) ? new Response(file) : new Response("Not found", { status: 404 });
  },
});

console.log(`garnish docs on http://localhost:${server.port}`);
