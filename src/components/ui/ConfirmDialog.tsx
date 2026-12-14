import { Button } from "@sixthshift/design-system/button";
import type { ReactNode } from "react";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "./Modal";

export type ConfirmDialogProps = {
  /** Question in the header, e.g. "Delete Lemon tart?". */
  title: ReactNode;
  /** What happens if they go ahead. A plain string is wrapped in a paragraph; without it the dialog is the question alone. */
  children?: ReactNode;
  /** The danger button's text. */
  confirmLabel: string;
  /** Accessible name for the dialog; without it the dialog names itself from the title. */
  "aria-label"?: string;
  /** While true both buttons are disabled and the danger button reads `busyLabel`. */
  busy?: boolean;
  busyLabel?: string;
  /** False for a blocker's question: it answers a Back the router holds, so it takes no Back card of its own (decisions.md row 273). */
  backCloses?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDialogContent({
  title,
  children,
  confirmLabel,
  busy = false,
  busyLabel,
  onCancel,
  onConfirm,
}: Omit<ConfirmDialogProps, "aria-label" | "backCloses">) {
  return (
    <>
      <ModalHeader>{title}</ModalHeader>
      {children != null && <ModalBody>{typeof children === "string" ? <p>{children}</p> : children}</ModalBody>}
      <ModalFooter>
        <Button type="button" variant="ghost" intent="neutral" disabled={busy} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="button" variant="solid" intent="danger" disabled={busy} onClick={onConfirm}>
          {busy ? (busyLabel ?? confirmLabel) : confirmLabel}
        </Button>
      </ModalFooter>
    </>
  );
}

export function ConfirmDialog({ "aria-label": ariaLabel, backCloses, ...props }: ConfirmDialogProps) {
  const { busy = false, onCancel } = props;
  return (
    <Modal size="sm" aria-label={ariaLabel} dismissable={!busy} backCloses={backCloses} onOpenChange={(open) => !open && onCancel()}>
      <ConfirmDialogContent {...props} />
    </Modal>
  );
}
