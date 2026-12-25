// Shopping queues ticks, unticks, removals and typed lines. Clearing ticked items waits for the server.
// See docs/design/household-data.md for why a restore invalidates pending writes.

import type { ShoppingItem } from "../domain/shopping/shopping";
import { randomUuid } from "./id";
import type { RemovableStorage } from "./storage";

/** What a queued write does to one line. A `remove` supersedes anything queued before it; an `add` is a line the server has not seen. */
export type OutboxKind = "tick" | "untick" | "remove" | "add";

type OutboxBase = {
  /** The entry's own id, so a flush can match a result to an entry. */
  id: string;
  /** The `shopping_item` row this touches; for an `add`, the id the line has on this device until the server gives it one. */
  itemId: string;
  /** ISO stamp, injectable so an enqueue is a pure function of its arguments. */
  at: string;
};

/**
 * One pending write: which line, what to do, and when it was asked for. An
 * `add` carries the line itself, and its `ticked` too, because a tick on a
 * line the server has not seen has nowhere else to go.
 */
export type OutboxEntry = (OutboxBase & { kind: "tick" | "untick" | "remove" }) | (OutboxBase & { kind: "add"; text: string; ticked: boolean });

/** The key the queue lives under. One list, so one key. */
export const OUTBOX_KEY = "garnish.outbox.shopping";

// --- The pure core -----------------------------------------------------------

function isEntry(value: unknown): value is OutboxEntry {
  if (typeof value !== "object" || value === null) return false;
  const { id, itemId, kind, at, text, ticked } = value as Record<string, unknown>;
  if (typeof id !== "string" || typeof itemId !== "string" || typeof at !== "string") return false;
  if (kind === "add") return typeof text === "string" && typeof ticked === "boolean";
  return kind === "tick" || kind === "untick" || kind === "remove";
}

/** A queue parsed out of whatever was stored. Anything unrecognised is dropped, not thrown over. Pure. */
export function parseOutbox(value: unknown): OutboxEntry[] {
  return Array.isArray(value) ? value.filter(isEntry) : [];
}

/**
 * `queue` with `entry` added, coalesced against what is already pending for
 * the same line:
 *
 * - a tick or an untick replaces any tick or untick already queued for that
 * line — a cook who ticks and unticks the same lemon has changed their
 * mind, not made two writes, and the server only ever needs the last word;
 * - a remove supersedes everything queued for that line: there is nothing to
 * tick on a row that is going away;
 * - once a remove is queued for a line, nothing further is queued for it;
 * - a line the server has not seen (a pending add) takes a tick or an untick
 * into itself, in place, and a remove simply drops it: there is no row
 * anywhere to write to.
 *
 * Otherwise the surviving entry is appended, so the queue stays in the order
 * the cook's last word on each line was given. Pure.
 */
export function enqueue(queue: readonly OutboxEntry[], entry: OutboxEntry): OutboxEntry[] {
  if (queue.some((queued) => queued.itemId === entry.itemId && queued.kind === "remove")) return [...queue];
  const pendingAdd = queue.find((queued) => queued.itemId === entry.itemId && queued.kind === "add");
  if (pendingAdd !== undefined && entry.kind !== "add") {
    if (entry.kind === "remove") return queue.filter((queued) => queued !== pendingAdd);
    return queue.map((queued) => (queued === pendingAdd ? { ...pendingAdd, ticked: entry.kind === "tick" } : queued));
  }
  const kept = queue.filter((queued) => queued.itemId !== entry.itemId);
  return [...kept, entry];
}

/** A new tick, untick or remove for `itemId`. `newId` and `at` are injected so the result is reproducible in a test. Pure. */
export function outboxEntry(
  itemId: string,
  kind: Exclude<OutboxKind, "add">,
  newId: () => string = randomUuid,
  at: string = new Date().toISOString()
): OutboxEntry {
  return { id: newId(), itemId, kind, at };
}

/** A new line for the list, unticked, under the id it has on this device. Pure. */
export function outboxAdd(itemId: string, text: string, newId: () => string = randomUuid, at: string = new Date().toISOString()): OutboxEntry {
  return { id: newId(), itemId, kind: "add", text, ticked: false, at };
}

