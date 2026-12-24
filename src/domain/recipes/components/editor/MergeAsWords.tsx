import { ConfirmDialog } from "../../../../components/ui/ConfirmDialog";

/** Asked before steps are merged of which some are laid out in lines and some are plain text: only plain text holds both. */
export function MergeAsWords({ title, onCancel, onConfirm }: { title: string; onCancel: () => void; onConfirm: () => void }) {
  return (
    <ConfirmDialog title={title} confirmLabel="Merge as plain text" aria-label="Merge as plain text" onCancel={onCancel} onConfirm={onConfirm}>
      Some of these steps are laid out in lines and some are plain text, so the merged step is plain text. The words stay, but the separate lines, their heats,
      times and notes become one block of text, and only restyling the recipe lays it out again.
    </ConfirmDialog>
  );
}
