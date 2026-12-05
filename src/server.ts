// First, for its side effect: Start reads it as its handler module loads (decisions.md row 169).
import "./server/shellMode";
import type { Register } from "@tanstack/react-router";
import type { RequestHandler } from "@tanstack/react-start/server";
import { createStartHandler, defaultStreamHandler } from "@tanstack/react-start/server";
import { startup } from "./server/core/startup";

// Open, migrate and seed before the first request, and arm the timer alarms
// saved before a restart. A failure does not fail the module: it is tried
// again on a later request (no more than every 10 s), the health route says
// why, and after five in a row the process exits for Docker to restart it.
startup.ensure();

const handler: RequestHandler<Register> = createStartHandler(defaultStreamHandler);

/** While the start is failing, everything but the health route answers 503 with the reason. */
const fetch: RequestHandler<Register> = (request, ...rest) => {
  const status = startup.ensure();
  if (!status.ok && new URL(request.url).pathname !== "/api/health") {
    return Promise.resolve(
      new Response(`garnish could not start: ${status.error}`, { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "retry-after": "10" } })
    );
  }
  return handler(request, ...rest);
};

export default { fetch };
