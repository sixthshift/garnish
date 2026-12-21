// The notebook queue as the page holds it, after a restore elsewhere: the generation the notes were read under is
// adopted on mount, and a drop is said once, even when coming back online and
// the focus that comes with it start the same flush.
import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { createNotebookQueue, NOTEBOOK_GENERATION_KEY, useNotebookQueue } from "../../../../src/domain/notebook/components/notebookQueue";
import { memoryStorage } from "../../../helpers/storage";

vi.mock("../../../../src/api/rpc/notebook", () => ({ saveNote: vi.fn(async () => ({})), deleteNote: vi.fn() }));
vi.mock("../../../../src/api/rpc/backup", () => ({ restoreGeneration: vi.fn() }));
const toast = vi.hoisted(() => vi.fn());
vi.mock("@sixthshift/design-system/overlay", () => ({ toast }));

const stale = { kind: "save" as const, id: "a", text: "edited before the restore", at: "2026-12-01T10:00:00.000Z" };

test("the generation the notes were read under drops a stale queue on mount, and says so", () => {
  const queue = createNotebookQueue(memoryStorage({ [NOTEBOOK_GENERATION_KEY]: "0" }));
  queue.push(stale);
  const onRestored = vi.fn();
  renderHook(() => useNotebookQueue({ online: false, onFlushed: async () => {}, generation: 1, onRestored, queue }));
  expect(queue.list()).toEqual([]);
  expect(onRestored).toHaveBeenCalledOnce();
});

test("two flushes at once that find a restore say so once", async () => {
  let answer: (generation: number) => void = () => {};
  const queue = createNotebookQueue(memoryStorage({ [NOTEBOOK_GENERATION_KEY]: "0" }), {
    currentGeneration: () => new Promise<number>((resolve) => (answer = resolve)),
  });
  queue.push(stale);
  const onRestored = vi.fn();
  const { result } = renderHook(() => useNotebookQueue({ online: true, onFlushed: async () => {}, onRestored, queue }));
  // The mount's flush is waiting on the generation; a focus starts a second one.
  let second: Promise<void> = Promise.resolve();
  act(() => {
    second = result.current.flush();
  });
  await act(async () => {
    answer(1);
    await second;
  });
  await waitFor(() => expect(queue.list()).toEqual([]));
  expect(onRestored).toHaveBeenCalledOnce();
});

test("on a page left open through a restore, the first note after it is dropped and said; the next is sent", async () => {
  const { saveNote } = await import("../../../../src/api/rpc/notebook");
  vi.mocked(saveNote).mockClear();
  let server = 1;
  const queue = createNotebookQueue(memoryStorage(), { currentGeneration: async () => server });
  const { result } = renderHook(() => useNotebookQueue({ online: true, onFlushed: async () => {}, generation: 1, queue }));
  await waitFor(() => expect(queue.list()).toEqual([]));

  // The restore happens on another device while this page stays open.
  server = 2;
  await act(() => result.current.push({ kind: "save", id: "b", text: "jotted after the restore", at: "2026-12-21T09:00:00.000Z" }));
  await waitFor(() => expect(toast).toHaveBeenCalledOnce());
  expect(toast).toHaveBeenCalledWith({
    intent: "warning",
    title: "The notebook was restored from a backup, so the changes waiting on this device were dropped",
  });
  expect(saveNote).not.toHaveBeenCalled();
  expect(queue.list()).toEqual([]);

  await act(() => result.current.push({ kind: "save", id: "c", text: "and this one", at: "2026-12-21T09:01:00.000Z" }));
  await waitFor(() => expect(saveNote).toHaveBeenCalledOnce());
  expect(vi.mocked(saveNote).mock.calls[0]![0]).toMatchObject({ data: { id: "c" } });
});
