// The status the bars show follows the browser's flag: offline while it says
// so, then "back" for a moment once it says online again, then nothing.
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { BACK_ONLINE_MS, useConnectionStatus } from "../../../../src/app/components/layout/connection";

let onLine = true;
const flip = (next: boolean) =>
  act(() => {
    onLine = next;
    window.dispatchEvent(new Event(next ? "online" : "offline"));
  });

beforeEach(() => {
  vi.useFakeTimers();
  onLine = true;
  vi.spyOn(window.navigator, "onLine", "get").mockImplementation(() => onLine);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test("online, offline, back online for a moment, then online", () => {
  const { result } = renderHook(() => useConnectionStatus());
  expect(result.current).toBe("online");
  flip(false);
  expect(result.current).toBe("offline");
  flip(true);
  expect(result.current).toBe("back");
  act(() => vi.advanceTimersByTime(BACK_ONLINE_MS - 1));
  expect(result.current).toBe("back");
  act(() => vi.advanceTimersByTime(1));
  expect(result.current).toBe("online");
});

test("losing the connection again while back online shows offline at once", () => {
  const { result } = renderHook(() => useConnectionStatus());
  flip(false);
  flip(true);
  flip(false);
  expect(result.current).toBe("offline");
  act(() => vi.advanceTimersByTime(BACK_ONLINE_MS));
  expect(result.current).toBe("offline");
});

test("a page opened offline shows offline", () => {
  onLine = false;
  const { result } = renderHook(() => useConnectionStatus());
  expect(result.current).toBe("offline");
});
