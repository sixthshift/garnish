// The notebook's queue on the device (decisions.md row 262): stored, sent in
// order, kept when the network is not there, and a change made while a flush
// runs is not lost.
import { describe, expect, test, vi } from "vitest";
import { createNotebookQueue, NOTEBOOK_QUEUE_KEY } from "../../../../src/domain/notebook/components/notebookQueue";
import type { NotebookChange } from "../../../../src/domain/notebook/notebook";

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
    removeItem: (key: string) => void map.delete(key),
  };
}

const save = (id: string, text: string): NotebookChange => ({ kind: "save", id, text, at: "2026-12-09T10:00:00.000Z" });

describe("createNotebookQueue", () => {
  test("stores what is pending, so a reload still has it", () => {
    const storage = memoryStorage();
    createNotebookQueue(storage).push(save("a", "wok"));
    expect(createNotebookQueue(storage).list()).toEqual([save("a", "wok")]);
  });

  test("a flush sends oldest first and empties the stored queue", async () => {
    const storage = memoryStorage();
    const queue = createNotebookQueue(storage);
    queue.push(save("a", "one"));
    queue.push(save("b", "two"));
    const sent: string[] = [];
    const result = await queue.flush(async (change) => void sent.push(change.id));
    expect(sent).toEqual(["a", "b"]);
    expect(result.sent).toHaveLength(2);
    expect(queue.list()).toEqual([]);
    expect(storage.map.has(NOTEBOOK_QUEUE_KEY)).toBe(false);
  });

  test("no network keeps the change and everything after it", async () => {
    const queue = createNotebookQueue(memoryStorage());
    queue.push(save("a", "one"));
    queue.push(save("b", "two"));
    const result = await queue.flush(async () => {
      throw new TypeError("Failed to fetch");
    });
    expect(result.sent).toEqual([]);
    expect(queue.list().map((change) => change.id)).toEqual(["a", "b"]);
  });

  test("a change refused for good is dropped so the rest can go", async () => {
    const queue = createNotebookQueue(memoryStorage());
    queue.push(save("a", ""));
    queue.push(save("b", "two"));
    const result = await queue.flush(async (change) => {
      if (change.id === "a") throw Object.assign(new Error("invalid"), { status: 400 });
    });
    expect(result.dropped.map((change) => change.id)).toEqual(["a"]);
    expect(result.sent.map((change) => change.id)).toEqual(["b"]);
    expect(queue.list()).toEqual([]);
  });

  test("a note changed again while its flush runs keeps the newer change", async () => {
    const queue = createNotebookQueue(memoryStorage());
    queue.push(save("a", "first"));
    let release: () => void = () => {};
    const flushing = queue.flush(() => new Promise<void>((resolve) => (release = resolve)));
    queue.push(save("a", "second"));
    release();
    await flushing;
    expect(queue.list()).toEqual([save("a", "second")]);
  });

  test("a sent change stays until the page has read it back, so the note never drops out of sight", async () => {
    const queue = createNotebookQueue(memoryStorage());
    queue.push(save("a", "one"));
    let seenDuringSettle: NotebookChange[] = [];
    await queue.flush(
      async () => {},
      async () => {
        seenDuringSettle = queue.list();
      }
    );
    expect(seenDuringSettle).toEqual([save("a", "one")]);
    expect(queue.list()).toEqual([]);
  });

  test("tells its readers when it changes, and an empty flush sends nothing and tells no one", async () => {
    const queue = createNotebookQueue(memoryStorage());
    const listener = vi.fn();
    const stop = queue.subscribe(listener);
    const send = vi.fn(async () => {});
    await queue.flush(send);
    expect(send).not.toHaveBeenCalled();
    expect(listener).not.toHaveBeenCalled();
    queue.push(save("a", "one"));
    expect(listener).toHaveBeenCalledTimes(1);
    stop();
    queue.push(save("b", "two"));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  test("a storage that throws still queues for the page's life", () => {
    const broken = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
      removeItem: () => {},
    };
    const queue = createNotebookQueue(broken);
    queue.push(save("a", "one"));
    expect(queue.list()).toEqual([save("a", "one")]);
  });
});
