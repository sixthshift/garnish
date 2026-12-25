import { Checkbox } from "@sixthshift/design-system/checkbox";
import { FormField } from "@sixthshift/design-system/form-field";
import { Select } from "@sixthshift/design-system/select";
import { TextInput } from "@sixthshift/design-system/text-input";
import { useState } from "react";
import { SaveFooter } from "../../../../components/ui/EditSheet";
import { Sheet } from "../../../../components/ui/Sheet";
import type { Unit } from "../../../../db/models/unit/repo";
import { parseQuantity } from "../../../../domain/recipes/draft";

/** What a save hands back: the repository's flat patch shape. */
export type UnitPatch = {
  id: string;
  name: string;
  pluralName: string | null;
  abbreviation: string;
  useAbbreviation: boolean;
  fraction: boolean;
  portion: boolean;
  standardQuantity: number | null;
  standardUnitId: string | null;
};

/** The Standard select's "none" row: a unit need not be measured in another. */
const NO_STANDARD = "none";

export type UnitEditSheetContentProps = {
  unit: Unit;
  /** Every unit, for the Standard select: what one of this unit is in another ("1 kilogram is 1000 gram"). */
  units?: readonly Unit[];
  onSave: (patch: UnitPatch) => void;
  onCancel: () => void;
  busy?: boolean;
};

export function UnitEditSheetContent({ unit, units = [], onSave, onCancel, busy = false }: UnitEditSheetContentProps) {
  const [name, setName] = useState(unit.name);
  const [pluralName, setPluralName] = useState(unit.pluralName ?? "");
  const [abbreviation, setAbbreviation] = useState(unit.abbreviation);
  const [useAbbreviation, setUseAbbreviation] = useState(unit.useAbbreviation);
  const [fraction, setFraction] = useState(unit.fraction);
  const [portion, setPortion] = useState(unit.portion);
  const [standardQuantity, setStandardQuantity] = useState(unit.standardQuantity === null ? "" : String(unit.standardQuantity));
  const [standardUnitId, setStandardUnitId] = useState(unit.standardUnitId ?? NO_STANDARD);
  const [error, setError] = useState<string | null>(null);
  const [standardError, setStandardError] = useState<string | null>(null);
  const standardOptions = [
    { value: NO_STANDARD, label: "None" },
    ...units.filter((other) => other.id !== unit.id).map((other) => ({ value: other.id, label: other.name })),
  ];

  const submit = () => {
    const trimmed = name.trim();
    if (trimmed === "") {
      setError("Name is required.");
      return;
    }
    const amount = parseQuantity(standardQuantity);
    if (standardUnitId !== NO_STANDARD && (amount === null || amount <= 0)) {
      setStandardError("Enter how many of the other unit one of this is.");
      return;
    }
    const standard = standardUnitId === NO_STANDARD ? { standardQuantity: null, standardUnitId: null } : { standardQuantity: amount, standardUnitId };
    onSave({
      id: unit.id,
      name: trimmed,
      pluralName: pluralName.trim() || null,
      abbreviation: abbreviation.trim(),
      useAbbreviation,
      fraction,
      portion,
      ...standard,
    });
  };

  return (
    <>
      <Sheet.Header>
        <h2 className="text-base font-medium">{`Edit ${unit.name}`}</h2>
      </Sheet.Header>
      <Sheet.Body>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <FormField label="Name" required feedback={error ? { message: error, intent: "danger" } : undefined}>
            <TextInput value={name} disabled={busy} onChange={(event) => setName(event.target.value)} />
          </FormField>
          <FormField label="Plural">
            <TextInput value={pluralName} disabled={busy} onChange={(event) => setPluralName(event.target.value)} />
          </FormField>
          <FormField label="Abbreviation">
            <TextInput value={abbreviation} disabled={busy} onChange={(event) => setAbbreviation(event.target.value)} />
          </FormField>
          <Checkbox label="Use abbreviation" checked={useAbbreviation} disabled={busy} onCheckedChange={setUseAbbreviation} />
          <Checkbox label="Fractions" checked={fraction} disabled={busy} onCheckedChange={setFraction} />
          <Checkbox label="Portion, ingredient stays singular" checked={portion} disabled={busy} onCheckedChange={setPortion} />
          <FormField
            label="Standard"
            description={`What one ${name.trim() || unit.name} is in another unit, so the shopping list can add and convert them: 1 kilogram is 1000 gram.`}
            feedback={standardError ? { message: standardError, intent: "danger" } : undefined}
          >
            <div className="flex flex-wrap items-center gap-2">
              <TextInput
                className="w-24"
                inputMode="decimal"
                value={standardQuantity}
                disabled={busy || standardUnitId === NO_STANDARD}
                aria-label="Standard amount"
                onChange={(event) => setStandardQuantity(event.target.value)}
              />
              <Select aria-label="Standard unit" options={standardOptions} value={standardUnitId} disabled={busy} onValueChange={setStandardUnitId} />
            </div>
          </FormField>
        </form>
      </Sheet.Body>
      <SaveFooter busy={busy} onCancel={onCancel} onSave={submit} />
    </>
  );
}

export type UnitEditSheetProps = UnitEditSheetContentProps & { open: boolean };

export function UnitEditSheet({ open, ...props }: UnitEditSheetProps) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && props.onCancel()} size="sm" closable aria-label={`Edit ${props.unit.name}`}>
      {/* Keyed on what it edits: the page stays usable behind a sheet, and another item pressed while it is open must start afresh, not keep this one's form. */}
      <UnitEditSheetContent key={props.unit.id} {...props} />
    </Sheet>
  );
}
