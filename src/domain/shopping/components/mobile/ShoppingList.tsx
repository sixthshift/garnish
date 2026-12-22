import { Badge } from "@sixthshift/design-system/badge";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { useState } from "react";
import { Page } from "../../../../components/Page";
import { ShoppingEmpty } from "../../../../components/shopping/ShoppingEmpty";
import { pendingLabel } from "../../../../lib/outbox";
import { AddItemForm } from "../AddItemForm";
import { ClearTickedDialog } from "../ClearTickedDialog";
import { CupboardCard } from "../CupboardCard";
import { PastMeals, TakenOff } from "../MealsOff";
import type { ShoppingLayoutProps } from "../ShoppingListView";
import { SliceCards } from "../SliceCards";
import { SliceTabs } from "../SliceTabs";
import { TrolleyProgress } from "../Trolley";
import { TrolleySheet } from "./TrolleySheet";

/**
 * A phone's list, for use in the shop: the box, the slice, then the cards one
 * under another, each keeping its name at the top while you are in it. A tap,
 * the box or a swipe right puts a line in the trolley, a bar at the foot that
 * opens what is in it. The cupboard comes after what is to buy.
 */
export function ShoppingList(props: ShoppingLayoutProps) {
  const { slice, onSlice, state, sizes, units, today, now, busy, pending, offline, onTick, onRemove, takenOff = [] } = props;
  const [confirming, setConfirming] = useState(false);
  const [trolleyOpen, setTrolleyOpen] = useState(false);
  const done = state.trolley.length;
  const left = state.buy.length;
  const nothing = done + left + state.cupboard.length === 0;
  // The last one taken back out empties the trolley and closes its sheet, so the next tick does not open it again.
  if (trolleyOpen && done === 0) setTrolleyOpen(false);

  return (
    <Page width="focus" className="gap-3">
      <div className="flex items-end justify-between gap-3" data-page-header="">
        <Heading as="h1">Shopping</Heading>
        <div className="flex items-center gap-2 pb-0.5">
          {pending > 0 && (
            <Badge intent="warning" data-testid="shopping-pending">
              {pendingLabel(pending)}
            </Badge>
          )}
          {!nothing && (
            <Muted as="p" data-testid="shopping-left">
              <span className="font-semibold text-fg-normal">{left}</span> to buy
            </Muted>
          )}
        </div>
      </div>

      <AddItemForm onAdd={props.onAdd} busy={busy} />
      <PastMeals count={props.past} total={props.mealCount} onTakeOff={props.onTakeOffPast} disabled={busy || offline} />

      {nothing ? (
        <ShoppingEmpty primary />
      ) : (
        <>
          <SliceTabs value={slice} onChange={onSlice} />
          {left === 0 && (
            <p className="py-6 text-center font-medium text-fg-success" data-testid="shopping-done" role="status">
              {done > 0 ? "✓ Everything is in the trolley." : "Nothing to buy yet: check the cupboard first."}
            </p>
          )}
          <div className="flex flex-col gap-3" data-testid="shopping-groups">
            <SliceCards
              slice={slice}
              state={state}
              sizes={sizes}
              units={units}
              today={today}
              now={now}
              busy={busy}
              offline={offline}
              big
              onTick={onTick}
              onRemove={onRemove}
              onTakeOff={props.onTakeOffMeals}
            />
          </div>
        </>
      )}
      {(slice === "meal" || nothing) && <TakenOff meals={takenOff} onPutBack={props.onPutBack} disabled={busy || offline} />}
      <CupboardCard state={state} onTick={onTick} onHave={props.onHave} busy={busy} offline={offline} big now={now} />

      {done > 0 && (
        // Above the tab bar, in reach of the thumb, wherever the list is scrolled to.
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`${done} in the trolley`}
          className="sticky bottom-[calc(var(--app-bar)+var(--app-bar-rise,0px)+0.75rem)] z-content-sticky cursor-pointer rounded-xl bg-bg-brand px-4 py-3 text-left text-fg-on-brand shadow-lg focus-visible:outline-2 focus-visible:outline-border-brand focus-visible:outline-offset-2"
          data-testid="shopping-trolley-bar"
          onClick={() => setTrolleyOpen(true)}
        >
          <TrolleyProgress done={done} total={done + left} />
        </button>
      )}

      {trolleyOpen && (
        <TrolleySheet
          entries={state.trolley}
          sizes={sizes}
          units={units}
          onTick={onTick}
          busy={busy}
          offline={offline}
          onClose={() => setTrolleyOpen(false)}
          onClear={() => {
            setTrolleyOpen(false);
            setConfirming(true);
          }}
        />
      )}
      {confirming && (
        <ClearTickedDialog
          count={done}
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            setConfirming(false);
            props.onClearTicked();
          }}
        />
      )}
    </Page>
  );
}
