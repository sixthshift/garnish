import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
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
import { TrolleyProgress, TrolleyRows } from "../Trolley";

/**
 * A desktop's list: the slice's cards in newspaper columns across the width,
 * and beside them the trolley a tick lands in and the cupboard to check. The
 * trolley is above, since it is the one in use once the cupboard is answered.
 */
export function ShoppingDesk(props: ShoppingLayoutProps) {
  const { slice, onSlice, state, sizes, units, today, now, latest, busy, pending, offline, onTick, onRemove, takenOff = [] } = props;
  const [confirming, setConfirming] = useState(false);
  const done = state.trolley.length;
  const left = state.buy.length;
  const nothing = done + left + state.cupboard.length === 0;

  return (
    <Page width="full" className="gap-4">
      <div className="flex items-end justify-between gap-6" data-page-header="">
        <Heading as="h1">Shopping</Heading>
        <div className="flex items-center gap-3 pb-1">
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

      <div className="flex items-center justify-between gap-4">
        {nothing ? <span /> : <SliceTabs value={slice} onChange={onSlice} className="w-72" />}
        <div className="w-80">
          <AddItemForm onAdd={props.onAdd} busy={busy} />
        </div>
      </div>
      <PastMeals count={props.past} total={props.mealCount} onTakeOff={props.onTakeOffPast} disabled={busy || offline} />

      {nothing ? (
        <>
          <ShoppingEmpty primary />
          <TakenOff meals={takenOff} onPutBack={props.onPutBack} disabled={busy || offline} />
          <div className="mx-auto w-full max-w-md">
            <CupboardCard state={state} onTick={onTick} onHave={props.onHave} busy={busy} offline={offline} now={now} />
          </div>
        </>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)_19rem] items-start gap-6">
          <div className="min-w-0">
            {left === 0 && (
              <p className="py-8 text-center font-medium" data-testid="shopping-done" role="status">
                {done > 0 ? "Everything is in the trolley." : "Nothing to buy yet: check the cupboard first."}
              </p>
            )}
            <div className="columns-[17rem] gap-x-4 *:mb-4" data-testid="shopping-groups">
              <SliceCards
                slice={slice}
                state={state}
                sizes={sizes}
                units={units}
                today={today}
                now={now}
                busy={busy}
                offline={offline}
                onTick={onTick}
                onRemove={onRemove}
                onTakeOff={props.onTakeOffMeals}
              />
              {slice === "meal" && <TakenOff meals={takenOff} onPutBack={props.onPutBack} disabled={busy || offline} />}
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <Card variant="elevated" className="overflow-hidden p-0" role="complementary" aria-label="In the trolley" data-testid="shopping-trolley">
              <div className="bg-bg-brand px-4 py-3 text-fg-on-brand">
                <TrolleyProgress done={done} total={done + left} />
              </div>
              {done === 0 ? (
                <Muted as="p" className="px-4 py-3 text-sm">
                  Tick something and it lands here.
                </Muted>
              ) : (
                <div className="flex flex-col items-start px-4 pt-1 pb-3 *:w-full">
                  <TrolleyRows entries={state.trolley} sizes={sizes} units={units} onTick={onTick} busy={busy} latest={latest} />
                  <Button
                    type="button"
                    variant="outline"
                    intent="neutral"
                    size="sm"
                    className="mt-2"
                    disabled={busy || offline}
                    onClick={() => setConfirming(true)}
                  >
                    Clear the trolley
                  </Button>
                </div>
              )}
            </Card>
            <CupboardCard state={state} onTick={onTick} onHave={props.onHave} busy={busy} offline={offline} now={now} />
          </div>
        </div>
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
