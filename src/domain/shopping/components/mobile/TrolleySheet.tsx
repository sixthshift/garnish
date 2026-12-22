import { Button } from "@sixthshift/design-system/button";
import { Muted } from "@sixthshift/design-system/muted";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "../../../../components/ui/Modal";
import type { ShoppingEntry } from "../../shopping";
import type { RowActions, Sizes } from "../rowActions";
import { TrolleyRows } from "../Trolley";

/**
 * What is in the trolley, in a sheet from the bottom, opened from the bar at
 * the foot of the list: a tap takes a thing back out, and Clear the trolley
 * asks first (`ClearTickedDialog`, which the list opens once this has closed,
 * so two dialogs never stack). Clearing is refused offline, as it is
 * everywhere: it deletes lines the outbox cannot name one by one.
 */
export function TrolleySheet({
  entries,
  sizes,
  units,
  onTick,
  onClear,
  onClose,
  busy,
  offline,
}: Pick<RowActions, "units" | "onTick" | "busy"> & {
  entries: readonly ShoppingEntry[];
  sizes: Sizes;
  onClear: () => void;
  onClose: () => void;
  offline: boolean;
}) {
  return (
    <Modal size="md" closable aria-label="In the trolley" className="narrow:max-h-[85dvh]" onOpenChange={(open) => !open && onClose()}>
      <ModalHeader>In the trolley · {entries.length}</ModalHeader>
      <ModalBody className="flex flex-col gap-2">
        <Muted as="p" className="text-sm">
          Tap one to take it back out.
        </Muted>
        <TrolleyRows entries={entries} sizes={sizes} units={units} onTick={onTick} busy={busy} big />
      </ModalBody>
      {/* Clear of the home indicator, as the filters sheet's footer is. */}
      <ModalFooter>
        <Button type="button" variant="outline" intent="neutral" className="w-full" disabled={busy || offline} onClick={onClear}>
          Clear the trolley
        </Button>
      </ModalFooter>
    </Modal>
  );
}
