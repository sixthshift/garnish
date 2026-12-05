import { toast } from "@sixthshift/design-system/overlay";
import { getRouteApi, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { addShoppingItems, clearTickedShoppingItems, removeShoppingItem, shoppingGeneration, tickShoppingItem } from "../../../api/rpc/shopping";
import { randomUuid } from "../../../lib/id";
import { useMutate } from "../../../lib/mutate";
import { applyOutbox, isPermanentRefusal } from "../../../lib/outbox";
import { toastError } from "../../../lib/toast";
import { useOnline } from "../../../lib/useOnline";
import { useOutbox } from "../../../lib/useOutbox";
import { ShoppingListView } from "../components/ShoppingListView";
import { sendOutboxEntry } from "../components/shoppingListActions";

const route = getRouteApi("/shopping");

const currentRestoreGeneration = async (): Promise<number> => (await shoppingGeneration()).generation;

/**
 * The route's own wiring. Reads are the loader's (the service worker's data
 * cache answers them offline); writes are server-first as everywhere else,
 * with one exception: a tick, an untick, a remove or a typed line made with
 * no network — or one whose write fails anyway, `navigator.onLine` being
 * optimistic — goes into the outbox instead, unless the server refused it for
 * good (the line is gone), which re-reads the list instead, and is applied to the rendered
 * list at once. The header says how many are waiting until they land.
 */
export function ShoppingPage() {
  const { items, packs, units, generation } = route.useLoaderData();
  const mutate = useMutate();
  const router = useRouter();
  const online = useOnline();
  const [busy, setBusy] = useState(false);
  const { queue, push, add } = useOutbox({
    send: sendOutboxEntry,
    online,
    onFlushed: () => void router.invalidate(),
    generation,
    currentGeneration: currentRestoreGeneration,
    onDropped: () => toast({ intent: "warning", title: "The list was restored from a backup, so the changes waiting on this device were dropped" }),
  });

  const write = async (what: string, run: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await mutate(run);
    } catch (error) {
      toastError(what, error);
    } finally {
      setBusy(false);
    }
  };

  /** A tick, a remove or a typed line: straight through when there is a network, queued (`enqueue`) when there is not or when it fails. */
  const queued = (enqueue: () => void, run: () => Promise<unknown>) => {
    if (!online) {
      enqueue();
      return;
    }
    void (async () => {
      setBusy(true);
      try {
        await mutate(run);
      } catch (error) {
        // A line another device has already removed: nothing to retry, so re-read the list rather than queue it.
        if (isPermanentRefusal(error)) {
          toast({ intent: "warning", title: "That line is no longer on the list" });
          void router.invalidate();
          return;
        }
        enqueue();
        toast({ intent: "warning", title: "Saved for when you're back online" });
      } finally {
        setBusy(false);
      }
    })();
  };

  /** A typed line gets its id on this device, so a tick on it before it lands has something to name. */
  const addLine = (text: string) => {
    const id = randomUuid();
    queued(
      () => add(id, text),
      () => addShoppingItems({ data: { items: [{ text }] } })
    );
  };

  return (
    <ShoppingListView
      items={applyOutbox(items, queue)}
      packs={packs}
      units={units}
      busy={busy}
      pending={queue.length}
      offline={!online}
      onAdd={addLine}
      onTick={(id, ticked) =>
        queued(
          () => push(id, ticked ? "tick" : "untick"),
          () => tickShoppingItem({ data: { id, ticked } })
        )
      }
      onRemove={(id) =>
        queued(
          () => push(id, "remove"),
          () => removeShoppingItem({ data: { id } })
        )
      }
      onClearTicked={() =>
        void write("Couldn't clear the ticked items", async () => {
          const { removed } = await clearTickedShoppingItems();
          toast({ intent: "success", title: `${removed} ${removed === 1 ? "item" : "items"} cleared` });
        })
      }
    />
  );
}
