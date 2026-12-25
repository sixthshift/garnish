import { Select } from "@sixthshift/design-system/select";
import { useState } from "react";
import { ConfirmDialogContent } from "../../../../components/ui/ConfirmDialog";
import { Modal } from "../../../../components/ui/Modal";

/** What happens to the things that pointed at the row being merged away. */
const CONSEQUENCE = {
  ingredient:
    "Every recipe and shopping line using it will point at the ingredient you pick below instead, and its name will read as that ingredient from now on.",
  tag: "Every recipe carrying it will carry the tag you pick below instead.",
  unit: "Every ingredient, recipe yield and shopping line using it will point at the unit you pick below instead, and its conversions and pack sizes move with it.",
} as const;

type Named = { id: string; name: string };

export type MergeDialogProps = {
  /** What is being merged: a definition, a tag or a unit. */
  noun: keyof typeof CONSEQUENCE;
  /** The row being merged away. */
  source: Named;
  /** Rows it can be merged into; the source itself should not be among them. */
  targets: readonly Named[];
  busy?: boolean;
  onCancel: () => void;
  /** Called with the chosen target's id. */
  onConfirm: (targetId: string) => void;
};

export function MergeDialogContent({ noun, source, targets, busy = false, onCancel, onConfirm }: MergeDialogProps) {
  const [targetId, setTargetId] = useState(targets[0]?.id ?? "");
  const canMerge = targetId !== "" && !busy && targets.length > 0;

  return (
    <ConfirmDialogContent
      title={`Merge ${source.name}?`}
      confirmLabel="Merge"
      busy={busy || !canMerge}
      busyLabel={busy ? "Merging…" : undefined}
      onCancel={onCancel}
      onConfirm={() => canMerge && onConfirm(targetId)}
    >
      <div className="flex flex-col gap-3">
        <p>{`${source.name} will be deleted. ${CONSEQUENCE[noun]}`}</p>
        {targets.length > 0 ? (
          <Select
            aria-label="Merge into"
            options={targets.map((row) => ({ value: row.id, label: row.name }))}
            value={targetId}
            disabled={busy}
            onValueChange={setTargetId}
          />
        ) : (
          <p>{`There is no other ${noun} to merge into.`}</p>
        )}
      </div>
    </ConfirmDialogContent>
  );
}

export function MergeDialog(props: MergeDialogProps) {
  return (
    <Modal size="sm" aria-label={`Merge ${props.source.name}`} dismissable={props.busy !== true} onOpenChange={(open) => !open && props.onCancel()}>
      <MergeDialogContent {...props} />
    </Modal>
  );
}
