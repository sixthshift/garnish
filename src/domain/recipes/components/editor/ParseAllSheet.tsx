import { Button } from "@sixthshift/design-system/button";
import { Muted } from "@sixthshift/design-system/muted";
import { useEffect, useRef, useState } from "react";
import { listDefinitions } from "../../../../api/rpc/ingredientDefinitions";
import { Sheet } from "../../../../components/ui/Sheet";
import { messageFrom } from "../../../../lib/errors";
import { applyParsedRows, type DraftIngredient, filterUnits, type IngredientReview, parseAllRows, placeholders, type RecipeDraft } from "../../draft";
import type { IngredientDefinitionRow, Unit } from "../../reference";
import { IngredientReviewRow } from "./IngredientReviewRow";

export type ParseAllSheetContentProps = {
  rows: readonly IngredientReview[];
  units: readonly Unit[];
  searchDefinitions: (q: string) => Promise<IngredientDefinitionRow[]>;
  busy?: boolean;
  error?: string | null;
  onRowsChange: (rows: IngredientReview[]) => void;
  onApply: () => void;
  onCancel: () => void;
};

/**
 * The sheet's body. A plain function of its props, because the design system's
 * `Sheet` mounts through a portal and renders nothing to a string.
 */
export function ParseAllSheetContent(props: ParseAllSheetContentProps) {
  const { rows, units, searchDefinitions, busy, error, onRowsChange, onApply, onCancel } = props;
  return (
    <div className="flex flex-col gap-4" data-parse-all="">
      <Muted as="p" className="text-sm">
        {parsedSummary(rows.length)}
      </Muted>
      <ul className="flex flex-col gap-3">
        {rows.map((row, index) => (
          <li key={row.key} className="rounded-lg border border-border-normal p-3">
            <IngredientReviewRow
              row={row}
              label={`Line ${index + 1}`}
              disabled={busy}
              unitMatches={(text) => filterUnits(units, text)}
              searchDefinitions={searchDefinitions}
              onChange={(next) => onRowsChange(rows.map((current, i) => (i === index ? next : current)))}
            />
          </li>
        ))}
      </ul>
      {error != null && (
        <p className="text-sm text-fg-danger" role="alert">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="solid" intent="brand" disabled={busy || rows.length === 0} onClick={onApply}>
          {busy ? "Working…" : "Apply"}
        </Button>
        <Button type="button" variant="ghost" intent="neutral" disabled={busy} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

export type ParseAllSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  draft: RecipeDraft;
  /** Index of the part whose rows are being read. */
  pi: number;
  units: readonly Unit[];
  disabled?: boolean;
  onChange: (draft: RecipeDraft) => void;
  /** Override the definition vocabulary (tests); otherwise `listDefinitions` supplies it. */
  loadDefinitions?: () => Promise<IngredientDefinitionRow[]>;
};

export function ParseAllSheet({ open, onOpenChange, draft, pi, units, disabled, onChange, loadDefinitions }: ParseAllSheetProps) {
  const [rows, setRows] = useState<IngredientReview[]>([]);
  // The rows as they were when the sheet opened, so the read below does not
  // depend on the live draft and re-run as it changes.
  const ingredientsRef = useRef<readonly DraftIngredient[]>(draft.parts[pi]?.ingredients ?? []);
  ingredientsRef.current = draft.parts[pi]?.ingredients ?? [];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setRows([]);
    setBusy(false);
    setError(null);
    onOpenChange(false);
  };

  // Reading the part needs every definition, not the query-by-query slice a row's
  // combobox asks for — the same load bulk add does when it opens. Read once,
  // when the sheet opens: re-reading on every keystroke would throw away the
  // decisions already made in it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: opening is the trigger; adding loadDefinitions or units would re-read the definitions mid-session and throw away the decisions made in the sheet.
  useEffect(() => {
    if (!open) return;
    let stale = false;
    setBusy(true);
    setError(null);
    (loadDefinitions ?? (() => listDefinitions({ data: {} })))()
      .then((definitions) => {
        if (stale) return;
        setRows(parseAllRows(ingredientsRef.current, { units, definitions }));
        setBusy(false);
      })
      .catch((cause: unknown) => {
        if (stale) return;
        setError(messageFrom(cause));
        setBusy(false);
      });
    return () => {
      stale = true;
    };
  }, [open]);

  const apply = async () => {
    setBusy(true);
    setError(null);
    try {
      // A new definition or unit is a placeholder by name, made when the recipe is saved.
      const made = placeholders(rows);
      // Only the parsed fields are patched; `originalText` survives whatever the parse decided.
      onChange(applyParsedRows(draft, pi, rows, made.definitions, made.units));
      close();
    } catch (cause) {
      setBusy(false);
      setError(messageFrom(cause));
    }
  };

  return (
    <Sheet open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())} size="md" closable aria-label="Parse all ingredients">
      <Sheet.Header>
        <h2 className="text-base font-medium">Parse all ingredients</h2>
      </Sheet.Header>
      <Sheet.Body>
        <ParseAllSheetContent
          rows={rows}
          units={units}
          searchDefinitions={(q) => listDefinitions({ data: { q } })}
          busy={disabled || busy}
          error={error}
          onRowsChange={setRows}
          onApply={() => void apply()}
          onCancel={close}
        />
      </Sheet.Body>
    </Sheet>
  );
}

/** "3 lines read", "1 line read". Pure. */
export function parsedSummary(count: number): string {
  return `${count} line${count === 1 ? "" : "s"} read. Nothing is created unless you ask for it below.`;
}
