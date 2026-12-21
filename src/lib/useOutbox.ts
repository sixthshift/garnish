import { useCallback, useEffect, useRef, useState } from "react";
import { createOutbox, type OutboxEntry, type OutboxKind } from "./outbox";
import { browserStorage, type RemovableStorage } from "./storage";

// --- The hook ----------------------------------------------------------------

/** What the page needs from the outbox. */
export type UseOutbox = {
  /** The pending writes, oldest first. */
  queue: OutboxEntry[];
  /** Queue a tick, untick or remove and re-render with it applied. */
  push: (itemId: string, kind: Exclude<OutboxKind, "add">) => void;
  /** Queue a typed line under the id it has on this device, and re-render with it on the list. */
  add: (itemId: string, text: string) => void;
  /** Flush now. Called on coming back online and on regaining focus; safe to call by hand. */
  flush: () => Promise<void>;
};

export type UseOutboxOptions = {
  /** How one entry reaches the server. */
  send: (entry: OutboxEntry) => Promise<unknown>;
  /** Whether the browser believes it has a network; a false→true flip flushes. */
  online: boolean;
  /** Called after a flush that sent or dropped at least one entry, so the page can re-read the list. */
  onFlushed?: () => void;
  /** Injected in tests; defaults to `window.localStorage`. */
  storage?: RemovableStorage;
  /**
   * The restore generation the shown list was read under, null when unknown.
   * A change from the one the queue was made under drops the queue.
   */
  generation?: number | null;
  /** The server's restore generation now, read before a flush sends anything; a change drops the queue rather than replay it. */
  currentGeneration?: () => Promise<number>;
  /** Called when a restore since the queue was made dropped it, so the page can say so. */
  onDropped?: () => void;
};

/**
 * The stored queue as React state, flushed when `online` turns true and when
 * the page regains focus (coming back to the app in the car park is a focus,
 * not always an `online` event). One flush at a time: a second call while one
 * is in flight is dropped rather than queued, since the next trigger will pick
 * up whatever is left. A restore wipes and replaces the household's data, what
 * waits on a device included: it bumps the server's restore generation, and a
 * queue made under another one is dropped, never replayed onto the restored
 * list. That takes a change made after the restore on a page left open
 * through it too, since the page still holds the old generation: intended.
 */
export function useOutbox({ send, online, onFlushed, storage, generation, currentGeneration, onDropped }: UseOutboxOptions): UseOutbox {
  const [outbox] = useState(() => createOutbox(storage ?? browserStorage()));
  const [queue, setQueue] = useState<OutboxEntry[]>(() => outbox.list());
  const running = useRef(false);
  // Kept in refs so the flush effect does not re-subscribe on every render.
  const sendRef = useRef(send);
  sendRef.current = send;
  const flushedRef = useRef(onFlushed);
  flushedRef.current = onFlushed;
  const currentRef = useRef(currentGeneration);
  currentRef.current = currentGeneration;
  const droppedRef = useRef(onDropped);
  droppedRef.current = onDropped;

  const adopt = useCallback(
    (seen: number): boolean => {
      if (!outbox.adopt(seen)) return false;
      setQueue([]);
      droppedRef.current?.();
      return true;
    },
    [outbox]
  );

  // Before the mount's flush below: the list just read says which generation this is.
  useEffect(() => {
    if (generation != null) adopt(generation);
  }, [generation, adopt]);

  const flush = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    try {
      const current = currentRef.current;
      if (current && outbox.list().length > 0) {
        let seen: number;
        try {
          seen = await current();
        } catch {
          return; // No answer, no network: the sends would fail too.
        }
        if (adopt(seen)) {
          flushedRef.current?.();
          return;
        }
      }
      const result = await outbox.flush((entry) => sendRef.current(entry));
      setQueue(result.queue);
      if (result.sent.length > 0 || result.dropped.length > 0) flushedRef.current?.();
    } finally {
      running.current = false;
    }
  }, [outbox, adopt]);

  const push = useCallback(
    (itemId: string, kind: Exclude<OutboxKind, "add">) => {
      setQueue(outbox.push(itemId, kind));
    },
    [outbox]
  );

  const add = useCallback(
    (itemId: string, text: string) => {
      setQueue(outbox.add(itemId, text));
    },
    [outbox]
  );

  // Coming back online: flush what the shelf collected. Runs on mount too,
  // which clears anything a previous visit left behind.
  useEffect(() => {
    if (online) void flush();
  }, [online, flush]);

  // Regaining focus, with a network: same flush. `focus` rather than
  // `visibilitychange` alone because a phone waking to the app fires both and
  // one handler is enough.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onFocus = () => {
      if (online) void flush();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [online, flush]);

  return { queue, push, add, flush };
}
