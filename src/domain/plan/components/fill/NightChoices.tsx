import { Button } from "@sixthshift/design-system/button";
import { Modal, ModalBody, ModalHeader } from "@sixthshift/design-system/modal";
import { Muted } from "@sixthshift/design-system/muted";
import { SearchInput } from "@sixthshift/design-system/search-input";
import { Switch } from "@sixthshift/design-system/switch";
import { cn } from "@sixthshift/design-system/utils";
import { useState } from "react";
import { dayParts } from "../../plan";
import type { NightChoice } from "../../planner";
import { pointsText } from "./fill";

// How the other recipes stack up on a night (decisions.md row 264): a line at
// the foot of the night's card naming the next best, and the whole ranked list
// in its own modal, so the card stays short however big the library grows.

/** Whether a choice could go on the night as the week stands: not on another night, breaking nothing. Pure. */
export function fits(choice: NightChoice): boolean {
  return choice.elsewhere === null && choice.breaks.length === 0;
}

/** The card's foot: the next best that fits, and the way into the full list. */
export function NextBest({
  choices,
  name,
  onCompare,
}: {
  /** Null while they load. */
  choices: readonly NightChoice[] | null;
  name: (recipeId: string) => string;
  onCompare: () => void;
}) {
  if (choices === null) return <Muted as="p">Weighing the others…</Muted>;
  if (choices.length <= 1) return null;
  const next = choices.find((choice) => !choice.current && fits(choice));
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-border-subtle pt-3 text-sm">
      <span className="min-w-0">
        {next ? (
          <>
            <span className="text-fg-subtle">Next best: </span>
            <span className="font-medium">{name(next.recipeId)}</span>
          </>
        ) : (
          <span className="text-fg-subtle">Nothing else fits this night as the week stands.</span>
        )}
      </span>
      <Button type="button" variant="outline" intent="neutral" size="sm" onClick={onCompare}>
        {`Compare all ${choices.length}`}
      </Button>
    </div>
  );
}

/**
 * Every recipe for one night, the others held, in the order the planner ranks
 * them: the rules first, then the due points, then the rest, so Due sits
 * beside Total to make the order plain. The recipe there now is marked and
 * always shown; one on another night or that would break a rule says so, and
 * is hidden while "Only ones that fit" is on. Pressing one puts it on the
 * night. The list scrolls inside the modal.
 */
export function NightCompare({
  title,
  choices,
  name,
  busy = false,
  onPick,
  onClose,
}: {
  /** "Tue · Beef Bulgogi Rice Bowls". */
  title: string;
  choices: readonly NightChoice[] | null;
  name: (recipeId: string) => string;
  busy?: boolean;
  onPick: (recipeId: string) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const [fitOnly, setFitOnly] = useState(true);
  const words = search.trim().toLowerCase();
  const shown = (choices ?? []).filter(
    (choice) => (choice.current || !fitOnly || fits(choice)) && (words === "" || name(choice.recipeId).toLowerCase().includes(words))
  );
  return (
    // Centred, and no taller than the screen as it is seen (dvh: a phone's toolbars taken off), so it never runs past the bottom; the list scrolls inside.
    <Modal size="md" closable className="max-h-[90dvh]" onOpenChange={(open) => !open && onClose()}>
      <ModalHeader>{`${title}: how they stack up`}</ModalHeader>
      <ModalBody className="flex flex-col gap-4">
        {/* The search and the switch stay put while the list scrolls under them. */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-x-4 gap-y-2 bg-(--modal-bg) pb-2">
          <div className="min-w-0 flex-[1_1_12rem]">
            <SearchInput value={search} aria-label="Search recipes" placeholder="Search recipes" onValueChange={setSearch} />
          </div>
          <Switch label="Only ones that fit" checked={fitOnly} onCheckedChange={setFitOnly} />
          {/* The columns' headings, pinned with the controls; the table's own are there for a screen reader. */}
          <div aria-hidden className="flex w-full border-b border-border-subtle pb-1 text-xs text-fg-subtle">
            <span className="flex-1">Recipe</span>
            <span className="w-16 text-right">Due</span>
            <span className="w-16 text-right">Total</span>
          </div>
        </div>
        {choices === null ? (
          <Muted as="p">Weighing the others…</Muted>
        ) : (
          <table className="w-full table-fixed text-sm">
            <caption className="sr-only">Every recipe for this night, best first, with its due points and total</caption>
            <colgroup>
              <col />
              <col className="w-16" />
              <col className="w-16" />
            </colgroup>
            <thead className="sr-only">
              <tr>
                <th scope="col">Recipe</th>
                <th scope="col">Due</th>
                <th scope="col">Total</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((choice) => {
                const why = choice.current
                  ? "On the plan"
                  : choice.elsewhere
                    ? `On ${dayParts(choice.elsewhere).weekday}`
                    : choice.breaks.length > 0
                      ? choice.breaks.join(" · ")
                      : null;
                const pickable = !choice.current && choice.elsewhere === null;
                return (
                  <tr key={choice.recipeId} className={cn("border-b border-border-subtle align-top", choice.current && "bg-bg-subtle")}>
                    <th scope="row" className="py-2 text-left font-normal">
                      {pickable ? (
                        <button
                          type="button"
                          disabled={busy}
                          className="text-left font-medium hover:underline disabled:opacity-50"
                          aria-label={`Put ${name(choice.recipeId)} on this night`}
                          onClick={() => onPick(choice.recipeId)}
                        >
                          {name(choice.recipeId)}
                        </button>
                      ) : (
                        <span className="font-medium">{name(choice.recipeId)}</span>
                      )}
                      {why && (
                        <span
                          className={cn(
                            "block",
                            !choice.current && choice.elsewhere === null && choice.breaks.length > 0 ? "text-fg-warning" : "text-fg-subtle"
                          )}
                        >
                          {why}
                        </span>
                      )}
                    </th>
                    <td className="py-2 pl-3 text-right tabular-nums">{pointsText(choice.due, false)}</td>
                    <td className="py-2 pl-3 text-right tabular-nums">{pointsText(choice.total, false)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {choices !== null && shown.every((choice) => choice.current) && (
          <Muted as="p">{words === "" ? "Nothing else fits this night as the week stands." : "No recipe by that name."}</Muted>
        )}
      </ModalBody>
    </Modal>
  );
}
