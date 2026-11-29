import type { DiagramId } from "../../library";
import { BeefCuts } from "./BeefCuts";

/** An entry's drawing by its id, with the member whose page it is drawn on marked. */
export function Diagram({ id, current, still, className }: { id: DiagramId; current?: string; still?: boolean; className?: string }) {
  switch (id) {
    case "beef-cuts":
      return <BeefCuts current={current} still={still} className={className} />;
  }
}

/** What a drawing's key says, if it has one. */
export { TONE_LABEL, TONE_SWATCH } from "./BeefCuts";