/** The row a pending add stands for until the server has it: a hand-typed line, no definition, no sources, at the foot of the list. Pure. */
export function pendingItem(entry: Extract<OutboxEntry, { kind: "add" }>, position: number): ShoppingItem {
  return {
    id: entry.itemId,
    position,
    quantity: null,
    unit: null,
    definition: null,
    text: entry.text,
    ticked: entry.ticked,
    assumed: false,
    wanted: false,
    createdAt: entry.at,
    updatedAt: entry.at,
    sources: [],
  };
}

/**
 * `items` as the cook should see them: the last read from the server with
 * every pending write already applied. A tick strikes the row through at once,
 * a remove takes it off the list, a typed line joins the foot of it, and an
 * entry for a line that is no longer there is simply ignored. Pure.
 */
export function applyOutbox(items: readonly ShoppingItem[], queue: readonly OutboxEntry[]): ShoppingItem[] {
  const pending = new Map(queue.map((entry) => [entry.itemId, entry]));
  const result: ShoppingItem[] = [];
  for (const item of items) {
    const entry = pending.get(item.id);
    const kind = entry?.kind;
    if (kind === "remove") continue;
    // As the server's own tick will: when it happened too, since the trolley shows its newest first.
    if (entry !== undefined && (kind === "tick" || kind === "untick"))
      result.push({ ...item, ticked: kind === "tick", assumed: false, wanted: kind === "untick" || item.wanted, updatedAt: entry.at });
    else result.push(item);
  }
  const after = items.reduce((top, item) => Math.max(top, item.position + 1), 0);
  let position = after;
  for (const entry of queue) {
    if (entry.kind !== "add" || items.some((item) => item.id === entry.itemId)) continue;
    result.push(pendingItem(entry, position));
    position += 1;
  }
  return result;
}

/** What one flush attempt did. `queue` is what is still pending afterwards. */
export type FlushResult<E = OutboxEntry> = {
  /** Entries still waiting: the one that failed and everything behind it. */
  queue: E[];
  /** Entries the server accepted, in the order they were sent. */
  sent: E[];
  /** Entries the server refused for good (the line is gone, the write is invalid): dropped so the rest can go. */
  dropped: E[];
  /** Why the flush stopped, when it did. */
  error?: unknown;
};

/**
 * Whether a failed write would fail the same way every time it was sent, so
 * there is no point keeping it: the server's not-found (the router's
 * `notFound()`, which a server function throws for a line that is no longer
 * there — another device removed or cleared it), or any answer carrying a 4xx
 * status. A network failure, a 5xx or anything unrecognised is not: those are
 * kept and sent again. Pure.
 */
export function isPermanentRefusal(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const value = error as { isNotFound?: unknown; status?: unknown; statusCode?: unknown };
  if (value.isNotFound === true) return true;
  const status = typeof value.status === "number" ? value.status : typeof value.statusCode === "number" ? value.statusCode : null;
  return status !== null && status >= 400 && status < 500 && status !== 408 && status !== 429;
}

/**
 * Send `queue` through `send`, oldest first. Order matters — an untick behind
 * a tick has to land behind it — so an entry that fails for a reason that may
 * pass (no network, the server down) is kept along with everything after it
 * rather than skipped over, and the next flush starts again from the same
 * place. An entry the server refuses for good (`isPermanentRefusal`: a tick on
 * a line another device has removed) is dropped and the flush carries on, so
 * one dead line cannot hold the rest of the queue up forever. Generic over the
 * entry, so the notebook's queue flushes the same way. Never throws: a
 * failure is a result, because the caller is an effect nobody is watching.
 */
export async function flushOutbox<E = OutboxEntry>(queue: readonly E[], send: (entry: E) => Promise<unknown>): Promise<FlushResult<E>> {
  const sent: E[] = [];
  const dropped: E[] = [];
  for (let index = 0; index < queue.length; index += 1) {
    const entry = queue[index]!;
    try {
      await send(entry);
      sent.push(entry);
    } catch (error) {
      if (isPermanentRefusal(error)) {
        dropped.push(entry);
        continue;
      }
      return { queue: queue.slice(index), sent, dropped, error };
    }
  }
  return { queue: [], sent, dropped };
}

