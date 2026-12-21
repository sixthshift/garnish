import { toast } from "@sixthshift/design-system/overlay";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { restoreGeneration } from "../../../api/rpc/backup";
import { deleteNote, saveNote } from "../../../api/rpc/notebook";
import { randomUuid } from "../../../lib/id";
import { type FlushResult, flushOutbox, restoredSince } from "../../../lib/outbox";
import { browserStorage, type RemovableStorage } from "../../../lib/storage";
import { type NotebookChange, parseChanges, queueChange } from "../notebook";

// The notebook's writes on this device: every save and
// delete goes into this queue first and is sent from it, so a note written with
// no network is kept, shown at once and sent when the phone is back home. One
// queue for the device, shared by the Notebook page and the command bar's
// "Add to the notebook", so a note jotted from the sprig shows on the page
// that is open under it.
//
// A restore wipes and replaces the household's data, the changes waiting here
// included: the queue keeps the restore generation it last saw, checks the
// server's before every send, and drops itself, unsent, when it has changed, as the
// shopping list's does. On a page left open through the restore that takes
// the first change made there afterwards as well, which is intended.

/** The key the queue lives under. */
export const NOTEBOOK_QUEUE_KEY = "garnish.outbox.notebook";

/** The restore generation the queue last saw. Its own, never the shopping list's: opening Shopping after a restore must not hide it from the notebook. */
export const NOTEBOOK_GENERATION_KEY = "garnish.outbox.notebook.generation";

/** A flush's result; `restored` when a restore since the queue was made dropped it instead. */
export type NotebookFlushResult = FlushResult<NotebookChange> & { restored?: true };

export type NotebookQueue = {
  /** What is pending, oldest first. The same array until it changes, for `useSyncExternalStore`. */
  list: () => NotebookChange[];
  /** Queue a change as its note's last word. */
  push: (change: NotebookChange) => void;
  /**
   * Send what is pending, oldest first, keeping what fails for a reason that
   * may pass. What was sent stays in the queue until `settle` (the page's
   * re-read) is done, so a note never drops out of sight between landing and
   * being read back. One flush at a time; a second call while one runs waits for it.
   */
  flush: (send: (change: NotebookChange) => Promise<unknown>, settle?: () => Promise<unknown>) => Promise<NotebookFlushResult>;
  /**
   * Note the server's restore generation. When the queue last saw a different
   * one, everything pending was made against notes a restore replaced: it is
   * dropped, and true returned when there was anything to drop.
   */
  adopt: (generation: number) => boolean;
  /** Read the server's restore generation and adopt it: true when that dropped something, undefined when it could not be read. */
  catchUp: () => Promise<boolean | undefined>;
  /** Forget everything pending, in memory and in storage: the device that restored has nothing to send. */
  clear: () => void;
  /** Be told when the queue changes. Returns the unsubscribe. */
  subscribe: (listener: () => void) => () => void;
};

function read(storage: RemovableStorage | undefined): NotebookChange[] {
  try {
    const raw = storage?.getItem(NOTEBOOK_QUEUE_KEY);
    return raw == null ? [] : parseChanges(JSON.parse(raw) as unknown);
  } catch {
    return [];
  }
}

