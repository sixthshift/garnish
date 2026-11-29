import type { DiagramId } from "../../library";
import { BeefCuts } from "./BeefCuts";

/** An entry's drawing by its id, with the member whose page it is drawn on marked. */
export function Diagram({ id, current }: { id: DiagramId; current?: string }) {
  switch (id) {
    case "beef-cuts":
      return <BeefCuts current={current} />;
  }
}

/** What a drawing's key says, if it has one. */
export { TONE_LABEL, TONE_SWATCH } from "./BeefCuts";
