import { expect, test } from "vitest";
import { handleHealth, healthRoute } from "../../../src/api/rest/health";
import { COMMIT, VERSION } from "../../../src/lib/version";

test("GET /api/health returns {ok:true} and the version as JSON", async () => {
  const res = handleHealth(new Request("http://localhost/api/health"));
  expect(res.status).toBe(200);
  expect(res.headers.get("content-type")).toMatch(/application\/json/);
  expect(await res.json()).toEqual({ ok: true, version: VERSION, commit: COMMIT });
});

test("while the server cannot start, GET /api/health answers 503 and says why", async () => {
  const res = handleHealth(new Request("http://localhost/api/health"), {
    ok: false,
    error: "Migration 039 failed: disk I/O error",
    failures: 2,
    at: "2026-12-05T01:02:03.000Z",
  });
  expect(res.status).toBe(503);
  expect(await res.json()).toEqual({
    ok: false,
    version: VERSION,
    commit: COMMIT,
    error: "Migration 039 failed: disk I/O error",
    failures: 2,
    at: "2026-12-05T01:02:03.000Z",
  });
});

test("once started, GET /api/health is ok", async () => {
  const res = handleHealth(new Request("http://localhost/api/health"), { ok: true });
  expect(res.status).toBe(200);
});

test("route wires a GET handler that delegates to handleHealth", async () => {
  const handlers = healthRoute.options.server?.handlers as Record<string, (ctx: { request: Request }) => Response | Promise<Response>> | undefined;
  expect(typeof handlers?.GET).toBe("function");
  const res = await handlers!.GET!({ request: new Request("http://localhost/api/health") });
  expect(await res.json()).toEqual({ ok: true, version: VERSION, commit: COMMIT });
});
