import { useTheme as usePaintedTheme } from "@sixthshift/design-system/hooks";
import { Segmented } from "../../../../components/ui/Segmented";
import { prefs, useTheme as useThemePref } from "../../../../lib/prefs";
import { useSaved } from "./Saved";

export function ThemeToggle() {
  const [theme, persist] = useThemePref();
  const { setTheme: paint } = usePaintedTheme();
  const saved = useSaved();

  const choose = (value: string) => {
    if (!prefs.theme.isValid(value)) return;
    // Both writers on purpose: prefs persists the choice, the design system repaints <html data-theme> now rather than on the next reload.
    persist(value);
    paint(value);
    saved();
  };

  return <Segmented label="Theme" options={themeOptions} value={theme} onChange={choose} />;
}

export const themeOptions = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const;
