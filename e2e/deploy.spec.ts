// A page left open across a deploy still runs the build it loaded, and the
// files it has not loaded yet are gone from the server, since every build
// names its files anew. Reaching for one reloads the page onto the new build,
// once (decisions.md row 263, src/app/model/staleBuild.ts).
import { expect, test } from "./fixtures";

// The old build's missing files, as the browser and the router report them.
test.use({ allowedErrors: [/status of 404|dynamically imported module|Importing a module script failed/] });

test("a page open across a deploy reloads onto the new build when it needs a file it has not got", async ({ page, open }) => {
  await open("/");
  let reloads = 0;
  page.on("request", (request) => {
    if (request.resourceType() === "document") reloads += 1;
  });
  // The deploy: until the page loads again, the files it has not loaded are 404s.
  const missing: string[] = [];
  await page.route(/\/assets\/.*\.js$/, (route) => {
    if (reloads > 0) return route.continue();
    missing.push(new URL(route.request().url()).pathname);
    return route.fulfill({ status: 404, body: "" });
  });

  // A tap to a page this one has not drawn, as the router makes it.
  await page.evaluate(() => {
    history.pushState({}, "", "/library/braising");
    dispatchEvent(new PopStateEvent("popstate"));
  });

  await expect(page.getByRole("heading", { level: 1, name: "Braising" })).toBeVisible();
  expect(missing.length).toBeGreaterThan(0);
  expect(reloads).toBe(1);
});
