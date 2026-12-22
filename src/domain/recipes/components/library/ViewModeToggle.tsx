import { GridIcon, ListIcon } from "../../../../components/ui/icons";
import { Segmented } from "../../../../components/ui/Segmented";
import { useViewMode } from "../../../../lib/prefs";

export function ViewModeToggle() {
  const [mode, setMode] = useViewMode();
  return (
    <Segmented
      label="View"
      iconOnly
      value={mode}
      onChange={setMode}
      options={[
        { value: "grid", label: <GridIcon />, ariaLabel: "Grid view" },
        { value: "list", label: <ListIcon />, ariaLabel: "List view" },
      ]}
    />
  );
}
