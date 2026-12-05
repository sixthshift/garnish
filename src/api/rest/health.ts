import { createRoute } from "@tanstack/react-router";
import { COMMIT, VERSION } from "../../lib/version";
import { Route as rootRoute } from "../../routes/root";
import type { BootStatus } from "../../server/core/boot";
import { startup } from "../../server/core/startup";

/**
 * GET /api/health — liveness probe for outside callers, and what version and
 * commit answered. 503 with the error while the server cannot start (the
 * database will not open or migrate), so the container shows unhealthy and
 * says why. `status` is the start's outcome; null before any attempt.
 */
export function handleHealth(_request: Request, status: BootStatus | null = startup.status()): Response {
  if (status && !status.ok) {
    return Response.json({ ok: false, version: VERSION, commit: COMMIT, error: status.error, failures: status.failures, at: status.at }, { status: 503 });
  }
  return Response.json({ ok: true, version: VERSION, commit: COMMIT });
}

export const healthRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/api/health",
  server: {
    handlers: {
      GET: ({ request }) => handleHealth(request),
    },
  },
});
