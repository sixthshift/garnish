import type { DiagramId } from "../../library";
import { CutMap } from "./CutMap";
import { BEEF_MAP, type CutMapSpec, LAMB_MAP, PORK_MAP } from "./cutMaps";

/** Each drawing by its id. */
export const MAPS: Record<DiagramId, CutMapSpec> = { "beef-cuts": BEEF_MAP, "lamb-cuts": LAMB_MAP, "pork-cuts": PORK_MAP };

/** An entry's drawing by its id, with the member whose page it is drawn on marked. */
export function Diagram({ id, current, className }: { id: DiagramId; current?: string; className?: string }) {
  return <CutMap map={MAPS[id]} current={current} className={className} />;
}

/** What a drawing's key says, if it has one. */
export { TONE_LABEL, TONE_SWATCH } from "./CutMap";
