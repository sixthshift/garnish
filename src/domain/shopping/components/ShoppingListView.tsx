import { useMemo, useState } from "react";
import { useLayout } from "../../../lib/useLayout";
import { todayIso } from "../../plan/plan";
import type { DefinitionPack, Unit } from "../../recipes/reference";
import { byMeal, pastMeals, type ShoppingItem, type ShoppingState, shoppingState, sizesByDefinition } from "../shopping";
import { ShoppingDesk } from "./desktop/ShoppingDesk";
import type { TakenOffMeal } from "./MealsOff";
import { ShoppingList } from "./mobile/ShoppingList";
import type { RowActions, Sizes } from "./rowActions";
import type { Slice } from "./SliceTabs";

/**
 * The list itself, writes injected. Rendered by the route and by the tests.
 * What is to buy is sorted once here, for both layouts: a phone's is one
 * column for a hand in the shop, with the trolley as a bar at the foot; a
 * desktop's lays the cards across the width with the trolley and the cupboard
 * beside them.
 */
export function ShoppingListView({
  items,
  packs = [],
  units = [],
  onTick,
  onTakeOffMeals,
  now,
  busy = false,
  pending = 0,
  offline = false,
  ...rest
}: ShoppingListViewProps) {
  const [slice, setSlice] = useState<Slice>("aisle");
  const [latest, setLatest] = useState<string | null>(null);
  const [opened] = useState(() => new Date());
  const at = now ?? opened;
  const state = useMemo(() => shoppingState(items), [items]);
  const sizes = useMemo(() => sizesByDefinition(packs, units), [packs, units]);
  const today = todayIso(at);
  const past = pastMeals(state, today);
  const props: ShoppingLayoutProps = {
    ...rest,
    slice,
    onSlice: setSlice,
    state,
    sizes,
    units,
    today,
    now: at,
    latest,
    busy,
    pending,
    offline,
    past: past.length,
    mealCount: byMeal(state).meals.length,
    onTakeOffMeals,
    onTakeOffPast: () => onTakeOffMeals(past.map((meal) => meal.key)),
    onTick: (ids, ticked) => {
      const item = items.find((candidate) => candidate.id === ids[0]);
      setLatest(ticked && item !== undefined ? (item.definition?.id ?? item.id) : null);
      onTick(ids, ticked);
    },
  };
  return useLayout() === "desktop" ? <ShoppingDesk {...props} /> : <ShoppingList {...props} />;
}

type Writes = Pick<RowActions, "onTick" | "onRemove"> & {
  /** A line typed into the box, already trimmed and never empty. */
  onAdd: (text: string) => void;
  /** The definitions behind these lines are in the house. */
  onHave: (ids: readonly string[]) => void;
  /** Take these meals off the list. */
  onTakeOffMeals: (keys: readonly string[]) => void;
  /** The meals taken off on this visit. */
  takenOff?: readonly TakenOffMeal[];
  onPutBack: (key: string) => void;
  onClearTicked: () => void;
};

export type ShoppingListViewProps = Writes & {
  items: readonly ShoppingItem[];
  /** Every definition's sizes: what to buy is whole packs of them. */
  packs?: readonly DefinitionPack[];
  /** Every unit: the sizes' own. */
  units?: readonly Unit[];
  /** A write is in flight: every control is disabled, as the editor's SaveBar does. */
  busy?: boolean;
  /** How many changes are queued for the server. Shown in the header; 0 shows nothing. */
  pending?: number;
  /**
   * No network: a tick, a removal and a typed line queue. What the queue
   * cannot name line by line waits for the network: clearing the trolley,
   * taking a meal off, and saying the cupboard is full.
   */
  offline?: boolean;
  /** When the page is drawn; a test passes its own. */
  now?: Date;
};

/** What each layout is given: the list sorted, and the writes. */
export type ShoppingLayoutProps = Omit<RowActions, "big"> &
  Writes & {
    slice: Slice;
    onSlice: (slice: Slice) => void;
    state: ShoppingState;
    sizes: Sizes;
    today: string;
    latest: string | null;
    pending: number;
    offline: boolean;
    /** How many of the list's meals have passed with something still to buy, of how many. */
    past: number;
    mealCount: number;
    onTakeOffPast: () => void;
  };
