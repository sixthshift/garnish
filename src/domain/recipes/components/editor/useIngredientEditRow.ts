import { useState } from "react";
import { listDefinitions } from "../../../../api/rpc/ingredientDefinitions";
import {
  type DraftIngredient,
  definitionReference,
  type FieldErrors,
  type IngredientReview,
  isTextOnly,
  matchUnit,
  parsedRowPatch,
  parseRowFor,
  placeholders,
  textOnlyPatch,
  unitReference,
} from "../../draft";
import type { Unit } from "../../reference";
import type { IngredientFieldsProps } from "./IngredientFields";
import { useDefinitionSuggestions } from "./useDefinitionSuggestions";

const searchDefinitions = (q: string) => listDefinitions({ data: { q } });

type UseIngredientEditRowOptions = {
  ingredient: DraftIngredient;
  path: string;
  label: string;
  units: readonly Unit[];
  errors: FieldErrors;
  disabled?: boolean;
  onPatch: (patch: Partial<DraftIngredient>) => void;
  onEnter?: () => void;
};

/** What the row's `IngredientFields` take, less what the row itself adds per width. */
type IngredientEditRowFieldProps = Omit<IngredientFieldsProps, "showOriginalText" | "controls">;

export function useIngredientEditRow({ ingredient, path, label, units, errors, disabled, onPatch, onEnter }: UseIngredientEditRowOptions) {
  const [textOnly, setTextOnly] = useState(() => isTextOnly(ingredient));
  // Local text while a field is mid-edit; the committed value lives on the row.
  const [quantityDraft, setQuantityDraft] = useState<string | null>(null);
  const [unitText, setUnitText] = useState(ingredient.unit?.name ?? "");
  const [definitionText, setDefinitionText] = useState(ingredient.definition?.name ?? "");
  const [definitionFocused, setDefinitionFocused] = useState(false);
  // The parse action: null until Parse is pressed, or once its
  // decision is applied or cancelled.
  const [parseReview, setParseReview] = useState<IngredientReview | null>(null);
  const [parseBusy, setParseBusy] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const definitionRows = useDefinitionSuggestions(definitionFocused ? definitionText.trim() || null : null, searchDefinitions);

  const commitUnit = () => {
    const text = unitText.trim();
    if (text === "") {
      if (ingredient.unit) onPatch({ unit: null });
      return;
    }
    const match = matchUnit(units, text);
    if (match) {
      if (ingredient.unit?.id !== match.id) onPatch({ unit: match });
      setUnitText(match.name);
      return;
    }
    if (ingredient.unit && ingredient.unit.name.toLowerCase() === text.toLowerCase()) return;
    onPatch({ unit: unitReference(text) });
  };

  const commitDefinition = () => {
    const text = definitionText.trim();
    if (text === "") {
      if (ingredient.definition) onPatch({ definition: null });
      return;
    }
    const match = definitionRows.find((row) => row.name.toLowerCase() === text.toLowerCase());
    if (match) {
      if (ingredient.definition?.id !== match.id) onPatch({ definition: definitionReference(match) });
      setDefinitionText(match.name);
      return;
    }
    if (ingredient.definition && ingredient.definition.name.toLowerCase() === text.toLowerCase()) return;
    // A name nobody has yet becomes a reference with only a name; the repository find-or-creates it on save, so a row deleted before saving leaves nothing behind.
    onPatch({ definition: definitionReference({ name: text }) });
  };

  /** The mode toggle: to text only clears amount and definition, so what the row shows is what it stores. */
  const setMode = (pressed: boolean) => {
    setTextOnly(pressed);
    if (pressed) {
      setUnitText("");
      setDefinitionText("");
      setQuantityDraft(null);
    }
    onPatch(textOnlyPatch(pressed));
  };

  // Only a text-only row with a raw line has anything for Parse to read.
  const canParse = textOnly && (ingredient.originalText ?? "").trim() !== "";

  /** Parse the row's `originalText` against the current vocabulary and open the review. */
  const startParse = async () => {
    setParseError(null);
    setParseBusy(true);
    try {
      const definitions = await listDefinitions({ data: {} });
      setParseReview(parseRowFor(ingredient.originalText ?? "", { units, definitions }, ingredient.id ?? "parse"));
    } catch (cause) {
      setParseError(cause instanceof Error ? cause.message : "Could not parse this ingredient");
    } finally {
      setParseBusy(false);
    }
  };

  /** Dismiss the review: the row is left exactly as it was. */
  const cancelParse = () => {
    setParseReview(null);
    setParseError(null);
  };

  /** Create only what the review approved, then apply the patch — or, declined, apply nothing. */
  const confirmParse = async () => {
    if (parseReview === null) return;
    setParseBusy(true);
    setParseError(null);
    try {
      // A new definition or unit is a placeholder by name, made when the recipe is saved.
      const made = placeholders([parseReview]);
      const patch = parsedRowPatch(parseReview, made.definitions, made.units);
      if (patch !== null) {
        onPatch(patch);
        setTextOnly(false);
        setUnitText(patch.unit?.name ?? "");
        setDefinitionText(patch.definition?.name ?? "");
      }
      setParseReview(null);
    } catch (cause) {
      setParseError(cause instanceof Error ? cause.message : "Could not apply the parse");
    } finally {
      setParseBusy(false);
    }
  };

  const fieldProps: IngredientEditRowFieldProps = {
    ingredient,
    path,
    label,
    units,
    errors,
    disabled,
    textOnly,
    quantityDraft,
    unitText,
    definitionText,
    definitionRows,
    onEnter,
    parse: canParse
      ? {
          review: parseReview,
          busy: parseBusy,
          error: parseError,
          onStart: () => void startParse(),
          onChange: setParseReview,
          onCancel: cancelParse,
          onConfirm: () => void confirmParse(),
        }
      : undefined,
    onPatch,
    onQuantityText: setQuantityDraft,
    onUnitText: setUnitText,
    onUnitBlur: commitUnit,
    onDefinitionText: setDefinitionText,
    onDefinitionFocus: () => setDefinitionFocused(true),
    onDefinitionBlur: () => {
      setDefinitionFocused(false);
      commitDefinition();
    },
  };

  return { textOnly, setMode, fieldProps };
}
