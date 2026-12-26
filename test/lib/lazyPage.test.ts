// A page whose file will not load offline is the connection's failure, not a
// deploy to reload over; online it is left as it is, so
// the page reloads onto the new build. Every route's page goes through it.
import { expect, test } from "vitest";
import { isNetworkError } from "../../src/lib/errors";
import { pageLoadFailure } from "../../src/lib/lazyPage";
import { filesUnder, fromRoot } from "../helpers/source";

const missing = new TypeError("Failed to fetch dynamically imported module: /assets/NotebookPage-abc.js");

test("offline, a page that will not download is a plain network failure, which nothing reloads over", () => {
  const failure = pageLoadFailure(missing, false);
  expect(isNetworkError(failure)).toBe(true);
  // What TanStack Router's reload looks for (isModuleNotFoundError) is gone from the message.
  expect((failure as Error).message).not.toMatch(/dynamically imported module/);
  expect((failure as Error).cause).toBe(missing);
});

test("online, the failure is left as it is: a deploy, and the page reloads", () => {
  expect(pageLoadFailure(missing, true)).toBe(missing);
});

test("no route uses lazyRouteComponent but through lazyPage", async () => {
  const offenders: string[] = [];
  for (const path of filesUnder("src").map(fromRoot)) {
    if (path === "src/lib/lazyPage.ts") continue;
    if ((await Bun.file(path).text()).includes("lazyRouteComponent")) offenders.push(path);
  }
  expect(offenders).toEqual([]);
});
