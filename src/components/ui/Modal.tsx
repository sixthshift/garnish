import { Modal as LibraryModal, ModalBody, ModalFooter, ModalHeader, type ModalProps } from "@sixthshift/design-system/modal";
import { useBackCloses } from "../../lib/useBackStack";

/**
 * The design system's `Modal`, with a card of its own on the history while it
 * is mounted (decisions.md row 273): the system Back closes it, through
 * `onOpenChange(false)` as Escape does, rather than leaving the page under it.
 * A busy one (`dismissable` false) stays open on Back as it does on Escape.
 * One with no `onOpenChange` cannot be closed by the user, so it takes no card;
 * nor does one with `backCloses` false: a blocker's question, raised by a
 * Back the router is still holding.
 */
export function Modal({ backCloses = true, ...props }: ModalProps & { backCloses?: boolean }) {
  const { onOpenChange, dismissable = true } = props;
  useBackCloses(backCloses && onOpenChange !== undefined, () => onOpenChange?.(false), dismissable);
  return <LibraryModal {...props} />;
}

export { ModalBody, ModalFooter, ModalHeader };
