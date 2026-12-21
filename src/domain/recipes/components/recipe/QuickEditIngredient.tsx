import { Toggle } from "@sixthshift/design-system/toggle";
import { useState } from "react";
import { SaveFooter } from "../../../../components/ui/EditSheet";
import { Sheet } from "../../../../components/ui/Sheet";
import type { DraftIngredient } from "../../draft";
import type { Unit } from "../../reference";
import { IngredientFields } from "../editor/IngredientFields";
import { useIngredientEditRow } from "../editor/useIngredientEditRow";

export type QuickEditIngredientBodyProps = {
  ingredient: DraftIngredient;
  /** The units list, loaded when the sheet opened. */
  units: readonly Unit[];
  busy?: boolean;
  /** The error a failed save left, shown above the buttons. */
  error?: string | null;
  onSave: (next: DraftIngredient) => void;
  onCancel: () => void;
};

/** Keep edits local until Save. Only the full editor offers a parse review. */
export function QuickEditIngredientBody({ ingredient, units, busy = false, error = null, onSave, onCancel }: QuickEditIngredientBodyProps) {
  const [row, setRow] = useState<DraftIngredient>(ingredient);
  const { textOnly, setMode, fieldProps } = useIngredientEditRow({
    ingredient: row,
    path: "ingredient",
    label: "Ingredient",
    units,
    errors: {},
    disabled: busy,
    onPatch: (patch) => setRow((current) => ({ ...current, ...patch })),
  });

  const modeToggle = (
    <Toggle
      type="button"
      variant="ghost"
      intent="neutral"
      size="sm"
      aria-label="Ingredient text only"
      pressed={textOnly}
      disabled={busy}
      onPressedChange={setMode}
    >
      Text
    </Toggle>
  );

  return (
    <>
      <Sheet.Header>
        <h2 className="text-base font-medium">Edit ingredient</h2>
      </Sheet.Header>
      <Sheet.Body>
        <IngredientFields {...fieldProps} parse={undefined} controls={modeToggle} showOriginalText />
        {error !== null && (
          <p className="mt-2 text-sm text-fg-danger" role="alert">
            {error}
          </p>
        )}
      </Sheet.Body>
      <SaveFooter busy={busy} onCancel={onCancel} onSave={() => onSave(row)} />
    </>
  );
}

export type QuickEditIngredientSheetProps = QuickEditIngredientBodyProps & { open: boolean };

export function QuickEditIngredientSheet({ open, ...props }: QuickEditIngredientSheetProps) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && props.onCancel()} size="sm" closable aria-label="Edit ingredient">
      <QuickEditIngredientBody {...props} />
    </Sheet>
  );
}
