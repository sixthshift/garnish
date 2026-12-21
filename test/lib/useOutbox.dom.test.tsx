// The shopping list's queue as the page holds it, through a restore elsewhere.
// A restore wipes and replaces everything, what waits on a device included
// (docs/reference/backup.md, After a restore): a tick queued offline on a
// phone that has not seen the restore is dropped, unsent, and the page told; so
// is one made on a page left open through the restore, which still holds the
// old number; the next change, made once the page knows the new number, is sent.
import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { createOutbox, OUTBOX_GENERATION_KEY, type OutboxEntry } from "../../src/lib/outbox";
import { useOutbox } from "../../src/lib/useOutbox";
import { memoryStorage } from "../helpers/storage";

/** A device that last saw restore `seen` and holds one tick made then. */
function deviceUnder(seen: number) {
  const storage = memoryStorage({ [OUTBOX_GENERATION_KEY]: String(seen) });
  createOutbox(storage).push("milk", "tick");
  return storage;
}

test("a tick queued offline before a restore is dropped on the next flush, unsent, and the page told", async () => {
  const storage = deviceUnder(1);
  const send = vi.fn(async (_entry: OutboxEntry) => {});
  const onDropped = vi.fn();
  const { result } = renderHook(() => useOutbox({ send, online: true, storage, currentGeneration: async () => 2, onDropped }));
  await waitFor(() => expect(onDropped).toHaveBeenCalledOnce());
  expect(send).not.toHaveBeenCalled();
  expect(result.current.queue).toEqual([]);
  expect(createOutbox(storage).list()).toEqual([]);
});

test("the list read under the new number drops the stale queue on mount, before anything is sent", async () => {
  const storage = deviceUnder(1);
  const send = vi.fn(async (_entry: OutboxEntry) => {});
  const onDropped = vi.fn();
  renderHook(() => useOutbox({ send, online: false, storage, generation: 2, onDropped }));
  await waitFor(() => expect(onDropped).toHaveBeenCalledOnce());
  expect(createOutbox(storage).list()).toEqual([]);
});

test("on a page left open through a restore, the first change after it is dropped; the next, under the new number, is sent", async () => {
  const storage = memoryStorage();
  let server = 1;
  const send = vi.fn(async (_entry: OutboxEntry) => {});
  const onDropped = vi.fn();
  const { result } = renderHook(() => useOutbox({ send, online: true, storage, generation: 1, currentGeneration: async () => server, onDropped }));
  // The mount's own flush, of nothing, ends first: one flush at a time.
  await act(async () => {});

  // The restore happens on another device while this page stays open.
  server = 2;
  act(() => result.current.push("milk", "tick"));
  await act(() => result.current.flush());
  expect(send).not.toHaveBeenCalled();
  expect(onDropped).toHaveBeenCalledOnce();
  expect(result.current.queue).toEqual([]);

  act(() => result.current.push("bread", "tick"));
  await act(() => result.current.flush());
  expect(send).toHaveBeenCalledOnce();
  expect(send.mock.calls[0]![0]).toMatchObject({ itemId: "bread", kind: "tick" });
  expect(onDropped).toHaveBeenCalledOnce();
});