/** "1 change waiting" / "3 changes waiting"; empty for nothing pending. Pure. */
export function pendingLabel(count: number): string {
  if (count <= 0) return "";
  return `${count} ${count === 1 ? "change" : "changes"} waiting`;
}

// --- The stored queue --------------------------------------------------------

/** The queue as stored, or empty when unset, malformed, or the storage throws. */
export function readOutbox(storage: RemovableStorage): OutboxEntry[] {
  try {
    const raw = storage.getItem(OUTBOX_KEY);
    if (raw == null) return [];
    return parseOutbox(JSON.parse(raw) as unknown);
  } catch {
    return [];
  }
}

/** Write `queue`, removing the key when it is empty. A throwing storage just means the queue does not survive a reload. */
export function writeOutbox(storage: RemovableStorage, queue: readonly OutboxEntry[]): void {
  try {
    if (queue.length === 0) storage.removeItem(OUTBOX_KEY);
    else storage.setItem(OUTBOX_KEY, JSON.stringify(queue));
  } catch {
    // ignored: see above
  }
}

/** A queue that persists itself. Every method is safe with a storage that throws. */
export type Outbox = {
  /** What is pending, oldest first. */
  list: () => OutboxEntry[];
  /** Queue a tick, untick or remove for `itemId`, coalescing per `enqueue`. Returns the new queue. */
  push: (itemId: string, kind: Exclude<OutboxKind, "add">) => OutboxEntry[];
  /** Queue a typed line under `itemId`, the id it has on this device. Returns the new queue. */
  add: (itemId: string, text: string) => OutboxEntry[];
  /** Try to send everything, keeping what fails. Returns the result. */
  flush: (send: (entry: OutboxEntry) => Promise<unknown>) => Promise<FlushResult>;
  /** Forget everything pending. */
  clear: () => void;
  /**
   * Note the server's restore generation. When this device last saw a
   * different one, the household's data was restored since, so everything
   * pending names lines that were replaced: it is dropped, and true returned.
   */
  adopt: (generation: number) => boolean;
};

/**
 * Record `generation` as the restore generation a device queue under `key`
 * has seen, and say whether it last saw a different one: a restore since, so
 * whatever it holds was made against replaced data. Nothing seen yet is a
 * first visit, or a queue from before generations were kept, and is not a
 * restore. With no storage the queue does not outlive the page, so nothing is
 * remembered either. Shared by the shopping outbox and the notebook's queue,
 * each under its own key, so one adopting never hides a restore from the other.
 */
export function restoredSince(storage: RemovableStorage | undefined, key: string, generation: number): boolean {
  let seen: string | null = null;
  try {
    seen = storage?.getItem(key) ?? null;
    storage?.setItem(key, String(generation));
  } catch {
    // No storage: see above.
  }
  return seen !== null && seen !== String(generation);
}

/** The key the restore generation the queue was made under lives beside it. */
export const OUTBOX_GENERATION_KEY = "garnish.outbox.generation";

/**
 * An `Outbox` over `storage`, or over memory alone when there is none (the
 * server, a locked-down browser): the ticks still apply to the rendered list
 * for this page's life, they just do not survive a reload.
 */
export function createOutbox(
  storage: RemovableStorage | undefined,
  newId: () => string = randomUuid,
  now: () => string = () => new Date().toISOString()
): Outbox {
  let memory: OutboxEntry[] = storage ? readOutbox(storage) : [];
  const save = (queue: OutboxEntry[]): OutboxEntry[] => {
    memory = queue;
    if (storage) writeOutbox(storage, queue);
    return queue;
  };
  return {
    list: () => [...memory],
    push: (itemId, kind) => save(enqueue(memory, outboxEntry(itemId, kind, newId, now()))),
    add: (itemId, text) => save(enqueue(memory, outboxAdd(itemId, text, newId, now()))),
    async flush(send) {
      const result = await flushOutbox(memory, send);
      save(result.queue);
      return result;
    },
    clear: () => void save([]),
    adopt(generation) {
      if (!restoredSince(storage, OUTBOX_GENERATION_KEY, generation)) return false;
      const dropped = memory.length > 0;
      save([]);
      return dropped;
    },
  };
}
