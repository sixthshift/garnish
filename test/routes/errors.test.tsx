// Error states end to end. Every server function is mocked to reject, so each
// route's loader fails and the router's default error component renders in
// the outlet: a message and a Retry, never a blank. Stands in for the plan's
// kill-the-server browser check: a dead server makes the browser's fetch
// reject with a TypeError, which is exactly what the first mock throws.
import { ErrorBoundary } from "@sixthshift/design-system/error-boundary";
import { DesignSystemProvider } from "@sixthshift/design-system/provider";
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { AppErrorFallback, ErrorView } from "../../src/app/pages/RouteStates";
import { describeError, isNetworkError } from "../../src/lib/errors";
import { TOAST_POSITION } from "../../src/lib/toast";
import { buildLabel } from "../../src/lib/version";
import { Route as RootRoute } from "../../src/routes/root";
import { renderRoute } from "../helpers/routes";

// The error every mocked server function rejects with; tests swap it.
const failure = vi.hoisted(() => ({ error: new TypeError("fetch failed") as unknown }));
const failing = vi.hoisted(() => async (importOriginal: () => Promise<Record<string, unknown>>) => {
  const original = await importOriginal();
  const out: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(original)) {
    out[name] = typeof value === "function" ? () => Promise.reject(failure.error) : value;
  }
  return out;
});
vi.mock("../../src/api/rpc/recipes", failing);
vi.mock("../../src/api/rpc/units", failing);
vi.mock("../../src/api/rpc/tags", failing);
vi.mock("../../src/api/rpc/aisles", failing);
vi.mock("../../src/api/rpc/ingredientDefinitions", failing);

beforeEach(() => {
  failure.error = new TypeError("fetch failed");
});

const pages = ["/", "/recipes/lemon-tart", "/recipes/lemon-tart/edit", "/recipes/lemon-tart?cooking=true", "/recipes/new", "/settings"];

