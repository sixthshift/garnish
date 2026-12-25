import { SearchInput } from "@sixthshift/design-system/search-input";
import { TextInput } from "@sixthshift/design-system/text-input";
import { picker } from "../../../../lib/ui/picker";
import { definitionReference, filterUnits, parseQuantityRange, quantityText, unitReference } from "../../draft";
import type { IngredientFieldsProps } from "./IngredientFields";

/**
 * The structured row's amount fields: quantity, unit and definition, side by side.
 * They wrap on a line of their own.
 * A plain function of the row's props, like `parseAction`, so `IngredientFields`
 * stays a function a test can call directly and search.
 */
export function amountFields(props: IngredientFieldsProps, quantityError: string | undefined) {
  const { ingredient, path, label, units, disabled, quantityDraft, unitText, definitionText, definitionRows } = props;
  const fields = (
    <>
      <TextInput
        name={`${path}.quantity`}
        aria-label={`${label} quantity`}
        aria-invalid={quantityError !== undefined || undefined}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="Qty"
        className="w-20"
        value={quantityDraft ?? quantityText(ingredient.quantity, ingredient.quantityMax)}
        disabled={disabled}
        onChange={(event) => {
          props.onQuantityText(event.target.value);
          // "5–6" is a range: both bounds at once.
          props.onPatch(parseQuantityRange(event.target.value));
        }}
        onBlur={() => props.onQuantityText(null)}
      />
      <SearchInput
        name={`${path}.unit`}
        aria-label={`${label} unit`}
        placeholder="Unit"
        className="w-28 grow"
        value={unitText}
        disabled={disabled}
        onValueChange={props.onUnitText}
        onBlur={props.onUnitBlur}
        {...picker({
          options: filterUnits(units, unitText).map((unit) => ({ value: unit.id, label: unit.name, hint: unit.abbreviation || undefined })),
          text: unitText,
          label: `${label} unit suggestions`,
          onSelect: (option) => {
            const unit = units.find((u) => u.id === option.value);
            if (!unit) return;
            props.onUnitText(unit.name);
            props.onPatch({ unit });
          },
          onCreate: (text) => {
            props.onUnitText(text);
            props.onPatch({ unit: unitReference(text) });
          },
        })}
      />
      <SearchInput
        name={`${path}.definition`}
        aria-label={`${label} name`}
        placeholder="Ingredient"
        className="min-w-40 grow-2"
        value={definitionText}
        disabled={disabled}
        onValueChange={props.onDefinitionText}
        onFocus={props.onDefinitionFocus}
        onBlur={props.onDefinitionBlur}
        {...picker({
          options: definitionRows.map((row) => ({ value: row.id, label: row.name })),
          text: definitionText,
          label: `${label} name suggestions`,
          onSelect: (option) => {
            const row = definitionRows.find((r) => r.id === option.value);
            if (!row) return;
            props.onDefinitionText(row.name);
            props.onPatch({ definition: definitionReference(row) });
          },
          onCreate: (text) => {
            props.onDefinitionText(text);
            props.onPatch({ definition: definitionReference({ name: text }) });
          },
        })}
      />
    </>
  );
  return <div className="flex flex-wrap gap-2">{fields}</div>;
}
