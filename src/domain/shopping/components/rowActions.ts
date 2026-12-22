import type { Unit } from "../../recipes/reference";
import type { PackSize } from "../shopping";

/** What every row of the list is given: its writes, and what it is measured against. */
export type RowActions = {
  /** Every unit, for wording amounts. */
  units: readonly Unit[];
  /** Tick or untick every line behind a row. */
  onTick: (ids: readonly string[], ticked: boolean) => void;
  onRemove: (ids: readonly string[]) => void;
  /** A write is in flight. */
  busy: boolean;
  /** A phone's rows: taller, larger, and swiped into the trolley. */
  big?: boolean;
  /** The moment the page is drawn at. */
  now: Date;
};

export type Sizes = ReadonlyMap<string, readonly PackSize[]>;
