import { Select } from "@sixthshift/design-system/select";

/** What breaking a rule may cost (decisions.md row 267): from a nudge to a wall. Overdue gives a dish due 100, one long missed about 500. */
const PENALTIES = [50, 100, 200, 300, 500, 800, 1000, 1500, 2000];

/** A rule's cost when broken, as a Select: "−5", the rule's own value kept if it is not one of the steps. */
export function PenaltySelect({ label, value, disabled, onChange }: { label: string; value: number; disabled: boolean; onChange: (penalty: number) => void }) {
  const options = (PENALTIES.includes(value) ? PENALTIES : [...PENALTIES, value].sort((a, b) => a - b)).map((penalty) => ({
    value: String(penalty),
    label: `−${penalty}`,
  }));
  return <Select aria-label={label} options={options} value={String(value)} disabled={disabled} onValueChange={(next) => onChange(Number(next))} />;
}
