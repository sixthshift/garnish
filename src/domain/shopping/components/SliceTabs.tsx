import { Segmented } from "../../../components/ui/Segmented";

/** The three ways to read the list. */
export type Slice = "aisle" | "meal" | "day";

const SLICES = [
  { value: "aisle", label: "Aisle" },
  { value: "meal", label: "Meal" },
  { value: "day", label: "Day" },
] as const satisfies readonly { value: Slice; label: string }[];

/** Which question the list answers. */
export function SliceTabs({ value, onChange, className }: { value: Slice; onChange: (slice: Slice) => void; className?: string }) {
  return <Segmented label="Show the list by" options={SLICES} value={value} onChange={onChange} className={className} />;
}
