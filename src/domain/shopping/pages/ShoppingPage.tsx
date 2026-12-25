import { toast } from "@sixthshift/design-system/overlay";
import { getRouteApi, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { restoreGeneration } from "../../../api/rpc/backup";
import {
  addMergedShoppingItems,
  addShoppingItems,
  clearTickedShoppingItems,
  haveShoppingItems,
  removeShoppingItem,
  takeMealsOffShopping,
  tickShoppingItem,
} from "../../../api/rpc/shopping";
import { randomUuid } from "../../../lib/id";
import { useMutate } from "../../../lib/mutate";
import { applyOutbox, isPermanentRefusal } from "../../../lib/outbox";
import { toastError } from "../../../lib/toast";
import { useOnline } from "../../../lib/useOnline";
import { useOutbox } from "../../../lib/useOutbox";
import type { TakenOffMeal } from "../components/MealsOff";
import { ShoppingListView } from "../components/ShoppingListView";
import { sendOutboxEntry } from "../components/shoppingListActions";
import { mealKey } from "../shopping";

const route = getRouteApi("/shopping");

const currentRestoreGeneration = async (): Promise<number> => (await restoreGeneration()).generation;

/**
 * The route's own wiring. Reads are the loader's; writes are server-first as
 * everywhere else, with one exception: a tick, an untick, a remove or a typed
 * line made with no network (or one whose write fails anyway, `navigator.onLine`
 * being optimistic) goes into the outbox instead and is applied to the rendered
 * list at once, unless the server refused it for good (the line is gone), which
 * re-reads the list. The header says how many are waiting until they land.
 */
export function ShoppingPage() {
  const { items, packs, units, generation } = route.useLoaderData();
  const mutate = useMutate();
  const router = useRouter();
  const online = useOnline();
  const [busy, setBusy] = useState(false);
  // Kept for this visit: what came off with each meal, so it can be put back.
  const [takenOff, setTakenOff] = useState<readonly TakenOffMeal[]>([]);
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

  /** One write a line, in order: two lines of one definition share its date, so they do not race. */
  const eachOf = async (ids: readonly string[], run: (id: string) => Promise<unknown>) => {
    for (const id of ids) await run(id);
  };

  const takeOff = (keys: readonly string[]) =>
    void write("Couldn't take that off the list", async () => {
      const { removed } = await takeMealsOffShopping({ data: { keys: [...keys] } });
      const off = new Map<string, TakenOffMeal>();
      for (const addition of removed) {
        const { recipeId = null, recipeName = "", planDate = null } = addition.source;
        const key = mealKey({ recipeId, recipeName, planDate });
        const meal = off.get(key) ?? { key, name: recipeName, date: planDate, additions: [] };
        meal.additions.push(addition);
        off.set(key, meal);
      }
      setTakenOff((current) => [...current.filter((meal) => !off.has(meal.key)), ...off.values()].sort((a, b) => (a.date ?? "9").localeCompare(b.date ?? "9")));
    });

  const putBack = (key: string) => {
    const meal = takenOff.find((candidate) => candidate.key === key);
    if (meal === undefined) return;
    void write(`Couldn't put ${meal.name} back`, async () => {
      await addMergedShoppingItems({ data: { additions: meal.additions } });
      setTakenOff((current) => current.filter((candidate) => candidate.key !== key));
    });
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
      onTick={(ids, ticked) =>
        queued(
          () => {
            for (const id of ids) push(id, ticked ? "tick" : "untick");
          },
          () => eachOf(ids, (id) => tickShoppingItem({ data: { id, ticked } }))
        )
      }
      onRemove={(ids) =>
        queued(
          () => {
            for (const id of ids) push(id, "remove");
          },
          () => eachOf(ids, (id) => removeShoppingItem({ data: { id } }))
        )
      }
      onHave={(ids) => void write("Couldn't save that", () => haveShoppingItems({ data: { ids: [...ids] } }))}
      onTakeOffMeals={takeOff}
      takenOff={takenOff}
      onPutBack={putBack}
      onClearTicked={() =>
        void write("Couldn't clear the ticked items", async () => {
          const { removed } = await clearTickedShoppingItems();
          toast({ intent: "success", title: `${removed} ${removed === 1 ? "item" : "items"} cleared` });
        })
      }
    />
  );
}
