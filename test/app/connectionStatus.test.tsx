// The connection's place in the bars (decisions.md row 263): a phone's tab bar
// grows a strip parted by the sprig, a page with no bar shows the strip alone,
// and a desktop's top bar a pill; nothing at all while online.
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { ConnectionPill } from "../../src/app/desktop/components/ConnectionPill";
import { BareConnectionStrip, ConnectionStrip } from "../../src/app/mobile/components/ConnectionStrip";

describe("a phone's strip", () => {
  test("online it is not there", () => {
    expect(renderToString(<ConnectionStrip status="online" />)).toBe("");
    expect(renderToString(<BareConnectionStrip status="online" />)).toBe("");
  });

  test("offline: the state left of the sprig's column, what is kept right of it", () => {
    const html = renderToString(<ConnectionStrip status="offline" />);
    expect(html).toContain('role="status"');
    expect(html).toMatch(/col-span-3[^"]*"[^>]*>.*Offline/);
    expect(html).toMatch(/col-start-5[^"]*">Ticks and notes are kept/);
  });

  test("back online says so, and nothing more", () => {
    const html = renderToString(<ConnectionStrip status="back" />);
    expect(html).toContain("Back online");
    expect(html).toContain("text-fg-success");
    expect(html).not.toContain("kept");
  });

  test("alone, on a page with no bar, it says what such a page cannot do", () => {
    expect(renderToString(<BareConnectionStrip status="offline" />)).toContain("Saving waits for the connection");
    expect(renderToString(<BareConnectionStrip status="back" />)).toContain("Back online");
  });
});

describe("a desktop's pill", () => {
  test("nothing online; offline, a pill with what still works on hover; back online, in success", () => {
    expect(renderToString(<ConnectionPill status="online" />)).toBe("");
    const offline = renderToString(<ConnectionPill status="offline" />);
    expect(offline).toContain('role="status"');
    expect(offline).toContain("Offline");
    expect(offline).toContain('title="What is on screen stays.');
    expect(renderToString(<ConnectionPill status="back" />)).toContain("Back online");
  });
});
