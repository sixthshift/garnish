import { Checkbox } from "@sixthshift/design-system/checkbox";
import { Muted } from "@sixthshift/design-system/muted";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { KeyboardEvent, ReactNode } from "react";
import type { DraftIngredient, FieldErrors } from "../../draft";
import type { IngredientDefinitionRow, Unit } from "../../reference";
import { NotePicker } from "../recipe/NoteLinks";
import { amountFields } from "./ingredientAmountFields";
import { type ParseAction, parseAction } from "./ingredientReview";

/** What a row with nothing in it yet shows on its summary line. */
export const EMPTY_INGREDIENT_SUMMARY = "New ingredient";

/**
 * The fields of one ingredient row. Rendered inline on a desktop and inside
 * the phone sheet below it, so both widths edit the same row through the same
 * `onPatch`. No state of its own: the row owns the mid-edit text and the definition
 * suggestions, which keeps this a plain function a test can call directly.
 */
export type IngredientFieldsProps = {
  ingredient: DraftIngredient;
  /** Field name prefix, e.g. "parts.0.ingredients.1". */
  path: string;
  /** Label prefix for every control, e.g. "Ingredient 2". */
  label: string;
  units: readonly Unit[];
  errors: FieldErrors;
  disabled?: boolean;
  /** True for a text-only row: one free line instead of the amount fields. */
  textOnly: boolean;
  /** The quantity text while it is being typed; null falls back to the committed value. */
  quantityDraft: string | null;
  unitText: string;
  definitionText: string;
  /** Definition suggestions the row has fetched. */
  definitionRows: readonly IngredientDefinitionRow[];
  /** The mode toggle and "move to" select, built by the row. Stacked only: the line's live in the row's menu. */
  controls?: ReactNode;
  /** Adds the read-only `originalText` line under the fields; the phone sheet sets it. */
  showOriginalText?: boolean;
  /**
   * Enter on the row's last field: appends a row and focuses it from
   * the last row, moves to the next row from any earlier one. Absent where
   * there is no list to append to.
   */
  onEnter?: () => void;
  /** The "Parse" action for a text-only row, present only when the row has something to parse. */
  parse?: ParseAction;
  onPatch: (patch: Partial<DraftIngredient>) => void;
  onQuantityText: (text: string | null) => void;
  onUnitText: (text: string) => void;
  onUnitBlur: () => void;
  onDefinitionText: (text: string) => void;
  onDefinitionFocus: () => void;
  onDefinitionBlur: () => void;
};

export function IngredientFields(props: IngredientFieldsProps) {
  const { ingredient, path, label, units, errors, disabled, textOnly, controls, showOriginalText, parse, onEnter } = props;
  // Enter in a single-line field submits the form by default; the list's own
  // meaning for it has to say so explicitly.
  const enterKey =
    onEnter === undefined
      ? undefined
      : (event: KeyboardEvent<HTMLInputElement>) => {
          if (event.key !== "Enter" || event.shiftKey) return;
          event.preventDefault();
          onEnter();
        };
  const quantityError = errors[`${path}.quantity`];

  const originalText = (ingredient.originalText ?? "").trim();
  const originalLine =
    showOriginalText === true && !textOnly ? (
      <div className="flex flex-col gap-0.5" data-original-text="">
        <Muted as="span" className="text-xs font-medium uppercase tracking-wide">
          Original text
        </Muted>
        <p className="text-sm text-fg-subtle">{originalText === "" ? "—" : originalText}</p>
      </div>
    ) : null;
  const noteField = (className?: string) => (
    <TextInput
      name={`${path}.note`}
      aria-label={`${label} note`}
      placeholder="Note, e.g. sifted"
      autoComplete="off"
      className={className}
      value={ingredient.note ?? ""}
      disabled={disabled}
      onKeyDown={enterKey}
      onChange={(event) => props.onPatch({ note: event.target.value })}
    />
  );
  const textField = (
    <TextInput
      name={`${path}.originalText`}
      aria-label={`${label} text`}
      placeholder="e.g. a pinch of salt"
      autoComplete="off"
      value={ingredient.originalText ?? ""}
      disabled={disabled}
      onKeyDown={enterKey}
      onChange={(event) => props.onPatch({ originalText: event.target.value })}
    />
  );

  const notePicker = <NotePicker noteIds={ingredient.noteIds} onChange={(noteIds) => props.onPatch({ noteIds })} disabled={disabled} />;

  if (textOnly) {
    return (
      <div className="flex flex-col gap-2">
        {textField}
        {controls !== undefined && <div className="flex flex-wrap items-center gap-2">{controls}</div>}
        {parse !== undefined && parseAction(parse, label, units, disabled)}
        {notePicker}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {amountFields(props, quantityError)}
      {quantityError !== undefined && (
        <p className="text-sm text-fg-danger" role="alert">
          {quantityError}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {noteField("min-w-40 grow")}
        <Checkbox
          name={`${path}.fixed`}
          label="Fixed"
          aria-label={`${label} fixed`}
          checked={ingredient.fixed ?? false}
          disabled={disabled}
          onCheckedChange={(fixed) => props.onPatch({ fixed })}
        />
        {controls}
      </div>
      {notePicker}
      {originalLine}
    </div>
  );
}