describe("server unreachable", () => {
  test.each(pages)("%s fills the page with can't-reach-garnish and Retry, not a fault's alert", async (path) => {
    const html = await renderRoute(path);
    expect(html).toContain("data-error-view");
    expect(html).toMatch(/<h1[^>]*>Can&#x27;t reach garnish<\/h1>/);
    expect(html).not.toContain('role="alert"');
    expect(html).toMatch(/<button[^>]*>Retry<\/button>/);
    expect(html).not.toContain("Something went wrong");
    expect(html).not.toContain("fetch failed"); // the raw message is not the copy
  });

  test("the shell stays up around the error on a page with a nav", async () => {
    const html = await renderRoute("/");
    expect(html.match(/aria-label="Main"/g)).toHaveLength(2);
  });

  test("each browser's fetch failure message counts as the network", async () => {
    for (const message of ["Failed to fetch", "Load failed", "NetworkError when attempting to fetch resource.", "fetch failed"]) {
      failure.error = new TypeError(message);
      expect(await renderRoute("/settings")).toContain("Can&#x27;t reach garnish");
    }
  });
});

describe("generic loader error", () => {
  test("shows Something went wrong with the message and Retry", async () => {
    failure.error = new Error("disk is full");
    const html = await renderRoute("/");
    expect(html).toContain("Something went wrong");
    expect(html).toContain("disk is full");
    expect(html).toMatch(/<button[^>]*>Retry<\/button>/);
    expect(html).not.toContain("reach garnish");
  });

  test("a thrown non-Error still renders", async () => {
    failure.error = "nope";
    const html = await renderRoute("/settings");
    expect(html).toContain("Something went wrong");
    expect(html).toContain("nope");
  });
});

describe("isNetworkError", () => {
  test("true for a fetch TypeError in any browser or Bun", () => {
    for (const message of ["Failed to fetch", "Load failed", "NetworkError when attempting to fetch resource.", "fetch failed"]) {
      expect(isNetworkError(new TypeError(message))).toBe(true);
    }
  });

  test("false for other TypeErrors, other Errors and non-errors", () => {
    expect(isNetworkError(new TypeError("x is not a function"))).toBe(false);
    expect(isNetworkError(new Error("fetch failed"))).toBe(false);
    expect(isNetworkError("fetch failed")).toBe(false);
    expect(isNetworkError(null)).toBe(false);
  });
});

describe("describeError", () => {
  test("network while online blames the server", () => {
    expect(describeError(new TypeError("Failed to fetch"), true)).toEqual({
      title: "Can't reach garnish",
      detail: "The server is not answering. Check it is running, then retry.",
      network: true,
    });
  });

  test("network while offline blames the connection", () => {
    const described = describeError(new TypeError("Failed to fetch"), false);
    expect(described.title).toBe("This page needs a connection");
    expect(described.network).toBe(true);
  });

  test("anything else is shown as itself, and online makes no difference", () => {
    expect(describeError(new Error("boom"), true)).toEqual({ title: "Something went wrong", detail: "boom", network: false });
    expect(describeError(new Error("boom"), false).title).toBe("Something went wrong");
    expect(describeError("plain string").detail).toBe("plain string");
    expect(describeError(new Error("")).detail).toBe("No details were given.");
    expect(describeError(undefined).detail).toBe("undefined");
  });
});

describe("ErrorView and AppErrorFallback", () => {
  test("render without a router (bare) with the message and Retry", () => {
    const html = renderToString(<ErrorView error={new TypeError("fetch failed")} reset={() => {}} />);
    expect(html).toContain("Can&#x27;t reach garnish");
    expect(html).toContain("Retry");
  });

  test("the app-wide fallback paints its own background so a shell-less page is not transparent", () => {
    const html = renderToString(<AppErrorFallback error={new Error("shell broke")} reset={() => {}} />);
    // The base surface, the same tone the shell paints: the fallback stands in
    // for the whole page, so it is the page's background it has to supply.
    expect(html).toContain("bg-bg-subtle");
    expect(html).toContain("shell broke");
    expect(html).toContain("Retry");
  });

  test("names the build under the message, so a screenshot says what was running", () => {
    const html = renderToString(<ErrorView error={new Error("boom")} reset={() => {}} />);
    expect(html).toContain(`Garnish ${buildLabel()}`);
  });
});

describe("root route", () => {
  type RootProps = { locale?: string; overlay: { toastClassName?: string }; children: ReactElement | ReactElement[] };

  /** The root component is the design system's provider around the guarded shell; this is the provider element. */
  function rootElement(): ReactElement<RootProps> {
    const component = RootRoute.options.component as unknown as (() => ReactElement) | undefined;
    expect(component).toBeDefined();
    return component!() as ReactElement<RootProps>;
  }

  /** The provider's children: the boundary and anything that sits beside it. */
  function rootChildren(): ReactElement[] {
    return [rootElement().props.children].flat();
  }

  test("wraps the shell in the design system ErrorBoundary with the app fallback", () => {
    const element = rootChildren().find((child) => child.type === ErrorBoundary);
    expect(element).toBeDefined();
    const props = element!.props as { fallback: (p: { error: Error; reset: () => void }) => ReactElement };
    const fallback = props.fallback({ error: new Error("render blew up"), reset: () => {} });
    expect(fallback.type).toBe(AppErrorFallback);
    expect(renderToString(fallback)).toContain("render blew up");
  });

  test("the design system's provider names en-AU and hosts the toast stack outside the boundary, placed above the bottom nav", () => {
    const element = rootElement();
    expect(element.type).toBe(DesignSystemProvider);
    expect(element.props.locale).toBe("en-AU");
    expect(element.props.overlay.toastClassName).toBe(TOAST_POSITION);
    // The boundary is a child of the provider, so a shell error cannot unmount the stack.
    expect(rootChildren().some((child) => child.type === ErrorBoundary)).toBe(true);
  });
});