function write(storage: RemovableStorage | undefined, queue: readonly NotebookChange[]): void {
  try {
    if (queue.length === 0) storage?.removeItem(NOTEBOOK_QUEUE_KEY);
    else storage?.setItem(NOTEBOOK_QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // A full or locked storage: the queue lasts as long as the page does.
  }
}

export type NotebookQueueOptions = {
  /** The server's restore generation now, read before anything is sent. Without it the queue never checks. */
  currentGeneration?: () => Promise<number>;
};

/** A queue over `storage`, or over memory alone when there is none. */
export function createNotebookQueue(storage: RemovableStorage | undefined, { currentGeneration }: NotebookQueueOptions = {}): NotebookQueue {
  let memory = read(storage);
  let running: Promise<NotebookFlushResult> | null = null;
  const listeners = new Set<() => void>();
  const save = (queue: NotebookChange[]) => {
    memory = queue;
    write(storage, queue);
    for (const listener of listeners) listener();
  };
  const adopt = (generation: number): boolean => {
    if (!restoredSince(storage, NOTEBOOK_GENERATION_KEY, generation)) return false;
    const dropped = memory.length > 0;
    if (dropped) save([]);
    return dropped;
  };
  return {
    list: () => memory,
    push: (change) => save(queueChange(memory, change)),
    flush(send, settle) {
      if (running) return running;
      if (memory.length === 0) return Promise.resolve({ queue: [], sent: [], dropped: [] });
      running = (async (): Promise<NotebookFlushResult> => {
        if (currentGeneration) {
          let generation: number;
          try {
            generation = await currentGeneration();
          } catch (error) {
            // No answer, no network: the sends would fail too, and the queue is kept for the next flush.
            return { queue: memory, sent: [], dropped: [], error };
          }
          if (adopt(generation)) {
            await settle?.().catch(() => {});
            return { queue: [], sent: [], dropped: [], restored: true };
          }
        }
        const result = await flushOutbox(memory, send);
        // Changes queued while the flush ran stay: take off only what was sent or dropped, unless the note was changed again meanwhile.
        const done = new Set([...result.sent, ...result.dropped]);
        if (done.size === 0) return result;
        // A re-read that fails leaves the page on what it had; the changes are on the server either way.
        await settle?.().catch(() => {});
        save(memory.filter((change) => !done.has(change)));
        return result;
      })().finally(() => {
        running = null;
      });
      return running;
    },
    adopt,
    async catchUp() {
      if (!currentGeneration) return false;
      try {
        return adopt(await currentGeneration());
      } catch {
        return undefined;
      }
    },
    clear: () => save([]),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

let shared: NotebookQueue | null = null;

/** This device's queue, made on first use. */
export function notebookQueue(): NotebookQueue {
  shared ??= createNotebookQueue(browserStorage(), { currentGeneration: async () => (await restoreGeneration()).generation });
  return shared;
}

/** How one change reaches the server. */
export function sendNotebookChange(change: NotebookChange): Promise<unknown> {
  return change.kind === "save"
    ? saveNote({ data: { id: change.id, text: change.text, at: change.at, createdAt: change.createdAt } })
    : deleteNote({ data: { id: change.id } });
}

/** A new note's change: a fresh id, stamped now. */
export function newNote(text: string, now: string = new Date().toISOString()): NotebookChange {
  return { kind: "save", id: randomUuid(), text, at: now };
}

/** What a device says when a restore since dropped the notebook changes waiting on it. */
export function notebookRestoredToast(): void {
  toast({ intent: "warning", title: "The notebook was restored from a backup, so the changes waiting on this device were dropped" });
}

const EMPTY: NotebookChange[] = [];

/**
 * The queue as React state, flushed on mount, on coming back online and on
 * regaining focus, and straight after each change while online. `onFlushed`
 * is the page's re-read after a flush that sent or dropped anything; the
 * changes it sent stay applied until it is done. `waiting` is how many changes
 * have not landed while that is worth saying: offline, or after a send that
 * failed; a change on its way over a network is not waiting. `generation` is
 * the restore generation the notes were read under, adopted on mount before
 * the first flush; when a restore since drops what was waiting, `onRestored`
 * says so (the toast, by default).
 */
export function useNotebookQueue({
  online,
  onFlushed,
  generation = null,
  onRestored = notebookRestoredToast,
  queue = notebookQueue(),
}: {
  online: boolean;
  onFlushed: () => Promise<unknown>;
  generation?: number | null;
  onRestored?: () => void;
  queue?: NotebookQueue;
}) {
  const pending = useSyncExternalStore(queue.subscribe, queue.list, () => EMPTY);
  const [failed, setFailed] = useState(false);
  // In a ref, so a new callback each render does not start another flush.
  const flushedRef = useRef(onFlushed);
  flushedRef.current = onFlushed;
  const restoredRef = useRef(onRestored);
  restoredRef.current = onRestored;

  // Two triggers at once (back online, and the focus that comes with it) share one flush and so one result: say a drop once.
  const toldRef = useRef<NotebookFlushResult | null>(null);

  const flush = useCallback(async () => {
    const result = await queue.flush(sendNotebookChange, () => flushedRef.current());
    setFailed(result.error !== undefined);
    if (result.restored && toldRef.current !== result) {
      toldRef.current = result;
      restoredRef.current();
    }
  }, [queue]);

  // Before the mount's flush below: the notes just read say which generation this is.
  useEffect(() => {
    if (generation != null && queue.adopt(generation)) restoredRef.current();
  }, [generation, queue]);

  const push = useCallback(
    (change: NotebookChange) => {
      queue.push(change);
      if (online) void flush();
    },
    [queue, online, flush]
  );

  useEffect(() => {
    if (online) void flush();
  }, [online, flush]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onFocus = () => {
      if (online) void flush();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [online, flush]);

  return { pending, waiting: online && !failed ? 0 : pending.length, push, flush };
}
