// The notebook's queue on the device (decisions.md row 262): stored, sent in
// order, kept when the network is not there, and a change made while a flush
// runs is not lost.
import { describe, expect, test, vi } from "vitest";
import { createNotebookQueue, NOTEBOOK_GENERATION_KEY, NOTEBOOK_QUEUE_KEY } from "../../../../src/domain/notebook/components/notebookQueue";
import type { NotebookChange } from "../../../../src/domain/notebook/notebook";
import { createOutbox, OUTBOX_GENERATION_KEY } from "../../../../src/lib/outbox";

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

describe("a restore since the queue was made (decisions.md row 244)", () => {
  /** A queue over `storage` that last saw generation `seen`, holding one change. */
  function madeUnder(seen: number, storage = memoryStorage(), currentGeneration?: () => Promise<number>) {
    storage.setItem(NOTEBOOK_GENERATION_KEY, String(seen));
    const queue = createNotebookQueue(storage, { currentGeneration });
    queue.push(save("a", "edited before the restore"));
    return { storage, queue };
  }

  test("adopting a new generation empties the queue and its storage, and says it dropped something", () => {
    const { storage, queue } = madeUnder(3);
    expect(queue.adopt(4)).toBe(true);
    expect(queue.list()).toEqual([]);
    expect(storage.map.has(NOTEBOOK_QUEUE_KEY)).toBe(false);
    expect(storage.map.get(NOTEBOOK_GENERATION_KEY)).toBe("4");
  });

  test("the same generation keeps the queue", () => {
    const { queue } = madeUnder(3);
    expect(queue.adopt(3)).toBe(false);
    expect(queue.list()).toEqual([save("a", "edited before the restore")]);
  });

  test("with no generation seen yet, the queue is kept and the number stored", () => {
    const storage = memoryStorage();
    const queue = createNotebookQueue(storage);
    queue.push(save("a", "one"));
    expect(queue.adopt(7)).toBe(false);
    expect(queue.list()).toEqual([save("a", "one")]);
    expect(storage.map.get(NOTEBOOK_GENERATION_KEY)).toBe("7");
  });

  test("the shopping outbox and the notebook keep their own record, so one adopting never hides a restore from the other", () => {
    const storage = memoryStorage();
    storage.setItem(NOTEBOOK_GENERATION_KEY, "1");
    storage.setItem(OUTBOX_GENERATION_KEY, "1");
    createOutbox(storage).adopt(2);
    expect(storage.map.get(NOTEBOOK_GENERATION_KEY)).toBe("1");
    const queue = createNotebookQueue(storage);
    queue.push(save("a", "one"));
    expect(queue.adopt(2)).toBe(true);

    storage.setItem(OUTBOX_GENERATION_KEY, "2");
    createNotebookQueue(storage).adopt(3);
    expect(storage.map.get(OUTBOX_GENERATION_KEY)).toBe("2");
  });

  test("a flush when the server reports a new generation sends nothing, drops the queue and re-reads", async () => {
    const { storage, queue } = madeUnder(0, memoryStorage(), async () => 1);
    const send = vi.fn(async () => {});
    const settle = vi.fn(async () => {});
    const result = await queue.flush(send, settle);
    expect(send).not.toHaveBeenCalled();
    expect(result.restored).toBe(true);
    expect(queue.list()).toEqual([]);
    expect(storage.map.has(NOTEBOOK_QUEUE_KEY)).toBe(false);
    expect(settle).toHaveBeenCalledOnce();
  });

  test("a flush under the same generation sends as ever", async () => {
    const { queue } = madeUnder(1, memoryStorage(), async () => 1);
    const send = vi.fn(async () => {});
    const result = await queue.flush(send);
    expect(send).toHaveBeenCalledOnce();
    expect(result.restored).toBeUndefined();
  });

  test("when the generation cannot be read, nothing is sent and the queue is kept", async () => {
    const { queue } = madeUnder(0, memoryStorage(), async () => {
      throw new TypeError("Failed to fetch");
    });
    const send = vi.fn(async () => {});
    const result = await queue.flush(send);
    expect(send).not.toHaveBeenCalled();
    expect(result.error).toBeInstanceOf(TypeError);
    expect(queue.list()).toEqual([save("a", "edited before the restore")]);
  });

  test("after a drop, a new change is kept, sent, and survives a reload", async () => {
    const { storage, queue } = madeUnder(0, memoryStorage(), async () => 1);
    await queue.flush(async () => {});
    queue.push(save("b", "after the restore"));
    expect(createNotebookQueue(storage).list()).toEqual([save("b", "after the restore")]);
    const sent: string[] = [];
    await queue.flush(async (change) => void sent.push(change.id));
    expect(sent).toEqual(["b"]);
  });

  test("catchUp reads the server's generation and adopts it, and says when it cannot", async () => {
    const { queue } = madeUnder(0, memoryStorage(), async () => 1);
    expect(await queue.catchUp()).toBe(true);
    expect(queue.list()).toEqual([]);
    const offline = createNotebookQueue(memoryStorage(), {
      currentGeneration: async () => {
        throw new TypeError("Failed to fetch");
      },
    });
    expect(await offline.catchUp()).toBeUndefined();
  });

  test("clear empties memory and storage, and tells its readers", () => {
    const { storage, queue } = madeUnder(0);
    const listener = vi.fn();
    queue.subscribe(listener);
    queue.clear();
    expect(queue.list()).toEqual([]);
    expect(storage.map.has(NOTEBOOK_QUEUE_KEY)).toBe(false);
    expect(listener).toHaveBeenCalledOnce();
  });
});
