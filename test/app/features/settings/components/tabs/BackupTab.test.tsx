// Settings › Backup as it renders.
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { BackupTab } from "../../../../../../src/app/features/settings/components/tabs/BackupTab";

/** Render a component inside a throwaway router, so a `Link` it renders resolves. */
async function renderWithRouter(component: () => ReactNode): Promise<string> {
  const rootRoute = createRootRoute({ component });
  const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: () => null });
  const router = createRouter({ routeTree: rootRoute.addChildren([indexRoute]), history: createMemoryHistory({ initialEntries: ["/"] }) });
  await router.load();
  return renderToString(<RouterProvider router={router} />);
}

describe("BackupTab render", () => {
  test("offers the backup as a download and a restore, and says export is per recipe", async () => {
    const html = await renderWithRouter(() => <BackupTab />);
    expect(html).toContain('href="/api/backup.zip"');
    expect(html).toContain("download");
    expect(html).toContain('data-testid="backup-download"');
    expect(html).toContain(">Back up<");
    expect(html).toContain("Download backup");
    expect(html).toContain(">Restore<");
    expect(html).toContain("Choose backup…");
    expect(html).toContain('accept=".zip,application/zip"');
    expect(html).toMatch(/Export is per recipe/);
    expect(html).not.toContain("/api/export.json");
    // No confirm until a file has passed the check.
    expect(html).not.toContain("I understand this replaces everything");
  });
});
